# macOS Window Manager (AeroSpace)

Hyprland doesn't run on macOS (it's a Wayland compositor tied to Linux
kernel/DRM APIs). AeroSpace is the closest tiling-WM equivalent — it manages
window position/size via the macOS Accessibility API rather than being a
compositor, so it needs Accessibility permission but no SIP changes.

## Files

- `~/.config/aerospace/aerospace.toml` — main config

## Install

```zsh
brew install --cask nikitabobko/tap/aerospace   # or let packages.yaml install it
```

AeroSpace needs Accessibility permission (System Settings → Privacy &
Security → Accessibility). The prompt/list entry can end up hidden behind
other windows — check there before assuming it didn't appear.

## Window Manager Setup

- Mod key: **Alt** (not Cmd/Super — Cmd collides with macOS system shortcuts like Cmd+Q/Cmd+W)
- Layout: `tiles` (BSP), matching Hyprland's dwindle
- Theme: no focus border. AeroSpace draws no window decoration; JankyBorders used to draw a Dracula border but was removed 2026-11-28, along with AltTab (native Cmd+Tab only cycles whole apps)
- Workspaces: 1=browser (Brave), 2=kitty, 3=Teams, 4=Remote Desktop + Active Trader, 8=Music, 10=Messages — assigned via `on-window-detected` rules. Workspaces 1-4/10 loosely mirror `hyprland.lua`'s `window_rule` assignments; Music.app (8) and Active Trader Pro (4, shares with Remote Desktop since 2026-12-09) are mac-only with no Hyprland equivalent, so the two configs have diverged beyond a straight mirror.
- Launcher / emoji picker: no bind, handled natively — Spotlight (`Cmd+Space`) and Character Viewer (`Ctrl+Cmd+Space`). Raycast was tried first (see git history) but removed in favor of these built-ins.

## Approximated / Dropped from the Hyprland config

AeroSpace has no equivalent for these, so they're either approximated with the
closest available primitive or dropped entirely — see comments at the top of
`aerospace.toml` for the full list:

- dwindle "preselect" split direction → approximated with `join-with`
- dwindle "togglesplit" → `layout tiles horizontal vertical` toggle
- dwindle "focusmaster" (master-window concept) → **no equivalent**, BSP tree has no master/stack notion
- Window rounding/blur/shadow/animations → **not possible**; macOS WindowServer draws window chrome, not the tiling WM
- rofi, cliphist, pactl volume, dictate-daemon, xfreerdp/teams-tile scripts → Linux-specific tooling, not ported
- Volume keys → unnecessary, macOS hardware media keys already work natively

## Private helper apps (start at login)

Four Swift apps from private repos, cloned to `~/code/<repo>`:

- `thaw`: menu bar item hider (Thaw.app)
- `borders`: focused-window border, replaces JankyBorders (Borders.app)
- `switcher`: AltTab-like window switcher (Switcher.app)
- `launcher`: rofi-like app launcher (Launcher.app)

Install or update one: `cd ~/code/<repo> && git pull && ./Scripts/build-app.sh && rm -rf ~/Applications/<App>.app && cp -R .build/release/<App>.app ~/Applications/`, then `launchctl kickstart -k gui/$(id -u)/local.<repo>`.

LaunchAgents `private_Library/LaunchAgents/local.<repo>.plist.tmpl` start each binary at login (`RunAtLoad`). `KeepAlive` relaunches only on a crash, not a clean quit. Added 2026-11-30.

Known issues:
- The build signs ad hoc, so macOS may drop the Accessibility grant after each rebuild. Re-grant it in System Settings > Privacy & Security > Accessibility.
- A fresh machine needs the clone and build steps before the agents can start. Until then, launchd logs a missing-binary error at each login.

## System defaults

`res/macos-defaults.sh` — Dock on the left edge, auto-hide (no delay, fast animation) so
AeroSpace can tile into the space the Dock would otherwise reserve. Run it
after a fresh install / macOS reset.

## Known gotcha: focus vs. visibility

`move-node-to-workspace` (and other window commands) act on whichever window
currently has **input focus**, not whichever is merely visible on screen. If a
window looks "active" but was never actually clicked into, AeroSpace's focus
pointer can still be on a previously-focused window — same behavior as
Hyprland's `dispatch movetoworkspace`. Click (or `alt-hjkl` focus) into the
window you want to target before running a move/close command on it.
