// ~/.config/ags/widget/Vacuum.tsx
import { vacuumVisible, setVacuumVisible, togglePopup } from "../app"
import { vacuum, progressText } from "../service/roborock"

// Hidden while the vacuum is parked on its dock (or the daemon isn't running)
export default function Vacuum() {
  return (
    <button
      class={vacuum.as(v => `vacuum-btn${v.error ? " error" : ""}`)}
      visible={vacuum.as(v => v.ok && !v.docked)}
      onClicked={() => togglePopup(vacuumVisible, setVacuumVisible)}
    >
      <box spacing={6}>
        <label class="vacuum-icon" label={"\u{F070D}"} />
        <label label={vacuum.as(v => v.error ?? v.label ?? "")} />
        <label class="vacuum-progress" label={vacuum.as(progressText)} visible={vacuum.as(v => progressText(v) !== "")} />
        <label class="vacuum-battery" label={vacuum.as(v => `${v.battery ?? "?"}%`)} />
      </box>
    </button>
  )
}
