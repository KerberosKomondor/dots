// ~/.config/ags/service/roborock.ts
// Reads $XDG_RUNTIME_DIR/roborock.json written by the `roborock-bar` daemon
// (~/.local/bin/roborock-bar, systemd user unit roborock-bar.service) and sends
// start/pause/dock/stop back over $XDG_RUNTIME_DIR/roborock.sock.
import { createState } from "ags"
import { execAsync } from "ags/process"
import { interval } from "ags/time"
import GLib from "gi://GLib"

export interface VacuumStatus {
  ok: boolean
  name?: string
  state?: string        // RoborockStateCode name, e.g. "cleaning", "returning_home"
  label?: string        // "Cleaning", "Returning home"
  battery?: number
  area_m2?: number | null
  clean_time_s?: number | null
  percent?: number | null  // only models with clean-estimate support
  error?: string | null
  docked?: boolean
  updated?: number
}

const RUNTIME = GLib.get_user_runtime_dir()
const STATE_PATH = `${RUNTIME}/roborock.json`
const SOCK_PATH = `${RUNTIME}/roborock.sock`
const STALE_S = 180  // daemon dead/hung if no write for this long

export const [vacuum, setVacuum] = createState<VacuumStatus>({ ok: false })

function read(): void {
  try {
    const [ok, bytes] = GLib.file_get_contents(STATE_PATH)
    if (!ok) return setVacuum({ ok: false })
    const s: VacuumStatus = JSON.parse(new TextDecoder().decode(bytes))
    if (!s.updated || Date.now() / 1000 - s.updated > STALE_S) return setVacuum({ ok: false })
    setVacuum(s)
  } catch {
    setVacuum({ ok: false })  // daemon not running yet
  }
}

read()
interval(3000, read)

export type VacuumCommand = "start" | "pause" | "dock" | "stop"

export async function sendVacuum(cmd: VacuumCommand): Promise<void> {
  const py = "import socket,sys;s=socket.socket(socket.AF_UNIX);s.connect(sys.argv[1]);" +
    "s.sendall((sys.argv[2]+'\\n').encode());print(s.recv(256).decode().strip())"
  try {
    const out = await execAsync(["python3", "-c", py, SOCK_PATH, cmd])
    if (out !== "ok") console.error(`roborock: ${cmd} -> ${out}`)
  } catch (e) {
    console.error(`roborock: ${cmd} failed:`, e)
  }
}

export function fmtDuration(s?: number | null): string {
  if (s == null) return "—"
  const m = Math.floor(s / 60)
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`
}

// Short "how far along" text for the bar: percent when the model reports it, else area
export function progressText(v: VacuumStatus): string {
  if (v.percent) return `${v.percent}%`  // 0 during end-of-job mop wash -> fall back to area
  if (v.area_m2 != null) return `${v.area_m2}m²`
  return ""
}
