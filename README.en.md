<p align="right"><a href="README.md">中文</a> &nbsp;·&nbsp; <b>English</b> &nbsp;·&nbsp; <a href="README.ko.md">한국어</a></p>

<a href="https://j0912hq7-labs.github.io/RustWindows11/en.html#desktop-os"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/alloy.png"><img width="100%" src="docs/readme/alloy.webp" alt="RustWindows11 · Windows 11 IoT Enterprise · 29716.1001 · Arke + Argus"></picture></a>

<h1 align="center">The Windows desktop, rewritten in Rust</h1>

<p align="center">RustWindows11 converts a Windows Server preview into a Windows client. Arke runs the desktop, taskbar, Start menu and file manager. Argus runs Task Manager. The kernel, drivers, Win32 and Settings come from Windows.</p>

<p align="center"><a href="https://j0912hq7-labs.github.io/RustWindows11/en.html#desktop-os"><b>Try the Web OS</b></a> &nbsp;·&nbsp; <a href="#install"><b>Download the SV09 ISO</b></a> &nbsp;·&nbsp; <a href="#build"><b>Get the source</b></a></p>

<p align="center"><a href="#web">Web OS guide</a> &nbsp;·&nbsp; <a href="#architecture">System layers</a> &nbsp;·&nbsp; <a href="#footage">Recordings</a> &nbsp;·&nbsp; <a href="CHANGES.en.md">Changelog</a> &nbsp;·&nbsp; <a href="https://j0912hq7-labs.github.io/RustWindows11/en.html">Project website</a></p>
<p align="center"><a href="#safe">Before going online</a> &nbsp;·&nbsp; <a href="#getlogs">Diagnostics</a> &nbsp;·&nbsp; <a href="#report">Feedback &amp; contact</a> &nbsp;·&nbsp; <a href="#license">Copyright &amp; licences</a></p>

<a id="testing"></a>

