// ~/.config/ags/widget/Tray.tsx
import { Gdk, Gtk } from "ags/gtk4"
import AstalTray from "gi://AstalTray"
import { createBinding, For, onCleanup } from "ags"

export default function Tray() {
  const tray = AstalTray.get_default()

  return (
    <box class="tray" spacing={4}>
      <For each={createBinding(tray, "items")}>
        {(item) => {
          let popover: Gtk.PopoverMenu | null = null

          let currentModel: typeof item.menuModel | null = null

          // menuModel notifies on every root menu change, often with the same
          // object. Rebuilding then binds a new menu halfway through an update,
          // which desyncs GTK's item count and segfaults. The popover already
          // follows changes inside a model, so rebuild only for a new one.
          const syncPopover = (self: Gtk.Widget) => {
            const model = item.menuModel
            if (model !== currentModel) {
              popover?.unparent()
              popover = null
              currentModel = model
              if (model) {
                popover = Gtk.PopoverMenu.new_from_model(model)
                popover.add_css_class("tray-menu")
                popover.set_parent(self)
              }
            }
            if (popover && item.actionGroup)
              popover.insert_action_group("dbusmenu", item.actionGroup)
          }

          return (
            <button
              class="tray-item"
              tooltipMarkup={createBinding(item, "tooltipMarkup")}
              $={(self: Gtk.Button) => {
                syncPopover(self)
                const disposeMenu = createBinding(item, "menuModel").subscribe(() => syncPopover(self))
                const disposeActions = createBinding(item, "actionGroup").subscribe(() => syncPopover(self))
                onCleanup(() => {
                  disposeMenu()
                  disposeActions()
                  popover?.unparent()
                })
              }}
            >
              <Gtk.GestureClick
                button={Gdk.BUTTON_PRIMARY}
                onPressed={(_self, _n, x, y) => item.activate(x, y)}
              />
              <Gtk.GestureClick
                button={Gdk.BUTTON_SECONDARY}
                onPressed={() => {
                  item.about_to_show()
                  popover?.popup()
                }}
              />
              <image gicon={createBinding(item, "gicon")} />
            </button>
          )
        }}
      </For>
    </box>
  )
}
