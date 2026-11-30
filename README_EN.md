# PS5 Turbo 0.4.8 — Experimental PS5 / PS4 / Emulator Compatibility Expansion

[简体中文](README.md) | **English**

Turbo can be individually enabled for ×, ○, □, △, L1, R1, L2 and R2. **All turbo button selections are cleared every time the plugin starts.**
The D-pad, L3/R3, PS, Options and touchpad retain normal input. L3+R3 also retains its original in-game functionality. The web interface allows two independently selectable toggle shortcuts: L1+R1+D-pad Down and holding L3+R3 for two seconds. Only the former is enabled by default. A master toggle remains available on the web interface.

The user confirmed that v0.1 turbo for ×, stopping on release and shortcut toggling worked on PS5 firmware 13.60 with WebKit 0.6.1 / y2jb and kstuff lite.
The user subsequently reported that 0.2.6 worked normally, but this applies only to the games tested by the user. **The PS4 and emulator compatibility expansion introduced in 0.3.0 has not yet been tested on a console.** Desktop testing and compilation do not establish compatibility with every game.

## 0.4.8 — Apply Pulse Tuning

The apply cue uses the [Half-Life PS5 DualSense pulse settings](https://github.com/mpereiraesaa/ps5-xash3d-halflife/blob/ff6530cdc38067b1cd210c6aa71c43f66d50a3c6/xash/platform_ps5/in_ps5.c): motor levels 180/235 for 55 ms. Physical feedback still depends on the current game’s controller mode.

## 0.4.7 — Vibration on Applying Turbo

Saving newly enabled turbo buttons gives one short pulse on each active controller once its game receives the settings. Disconnected, intercepted, or paused controllers stay silent, as do failed saves and saves that only remove buttons. Vibration depends on the game’s controller mode and API support. Close the active game before replacing and launching the ELF.

## 0.4.6 — Settings Page Credit

Moves the small `snkwz` credit above the title.

## 0.4.5 — Browser Tab Icon

The settings page now includes a controller favicon.

## 0.4.4 — Settings Page Loading Fix

Fixes truncated settings pages on PS5 by waiting briefly for the connection to become writable and resuming the response.

## 0.4.3 — Three Interface Languages and Save Improvements

The redesigned settings page has a language picker for Simplified Chinese, English, and Japanese. Switching languages preserves the current button selection and unsaved changes. The browser remembers the selected language.

Turbo runs at a fixed rate of 20 presses per second. The page reconnects automatically and retains the current selection if saving fails or times out. The save button becomes available when settings change and prevents duplicate submissions while a save is in progress.

Language switching, reload persistence, saving, and reconnection were verified at mobile viewport sizes in a desktop browser. Console testing is pending.

## 0.4.2 — Simplified Settings Page

The top of the page now displays only the "Plugin running" status line. The introduction and lengthy instructions have been removed, while turbo button selection, toggles, fixed speed, shortcuts and the save button remain. The footer credit is now `snkwz`. Version information remains available in the browser tab title, plugin filename and API. Automatic refresh and takeover behavior are unchanged.

## 0.4.1 — Automatic Takeover and Upgrade Cleanup

When launching a newer ELF, process access and kstuff are checked first. The launcher then requests a graceful shutdown through the STOP marker supported by older versions and waits up to 15 seconds to acquire the same service lock. It does not kill processes by the name `payload.elf`, forcibly terminate unknown PIDs or delete lock files. Concurrent new launchers are serialized by an upgrade lock. For newer versions with version records, the PID and process start time are also checked to prevent misidentification caused by stale records or PID reuse. A verified running version that is equal to or newer than the incoming version will not be displaced. When firmware does not provide process start times, takeover can still proceed using the lock and STOP marker, without relying on unverifiable stale records to block it. A timeout is explicitly logged as a failure, leaving the old process and files intact.

The new web page automatically refreshes when it detects an API version or session change and continues reconnecting after a brief interruption during an upgrade. When upgrading from an older page such as 0.3.1 for the first time, manually refresh once to load the new automatic refresh code.

After successfully starting the web page and default configuration, verified older Turbo ELF files in the same directory are removed only if `/data/pldmgr/payloads/local/ps5-turbo/meta.json` already points to the new file and the new ELF passes identity verification. Other directories, other plugins, newer files, symbolic links and unverifiable files are not removed. Manager metadata is not modified. Select "Replace" when importing a new version to avoid keeping multiple installation entries manually.

Tests passed for real two-process handover, compatibility with older versions without records, concurrent startup exclusion, same-version and downgrade prevention, preservation of the old service on timeout, PID reuse, automatic web refresh and cleanup boundaries. Console takeover still requires real hardware testing.

## 0.4.0 — Fixed 20 Presses per Second and Controller Feedback

Turbo speed is fixed at 20 presses per second (25,000 microseconds each for the press and release phases). The web interface no longer offers other speeds, and the configuration and API reject other values. Every startup clears button selections and defaults to 20 presses per second.

Resuming turbo with a controller shortcut produces two short vibrations (80 ms + 60 ms pause + 80 ms). Pausing turbo produces one longer vibration (180 ms). Feedback applies only to the current controller and occurs once when the shortcut is held. Changing the toggle through the web interface does not actively trigger vibration. A short-lived detached thread sends feedback and issues the stop command even if input is no longer read, without blocking the game's input thread until feedback finishes. Rapid successive toggles are coalesced into the latest state.

The game’s vibration values and modes are recorded, and the plugin attempts to restore the latest known values after feedback. It temporarily switches to mode 2 only when a restorable mode has been captured. If the mode is unknown, it uses the game's existing mode to avoid permanently altering native haptics. Some native PS5 haptic modes may not respond to conventional vibration feedback. Turbo toggling remains functional if API resolution or thread creation fails. The `feedback`/`errors` log entries are for troubleshooting and do not prove that vibration was physically felt. The new threads and callbacks require console validation. Close the game and stop the old plugin before upgrading (shared layout v3).

Tests passed for complete 20 Hz cycles, both vibration patterns, multiple controllers, repeated holding, stopping without further input, thread/API failures, restoration of game vibration, rapid toggling, HTTP saving and all regression tests. Cross-compilation and copied-code independence checks have been completed, but vibration feedback has not yet been verified on real hardware.

## 0.3.3 — 40 Presses per Second

The web interface adds a 40-presses-per-second option, with 12,500 microseconds each for the press and release phases. The default startup speed remains 10 presses per second. A complete one-second cycle of 40 presses/releases and HTTP saving/loading have been tested. Actual in-game trigger rates remain limited by input sampling and game mechanics.

## 0.3.2 — Restore Defaults on Every Startup

At the user's request, after acquiring the single-instance lock and passing startup checks, the service atomically replaces the old settings. Each startup clears turbo button selections and restores 10 presses per second and the default shortcut (L1+R1+D-pad Down only). "Enable Turbo" is on by default, but no buttons are selected, so no turbo input occurs. Refreshing the web page or switching games during the same session preserves current settings; restarting the plugin clears them. Corrupted old configuration files are also rebuilt. Duplicate launches blocked by an existing instance lock do not alter the running instance's configuration. This change does not resolve issues where the web service fails to listen on its port.

## 0.3.1 — Startup and Web Troubleshooting

Fixed an issue where a leftover STOP marker caused a new instance to silently exit before starting the web page. Explicitly launching the ELF clears the leftover marker and continues startup; a running service still responds to a newly created STOP marker by exiting gracefully. Added `/data/ps5-turbo/startup.txt`, which records the version, PID and result of the most recent startup, including reasons for existing-instance lock, process access, kstuff, configuration creation and web startup failures. Web startup failures retain the specific failure stage and system error number. This file records the latest startup result and is not a real-time health monitor.

If the web page cannot be opened, retain and inspect `startup.txt` and `log.txt` to confirm the actual running version, whether the web service successfully started listening and whether a STOP exit was recorded. Tests passed for stale STOP markers, existing-instance locks, kstuff/process access failures, real port conflicts and existing regression tests. Console validation is still pending.

## 0.3.0 — Compatibility Expansion

Added automatic CUSA (PS4) detection while retaining PPSA (PS5), along with detection of common emulator process names and a custom application ID list. Input coverage now includes `scePadReadExt`. The PS4 connection flag is read as a single byte to prevent padding bytes from affecting disconnection detection. The web interface displays the application ID or emulator process name.

The intended coverage is the standard libScePad read paths used by RetroArch, PS1/PS2, PSP, FBNeo and Nintendo Switch (NS) emulators. **This does not establish that every emulator or game works.** See [COMPATIBILITY.md](COMPATIBILITY.md) for detection rules and the test matrix.

## 0.2.6 — Selectable Web Shortcut Toggles

Added two independent checkboxes, allowing either shortcut, both or neither to be enabled. Selections are saved to the existing configuration and retained after restart. Older configurations without `shortcuts` default to the D-pad combination only. The shared memory layout was upgraded to v2; close the game and stop the old plugin before upgrading. Logic, HTTP, persistence, browser saving/refreshing and cross-compilation checks passed. Console testing is pending.

## 0.2.5 — D-pad Combination Toggle

At the user's request, the shortcut was changed to L1+R1+D-pad Down. It toggles immediately and only once when held continuously. L3+R3 long-press detection was removed. Regression tests cover button combinations, continuous holding, repeated sampling, multiple controllers, individual buttons, incomplete combinations and ensuring L3+R3 does not toggle even when held for more than two seconds. Console validation is pending.

## 0.2.4 — Long-Press Shortcut Toggle

At the user's request, the shortcut was changed to holding L3+R3 for two seconds. A short press does not change turbo state, and all L3/R3 inputs remain available to the game. A long press may also trigger an in-game ability. Holding the combination toggles only once; either stick button must be released before another long-press toggle is possible. Tests cover the two-second threshold, short presses, release/reset, continuous holding, multiple controllers, disconnection and system interception. Console validation is pending.

## 0.2.3 — New Controller Shortcut Toggle

L1+R1+touchpad press pauses or resumes turbo on the current controller while preserving the original in-game L3+R3 operation. The web master toggle retains priority. Logic tests cover continuous holding, repeated sampling, independent controller states, non-interception of L3+R3 and web master toggle priority. Console validation is pending.

## 0.2.2 — In-Game Combination Compatibility

Removed the L3+R3 turbo shortcut to preserve the game's combination input. Web toggling, button selection and speed settings remain available. Added regression tests for combinations during turbo press/release phases and individual L3/R3 inputs. Console validation is pending.

## 0.2.1 — Game Switching Fix

Console logs showed that an old process could remain visible when switching games even though its shared memory was no longer readable.
In 0.2.0, a restoration failure caused the entire service to exit, resulting in `Failed to fetch` when subsequently saving through the web interface.
In 0.2.1, the web page and configuration saving remain available after a restoration or heartbeat failure. Attachment is suspended until the old process exits, after which the new game is detected. If the service keeps waiting, close the old game completely.
Also fixed an issue where the unload path continued reading memory after freeing it.
Service-loop tests simulating exit races, memory checks and cross-compilation passed. Recovery when switching games still requires console validation.

## Upgrading and Usage

1. Save your progress and close the game.
2. Import `ps5-turbo-v0.4.8.elf` into Payload Manager, choose "Replace" for the same plugin entry and launch the new version.
   The new version automatically requests the old service to exit and takes over, without requiring a manually created STOP marker. A normal upgrade does not require restarting the PS5.
   If the old version does not exit within 15 seconds, takeover is aborted and the reason is recorded in `startup.txt`. The old version is not forcibly terminated.
   Manually refresh the old web page once after upgrading for the first time. Subsequent version changes are handled by automatic refresh on the new page.
3. Connect your phone and PS5 to the same local network and enter the following address in your phone's browser:

   **`http://YOUR_PS5_LAN_IP:6081`**

   For example, if your console IP is `192.168.1.50`, use `http://192.168.1.50:6081`.
   Use the LAN IP shown in the console network settings or Payload Manager, not `127.0.0.1`.
4. Select the buttons you want to use with turbo, select the speed, keep "Enable Turbo" on and click "Save and Apply". If no buttons are selected, all buttons retain normal input.
5. Launch a PS5 game. Once the page indicates "Game connected", hold a selected button to activate turbo and release it to stop. Unselected buttons retain normal input.
   You can also open the page on your phone while playing and change settings; saved changes take effect immediately.
6. Under "Controller Shortcuts", select the desired combinations and click "Save and Apply":
   - L1+R1+D-pad Down: Press once to pause and again to resume. The complete combination is intercepted; incomplete combinations are processed normally.
   - Hold L3+R3 for two seconds: Hold for two seconds to toggle, then release before toggling again. Input is still passed to the game and may also trigger an ability.
   Both shortcuts can be enabled or disabled together. Unselected combinations do not toggle the plugin. Disabling L3+R3 is recommended when playing Dynasty Warriors.
   Controller shortcuts produce two vibrations when resuming turbo and one when pausing it. Feedback depends on the game mode and API support. Changing shortcut selections clears the current controller's temporary pause. Shortcuts cannot override the web "Enable Turbo" toggle when it is off. Selections are retained only for the current plugin session; defaults are restored on the next startup.

The current version uses a fixed rate of 20 presses per second. Actual rates depend on game input sampling and internal mechanics. All eight buttons share this speed.
Settings are written to the console when saved. Refreshing the page or switching games during the current session preserves button selections and speed. Restarting the plugin restores defaults.

## Disabled by Default and Legacy Configuration

The new version uses `/data/ps5-turbo/settings-v2.txt` and **does not inherit the older version's default turbo setting for ×**.
The old `settings.txt` remains in place as a backup and is not used by the new configuration.
The configuration is rebuilt on every successful plugin startup as follows:

```ini
enabled=1
mask=0x0000
half_us=25000
shortcuts=1
```

`enabled=1` allows turbo on selected buttons; `mask=0` means no buttons are selected, so no turbo input occurs.
The next startup clears saved button selections and restores the fixed speed and default shortcut above.

## Manual Configuration and Troubleshooting

The web interface uses port 6081, not the Payload Manager web port. If the page cannot be opened, check `/data/ps5-turbo/log.txt` for `settings page` or `settings page unavailable`.
If the web service fails to start, the configuration file can still be edited using an existing file manager. It is reloaded once per second.
The file must contain `enabled`, `mask` and `half_us`. Missing or invalid values pause turbo.

| Button | mask |
|---|---|
| × / ○ / □ / △ | 0x4000 / 0x2000 / 0x8000 / 0x1000 |
| L1 / R1 | 0x400 / 0x800 |
| L2 / R2 | 0x100 / 0x200 |
| All off / All eight on | 0x0000 / 0xFF00 |

Combine multiple buttons using bitwise OR; for example, × and □ are `0xC000`. `half_us` is the duration in microseconds of each press/release phase. It is currently fixed at `25000`, and other values are rejected.
`shortcuts=0` disables both shortcuts, `1` enables only the D-pad combination, `2` enables only the L3+R3 long press, and `3` enables both. Older configurations without this field are treated as `1`.

`enabled=0` pauses all turbo input. Saving through the web interface is recommended; file writes use a temporary file followed by a rename.

If turbo does not work, retain the logs for troubleshooting and look for `attached to PPSA...`, `reads`, `changed` and `attach failed`.
Do not run two versions of the service against the same game simultaneously or test alongside another input-remapping payload.

## Stopping and Removing the Plugin

Create an empty file at `/data/ps5-turbo/STOP` using a file manager. When detected, the service disables turbo, attempts to restore the game's input calls and exits.
Alternatively, send SIGTERM to a verified process PID. Do not terminate a process solely by the name `payload.elf`, as other payloads may use the same name.
After closing the game, remove the ELF. No automatic loading is registered. Restarting the console also clears the service.
If the log reports a restoration failure, close the game. Do not repeatedly load the service in an attempt to overwrite it.

## Scope and Limitations

- Automatically detects PPSA/CUSA applications with `eboot.bin` and listed emulator processes. For other homebrew applications, add their actual IDs to `/data/ps5-turbo/targets.txt`. No injection occurs when multiple candidates are present, and ShellUI is not modified.
- PPSA filtering is a detection rule, not proof that an application is a retail game. Homebrew applications may also use PPSA IDs.
- Covers recognizable imported calls to `scePadReadState`, `scePadReadStateExt`, `scePadRead` and `scePadReadExt`.
  Other APIs, direct calls, delayed-load modules or special input paths may not work. Universal game compatibility is not claimed.
- PS4 and emulator compatibility is currently experimental. Direct HID access, private input APIs, unrecognized sampling layouts and undetected processes are not automatically supported. The system menu itself is not hooked. Game focus loss relies on the system-provided intercept flag and still requires real hardware testing.
- Turbo state is maintained independently for multiple controllers, supporting up to eight handles. Inputs pass through unchanged when this limit is exceeded or concurrent contention occurs.
- Do not test simultaneously with AnyPad or other remapping/input hooks. Input-chain conflicts have not been validated.
- If the service heartbeat is lost, the stub stops modifying data after a certain number of reads. This is not a failover mechanism timed in actual seconds.
- After stopping, the code mapping temporarily remains inside the game to prevent executing threads from accessing freed code. The system releases it when the game closes.
- Sleep, resume, USB/Bluetooth switching and stability of the new version on firmware 13.60 still require real hardware testing.

## Building and Testing

Uses the official ps5-payload-dev SDK v0.42. The downloaded package is verified using SHA-256.
Dependencies include Python 3, Node.js 18+ (for web script tests), make, and Clang and LLD with PS5/ELF support. On a standard macOS environment, install LLVM according to the SDK documentation and configure `LLVM_CONFIG`.

```sh
tools/setup-deps.sh
make test
make
```

The build produces `payload/ps5-turbo-v<version>.elf` for distribution and `payload/ps5-turbo.elf` for compatibility. Retain the distribution filename so Payload Manager can identify the version. Version information is centrally managed in `payload/version.h`. `make` verifies that code blocks copied into the game have no external relocations and that all entry points are within the copied range.
Logic tests cover turbo phases, repeated timestamps, button release, independent multi-controller and multi-button states, toggling, heartbeat-loss protection, analog trigger values, disconnection, system interception, restoration, API errors and batch-read boundaries.
HTTP tests cover page loading over real sockets, default disabled button selections, saving/persisting all eight buttons, clearing all selections, rejecting invalid requests and slow-connection timeouts.
Browser tests cover selecting R1, saving, retaining the selection after refresh and clearing all selections.
These desktop tests do not establish that the new version's console-side hooks, web networking or compatibility with all games work successfully.

## Credits and License

Based on modifications to the process discovery, import lookup, kstuff bridge and injection backend of [jmelovich/ps5-gyroaim](https://github.com/jmelovich/ps5-gyroaim), commit `3c62ed7041cdc6e113a1c6fcd523b3a1c146ea58`.
The upstream project reports real hardware testing on firmware 13.20; this cannot be treated as validation on 13.60 for this project.
This fork removes gyro aiming, the native control panel and the original web portal, and adds eight-button turbo, an independent new settings page, configuration, an exit marker and associated tests.
GPL-3.0-or-later is retained. See LICENSE and THIRD_PARTY_NOTICES.md for details.
