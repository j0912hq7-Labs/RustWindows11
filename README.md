<p align="right"><b>中文</b> &nbsp;·&nbsp; <a href="README.en.md">English</a> &nbsp;·&nbsp; <a href="README.ko.md">한국어</a></p>

<a href="https://j0912hq7-labs.github.io/RustWindows11/a/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/alloy.png"><img width="100%" src="docs/readme/alloy.webp" alt="RustWindows11 · Windows 11 IoT Enterprise · 29716.1001 · Arke + Argus"></picture></a>

<h1 align="center">用 Rust 重写 Windows 桌面</h1>

<p align="center">RustWindows11 从 Windows Server 预览版转制而来。Arke 重写桌面、任务栏、开始菜单和文件管理器，Argus 重写任务管理器。内核、驱动、Win32 和系统设置沿用 Windows。</p>

<p align="center"><a href="https://j0912hq7-labs.github.io/RustWindows11/a/"><b>打开 SV09 网页桌面 ↗</b></a> &nbsp;·&nbsp; <a href="#install"><b>下载 SV09 ISO</b></a> &nbsp;·&nbsp; <a href="#build"><b>获取源码</b></a></p>

<p align="center"><a href="#web">桌面操作</a> &nbsp;·&nbsp; <a href="#architecture">系统分层</a> &nbsp;·&nbsp; <a href="#footage">实拍</a> &nbsp;·&nbsp; <a href="CHANGES.md">更新记录</a> &nbsp;·&nbsp; <a href="https://j0912hq7-labs.github.io/RustWindows11/">项目官网</a> &nbsp;·&nbsp; <a href="https://j0912hq7-labs.github.io/j0912hq7-Labs/">作者项目</a></p>
<p align="center"><a href="#safe">联网前四步</a> &nbsp;·&nbsp; <a href="#getlogs">诊断</a> &nbsp;·&nbsp; <a href="#report">反馈与联络</a> &nbsp;·&nbsp; <a href="#license">版权与许可</a></p>

<a id="testing"></a>

