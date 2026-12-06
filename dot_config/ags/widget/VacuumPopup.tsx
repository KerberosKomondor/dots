// ~/.config/ags/widget/VacuumPopup.tsx
import { Astal, Gtk, Gdk } from "ags/gtk4"
import app from "ags/gtk4/app"
import { vacuumVisible, setVacuumVisible } from "../app"
import { vacuum, sendVacuum, fmtDuration, VacuumCommand } from "../service/roborock"

function Stat({ label, value }: { label: string, value: any }) {
  return (
    <box class="vacuum-stat" orientation={1} hexpand>
      <label class="vacuum-stat-value" label={value} />
      <label class="vacuum-stat-label" label={label} />
    </box>
  )
}

function Action({ icon, label, cmd }: { icon: string, label: string, cmd: VacuumCommand }) {
  return (
    <button class="vacuum-action" hexpand onClicked={() => sendVacuum(cmd)}>
      <box spacing={6} halign={Gtk.Align.CENTER}>
        <label label={icon} />
        <label label={label} />
      </box>
    </button>
  )
}

const PAUSED = new Set(["paused", "idle"])

export default function VacuumPopup(gdkmonitor: Gdk.Monitor) {
  const { TOP, LEFT, BOTTOM, RIGHT } = Astal.WindowAnchor

  return (
    <window
      class="VacuumPopup"
      gdkmonitor={gdkmonitor}
      layer={Astal.Layer.OVERLAY}
      keymode={Astal.Keymode.ON_DEMAND}
      anchor={TOP | LEFT | BOTTOM | RIGHT}
      visible={vacuumVisible.as(v => v)}
      application={app}
      $={(self: any) => {
        const ctrl = new Gtk.EventControllerKey()
        ctrl.connect("key-pressed", (_c: any, keyval: number) => {
          if (keyval === Gdk.KEY_Escape) setVacuumVisible(false)
        })
        self.add_controller(ctrl)
        const click = new Gtk.GestureClick()
        click.set_propagation_phase(Gtk.PropagationPhase.CAPTURE)
        click.connect("pressed", (gesture: any, _n: number, x: number, y: number) => {
          const child = self.get_child()
          if (!child) return
          const a = child.get_allocation()
          if (x >= a.x && x <= a.x + a.width && y >= a.y && y <= a.y + a.height) {
            gesture.set_state(Gtk.EventSequenceState.DENIED)
          } else {
            setVacuumVisible(false)
          }
        })
        self.add_controller(click)
      }}
    >
      <box class="vacuum-popup" orientation={1} spacing={10} halign={Gtk.Align.END} valign={Gtk.Align.START}>
        <box spacing={8}>
          <label class="vacuum-popup-icon" label={"\u{F070D}"} />
          <box orientation={1} hexpand>
            <label class="vacuum-name" label={vacuum.as(v => v.name ?? "Vacuum")} halign={Gtk.Align.START} />
            <label class="vacuum-state" label={vacuum.as(v => v.label ?? "Unknown")} halign={Gtk.Align.START} />
          </box>
        </box>

        <label
          class="vacuum-error"
          label={vacuum.as(v => ` ${v.error ?? ""}`)}
          visible={vacuum.as(v => !!v.error)}
          halign={Gtk.Align.START}
          wrap
        />

        <levelbar
          class="vacuum-percent"
          minValue={0}
          maxValue={100}
          value={vacuum.as(v => v.percent ?? 0)}
          visible={vacuum.as(v => v.percent != null)}
        />

        <box spacing={6} homogeneous>
          <Stat label="BATTERY" value={vacuum.as(v => `${v.battery ?? "?"}%`)} />
          <Stat label="CLEANED" value={vacuum.as(v => v.area_m2 != null ? `${v.area_m2} m²` : "—")} />
          <Stat label="ELAPSED" value={vacuum.as(v => fmtDuration(v.clean_time_s))} />
        </box>

        <box spacing={6} homogeneous>
          <box visible={vacuum.as(v => PAUSED.has(v.state ?? ""))}>
            <Action icon={""} label="Resume" cmd="start" />
          </box>
          <box visible={vacuum.as(v => !PAUSED.has(v.state ?? ""))}>
            <Action icon={""} label="Pause" cmd="pause" />
          </box>
          <Action icon={""} label="Dock" cmd="dock" />
        </box>
      </box>
    </window>
  )
}
