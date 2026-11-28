# New System Install

Package lists live in [`.chezmoidata/packages.yaml`](.chezmoidata/packages.yaml), one list per
package manager plus a shared `common` list for names that match in pacman and Homebrew.
`chezmoi apply` runs `run_onchange_after_install-packages.sh.tmpl` whenever a list changes:

- **macOS**: installs anything missing with `brew bundle`.
- **Arch Linux**: prints the `doas pacman -S --needed …` / `paru -S --needed …` command for
  anything missing. It never runs `doas` itself; run the printed command.
- **WSL**: skipped (no apt list yet).

To rerun it without changing a list: `chezmoi state delete-bucket --bucket=entryState`, then
`chezmoi apply`.

This README covers only the bootstrap: the few things that must exist before chezmoi can run.
Nothing works without Bitwarden (GitHub login, secrets in `res/env_vars.sh.tmpl`), so it comes
first.

## macOS

1. Install [Homebrew](https://brew.sh), then load it in the current shell:

   ```zsh
   eval "$(/opt/homebrew/bin/brew shellenv)"
   ```

2. Install Bitwarden, chezmoi and a browser:

   ```zsh
   brew install bitwarden-cli chezmoi
   brew install --cask firefox
   ```

3. Log in to Bitwarden (a new-device code may be emailed) and unlock it in this shell:

   ```zsh
   bw login
   export BW_SESSION="$(bw unlock --raw)"
   ```

4. Set the hostname. Each command pops up an admin password dialog:

   ```zsh
   scutil --set ComputerName  my-mac
   scutil --set LocalHostName my-mac
   scutil --set HostName      my-mac
   ```

5. Set up the [GitHub SSH key](#github-ssh-key).
6. Install [oh-my-zsh](#zsh). It must come before `chezmoi apply`, because its installer
   overwrites `.zshrc`.
7. [Apply the dotfiles](#chezmoi). This also installs everything in `packages.yaml`.
8. Grant AeroSpace Accessibility permission (see [AeroSpace](#aerospace)).
9. Install [Claude Code](#claude-code).
10. [Apply the Claude config](#claude-config).
11. [nvm](#nvm).

## Arch Linux

1. As root (doas isn't set up yet):

   ```zsh
   pacman -S --needed opendoas git chezmoi bitwarden-cli
   ```

   Then configure `/etc/doas.conf`.

2. Log in to Bitwarden and unlock it, as in macOS step 3.
3. Set up the [GitHub SSH key](#github-ssh-key) (skip the `UseKeychain` lines).
4. Install [oh-my-zsh](#zsh).
5. [Apply the dotfiles](#chezmoi), then run the `doas pacman` command it prints.
6. Install [paru](#paru), then run the `paru` command it printed.
7. Install [Claude Code](#claude-code), then [apply the Claude config](#claude-config), [rtk](#rtk), [nvm](#nvm).

## GitHub SSH key

The dotfile repos are on the `KerberosKomondor` account, reached through the
`github-komondor` host alias. Key names follow `~/docs/ssh.md`.

1. A fresh machine has no `~/.ssh`:

   ```zsh
   mkdir -m 700 -p ~/.ssh
   ```

2. Generate the key:

   ```zsh
   ssh-keygen -t ed25519 -f ~/.ssh/komondor-github-id_ed25519 -C "$(hostname -s)"
   ```

3. Add the host alias to `~/.ssh/config`:

   ```
   IgnoreUnknown UseKeychain

   Host github-komondor
     HostName github.com
     User git
     IdentityFile ~/.ssh/komondor-github-id_ed25519
     IdentitiesOnly yes
     AddKeysToAgent yes
     UseKeychain yes
   ```

4. Copy the public key (`pbcopy` on macOS, `wl-copy` on Linux):

   ```zsh
   pbcopy < ~/.ssh/komondor-github-id_ed25519.pub
   ```

   Signed in to GitHub as `KerberosKomondor`, add it under Settings → SSH and GPG keys →
   New SSH key, as an **Authentication** key.

5. Check it. It should print `Hi KerberosKomondor!`:

   ```zsh
   ssh -T git@github-komondor
   ```

## ZSH

1. Install [oh-my-zsh](https://ohmyz.sh/#install) without switching into it:

   ```zsh
   RUNZSH=no sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"
   ```

2. `.zshrc` sets `ZSH_THEME="dracula/dracula"`. Install the theme, or zsh errors on launch:

   ```zsh
   git clone https://github.com/dracula/zsh.git ~/.oh-my-zsh/themes/dracula
   ```

3. History filter plugin:

   ```zsh
   git clone https://github.com/MichaelAquilina/zsh-history-filter.git ~/.oh-my-zsh/plugins/zsh-history-filter
   ```

## chezmoi

1. Clone the dotfiles:

   ```zsh
   chezmoi init git@github-komondor:KerberosKomondor/dots.git
   ```

   It asks `class` (`personal` / `work`), `azureDevOpsOrg` (used by the `git cl` alias) and
   `gui` (`true` on desktops). Answers are saved in `~/.config/chezmoi/chezmoi.toml`.
   A `work` class needs the Bitwarden items `jira-api-token`, `atlassian-cloud-id` and
   `azure-api-token`.

2. Apply them, with Bitwarden unlocked in the same shell:

   ```zsh
   chezmoi apply
   ```

   If it asks about overwriting `.zshrc`, answer overwrite.

3. Reload the shell:

   ```zsh
   exec zsh
   ```

## Claude Code

Use the official installer on every OS. It installs to `~/.local/bin/claude` and updates
itself; the Homebrew `claude-code` cask doesn't auto-update and lags behind.

```zsh
curl -fsSL https://claude.ai/install.sh | bash
```

Run `claude` and sign in through the browser.

## Claude config

The `chezmoi-claude` alias arrives with `.zshrc`, but the first `init` needs the full flags:

```zsh
chezmoi --config ~/.config/chezmoi-claude/chezmoi.toml init \
  --source ~/.local/share/chezmoi-claude \
  git@github-komondor:KerberosKomondor/claude-config.git
chezmoi-claude apply
```

`profile` is `home` or `work` (not `personal`).

## AeroSpace

AeroSpace (tiling WM, replaces Hyprland, which doesn't run on macOS) needs
Accessibility permission granted in System Settings → Privacy & Security →
Accessibility; the prompt/list entry can end up hidden behind other windows.
The app launcher (rofi equivalent) and emoji picker are handled natively via
Spotlight (`Cmd+Space`) and Character Viewer (`Ctrl+Cmd+Space`), so no extra
app is needed. See [docs/macos.md](docs/macos.md) for the full window-manager
config, keybindings, and what didn't port over from the Hyprland setup.

## Paru

```zsh
doas pacman -S --needed base-devel
git clone https://aur.archlinux.org/paru.git
cd paru
makepkg -si
```

## nvm

Use the upstream installer, not brew: `.zshrc` loads `~/.nvm/nvm.sh`, and upstream doesn't
support the Homebrew package. This fetches the latest release tag instead of pinning one:

```zsh
curl -o- "https://raw.githubusercontent.com/nvm-sh/nvm/$(curl -fsSL https://api.github.com/repos/nvm-sh/nvm/releases/latest | jq -r .tag_name)/install.sh" | bash
```

## rtk

Custom Claude Code hook tool (Rust Token Killer). Without it installed, the `rtk hook claude`
PreToolUse hook in chezmoi-claude's `settings.json.tmpl` fails on every Bash call.

**macOS**: installed from Homebrew by `packages.yaml` (`rtk`), no cargo needed.

**Linux**: not in any repo, so it's built from source. `cargo` comes from the `rust` package in
`packages.yaml`:

```zsh
cargo install --git https://github.com/rtk-ai/rtk --tag v1.1.0 rtk
```

Pin a release tag (latest:
`git ls-remote --tags --refs https://github.com/rtk-ai/rtk`); without `--tag`, cargo builds
whatever's at HEAD. The trailing `rtk` is required since v1.1.0, because the repo also has an
`rtk-proxy` binary package and cargo refuses to guess. It never updates itself; to update later:

```zsh
cargo install --git https://github.com/rtk-ai/rtk --tag <vX.Y.Z> --force rtk
```

## systemctl

```zsh
systemctl --user enable <services in .config/systemctl/user>
```


## Stupid fucking capslock key

localectl set-x11-keymap us pc105 "" ctrl:nocaps,terminate:ctrl_alt_bksp

### old

This method is pretty annoying
[caps2esc](https://www.ejmastnak.com/tutorials/arch/caps2esc/)

## Teams

install teams pwa through chrome then move the file to ~/.local/share/applications/teams.desktop

## /etc

### Use more cores

MAKEFLAGS="-j $(nproc)" in /etc/makepkg.conf

### Use doas instead of sudo

Edit /etc/paru.conf