**测试状态**　SV09 目前只在作者自己的电脑上使用过，仍需在更多机型上做大量测试。安装请先备份，并保持离线直到完成[联网前四步](#safe)。欢迎[分享使用结果](#report)。

<a id="web"></a>

## 在浏览器里操作 SV09 桌面

开始菜单的双栏布局、Arke 的收藏区与纵向标签、Argus 的进程与性能视图，都参照 SV09 源码和虚拟机实录重做。

<p align="center"><a href="https://j0912hq7-labs.github.io/RustWindows11/a/"><img width="846" src="docs/readme/sv09-desk.webp" alt="SV09 网页桌面预览，展示 Arke 文件管理器和液态金属壁纸。"></a><br><a href="https://j0912hq7-labs.github.io/RustWindows11/a/"><sub>SV09 网页桌面截图 · 点击进入体验</sub></a></p>

<p align="center"><img width="846" src="docs/readme/anterior-webos-zh.svg" alt="桌面右键 · 排列图标、建文件夹. 框选与多选 · 拖过图标或按 Ctrl 加选. 拖放文件 · 拖到桌面或文件夹. 液态壁纸 · 拖窗拉丝，松手回流"></p>

1. **右键桌面。** 右键单击空白处，试试刷新、排列图标或新建文件夹。
2. **框选和多选。** 从桌面空白处拖出选框。按住 <kbd>Ctrl</kbd> 点选或取消单项。在 Arke 里按住 <kbd>Shift</kbd> 点选连续范围。
3. **移动文件。** 打开 Arke，把选中的演示文件拖到桌面、文件夹或回收站。
4. **拖动窗口。** 按住标题栏移动窗口。金属会吸附在窗口边缘并拉出细丝，松手后回流到壁纸中。

演示文件和操作只在当前网页会话的内存中保留。拖入电脑上的文件时，页面只记录文件名和大小，不读取内容，也不会上传。这里的交互独立于 SV09 镜像。

<details>
<summary>窗口布局、虚拟桌面和桌面自愈</summary>

- 把窗口拖到屏幕边缘，或从窗口布局菜单选并排布局。并排操作需要足够宽的屏幕。
- 按 <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>W</kbd> 开启虚拟桌面。用窗口标题栏上的菜单移动窗口。悬停在任务栏图标上可以预览窗口。
- 用 Argus 结束模拟的 `explorer.exe`，观察桌面恢复，已开的应用窗口仍在。
- [项目官网](https://j0912hq7-labs.github.io/RustWindows11/)的首屏金属也可以用鼠标吸附、拉开和融合。按 <kbd>/</kbd> 可在官网搜索应用或命令。

</details>

<a id="architecture"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/how-zh-dark.svg"><img width="846" src="docs/readme/how-zh-light.svg" alt="怎么做到的"></picture></h2>

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/layers-zh-dark.svg"><img width="100%" src="docs/readme/layers-zh-light.svg" alt="系统分层：上面是 Rust 写的桌面，下面仍是 Windows"></picture></p>

SV09 把 Rust 程序接到 Windows 的外壳与任务管理器入口。

- **桌面、任务栏、开始菜单、文件管理器**：Arke，接在 explorer.exe 的位置。
- **任务管理器**：Argus，接在 Taskmgr.exe 的位置。
- **仍是微软的**：内核、驱动、Win32、设置和控制面板。这个仓库里没有微软的源码。

<a id="footage"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/shots-zh-dark.svg"><img width="846" src="docs/readme/shots-zh-light.svg" alt="实拍"></picture></h2>

以下为 SV09 实拍，涵盖开始菜单、窗口切换、文件管理器、任务管理器、桌面恢复和防火墙。

| 录屏 | 演示操作 |
| --- | --- |
| [开始菜单](docs/readme/demo-start.webp) | 单按 Win 键打开，直接输入搜索 |
| [窗口切换](docs/readme/demo-switch.webp) | 用 Alt+Tab 或 Win+Tab 看实时缩略图 |
| [文件管理器](docs/readme/demo-files.webp) | 切换标签页，把文件拖到桌面 |
| [任务管理器](docs/readme/demo-tasks.webp) | 查看进程与性能 |
| [桌面自愈](docs/readme/demo-recover.webp) | 结束桌面进程，观察约一秒后恢复 |
| [防火墙](docs/readme/demo-firewall.webp) | 用一条命令打开防火墙 |

[桌面主录屏](docs/readme/hero.webp) · [桌面静帧](docs/readme/hero-still.webp)

<p align="center"><a href="https://j0912hq7-labs.github.io/RustWindows11/#gallery"><b>看完整实拍演示</b></a> &nbsp;·&nbsp; <a href="https://j0912hq7-labs.github.io/RustWindows11/a/"><b>在网页端直接体验交互系统</b></a></p>

<a id="changes"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/better-zh-dark.svg"><img width="846" src="docs/readme/better-zh-light.svg" alt="好在哪里"></picture></h2>

- **桌面自愈**\
  桌面程序被强行结束，约一秒后任务栏和图标自己回来，开着的窗口还在。
- **键盘与鼠标**\
  单按 Win 键就开菜单，直接打字就搜。Alt+Tab 和 Win+Tab 有实时缩略图，文件能拖到桌面，音量键也管用。
- **连接与 WSL**\
  手机能双向复制文件，网络、声音、蓝牙的面板都能打开，WSL 不联网也能启用。手机和蓝牙是用虚拟设备测的。
- **装得快**\
  在测试环境里，从 U 盘完整安装用了 6 分 41 秒，从点“下一步”算起。中间只要你选一次磁盘。
- **并入了上游更新**\
  Arke 并入 1291 个上游提交，Argus 并入 302 个。
- **内置组件**\
  没有 Edge 浏览器，没有邮件程序，也没有自动更新来打断你。装什么由你决定。应用显示网页要用的 WebView2 保留着。

<p align="center"><a href="CHANGES.md"><b>十大问题和 26 类修复，逐条看</b></a></p>

<a id="install"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/install-zh-dark.svg"><img width="846" src="docs/readme/install-zh-light.svg" alt="下载和安装"></picture></h2>

**SV09 · 29716.1001 · x64 UEFI · 简体中文**

**分卷下载**

<a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/S2C-29716.1001-SV09-x64-zh-CN.iso.001"><b>ISO 001</b></a> &nbsp;·&nbsp; <a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/S2C-29716.1001-SV09-x64-zh-CN.iso.002"><b>ISO 002</b></a> &nbsp;·&nbsp; <a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/S2C-29716.1001-SV09-x64-zh-CN.iso.003"><b>ISO 003</b></a> &nbsp;·&nbsp; <a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/Join-SV09.cmd"><b>Join-SV09.cmd</b></a>

1. **准备分卷与合并工具**\
   三个 ISO 分卷，加一个合并工具。别改文件名，放进同一个 NTFS 或 exFAT 文件夹。下载完再留出至少 5 GB。
2. **双击 Join-SV09.cmd**\
   它会核对分卷、合成 ISO，再核对一次 SHA-256。看到 Verified ISO 就好了；出现 ERROR，就照窗口里的提示做。不需要管理员权限。
3. **从 ISO 启动，选一次磁盘**\
   装之前先备份，拔掉无关的 U 盘。**也先断网**：拔掉网线，别连 Wi-Fi，虚拟机断开网卡，做完[联网前四步](#safe)再连。两条路，任选一条。
   - **虚拟机**：新建一台 x64 UEFI 虚拟机，挂上 ISO，从光盘启动。
   - **电脑**：把一个 8 到 32 GB 的 U 盘格式化成 FAT32，里面的东西会清空。双击打开 ISO，全选复制到 U 盘。重启，从启动菜单选这个 U 盘。

合并后的 ISO：4,939,122,688 字节

```text
05a42d59ff67f789d8deb937c1260c5625d4cae80969e6d5eb64a5f5ab7437e3
```

[校验清单](https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/SHA256SUMS-ISO.txt)

### 装之前要知道

1. 这个预览版 2027 年 11 月 1 日到期，去不掉。
2. 激活取决于你自己的许可，镜像里没有激活工具。
3. 磁盘和分区由你自己选，不会静默格盘。没有试过双系统。看不到固态硬盘时，点“加载驱动程序”装英特尔 VMD 驱动，或在 BIOS 里关掉 VMD。
4. 真机使用范围见[测试状态](#testing)。
5. 停用了微软 2011 年启动证书的电脑，会拒绝启动这张盘。要先在固件里关掉安全启动，防护会因此弱一些。
6. 不要用 `DISM /RestoreHealth` 或修复安装去“修好”它，那可能把微软原版的外壳换回来。`sfc /scannow` 会一直报有文件无法修复，不能用它判断系统有没有坏。没有测过安装系统更新。
7. [十大问题](NOTES.md#ten)里九项验证通过，剩下的到期日去不掉。蓝屏没有复现出来，只去掉了可能的诱因。真 Wi-Fi 网卡没有测过。

[其余的已知情况](CHANGES.md#limits)

<a id="safe"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/safe-zh-dark.svg"><img width="846" src="docs/readme/safe-zh-light.svg" alt="联网前，先做四步"></picture></h2>

装好后会用空密码的 Administrator 自动登录。防火墙和 UAC 默认关闭，也没有内置杀毒软件。**请保持离线**，以管理员身份打开命令提示符并依次执行。

> [!IMPORTANT]
> 系统里没有浏览器。先用手机打开这一页，或把命令存进 U 盘。

1. **设密码**。回车后输入两次新密码，屏幕上不会显示。密码超过 14 位时，它会再问一次，按 Y 继续。

   ```bat
   net user Administrator *
   ```

2. **关自动登录**

   ```bat
   reg add "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon" /v AutoAdminLogon /t REG_SZ /d 0 /f
   ```

3. **开防火墙**

   ```bat
   netsh advfirewall set allprofiles state on
   ```

4. **开 UAC**，然后重启

   ```bat
   reg add HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System /v EnableLUA /t REG_DWORD /d 1 /f
   reg add HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System /v EnableVirtualization /t REG_DWORD /d 1 /f
   sc.exe config luafv start= auto
   ```

重启后，需要管理员权限的程序会先弹确认框，内置的 Administrator 也一样。

杀毒软件请自己选一个装。

**装第一个浏览器**

联网以后，在命令行里输入下面这条。实测装上了 Firefox 162.0.2。微软商店也能用，实测装上了 Opera。

```bat
winget install Mozilla.Firefox -s winget
```

想看装得对不对，右键 [SV09-SelfCheck.cmd](https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/SV09-SelfCheck.cmd)，以管理员身份运行。它只读取，不改东西。做完四步以后再跑，会有两行“不对”，那是你刚打开的 UAC，不算故障。

<a id="build"></a>

## 编译 Arke 与 Argus

可以从 [Arke 源码](source/Arke/workspace-explorer)和 [Argus 源码](source/Argus/argus-26100)开始改。Arke 负责桌面、开始菜单、任务栏和文件管理器，Argus 负责任务管理器。两者的源码、共用库和相对上游的完整补丁，都对应 SV09 镜像里的程序。

<p align="center"><a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/S2C-29716.1001-SV09-Sources.zip"><b>源码 ZIP，39.3 MB</b></a> &nbsp;·&nbsp; <a href="source/BUILD.md#zh">怎样编译</a> &nbsp;·&nbsp; <a href="source/Image/README.md#zh">镜像怎样做的</a> &nbsp;·&nbsp; <a href="source/UPSTREAM.md">并入了哪些上游提交</a></p>

把源码放在较短的本地路径下。准备 Rust 和 Cargo 1.100.0（`x86_64-pc-windows-gnu`，用自带的 `rust-lld.exe`）、MinGW-w64（WinLibs，GCC 16.2.0，msvcrt，r3），把 `mingw64\bin` 加到 PATH。编译 32 位转发器还需要同版本的 `i686-pc-windows-msvc` 标准库。首次编译需要下载依赖。在 PowerShell 7 中进入包含 `tools` 的源码目录（仓库里的 `source`），再运行下面的命令。

```powershell
.\tools\Build-SV09.ps1 -Program Arke
.\tools\Build-SV09.ps1 -Program Argus
.\tools\Build-SV09.ps1 -Program Forwarders
```

脚本只编译程序，不会安装或替换系统文件。先在虚拟机里试。要做自己的安装镜像，还需要自备 Windows 基础镜像、客户端安装介质和制作工具。`source/Image` 记录了 SV09 的制作过程，提供应答文件和校验数据。源码包不含微软安装文件，也不能一键生成发布的 ISO。

<a id="getlogs"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/logs-zh-dark.svg"><img width="846" src="docs/readme/logs-zh-light.svg" alt="出错时，先录下来"></picture></h2>

启用 WSL 出错，或者 Wi-Fi、蓝牙、声音没反应？先开始记录，再让它错一次。

1. **开始记录**\
   把脚本放进不同步云盘的本地文件夹，双击。它会要管理员权限，拒绝也能录到一部分。
2. **再错一次**\
   看到“正在记录”后，重现一次问题，让错误画面多停几秒。
3. **按 Q 停下**\
   等 ZIP 校验完再关机或重启。 ZIP 那一行就是保存位置。

> [!WARNING]
> **完整的 ZIP 只留在自己手里。**\
> 日志里可能有账号、路径、设备和网络标识。不要公开上传 `SV09_Log_*.zip`、原始事件或 `.partial` 文件。

**[下载 SV09-GetLogs.cmd](https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/SV09-GetLogs.cmd)** · [看脚本](SV09-GetLogs.cmd) · Windows PowerShell 5.1 · 51.46 KiB

```text
e7cc37b4a9e3090b70d7c01adc7515809218ac06bbb89d2d13fb5c6a7cc5f752
```

<a id="report"></a>

<h2 align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/report-zh-dark.svg"><img width="846" src="docs/readme/report-zh-light.svg" alt="把问题告诉我"></picture></h2>

双击 `Collect-SV09.cmd` 并按 Y，桌面会生成 `S2C-Logs-*.log` 和同名 ZIP。用适合你的语言提交 Issue，写明故障时间、硬件、预期行为和复现步骤。需要附件时，先打开 `.log` 检查并删去私人信息。只附检查过的 `.log`，附件会公开。欢迎提供真机结果，也可以用微信直接联系。

<p align="center"><a href="https://github.com/j0912hq7-Labs/RustWindows11/issues/new?template=zh.yml"><b>写一份报告</b></a> &nbsp;·&nbsp; <a href="https://github.com/j0912hq7-Labs/RustWindows11/releases/download/v29716.1001-sv09-iso/Collect-SV09.cmd">Collect-SV09.cmd</a> &nbsp;·&nbsp; <a href="NOTES.md">技术细节和十大问题</a> &nbsp;·&nbsp; <a href="https://j0912hq7-labs.github.io/RustWindows11/#contact">WeChat</a></p>

<a id="license"></a>

## 版权与许可

感谢 <a href="https://github.com/Koimsurai/Arke">Koimsurai</a>、<a href="https://github.com/Ray-lea/Argus">Ray-lea</a>、WinRust 的贡献者（<a href="https://github.com/Lemxy/WinRust">Lemxy</a>、<a href="https://github.com/HuhDept/WinRust">HuhDept</a>）和 <a href="https://github.com/gelenmedya/rustyfiles">gelenmedya</a>。Arke 用 AGPL-3.0-only，Argus 用 AGPL-3.0-or-later，取自 WinRust 和 rustyfiles 的代码保留 MIT。这是独立的社区项目，微软和上游作者没有参与，也没有为它背书。 <a href="NOTICE.md">版权与许可</a>