**Testing status.** SV09 has only been used on the author’s own physical PC so far. It still needs extensive testing on other hardware. Back up before installing and stay offline until you complete the [four setup steps](#safe). Please [share your results](#report).

<a id="web"></a>

## Try it in your browser

<p align="center"><a href="https://j0912hq7-labs.github.io/RustWindows11/en.html#desktop-os"><img width="846" src="docs/readme/anterior-webos-en.svg" alt="Web OS controls. Press slash to search, drag windows to opposite edges and end the shell in Task Manager to simulate recovery."></a></p>

1. **Search.** Open the [Web OS](https://j0912hq7-labs.github.io/RustWindows11/en.html#desktop-os) and press <kbd>/</kbd> to find an app or command.
2. **Snap windows.** Open two apps and drag their title bars to opposite edges, or choose a side-by-side layout from Window layouts. This requires a wide enough window.
3. **Simulate shell recovery.** End `explorer.exe` in the web Task Manager and watch the desktop return with app windows still open.
4. **Virtual desktops.** Press <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>W</kbd> to create or switch desktops. Move a window from its title bar menu. Closing a desktop moves its windows to another desktop. Hover over a taskbar icon to preview, minimize or close a window.

On the [project homepage](https://j0912hq7-labs.github.io/RustWindows11/en.html), the metal draws toward the pointer and stretches into strands. Drag it to split it, then release to let it merge again. Try Obsidian, Titanium, Palladium and Iridium.

<a id="architecture"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/how-en-dark.svg"><img width="846" src="docs/readme/how-en-light.svg" alt="How it is built"></picture></h2>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/layers-en-dark.svg"><img width="100%" src="docs/readme/layers-en-light.svg" alt="System layers: a Rust desktop on top, Windows underneath"></picture></p>

SV09 connects its Rust programs to the Windows shell and Task Manager entry points.

- **Desktop, taskbar, Start menu, file manager**: Arke, in the place of explorer.exe.
- **Task Manager**: Argus, in the place of Taskmgr.exe.
- **Still Microsoft's**: the kernel, drivers, Win32, Settings and Control Panel. This repo contains no Microsoft source code.

<a id="footage"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/shots-en-dark.svg"><img width="846" src="docs/readme/shots-en-light.svg" alt="Real footage"></picture></h2>

These recordings show SV09 running Start, window switching, the file manager, Task Manager, shell recovery and the firewall.

| Recording | What it shows |
| --- | --- |
| [Start menu](docs/readme/demo-start.webp) | Tap Win to open Start, then type to search |
| [Window switching](docs/readme/demo-switch.webp) | See live previews with Alt+Tab or Win+Tab |
| [File manager](docs/readme/demo-files.webp) | Switch tabs and drag a file to the desktop |
| [Task Manager](docs/readme/demo-tasks.webp) | See processes and performance |
| [Shell recovery](docs/readme/demo-recover.webp) | End the desktop process and watch it return in about a second |
| [Firewall](docs/readme/demo-firewall.webp) | Turn on the firewall with one command |

[Desktop reel](docs/readme/hero.webp) · [Desktop still](docs/readme/hero-still.webp)

<p align="center"><a href="https://j0912hq7-labs.github.io/RustWindows11/en.html#gallery"><b>Watch the full demo</b></a> &nbsp;·&nbsp; <a href="https://j0912hq7-labs.github.io/RustWindows11/en.html#desktop-os"><b>Try the Interactive Web OS</b></a></p>

<a id="changes"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/better-en-dark.svg"><img width="846" src="docs/readme/better-en-light.svg" alt="What got better"></picture></h2>

- **Shell recovery**\
  Kill the desktop process and the taskbar and icons are back in about a second. Your open windows stay open.
- **Keyboard and mouse**\
  Tap Win to open Start and just type to search. Alt+Tab and Win+Tab show live previews, files drag to the desktop, and the volume keys work.
- **Connectivity and WSL**\
  Files copy both ways with a phone, the network, sound and Bluetooth panels open, and WSL can be turned on offline. Phone and Bluetooth were tested with virtual devices.
- **Quick to install**\
  In our test setup, a full install from a USB drive took 6 min 41 s, counted from the click on Next. The only question is which disk to use.
- **Upstream work merged in**\
  1,291 upstream commits merged into Arke, 302 into Argus.
- **Bundled components**\
  No Edge browser, no mail app, no automatic updates interrupting you. You decide what goes on it. WebView2 stays, because apps need it to show web content.

<p align="center"><a href="CHANGES.en.md"><b>The ten big problems and 26 fixes, one by one</b></a></p>

<a id="install"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/install-en-dark.svg"><img width="846" src="docs/readme/install-en-light.svg" alt="Download and install"></picture></h2>

**SV09 · 29716.1001 · x64 UEFI · Simplified Chinese**

**Download all four files**

<a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/S2C-29716.1001-SV09-x64-zh-CN.iso.001"><b>ISO 001</b></a> &nbsp;·&nbsp; <a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/S2C-29716.1001-SV09-x64-zh-CN.iso.002"><b>ISO 002</b></a> &nbsp;·&nbsp; <a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/S2C-29716.1001-SV09-x64-zh-CN.iso.003"><b>ISO 003</b></a> &nbsp;·&nbsp; <a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/Join-SV09.cmd"><b>Join-SV09.cmd</b></a>

1. **Prepare the parts and joiner**\
   Three ISO parts and the joiner. Keep the filenames and put them in one NTFS or exFAT folder. Leave at least 5 GB free afterwards.
2. **Double-click Join-SV09.cmd**\
   It checks the parts, joins them and verifies the final SHA-256. Wait for Verified ISO. If you see ERROR, follow the message in the window. It needs no admin rights.
3. **Boot from the ISO and pick a disk**\
   Back up first, and unplug USB drives you do not need. **Go offline too**: unplug the network cable, stay off Wi-Fi, and disconnect the network adapter in a virtual machine, until the [four steps](#safe) are done. Two ways, your choice.
   - **Virtual machine**: create an x64 UEFI machine, mount the ISO and boot from the disc.
   - **PC**: format an 8 to 32 GB USB drive as FAT32, which erases it. Double-click the ISO to open it, select everything and copy it to the drive. Restart and choose that drive in the boot menu.

The joined ISO is 4,939,122,688 bytes

```text
05a42d59ff67f789d8deb937c1260c5625d4cae80969e6d5eb64a5f5ab7437e3
```

[Checksums](https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/SHA256SUMS-ISO.txt)

### Know before you install

1. This preview expires on November 1, 2027, and that cannot be removed.
2. Activation depends on your own licence. The image contains no activation tool.
3. You choose the disk and partition yourself. Nothing is formatted silently. Dual boot has not been tried. If your SSD is not in the list, choose “Load driver” (“加载驱动程序”) and add Intel’s VMD driver, or turn VMD off in the BIOS.
4. For physical PC coverage, see the [testing status](#testing).
5. A PC that has revoked Microsoft’s 2011 boot certificate will refuse to start this disc. You would have to turn off Secure Boot in the firmware first, which lowers its protection.
6. Do not “repair” it with `DISM /RestoreHealth` or a repair install. They may bring back Microsoft’s own shell. `sfc /scannow` always reports files it cannot fix, so it cannot tell you whether the system is damaged. Installing system updates has not been tested.
7. Nine of the [ten big problems](NOTES.en.md#ten) passed testing. The expiry date is the one that cannot be removed. The blue screen was never reproduced; only its possible triggers were removed. No real Wi-Fi card has been tested.

[Other known limits](CHANGES.en.md#limits)

<a id="safe"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/safe-en-dark.svg"><img width="846" src="docs/readme/safe-en-light.svg" alt="Four steps before you go online"></picture></h2>

After setup, Windows signs in to Administrator with a blank password. The firewall and UAC are off by default, and there is no built-in antivirus. **Stay offline**, open Command Prompt as administrator and run these commands in order.

> [!IMPORTANT]
> There is no browser in the system. Open this page on your phone first, or save the commands to a USB drive.

1. **Set a password**. Press Enter, then type the new password twice. Nothing appears on the screen as you type. If the password is longer than 14 characters, it asks once more: press Y.

   ```bat
   net user Administrator *
   ```

2. **Turn off auto sign-in**

   ```bat
   reg add "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon" /v AutoAdminLogon /t REG_SZ /d 0 /f
   ```

3. **Turn on the firewall**

   ```bat
   netsh advfirewall set allprofiles state on
   ```

4. **Turn on UAC**, then restart

   ```bat
   reg add HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System /v EnableLUA /t REG_DWORD /d 1 /f
   reg add HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System /v EnableVirtualization /t REG_DWORD /d 1 /f
   sc.exe config luafv start= auto
   ```

After the restart, programs that need admin rights ask first, even for the built-in Administrator.

Pick and install an antivirus of your own.

**Install your first browser**

Once you are online, run this in the terminal. In our test it installed Firefox 162.0.2. Microsoft Store works too: it installed Opera.

```bat
winget install Mozilla.Firefox -s winget
```

To check the installation, right-click [SV09-SelfCheck.cmd](https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/SV09-SelfCheck.cmd) and run it as administrator. It only reads, and its output is in Chinese. If you run it after the four steps, two lines say “不对” (differs). That is the UAC you just turned on, not a fault.

<a id="build"></a>

## Build Arke and Argus

Start with the [Arke source](source/Arke/workspace-explorer) and the [Argus source](source/Argus/argus-26100). Arke handles the desktop, Start menu, taskbar and file manager. Argus handles Task Manager. The source, shared libraries and full patches against upstream correspond to the programs in the SV09 image.

<p align="center"><a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/S2C-29716.1001-SV09-Sources.zip"><b>Source ZIP, 39.3 MB</b></a> &nbsp;·&nbsp; <a href="source/BUILD.md#en">How to build</a> &nbsp;·&nbsp; <a href="source/Image/README.md#en">How the image was made</a> &nbsp;·&nbsp; <a href="source/UPSTREAM.md">Upstream commits</a></p>

Keep the source under a short local path. Use Rust and Cargo 1.100.0 (`x86_64-pc-windows-gnu` with its bundled `rust-lld.exe`) and MinGW-w64 (WinLibs, GCC 16.2.0, msvcrt, r3). Add `mingw64\bin` to PATH. The 32-bit forwarders also need the matching `i686-pc-windows-msvc` standard library. The first build downloads dependencies. Open PowerShell 7, go to the source directory that contains `tools` (`source` in this repository), and run the following commands.

```powershell
.\tools\Build-SV09.ps1 -Program Arke
.\tools\Build-SV09.ps1 -Program Argus
.\tools\Build-SV09.ps1 -Program Forwarders
```

The script builds the programs without installing them or replacing system files. Try them in a virtual machine first. To make your own installation image, supply your own Windows base image, client installation media and imaging tools. `source/Image` documents how SV09 was made and includes answer files and checksums. The source package does not include Microsoft’s installation files and does not provide a one-click build of the release ISO.

<a id="getlogs"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/logs-en-dark.svg"><img width="846" src="docs/readme/logs-en-light.svg" alt="When it fails, record it first"></picture></h2>

If WSL, Wi-Fi, Bluetooth or audio fails, start recording before you reproduce the issue.

1. **Start recording**\
   Put the script in a local folder that no cloud drive syncs and double-click it. It asks for admin rights. If you decline, it still records part of it.
2. **Make it fail again**\
   Wait until “正在记录” (recording) appears. Reproduce the problem and leave the error on screen for a few seconds.
3. **Press Q to stop**\
   Wait until the ZIP is verified before you shut down or restart. The ZIP line shows where it was saved.

> [!WARNING]
> **Keep the full ZIP to yourself.**\
> The logs can contain accounts, paths, devices and network identifiers. Do not post `SV09_Log_*.zip`, raw events or `.partial` files.

**[Download SV09-GetLogs.cmd](https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/SV09-GetLogs.cmd)** · [Read the script](SV09-GetLogs.cmd) · Windows PowerShell 5.1 · 51.46 KiB

```text
e7cc37b4a9e3090b70d7c01adc7515809218ac06bbb89d2d13fb5c6a7cc5f752
```

<a id="report"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/report-en-dark.svg"><img width="846" src="docs/readme/report-en-light.svg" alt="Tell me what broke"></picture></h2>

Double-click `Collect-SV09.cmd` and press Y to save `S2C-Logs-*.log` and a ZIP with the same name to the desktop. In your issue, include the time of the failure, your hardware, what you expected and the steps to reproduce it. If you want to attach a log, review the `.log`, remove private information and attach only the reviewed `.log`. Attachments are public. Results from physical PCs are especially welcome. You can also reach me on WeChat.

<p align="center"><a href="https://github.com/j0912hq7-Labs/RustWindows11/issues/new?template=en.yml"><b>Write a report</b></a> &nbsp;·&nbsp; <a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/Collect-SV09.cmd">Collect-SV09.cmd</a> &nbsp;·&nbsp; <a href="NOTES.en.md">Technical notes and the ten big problems</a> &nbsp;·&nbsp; <a href="https://j0912hq7-labs.github.io/RustWindows11/en.html#contact">WeChat</a></p>

<a id="license"></a>

## Copyright and licences

Thanks to <a href="https://github.com/Koimsurai/Arke">Koimsurai</a>, <a href="https://github.com/Ray-lea/Argus">Ray-lea</a>, the WinRust contributors (<a href="https://github.com/Lemxy/WinRust">Lemxy</a>, <a href="https://github.com/HuhDept/WinRust">HuhDept</a>) and <a href="https://github.com/gelenmedya/rustyfiles">gelenmedya</a>. Arke is AGPL-3.0-only, Argus is AGPL-3.0-or-later, and code taken from WinRust and rustyfiles stays under MIT. This is an independent community project. Microsoft and the upstream authors did not take part in it and do not endorse it. <a href="NOTICE.md">Copyright and licences</a>
