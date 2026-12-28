---
name: electron-appimage-rebuild-restart
description: When rebuilding and restarting a patched Electron AppImage over SSH, replace the image, clear orphaned app processes, and prove a fresh boot.
---

# Electron AppImage rebuild and restart

Goal: replace a running Electron AppImage with a patched build and prove that the new image — not an older orphaned instance — is the one running. Success means the embedded files match the source, every process belonging to the old instance is gone, a new PID runs from the target image path, and a fresh boot marker or health check appears.

## Build and inspect

1. Syntax-check the patch first, e.g. `node --check` for injected JavaScript, and commit only the intended source file. Keep pre-existing modified or untracked files out of the commit.
2. Run the project's own build script. Extract the resulting AppImage into a temporary directory owned by this run and verify:
   - the patched asset is present and `cmp`-identical to the source,
   - updater metadata points at the intended owner/repo,
   - expected marker strings from the new logic are present in the embedded file.
   Remove only the temporary directory created for this check.
3. Treat an AppImage offset/readability check as necessary but not sufficient proof that the GUI will start.

## Restart without leaving the old instance behind

1. Identify the old instance by its actual process tree, not just the AppImage filename. Electron children may run from a mount directory and sidecars may have different command lines; a pattern supplied for the *previous* app version may not match the current one. In particular, matching is case-sensitive.
2. A restart requires stopping the old instance. If a "do not kill" pattern also matches the running target, stop and resolve that contradiction explicitly instead of starting a second copy and calling it a restart.
3. Send SIGTERM to the main process and all of its renderer, utility and sidecar children, excluding the current SSH/shell ancestor chain and unrelated applications. Wait about 20 seconds, then SIGKILL only the remaining processes belonging to that instance. Verify the process list again; terminating only the main PID can leave children alive.
4. Keep the selector pattern out of the remote shell's own command line. pgrep -f and kill also match the wrapper carrying this command; when the request text or a filename is part of that argv, the pattern kills the calling SSH session mid-restart (exit 255) and leaves the app half stopped. Copy a small script to the target host and run it there so the invoking argv is only the script path, and skip lines whose command is bash -c, sh -c, sshd: or ssh -. Then re-check the process list over a fresh connection.
5. Expect launcher and Electron tree to differ: stopping the AppImage PID alone leaves the processes under /tmp/.mount_* (main, zygotes, renderer, sidecars) alive and holding the instance. Collect by the mount path seen in the current process list, not by the AppImage filename.
4. Check for a stale single-instance lock/socket if the new launch produces no process or no boot marker. Old children can keep the previous instance effectively alive while the new launcher exits silently.
5. Launch with the user's graphical session environment (`DISPLAY`, `XAUTHORITY`, `WAYLAND_DISPLAY`, `DBUS_SESSION_BUS_ADDRESS`, `XDG_RUNTIME_DIR`) via `setsid`/`nohup`, detached from the SSH session.

## Prove the new build is serving

- Poll for a new boot marker for up to roughly 30 seconds; record the old log line count or start timestamp so a previous boot cannot be mistaken for the new one.
- Confirm the surviving PID's command line points at the target AppImage path. A launcher PID alone is not proof; AppImage/Electron setups can exec or spawn a different PID.
- Check the helper/health endpoint and the application log. A service-specific error such as `missing_session` can prove the helper is up, but a missing boot marker means the restart failed.
## Verify UI-only fixes in the renderer

For a UI-only fix, a fresh boot proves only that the new image loaded. When the fix depends on layout, selectors, or the visible state:

1. Restart once with `--remote-debugging-port=<port>` appended to the AppImage command. Read `/json/version` and `/json` to find the page target and its `webSocketDebuggerUrl`; keep the port on loopback.
2. Use `Runtime.evaluate` with `returnByValue` for a small read-only DOM probe. Measure the actual anchor element, container bounds, and resulting position; verify the relevant model or screen state instead of inferring it from helper data.
3. Use those measurements to adjust the patch, rebuild, and verify again. A coordinate calculation alone is not proof: require the renderer's actual state to match the expected value.
4. When finished, restart without the debug flag and confirm the port is closed, then repeat the normal boot and health checks. State clearly which visual result was and was not verified.

## Theme regressions across AppImage mounts

When a rebuilt or restarted AppImage comes up light although the desktop is dark, do not assume the new base image changed the theme. Compare source-image hashes or extracted assets first, then inspect the renderer's theme state:

- AppImage mount paths can change web-storage scope, so a theme value written in one run may be back to its default after the next launch. Verify the setting again after a second restart before claiming persistence.
- `GTK_THEME` and copied desktop session variables do not necessarily change Electron's `prefers-color-scheme`. Measure `matchMedia("(prefers-color-scheme: dark)").matches`, the root theme attribute/color scheme, and the actual background color instead of reasoning from the desktop setting.
- If the user wants dark regardless of the OS setting, test the launch flag `--force-dark-mode`. Success means the renderer reports a dark color scheme and the root theme/background is dark; the app's own theme-mode value may remain `system`.
- Persist that flag in the launcher the user actually invokes (desktop entry or start script), not only in the SSH start command. Restart without the debug port and confirm the normal boot/health checks; if the user wants OS-following behavior, leave the flag out and report the unresolved system-theme detection instead.
