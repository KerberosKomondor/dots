# macOS Paid Apps (reinstalling on a new Mac)

Paid apps bought **outside the Mac App Store** never show up in the App Store's
purchase list. Reinstall them with Homebrew and re-enter the license key from
the purchase email.

## Apps

| App | What it does | Install | License |
|-----|--------------|---------|---------|
| MediaHuman Audio Converter | FLAC → ALAC (and other audio) conversion | `brew install --cask mediahuman-audio-converter` | Bought from mediahuman.com. Search email for "MediaHuman" |
| Airflow | Streams local movies/video to Apple TV (AirPlay) and Chromecast | `brew install --cask airflow` | Bought from airflowapp.com. Search email for "Airflow" (or "Paddle") |

Both were reinstalled and registered on the new Mac on 2026-12-01.

## Where the App Store purchase list lives (macOS 27)

App Store → click your name (bottom-left) → **Apple Account** sheet →
**Apps & Purchase History** → **Apps** → **Mac Apps** / **iPhone & iPad Apps** tabs.
Apps you own but haven't installed have a cloud (Redownload) button.

- **Purchase History** on the same sheet lists receipts only. It defaults to the
  last 90 days and is mostly iCloud storage renewals, so skip it.
- **Subscriptions** on the Apple Account sheet lists active Apple-billed subscriptions.
- For all-time Apple receipts, go to https://reportaproblem.apple.com and search by app name.

## Telling App Store apps from website-bought apps

Run this on the old Mac. App Store apps carry a `_MASReceipt`:

```sh
for a in /Applications/*.app; do [ -d "$a/Contents/_MASReceipt" ] && echo "MAS:   $a" || echo "Other: $a"; done
```

`Other:` apps need the vendor download plus a license key from email.
