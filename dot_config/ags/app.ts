// ~/.config/ags/app.ts
import app from "ags/gtk4/app"
import style from "./style.scss"
import Bar from "./widget/Bar"
import WeatherPopup from "./widget/WeatherPopup"
import Dashboard from "./widget/Dashboard"
import CalendarPopup from "./widget/CalendarPopup"
import NotificationPopups from "./widget/NotificationPopups"
import NotificationHistory from "./widget/NotificationHistory"
import VolumePopup from "./widget/VolumePopup"
import ReleasesPopup from "./widget/ReleasesPopup"
import DictatePill from "./widget/DictatePill"
import VacuumPopup from "./widget/VacuumPopup"
import { createState } from "ags"

export const [dashboardVisible, setDashboardVisible] = createState(false)
export const [weatherVisible, setWeatherVisible] = createState(false)
export const [calendarVisible, setCalendarVisible] = createState(false)
export const [notifHistoryVisible, setNotifHistoryVisible] = createState(false)
export const [volumeVisible, setVolumeVisible] = createState(false)
export const [releasesVisible, setReleasesVisible] = createState(false)
export const [vacuumVisible, setVacuumVisible] = createState(false)

function closeAllPopups(): void {
  setDashboardVisible(false)
  setWeatherVisible(false)
  setCalendarVisible(false)
  setNotifHistoryVisible(false)
  setVolumeVisible(false)
  setReleasesVisible(false)
  setVacuumVisible(false)
}

// Toggle one popup, closing any other popups that are open
export function togglePopup(visible: () => boolean, setVisible: (v: boolean) => void): void {
  const next = !visible()
  closeAllPopups()
  if (next) setVisible(true)
}

app.start({
  css: style,
  requestHandler(argv: string[], res: (response: any) => void) {
    if (argv[0] === "show-notif-history") {
      closeAllPopups()
      setNotifHistoryVisible(true)
      res("ok")
    } else if (argv[0] === "show-releases") {
      closeAllPopups()
      setReleasesVisible(true)
      res("ok")
    } else {
      res("unknown")
    }
  },
  main() {
    const monitors = app.get_monitors()
    // DP-2 (right, x>0) — everything AGS-owned lives here, not just Bar
    const rightMonitor = monitors.find((m: any) => m.get_geometry().x > 0)
    monitors.filter((m: any) => m.get_geometry().x > 0).map(Bar)
    Dashboard(rightMonitor)
    WeatherPopup(rightMonitor)
    CalendarPopup(rightMonitor)
    NotificationPopups(rightMonitor)
    NotificationHistory(rightMonitor)
    VolumePopup(rightMonitor)
    ReleasesPopup(rightMonitor)
    DictatePill(rightMonitor)
    VacuumPopup(rightMonitor)
  },
})
