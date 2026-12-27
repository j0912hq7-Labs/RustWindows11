// Arke 29716.1001 zh-CN. The seven native pages overlap by one row.
// id, localized titles, launch name, alternate search terms, renderer, width, height
(() => {
  'use strict';
  const rows = [
    ["gamebar","Game Bar","Game Bar","Game Bar","GameBar.exe","gamebar xboxgamingoverlay 游戏栏 youxilan yxl","Media",635,390],
    ["iscsi","iSCSI 发起程序","iSCSI Initiator","iSCSI 초기자","iscsicpl.exe","faqichengxu fqcx","Utility",590,493],
    ["store","Microsoft Store","Microsoft Store","Microsoft Store","ms-windows-store:","store winstore 应用商店 weiruanshangdian shangdian sd","Media",905,578],
    ["notepad3","Notepad3","Notepad3","Notepad3","Notepad3.exe","记事本 jishiben jsb notepad.exe notepad","Tools",752,485],
    ["odbc32","ODBC 数据源 (32 位)","ODBC Data Sources (32-bit)","ODBC 데이터 원본 (32비트)","SysWOW64\\odbcad32.exe","shujuyuan sjy odbc32 odbcad32","Utility",648,487],
    ["odbc64","ODBC 数据源 (64 位)","ODBC Data Sources (64-bit)","ODBC 데이터 원본 (64비트)","System32\\odbcad32.exe","shujuyuan sjy odbc64 odbcad32","Utility",648,487],
    ["odr","Odr","Odr","Odr","Odr.exe","wmss","Media",582,381],
    ["powershell7","PowerShell","PowerShell","PowerShell","pwsh.exe","powershell7 powershell 7","Console",809,489],
    ["pwsh","pwsh","pwsh","pwsh","pwsh.exe","powershell7 powershell 7","Console",809,489],
    ["tabtip","TabTip","TabTip","TabTip","TabTip.exe","触摸键盘 chumojianpan cmjp touch keyboard","Access",760,366],
    ["wab","wab","wab","wab","wab.exe","contacts 通讯簿 联系人 tongxunbu txb lianxiren lxr","Contacts",725,491],
    ["wabmig","wabmig","wabmig","wabmig","wabmig.exe","import contacts 导入联系人 daorulianxiren drlxr 通讯簿","Contacts",568,414],
    ["wmp","Windows Media Player","Windows Media Player","Windows Media Player","wmplayer.exe","wmp 媒体播放器 meitibofangqi mtbfq","Media",838,542],
    ["wmplegacy","Windows Media Player Legacy","Windows Media Player Legacy","Windows Media Player Legacy","wmplayer.exe","wmp 旧版媒体播放器 jiuban meitibofangqi","Media",842,510],
    ["powershell","Windows PowerShell 5.1","Windows PowerShell 5.1","Windows PowerShell 5.1","powershell.exe","powershell5 windows powershell","Console",813,487],
    ["psx86","Windows PowerShell 5.1 (x86)","Windows PowerShell 5.1 (x86)","Windows PowerShell 5.1 (x86)","SysWOW64\\WindowsPowerShell\\v1.0\\powershell.exe","powershell5 x86","Console",815,485],
    ["ise","Windows PowerShell ISE 5.1","Windows PowerShell ISE 5.1","Windows PowerShell ISE 5.1","powershell_ise.exe","ise powershellise","Console",868,548],
    ["ise86","Windows PowerShell ISE 5.1 (x86)","Windows PowerShell ISE 5.1 (x86)","Windows PowerShell ISE 5.1 (x86)","SysWOW64\\WindowsPowerShell\\v1.0\\powershell_ise.exe","ise x86 powershellise","Console",868,548],
    ["memdiag","Windows 内存诊断","Windows Memory Diagnostic","Windows 메모리 진단","MdSched.exe","neicunzhenduan nczd memory diagnostics","Utility",501,311],
    ["winget","winget","winget","winget","winget.exe","windows package manager 软件包管理器 rjbglq","Console",779,460],
    ["xbox","Xbox","Xbox","Xbox","XboxPcApp.exe","gamingapp","Media",840,518],
    ["xboxce","XboxPcAppCE","XboxPcAppCE","XboxPcAppCE","XboxPcAppCE.exe","xbox","Media",603,407],
    ["xps","XPS Viewer","XPS Viewer","XPS 뷰어","xpsrchvw.exe","xps viewer xps查看器 chakanqi","Media",765,539],
    ["events","事件查看器","Event Viewer","이벤트 뷰어","eventvwr.msc","shijianchakanqi sjckq eventvwr eventvwr.exe","Tools",834,518],
    ["argus","任务管理器","Task Manager","작업 관리자","Taskmgr.exe","renwuguanliqi rwglq argus taskmgr","Shell",810,460],
    ["taskschd","任务计划程序","Task Scheduler","작업 스케줄러","taskschd.msc","renwujihuachengxu rwjhcx task scheduler","Admin",890,546],
    ["cmd","命令提示符","Command Prompt","명령 프롬프트","cmd.exe","minglingtishifu mltsf mltf command prompt","Console",769,431],
    ["charmap","字符映射表","Character Map","문자표","charmap.exe","zifuyingshebiao zfysb character map","Access",525,467],
    ["captions","实时字幕","Live captions","실시간 캡션","LiveCaptions.exe","shishizimu sszm live captions","Access",650,280],
    ["osk","屏幕键盘","On-Screen Keyboard","화상 키보드","osk.exe","pingmujianpan pmjp keyboard","Access",795,340],
    ["perfmon","性能监视器","Performance Monitor","성능 모니터","perfmon.msc","xingnengjianshiqi xnjsq perfmon.exe","Admin",817,516],
    ["snip","截图工具","Snipping Tool","캡처 도구","SnippingTool.exe","jietugongju jtgj jt snippingtool screenshot","Tools",550,332],
    ["printmgmt","打印管理","Print Management","인쇄 관리","printmanagement.msc","dayingguanli dygl print","Utility",805,490],
    ["control","控制面板","Control Panel","제어판","control.exe","kongzhimianban kzmb s2c-control","Panel",779,499],
    ["magnifier","放大镜","Magnifier","돋보기","Magnify.exe","fangdajing fdj magnifier","Access",478,267],
    ["arke","文件资源管理器","File Explorer","파일 탐색기","explorer.exe","wenjianziyuanguanliqi wj wjzyglq arke files explorer","Shell",812,526],
    ["services","服务","Services","서비스","services.msc","fuwu fw services","Admin",840,510],
    ["secpol","本地安全策略","Local Security Policy","로컬 보안 정책","secpol.msc","bendianquancelue bdaqcl local security","Admin",810,493],
    ["registry","注册表编辑器","Registry Editor","레지스트리 편집기","regedit.exe","zhucebiaobianjiqi zcb zcbbjq regedit","Panel",806,495],
    ["paint","画图","Paint","그림판","mspaint.exe","huatu ht mspaint paint","Shell",740,440],
    ["defrag","碎片整理和优化驱动器","Defragment and Optimize Drives","드라이브 조각 모음 및 최적화","dfrgui.exe","suipianzhengliheyouhuaqudongqi spzlhyhqdq youhua defrag","Utility",697,456],
    ["cleanmgr","磁盘清理","Disk Cleanup","디스크 정리","cleanmgr.exe","cipanqingli cpql disk cleanup","Utility",485,493],
    ["admin","管理工具","Administrative Tools","관리 도구","shell:Administrative Tools","guanligongju glgj windows tools","Admin",744,486],
    ["systeminfo","系统信息","System Information","시스템 정보","msinfo32.exe","xitongxinxi xtxx msinfo32 system information","Utility",804,506],
    ["msconfig","系统配置","System Configuration","시스템 구성","msconfig.exe","xitongpeizhi xtpz configuration","Utility",654,454],
    ["com","组件服务","Component Services","구성 요소 서비스","dcomcnfg.exe","zujianfuwu zjfw comexp.msc dcomcnfg","Admin",801,482],
    ["wt32","终端 (Win32)","Terminal (Win32)","터미널 (Win32)","wt.exe","zhongduan zd windows terminal","Console",824,483],
    ["wtappx","终端 (AppX)","Terminal (AppX)","터미널 (AppX)","WindowsTerminal.exe","zhongduan zd windows terminal","Console",824,483],
    ["calculator","计算器","Calculator","계산기","calc.exe","jisuanqi jsq calc calculator","Access",250,348],
    ["compmgmt","计算机管理","Computer Management","컴퓨터 관리","compmgmt.msc","jisuanjiguanli jsjgl computer management","Admin",850,526],
    ["narrator","讲述人","Narrator","내레이터","Narrator.exe","jiangshuren jsr narrator","Access",660,500],
    ["settings","设置","Settings","설정","SystemSettings.exe","shezhi sz ms-settings s2c-settings","Shell",760,440],
    ["voiceaccess","语音访问","Voice access","음성 액세스","VoiceAccess.exe","yuyinfangwen yyfw voice access","Access",675,350],
    ["resmon","资源监视器","Resource Monitor","리소스 모니터","resmon.exe","ziyuanjianshiqi zyjsq resource monitor","Admin",829,531],
    ["run","运行","Run","실행","shell:Run","yunxing yx run command win+r","Tools",434,243],
    ["remote","远程桌面连接","Remote Desktop Connection","원격 데스크톱 연결","mstsc.exe","yuanchengzhuomianlianjie yczmlj rdp remote","Utility",532,410],
    ["firewall","高级安全 Windows Defender 防火墙","Windows Defender Firewall with Advanced Security","고급 보안이 포함된 Windows Defender 방화벽","wf.msc","gaojianquan windows defender fanghuoqiang gjaq fhq firewall","Admin",891,555]
  ];
  const packages = new Set(["gamebar","powershell7","store","wtappx","settings","xbox"]);
  const ids = [], programs = {}, sizes = {}, renderers = {}, terms = {}, targets = new Map();
  for (const [id, zh, en, ko, file, keywords, renderer, w, h] of rows) {
    ids.push(id);
    programs[id] = [zh, en, ko, file];
    if (renderer !== 'Shell') {
      sizes[id] = [w, h];
      renderers[id] = 'SV09' + renderer;
    }
    terms[id] = [zh, en, ko, file, keywords, packages.has(id) ? 'AppX MSIX' : 'Win32'].join(' ');
    for (const key of [id, zh, en, ko, file]) {
      const alias = key.toLowerCase().replace(/\.(exe|msc)$/i, '');
      if (!targets.has(alias)) targets.set(alias, id);
    }
  }
  for (const [key, id] of Object.entries({
    notepad:'notepad3',pwsh:'pwsh',wt:'wt32',powershell:'powershell',powershell7:'powershell7',
    odbcad32:'odbc64','comexp':'com','terminal':'wt32',wmp:'wmp','ms-windows-store':'store','ms-settings':'settings','s2c-settings':'settings'
  })) targets.set(key,id);
  window.SV09Catalog = Object.freeze({
    ids:Object.freeze(ids), programs, sizes, renderers, terms,
    packaged:id => packages.has(id),
    resolve:name => targets.get(name.toLowerCase().trim().replace(/(?:\.(exe|msc)|:)$/i, ''))
  });
})();
