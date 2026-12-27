/* os-shell.js — Interactive RustWindows11 Web OS shell, window manager, taskbar & 1s lifeline recovery */
(() => {
  'use strict';

  const ICONS = {
    thispc: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    arke: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/></svg>',
    argus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
    terminal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M12 15h5"/></svg>',
    settings: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3v2m0 14v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M3 12h2m14 0h2M4.9 19.1l1.4-1.4m11.4-11.4 1.4-1.4"/></svg>',
    arch: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5M3 18l9 5 9-5"/></svg>',
    footage: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3V9Z"/></svg>',
    paint: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.7 0 2.5-1 2.5-2.2 0-.6-.2-1.1-.6-1.5-.4-.4-.2-1.1.4-1.1H16a5 5 0 0 0 5-5c0-4.4-4-8.2-9-8.2Z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/></svg>',
    recycle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6l-8-3Z"/></svg>',
    file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6Z"/><path d="M14 3v4h4"/></svg>',
    win: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="2.5" width="6.5" height="6.5" rx="1"/><rect x="11" y="2.5" width="6.5" height="6.5" rx="1"/><rect x="2.5" y="11" width="6.5" height="6.5" rx="1"/><rect x="11" y="11" width="6.5" height="6.5" rx="1"/></svg>',
    layout: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/></svg>',
    restore: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="8" width="12" height="12" rx="2"/><path d="M8 8V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2"/></svg>',
    desktops: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="7" width="13.5" height="12" rx="2"/><path d="M8 7V6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3"/></svg>',
    move: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4m-1-7h13m-4-4 4 4-4 4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    minimize: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>'
  };

  const LAYOUT_COPY = {
    'zh-CN': {
      title: '窗口布局', left: '左侧应用', right: '右侧应用', pair: '并排显示', restore: '恢复浮动窗口',
      desktop: '显示桌面', resume: '还原窗口', switcher: '切换窗口',
      hint: '拖动标题栏到左、右边缘贴靠，拖到顶部最大化。', compact: '宽屏桌面支持并排显示。'
    },
    en: {
      title: 'Layouts', left: 'Left app', right: 'Right app', pair: 'Place side by side', restore: 'Restore floating windows',
      desktop: 'Show desktop', resume: 'Restore windows', switcher: 'Switch windows',
      hint: 'Drag a title bar to either side to snap, or to the top to maximize.', compact: 'Side-by-side layouts are available on wider desktops.'
    },
    ko: {
      title: '창 배치', left: '왼쪽 앱', right: '오른쪽 앱', pair: '나란히 배치', restore: '창 크기 되돌리기',
      desktop: '바탕 화면 보기', resume: '창 다시 표시', switcher: '창 전환',
      hint: '제목 표시줄을 좌우 가장자리로 끌어 배치하거나 위로 끌어 최대화하세요.', compact: '넓은 화면에서는 창을 나란히 배치할 수 있습니다.'
    }
  };

  const SNAP_COPY = {
    'zh-CN': {
      pick: '选择并排显示的窗口', cancel: '关闭贴靠助手', divider: '调整并排窗口宽度',
      hint: '拖到左右边缘可并排，拖到角落可占四分之一屏，拖到顶部可最大化。'
    },
    en: {
      pick: 'Choose a window to fill this space', cancel: 'Close Snap Assist', divider: 'Resize side-by-side windows',
      hint: 'Drag to a side to snap, a corner to fill a quarter, or the top to maximize.'
    },
    ko: {
      pick: '이 공간을 채울 창 선택', cancel: '창 맞춤 도우미 닫기', divider: '나란히 배치된 창의 너비 조정',
      hint: '가장자리로 끌어 나란히, 모서리로 끌어 4분할, 위쪽으로 끌어 최대화하세요.'
    }
  };

  const LAYOUT_SHORTCUT = 'Alt+Shift+L';
  const DESKTOP_SHORTCUT = 'Alt+Shift+D';
  const WORKSPACE_SHORTCUT = 'Alt+Shift+W';
  const DESKTOP_GRID = { width: 104, height: 86, gapX: 6, gapY: 10, insetX: 8, insetY: 5 };
  const DESKTOP_VIEW_SIZES = {
    small: { width: 90, height: 63 },
    medium: {},
    large: { width: 114, height: 94 }
  };
  const DESKTOP_MENU_COPY = {
    'zh-CN': {
      group: '桌面图标', menu: '桌面菜单', network: '网络', settings: '控制面板',
      view: '查看', sort: '排序方式', new: '新建', large: '大图标', medium: '中等图标', small: '小图标', name: '名称', type: '项目类型',
      open: '打开', cut: '剪切', copy: '复制', paste: '粘贴', rename: '重命名', delete: '移到回收站',
      personalize: '个性化', desktop: '桌面', moveTo: '移动到 ', copyTo: '复制到 ', moveGroup: '移动图标', selected: ' 个项目',
      cancel: '取消', save: '保存', invalidName: '请使用未被占用的有效文件名', noPaste: '请先剪切或复制桌面文件', selectAll: '全选'
    },
    en: {
      group: 'Desktop icons', menu: 'Desktop menu', network: 'Network', settings: 'Control Panel',
      view: 'View', sort: 'Sort by', new: 'New', large: 'Large icons', medium: 'Medium icons', small: 'Small icons', name: 'Name', type: 'Item type',
      open: 'Open', cut: 'Cut', copy: 'Copy', paste: 'Paste', rename: 'Rename', delete: 'Move to Recycle Bin',
      personalize: 'Personalize', desktop: 'Desktop', moveTo: 'Move to ', copyTo: 'Copy to ', moveGroup: 'Move icons', selected: ' items',
      cancel: 'Cancel', save: 'Save', invalidName: 'Enter a valid name that is not already in use', noPaste: 'Cut or copy a desktop file first', selectAll: 'Select all'
    },
    ko: {
      group: '바탕 화면 아이콘', menu: '바탕 화면 메뉴', network: '네트워크', settings: '제어판',
      view: '보기', sort: '정렬 기준', new: '새로 만들기', large: '큰 아이콘', medium: '보통 아이콘', small: '작은 아이콘', name: '이름', type: '항목 유형',
      open: '열기', cut: '잘라내기', copy: '복사', paste: '붙여넣기', rename: '이름 바꾸기', delete: '휴지통으로 이동',
      personalize: '개인 설정', desktop: '바탕 화면', moveTo: '이동: ', copyTo: '복사: ', moveGroup: '아이콘 이동', selected: '개 항목',
      cancel: '취소', save: '저장', invalidName: '사용 중이지 않은 올바른 이름을 입력하세요', noPaste: '파일을 잘라내거나 복사하세요', selectAll: '모두 선택'
    }
  };

  const SV_CONTEXT_COPY = {
    'zh-CN': {
      auto: '自动排列图标(A)', grid: '将图标与网格对齐(I)', modified: '修改日期', folder: '文件夹(F)',
      text: '文本文档', newText: '新建文本文档', cmd: '在此处打开命令窗口',
      adminCmd: '在此处打开命令窗口 (管理员)', adminPs: '在终端中打开 (管理员)', display: '显示设置(D)',
      reveal: '在文件资源管理器中定位', path: '复制文件地址(A)', shortcut: '创建快捷方式(S)', shortcutSuffix: ' - 快捷方式',
      properties: '属性(R)', empty: '清空回收站(B)', confirm: '永久删除回收站中的全部项目？',
      openWith: '打开方式(H)…', edit: '使用 Notepad3 编辑', deleted: '回收站已清空',
      items: '项目数', location: '位置', name: '名称', kind: '项目类型', size: '大小', copiedPath: '文件地址已复制',
      target: '目标', missing: '找不到快捷方式的目标', more: '显示更多选项', download: '保存文本副本',
      close: '关闭', confirmDelete: '删除', view: '查看(V)', sort: '排序方式(O)', refresh: '刷新(E)',
      new: '新建(W)', large: '大图标(R)', medium: '中等图标(M)', small: '小图标(N)',
      personalize: '个性化(R)', open: '打开(O)', delete: '删除(D)'
    },
    en: {
      auto: 'Auto arrange icons', grid: 'Align icons to grid', modified: 'Date modified', folder: 'Folder',
      text: 'Text Document', newText: 'New Text Document', cmd: 'Open command window here',
      adminCmd: 'Open command window here (Admin)', adminPs: 'Open in Terminal (Admin)', display: 'Display settings',
      reveal: 'Show in File Explorer', path: 'Copy as path', shortcut: 'Create shortcut', shortcutSuffix: ' - Shortcut',
      properties: 'Properties', empty: 'Empty Recycle Bin', confirm: 'Permanently delete every item in the Recycle Bin?',
      openWith: 'Open with…', edit: 'Edit with Notepad3', deleted: 'Recycle Bin emptied',
      items: 'Items', location: 'Location', name: 'Name', kind: 'Item type', size: 'Size', copiedPath: 'Path copied',
      target: 'Target', missing: 'The shortcut target could not be found', more: 'Show more options', download: 'Save a text copy',
      close: 'Close', confirmDelete: 'Delete'
    },
    ko: {
      auto: '아이콘 자동 정렬', grid: '아이콘을 그리드에 맞춤', modified: '수정한 날짜', folder: '폴더',
      text: '텍스트 문서', newText: '새 텍스트 문서', cmd: '여기서 명령 창 열기',
      adminCmd: '여기서 명령 창 열기(관리자)', adminPs: '터미널에서 열기(관리자)', display: '디스플레이 설정',
      reveal: '파일 탐색기에서 표시', path: '경로로 복사', shortcut: '바로 가기 만들기', shortcutSuffix: ' - 바로 가기',
      properties: '속성', empty: '휴지통 비우기', confirm: '휴지통의 모든 항목을 영구적으로 삭제하시겠습니까?',
      openWith: '연결 프로그램…', edit: 'Notepad3로 편집', deleted: '휴지통을 비웠습니다',
      items: '항목', location: '위치', name: '이름', kind: '항목 유형', size: '크기', copiedPath: '경로가 복사되었습니다',
      target: '대상', missing: '바로 가기 대상을 찾을 수 없습니다', more: '더 많은 옵션 표시', download: '텍스트 사본 저장',
      close: '닫기', confirmDelete: '삭제', delete: '삭제'
    }
  };

  const DESKTOP_ART = {
    folder: '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M3 10a2 2 0 0 1 2-2h9l4 3h13a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#ae7b28" stroke="#f5ce8a"/><path d="M3 15h29l-1 13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="#efbd58" stroke="#ffe3a6"/><path d="M5 17h23M6 28h23" fill="none" stroke="#fff0c0" opacity=".65"/></svg>',
    thispc: '<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="3" y="6" width="30" height="21" rx="2" fill="#283e53" stroke="#c3d8e3"/><rect x="5.5" y="8.5" width="25" height="15.5" rx=".5" fill="#4eaace"/><path d="M6 23 29 9H6Z" fill="#9ddbf0" opacity=".58"/><path d="M15 27h6v4h5v1H10v-1h5Z" fill="#b8c4d1" stroke="#728397"/></svg>',
    network: '<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="9" y="12" width="24" height="17" rx="2" fill="#29384f" stroke="#b3cbe4"/><rect x="11.5" y="14.5" width="19" height="11.5" fill="#54a3cd"/><path d="M11 24 27 15H11z" fill="#9dd4eb" opacity=".5"/><path d="M19 29h5v3h4v1H15v-1h4Z" fill="#b9c7d3"/><circle cx="11" cy="11" r="8" fill="#5599c8" stroke="#c3e9f7"/><path d="M3 11h16M11 3c-5 4-5 12 0 16m0-16c5 4 5 12 0 16" stroke="#d8f5ff" fill="none"/></svg>',
    recycle: '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M7 10h22l-3 22H10Z" fill="#aab9c4" stroke="#ebf3f9"/><path d="M5 8h26v4H5zM13 5h10v3H13z" fill="#dbe6ed" stroke="#8a9ea9"/><path d="m17 15 4 1 2 3-4-1m5 4-2 4-4 1 2-4m-6 3-3-2 1-4 2 3" stroke="#347bb2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
    settings: '<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="3" y="7" width="30" height="23" rx="2" fill="#6cb6db" stroke="#9cdbf0"/><rect x="5" y="9" width="26" height="19" rx="1" fill="#e7f0f5" stroke="#8faabd"/><path d="M17 12v6h6a6 6 0 1 1-6-6Z" fill="#428cb4"/><path d="M18 11v6h6a6 6 0 0 0-6-6Z" fill="#f0ac4c"/><path d="M24 20h4m-4 4h4M8 25h8" stroke="#607f9e" stroke-linecap="round"/></svg>',
    file: '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M8 4h14l6 6v22H8Z" fill="#e0e7ee" stroke="#8497aa"/><path d="M22 4v7h6M12 15h12m-12 4h12m-12 4h9m-9 4h6" fill="none" stroke="#758baa"/></svg>'
  };
  const WORKSPACE_COPY = {
    'zh-CN': {
      title: '虚拟桌面', desktop: '桌面 {n}', add: '新建桌面', done: '关闭面板', merge: '关闭 {desktop}，保留窗口',
      mergeHint: '关闭桌面时，窗口会移到另一个桌面。', empty: '无窗口', move: '移至桌面', moveHere: '移到这里',
      moveNew: '移到新桌面', moved: '窗口已移至 {desktop}', merged: '已合并到 {desktop}', preview: '窗口预览',
      reopen: '切换到窗口', arrange: '按名称排列', defaultOrder: '还原图标顺序'
    },
    en: {
      title: 'Virtual desktops', desktop: 'Desktop {n}', add: 'New desktop', done: 'Close panel', merge: 'Close {desktop} and keep its windows',
      mergeHint: 'Closing a desktop moves its windows to another desktop.', empty: 'No windows', move: 'Move to desktop', moveHere: 'Move here',
      moveNew: 'Move to a new desktop', moved: 'Window moved to {desktop}', merged: 'Merged into {desktop}', preview: 'Window preview',
      reopen: 'Switch to window', arrange: 'Sort by name', defaultOrder: 'Restore icon order'
    },
    ko: {
      title: '가상 데스크톱', desktop: '데스크톱 {n}', add: '새 데스크톱', done: '패널 닫기', merge: '{desktop} 닫고 창 유지',
      mergeHint: '데스크톱을 닫으면 창은 다른 데스크톱으로 이동합니다.', empty: '창 없음', move: '데스크톱으로 이동', moveHere: '여기로 이동',
      moveNew: '새 데스크톱으로 이동', moved: '창을 {desktop}(으)로 이동했습니다', merged: '{desktop}(으)로 병합했습니다', preview: '창 미리 보기',
      reopen: '창으로 전환', arrange: '이름순 정렬', defaultOrder: '아이콘 순서 복원'
    }
  };

  function createDesktop(number) {
    return {
      number, activeWinId: null, showingDesktop: false, selectedIcons: new Set(),
      iconAnchor: null, sortIcons: 'name', iconSize: 'medium', iconSlots: new Map(),
      autoArrange: false, snapToGrid: true, iconOffsets: new Map(), wallpaper: 'venom'
    };
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isMobileWidth(root) {
    const w = root?.querySelector('.rw-desktop-stage')?.clientWidth || root?.clientWidth || window.innerWidth;
    return w < 768 || window.innerWidth < 768;
  }

  function createOSInstance(hostContainer, initialLocale) {
    const i18n = window.RustWinI18n;
    const appsMod = window.RustWinApps;
    if (!i18n || !appsMod) {
      throw new Error('RustWinI18n and RustWinApps must be loaded before os-shell.js');
    }

    let locale = i18n.resolveLocale(initialLocale || document.documentElement.lang);
    const t = () => i18n.get(locale);
    const state = appsMod.createInitialState();

    let shellStatus = 'running'; // 'running' | 'recovering'
    let startOpen = false;
    let quickOpen = false;
    let switcherOpen = null;
    let clearSwitcherThumbnails = null;
    let layoutsOpen = false;
    let overviewOpen = false;
    let movingWinId = null;
    let overviewReturn = null;
    let preview = null;
    let previewTimer = 0;
    let previewCloseTimer = 0;
    let contextMenu = null; // { x, y }
    let mobileWinPickerOpen = false;
    let cssFullscreen = false;
    let nextZ = 20;
    let recoveryTimer = null;
    let recoveryRaf = 0;
    let argusTimer = null;
    let clockTimer = null;
    let toastTimer = null;
    let wallpaperRaf = 0;
    let venomUnsub = null;
    let stageObserver = null;
    let workspaceObserver = null;
    let workspaceResize = 0;
    let isStageVisible = true;
    let cancelGesture = null;
    let desktopIconGesture = false;
    let iconGrid = null;
    let dropTargetEl = null;

    const svText=(zh,en,ko)=>locale==='ko'?ko:locale==='en'?en:zh;
    const catalog=window.SV09Catalog;
    const svPrograms={
      arke:['文件资源管理器','File Explorer','파일 탐색기','explorer.exe'],
      argus:['任务管理器','Task Manager','작업 관리자','Taskmgr.exe'],
      notepad:['记事本','Notepad','메모장','notepad.exe'],
      powershell:['Windows PowerShell','Windows PowerShell','Windows PowerShell','powershell.exe'],
      cmd:['命令提示符','Command Prompt','명령 프롬프트','cmd.exe'],
      events:['事件查看器','Event Viewer','이벤트 뷰어','eventvwr.msc'],
      paint:['画图','Paint','그림판','mspaint.exe'],
      snip:['截图工具','Snipping Tool','캡처 도구','SnippingTool.exe'],
      thispc:['此电脑','This PC','내 PC'], network:['网络','Network','네트워크'],
      settings:['设置','Settings','설정','SystemSettings.exe'],
      control:['控制面板','Control Panel','제어판','control.exe'],
      features:['Windows 功能','Windows Features','Windows 기능','OptionalFeatures.exe'],
      devices:['蓝牙和设备','Bluetooth & devices','Bluetooth 및 장치','ms-settings:bluetooth'],
      devmgr:['设备管理器','Device Manager','장치 관리자','devmgmt.msc'],
      registry:['注册表编辑器','Registry Editor','레지스트리 편집기','regedit.exe'],
      run:['运行','Run','실행'],terminal:['PowerShell 7','PowerShell 7','PowerShell 7','pwsh.exe'],
      arch:['系统架构','Architecture','시스템 구조'],footage:['SV09 实录','SV09 recordings','SV09 녹화'],
      info:['属性','Properties','속성'],
      ...catalog.programs
    };
    const svName=id=>Object.hasOwn(svPrograms,id)?svText(...svPrograms[id]):t().apps[id]?.title||String(id||'');
    const svIcon=id=>window.SV09Icon?.(id,'apps')||ICONS[id]||ICONS.file;
    const placeIcon=id=>window.SV09Icon?.(id)||svIcon(id);
    const svEvents=[];
    function svLog(text){
      svEvents.push({time:new Date(),text});
      if(svEvents.length>250)svEvents.shift();
    }
    svLog(svText('已启动 Arke 桌面','Arke desktop started','Arke 바탕 화면 시작'));
    const toolIds=['notepad'];
    const panelIds=['control','features','devices','devmgr','registry'];
    const svSizes={
      notepad:[674,430],powershell:[705,414],cmd:[698,399],events:[834,518],snip:[550,332],run:[434,243],
      control:[779,499],features:[525,478],devices:[736,483],devmgr:[681,510],registry:[806,495],info:[456,398],...catalog.sizes
    };
    // The desktop, Arke and the management tools share one virtual volume.
    const drive={
      reclaimed:0,
      listeners:new Set(),
      watch(update){this.listeners.add(update);return ()=>this.listeners.delete(update);},
      get used(){return (48.2-this.reclaimed/1000).toFixed(1);},
      get free(){return (120-Number(this.used)).toFixed(1);},
      clean(total){
        this.reclaimed=total;
        const volume=files.get('c_drive');
        if(volume)volume.size=this.used+' GB / 120 GB';
        const settings=windows.find(w=>w.appId==='settings' && w.svOptions?.section==='disks');
        if(settings)settings.needsRender=true;
        svRefresh();
        for(const update of this.listeners)update();
      }
    };
    // Native reference bounds at 1600×900. Coordinates are relative to the
    // work area so a change of viewport never strands the title bar.
    const terminalFrame=[104,102,1112,651], mediaFrame=[168,90,1264,718];
    const referenceFrames={
      iscsi:[559,326,483,209],store:[127,32,1026,802],notepad3:[800,0,800,856],
      odbc32:[457,172,686,526],odbc64:[457,172,686,526],pwsh:terminalFrame,
      powershell7:terminalFrame,tabtip:[348,505,903,351],wabmig:[566,240,468,357],
      wmp:mediaFrame,wmplegacy:mediaFrame,powershell:terminalFrame,psx86:terminalFrame,
      ise:[80,38,1426,742],ise86:[80,38,1426,742],memdiag:[602,262,397,281],
      xbox:[87,0,1026,802],xboxce:[46,32,1026,802],xps:[188,182,1178,618],
      events:[386,298,790,550],argus:[300,84,1000,680],taskschd:[350,286,788,548],
      cmd:terminalFrame,charmap:[24,65,470,442],captions:[40,8,1520,90],osk:[107,100,1266,359],
      perfmon:[24,18,985,712],snip:[657,191,474,133],printmgmt:[170,129,948,686],
      control:[234,138,1142,610],arke:[200,44,1200,760],
      services:[90,60,804,596],secpol:[10,0,782,570],registry:[140,130,1175,615],
      arch:[168,89,1264,718],defrag:[450,162,700,558],cleanmgr:[110,104,454,574],
      admin:[234,138,1142,610],systeminfo:[61,50,1476,750],msconfig:[471,180,658,489],
      com:[192,71,840,602],wt32:terminalFrame,wtappx:terminalFrame,
      calculator:[214,208,256,388],compmgmt:[24,18,985,712],narrator:[46,12,1508,832],
      settings:[288,21,1026,802],voiceaccess:[61,52,1182,612],resmon:[86,78,790,606],
      run:[12,610,434,237],remote:[562,132,475,284],firewall:[52,19,1042,775],
      info:[278,99,470,651]
    };
    const captionStyle = id => {
      if(['arke','argus','settings','store','xbox','xboxce','terminal','captions','tabtip','magnifier','footage'].includes(id))return 'dark';
      if(['wtappx','wt32','powershell','powershell7','pwsh','psx86','cmd'].includes(id))return 'terminal';
      if(id==='osk')return 'light';
      return 'classic';
    };
    let fileWindowMode = 'auto';
    let svSeq=0;
    function svRefresh(){
      const arke=windows.find(w=>w.appId==='arke');
      if(arke)arke.needsRender=true;
      renderDesktopIcons();renderWindows();renderTaskbar();
      if(quickOpen)renderQuickSettings();
    }
    function openVirtualItem(item){
      if(!item)return false;
      if (/\.ps1$/i.test(item.name) && item.typeKey==='text'){openApp('ise',{fileId:item.id});return true;}
      if (item.svContact){openApp('wabmig',{contactId:item.id});return true;}
      if(item.svAppId){
        if(['network','thispc'].includes(item.svAppId))launchStartApp(item.svAppId);
        else launchFromBar(item.svAppId);
        return true;
      }
      if(item.svTargetId){openDesktopShortcut(item);return true;}
      if(item.typeKey==='text'||typeof item.textContent==='string'){
        openApp('notepad',{fileId:item.id});return true;
      }
      return false;
    }
    // Only catalog paths are materialised. No OS file, directory or handle
    // is accessed by these entries.
    function fileLocation(id) {
      const target=window.SV09Properties?.target?.(id);
      if(!target){
        const path='Programs';
        const rows=state.arke.fs[path] ||= [];
        if(!rows.some(item=>item.svAppId===id)){
          rows.push({id:'sv_program_'+id,name:svName(id),typeKey:'lnk',fixed:true,svAppId:id,icon:'app',size:'1 KB',meta:svPrograms[id]?.[3]||svName(id)});
        }
        return {path,fileId:'sv_program_'+id};
      }
      const parts=target.split('\\').slice(2);
      const file=parts.pop();
      let path='windows';
      for(const folder of parts){
        const next=path+'_'+folder;
        state.arke.fs[next] ||= [];
        if(!files.list(path).some(x=>x.path===next)){
          files.list(path).unshift({id:'sv_dir_'+next,name:folder,path:next,svSystem:true,icon:'folder',fixed:true,typeKey:'folder',size:'—'});
        }
        path=next;
      }
      let entry=files.list(path).find(i=>i.name.toLowerCase()===file.toLowerCase());
      if(!entry){
        entry={id:'sv_bin_'+id,name:file,typeKey:'exe',size:'—',icon:'app'};
        files.list(path).push(entry);
      }
      Object.assign(entry,{svAppId:id,fixed:true,meta:target});
      return {path,fileId:entry.id};
    }
    function showVirtualLocation(id) {
      return openApp('arke', fileLocation(id));
    }
    function svAction(id,action){
      if(id==='thispc'&&action==='properties')return openApp('settings',{section:'system'});
      if(id==='profile'&&action==='location')return openApp('arke',{path:id});
      if(id==='profile')return openApp('info',{id,tab:action});
      if(!Object.hasOwn(svPrograms,id))return;
      const name=svName(id),exe=svPrograms[id][3];
      if(action==='shortcut'){
        const items=files.list('desktop');
        let title=name,suffix=1;
        while(items.some(i=>i.name===title))title=name+' ('+(++suffix)+')';
        const entry={id:'sv_link_'+(++svSeq),name:title,typeKey:'lnk',icon:'app',size:'1 KB',svAppId:id,meta:exe||name};
        items.push(entry);currentDesktop.selectedIcons=new Set([entry.id]);currentDesktop.iconAnchor=entry.id;
        svRefresh();
        showToast(svText('已发送到桌面','Added to desktop','바탕 화면에 추가됨'),title);
      }else if(action==='location'){
        showVirtualLocation(id);
      }else openApp('info',{id,tab:action});
    }
    function svSettings(container) {
      const w=windows.find(v=>v.appId==='settings');
      if (!w) return;
      window.SV09Preferences.render(container,{
        w, L:svText, root, stageEl, drive, state, desk:currentDesktop, t, esc,
        svName, svIcon, catalog, desktopCopy, layoutDesktopIcons, drawWallpaper,
        renderTaskbar, openApp, svPower, showToast,
        refresh:()=>appsMod.renderApp('settings',container,appApi)
      });
    }
    function svInfo(body,win,api){
      const {id='thispc',tab='properties'}=win.svOptions||{};
      const name=id==='profile'?files.name('profile'):svName(id);
      window.SV09Properties.render(body,{
        id,tab,lang:locale.slice(0,2),name,exe:svPrograms[id]?.[3]||'',icon:svIcon(id),
        openLocation:()=>svAction(id,'location'),close:api.close,setTitle:api.setTitle,
        setSize:(w,h)=>{
          body.closest('.rw-win').dataset.propertyPage=w>550?'permissions':'properties';
          api.resize(w,h);
        }
      });
    }
    function mountSVApp(win,body){
      win.svDispose?.();win.svDispose=null;
      const id=win.appId;
      const api={lang:locale.slice(0,2),state,root,files,drive,events:svEvents,options:win.svOptions||{},
        open:openApp,close:()=>closeWindow(win.id,true),refresh:svRefresh,notify:showToast,
        icon:svIcon,name:svName,captureFrame:()=>drawWallpaper(),catalog:catalog.ids,setFirewall};
      // A few native tools change their outer frame when a wizard gives way
      // to the main dialog. Snapped and maximized windows keep their layout.
      api.resize = (width, height) => {
        const el=body.closest('.rw-win');
        if(!el || !windowIsVisible(win) || win.maximized || win.snapped ||
          isMobileWidth(root) || !Number.isFinite(width) || !Number.isFinite(height)) return;
        const frame = floatingBounds(win);
        const targetW = clamp(Math.round(width), 205, stageEl.clientWidth || 1000);
        const targetH = clamp(Math.round(height), 108, stageEl.clientHeight || 580);
        if(frame.w === targetW && frame.h === targetH) return;
        win.x = Math.round(frame.x + (frame.w - targetW) / 2);
        win.y = Math.round(frame.y + (frame.h - targetH) / 2);
        win.w = targetW;
        win.h = targetH;
        const next = floatingBounds(win);
        Object.assign(win, next);
        applyBounds(el, next);
      };
      api.setTitle = value => {
        if(win.svTitle===value)return;
        win.svTitle=value;
        notifyTasks();
        const title=getAppTitle(win);
        const el=body.closest('.rw-win');
        if(el){
          el.setAttribute('aria-label',title);
          el.querySelector('.rw-win-name').textContent=title;
        }
        const task=root.querySelector('[data-tb-app="'+id+'"]');
        if(task) {
          task.title=title;
          task.setAttribute('aria-label',title);
          const text=task.querySelector('.rw-tb-app-txt');
          if(text)text.textContent=title;
        }
      };
      const module=catalog.renderers[id];
      if(module) {
        win.svDispose=window[module].mount(id,body,api);
        return;
      }
      if(toolIds.includes(id))win.svDispose=window.SV09Tools.mount(id,body,api);
      else if(panelIds.includes(id))win.svDispose=window.SV09Panel.mount(id,body,api);
      else if(id==='info')svInfo(body,win,api);
      else appsMod.renderApp(id,body,appApi);
    }
    function svPower(action){
      startOpen=quickOpen=false;
      closeBarPopup();renderPopovers();renderTaskbar();
      const status={
        shutdown:['已关闭网页桌面','Web desktop powered off','웹 데스크톱 종료'],
        restart:['正在重启网页桌面','Restarting the desktop','웹 데스크톱 다시 시작'],
        lock:['已锁定','Locked','잠금'],signout:['已注销','Signed out','로그아웃'],
        sleep:['睡眠','Sleeping','절전'],'switch-user':['切换用户','Switch user','사용자 전환']
      };
      if(!Object.hasOwn(status,action))return;
      const viewport=root.querySelector('.rw-os-viewport');
      if(root.querySelector('.sv-power-cover'))return;
      const curtain=document.createElement('div');
      curtain.className='sv-power-cover';curtain.setAttribute('role','dialog');curtain.tabIndex=-1;
      const title=svText(...status[action]);
      const enter=action==='shutdown'?svText('开机','Power on','켜기'):action==='sleep'?svText('唤醒','Wake','깨우기'):svText('登录','Sign in','로그인');
      curtain.innerHTML='<strong>'+title+'</strong>'+(action==='restart'?'':(action==='shutdown'?'':'<span>'+svIcon('user')+' Administrator</span>')+'<button>'+enter+'</button>');
      viewport.inert=true;
      root.querySelector('.rw-bezel').appendChild(curtain);
      svLog(title);
      const resume=()=>{
        if(!curtain.isConnected)return;
        curtain.remove();viewport.inert=false;
        renderWorkspace();focusFrontSurface();
      };
      curtain.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&action!=='restart')resume();};
      if(action==='restart'){
        curtain.focus();triggerRecovery();setTimeout(resume,1080);
      }else{
        if(['shutdown','signout'].includes(action)){currentDesktop.showingDesktop=true;renderWorkspace();}
        const b=curtain.querySelector('button');
        b.onclick=resume;b.focus({preventScroll:true});
      }
    }

    function systemDesktopIcons() {
      const labels = t().desktop.icons;
      const copy = desktopCopy();
      return [
        { id: 'profile', appId: 'arke', openPath: 'profile', icon: 'folder', label: 'Administrator' },
        { id: 'thispc', appId: 'arke', openPath: 'thispc', icon: 'thispc', label: labels.thispc },
        { id: 'network', appId: 'arke', openPath: 'network', icon: 'network', label: copy.network },
        { id: 'recycle', appId: 'arke', openPath: 'recycle', dest: 'recycle', icon: 'recycle', label: labels.recycle },
        { id: 'settings', appId: 'control', icon: 'settings', label: copy.settings }
      ];
    }

    // Open windows registry
    const windows = [];
    let nextDesktopNumber = 2;
    let currentDesktop = createDesktop(1);
    const desktops = [currentDesktop];
    const desktopWindows = (desk = currentDesktop) => windows.filter((win) => win.desktop === desk);
    const workspaceCopy = () => WORKSPACE_COPY[locale];
    const desktopCopy = () => DESKTOP_MENU_COPY[locale];
    const desktopName = (desk) => workspaceCopy().desktop.replace('{n}', desk.number);
    const windowIcon = win => svIcon(win.appId==='info' ? win.svOptions?.id || 'text' : appTaskbarId(win));

    // Default staggered bounds cleanly separated from the left icon column (Column 1 <= 136px)
    const DEFAULT_GEOM = {
      ...Object.fromEntries(Object.entries(svSizes).map(([id,[w,h]],i)=>[id,{x:158+23*(i%5),y:31+22*(i%4),w,h}])),
      arke: { x: 162, y: 20, w: 812, h: 526 },
      argus: { x: 182, y: 32, w: 810, h: 460 },
      terminal: { x: 224, y: 64, w: 700, h: 400 },
      settings: { x: 172, y: 32, w: 760, h: 440 },
      arch: { x: 208, y: 44, w: 740, h: 440 },
      footage: { x: 164, y: 28, w: 780, h: 445 }
    };

    hostContainer.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'rw-os-root';
    root.tabIndex = 0;
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', 'RustWindows11 Web OS');
    hostContainer.appendChild(root);

    function syncDocumentTitle(event, value) {
      const frame = event.target.closest('.rw-win');
      const model = frame && windows.find(item => item.id === frame.dataset.winId);
      if (!model) return;
      notifyTasks();
      // File and drawing titles change without a full desktop render.
      // Keep the same session marker as the switcher and the task list.
      const title = formatAppTitle(model, value);
      frame.querySelector('.rw-win-name').textContent = title;
      frame.setAttribute('aria-label', title);
      if (taskbarWindow(model.appId) !== model) return;
      const task = root.querySelector('[data-tb-app="' + model.appId + '"]');
      if (!task) return;
      task.title = title;
      task.setAttribute('aria-label', title);
      const text = task.querySelector('.rw-tb-app-txt');
      if (text) text.textContent = title;
    }
    root.addEventListener('rw-arke-location', event =>
      syncDocumentTitle(event, event.detail.name + ' - Arke'));
    root.addEventListener('rw-paint-document', event =>
      syncDocumentTitle(event, event.detail.title));

    function getAppTitle(win) {
      return formatAppTitle(win, appTitle(win));
    }
    function formatAppTitle(win, title) {
      return win.svOptions?.elevated ? svText('管理员','Administrator','관리자')+' · '+title : title;
    }
    function appTitle(win) {
      if (win.svTitle) return win.svTitle;
      if (win.appId === 'argus') return 'Argus';
      if (win.appId === 'wabmig') return svText('导入 Windows 联系人','Import Windows Contacts','Windows 연락처 가져오기');
      if (win.appId === 'notepad3') return win.svTitle || svText('未命名','Untitled','제목 없음')+' - Notepad3';
      if (win.appId === 'settings') return svName('settings');
      if (win.appId === 'arke') {
        const tab = state.arke.tabs.find(x => x.id === state.arke.activeTabId);
        if (tab) return files.name(tab.path) + ' - Arke';
      }
      const tt = t();
      if (win.appId === 'arch' && state.arch.tab === 'paint') {
        return appsMod.getPaintTitle?.(state, locale) || tt.startMenu.items.paint.name;
      }
      return tt.apps[win.appId]?.title || svName(win.appId);
    }

    function showToast(msg, sub, isAlert) {
      const toastEl = root.querySelector('.rw-toast');
      if (!toastEl) return;
      clearTimeout(toastTimer);
      toastEl.className = `rw-toast is-visible ${isAlert ? 'is-alert' : ''}`;
      toastEl.innerHTML = `<b>${esc(msg)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}`;
      toastTimer = setTimeout(() => {
        toastEl.classList.remove('is-visible');
      }, 3200);
    }

    function setFirewall(on) {
      state.security.firewallOn = Boolean(on);
      renderTaskbar();
      renderQuickSettings();
      const settingsWin = windows.find((w) => w.appId === 'settings');
      if (settingsWin) {
        const body = root.querySelector(`.rw-win[data-win-id="${settingsWin.id}"] .rw-win-body`);
        if (body) appsMod.renderApp('settings', body, appApi);
      }
    }

    const files = window.RWFiles.create(state.arke, {
      locale: () => locale,
      toast: showToast,
      changed: () => {
        const arkeWin = windows.find((w) => w.appId === 'arke');
        if (arkeWin) {
          arkeWin.needsRender = true;
          renderWindows();
        }
        renderDesktopIcons();
      },
      open: (path) => openApp('arke', { path })
    });

    // The recording starts with just five system icons.
    for(const f of state.arke.fs.desktop.splice(0)){
      f.textContent=f.meta||'SV09';state.arke.fs.documents.push(f);
    }
    function triggerRecovery() {
      // Idempotency lock: repeated triggers during recovery window are no-ops
      if (shellStatus === 'recovering') return false;
      shellStatus = 'recovering';
      startOpen = false;
      quickOpen = false;
      switcherOpen = null;
      contextMenu = null;
      mobileWinPickerOpen = false;
      layoutsOpen = false;
      hideOverview();
      hideTaskPreview();
      cancelGesture?.();
      cancelArkeDrag();

      renderBezel();
      renderPopovers();
      const stage = root.querySelector('.rw-desktop-stage');
      const taskbar = root.querySelector('.rw-taskbar');
      const dock = root.querySelector('.rw-mobile-dock');
      const iconsLayer = root.querySelector('.rw-desktop-icons');
      const recoveryBanner = root.querySelector('.rw-recovery-banner');

      if (stage) stage.classList.add('is-recovering');
      if (taskbar) taskbar.classList.add('is-shell-hidden');
      if (taskbar) taskbar.inert = true;
      if (dock) dock.inert = true;
      root.querySelectorAll('[data-wc="move"]').forEach((button) => { button.disabled = true; });
      if (iconsLayer) iconsLayer.classList.add('is-shell-hidden');
      if (recoveryBanner) {
        const r = t().recovery;
        recoveryBanner.innerHTML = `
          <div class="rw-recovery-pulse"></div>
          <div class="rw-recovery-copy">
            <div class="rw-recovery-top">
              <b>${esc(r.title)}</b>
              <span class="rw-recovery-ms rw-mono" data-role="recovery-ms">0 ms / 1000 ms</span>
            </div>
            <span>${esc(r.desc)}</span>
          </div>
        `;
        recoveryBanner.hidden = false;
      }

      // Refresh Argus button disabled state if open
      const argusWin = windows.find((w) => w.appId === 'argus');
      if (argusWin) {
        const body = root.querySelector(`.rw-win[data-win-id="${argusWin.id}"] .rw-win-body`);
        if (body) appsMod.renderApp('argus', body, appApi);
      }

      const shatterCanvas = root.querySelector('.rw-shatter-canvas');
      const startTs = performance.now();
      const shards = !reducedMotion ? createShatterShards(shatterCanvas) : [];

      cancelAnimationFrame(recoveryRaf);
      const stepRecoveryFx = (now) => {
        const elapsed = Math.min(1000, Math.max(0, Math.round(now - startTs)));
        const msEl = recoveryBanner?.querySelector('[data-role="recovery-ms"]');
        if (msEl) msEl.textContent = `${elapsed} ms / 1000 ms`;
        if (!reducedMotion && shatterCanvas && shards.length) {
          drawShatterFrame(shatterCanvas, shards, elapsed / 1000);
        }
        if (shellStatus === 'recovering' && elapsed < 1000) {
          recoveryRaf = requestAnimationFrame(stepRecoveryFx);
        }
      };
      recoveryRaf = requestAnimationFrame(stepRecoveryFx);

      clearTimeout(recoveryTimer);
      recoveryTimer = setTimeout(() => {
        cancelAnimationFrame(recoveryRaf);
        if (shatterCanvas) {
          const sctx = shatterCanvas.getContext('2d');
          if (sctx) sctx.clearRect(0, 0, shatterCanvas.width, shatterCanvas.height);
        }
        shellStatus = 'running';
        if (stage) stage.classList.remove('is-recovering');
        if (taskbar) taskbar.classList.remove('is-shell-hidden');
        if (taskbar) taskbar.inert = false;
        if (dock) dock.inert = false;
        root.querySelectorAll('[data-wc="move"]').forEach((button) => { button.disabled = false; });
        if (iconsLayer) iconsLayer.classList.remove('is-shell-hidden');
        if (recoveryBanner) recoveryBanner.hidden = true;

        renderBezel();
        renderTaskbar();
        const r = t().recovery;
        showToast(r.doneTitle, r.doneDesc, false);

        const argusW = windows.find((w) => w.appId === 'argus');
        if (argusW) {
          const body = root.querySelector(`.rw-win[data-win-id="${argusW.id}"] .rw-win-body`);
          if (body) appsMod.renderApp('argus', body, appApi);
        }
      }, 1000);

      return true;
    }

    // A metadata drop and a drop from Arke both use the cursor's actual grid cell.
    function atDesktopPoint(e, perform) {
      const before = new Set(files.list('desktop').map(item => item.id));
      const point = stagePoint(e);
      if (!perform() || !iconGrid || currentDesktop.autoArrange) return;
      const added = files.list('desktop').map(item => item.id).filter(id => !before.has(id));
      if (!added.length) return;
      const { columns, rows, slots, metrics } = iconGrid;
      const { width, height, gapX, gapY, insetX, insetY } = metrics;
      const col = clamp(Math.floor((point.x-insetX+gapX/2)/(width+gapX)),0,columns-1);
      const row = clamp(Math.floor((point.y-insetY+gapY/2+desktopIconsLayer.scrollTop)/(height+gapY)),0,rows-1);
      const taken = new Set();
      for (const [id, slot] of slots) {
        if (!added.includes(id)) taken.add(slot.column*rows+slot.row);
      }
      const cells=[];
      for(let c=0;c<columns;c++)for(let r=0;r<rows;r++){
        if(!taken.has(c*rows+r))cells.push({column:c,row:r,d:((c-col)*(width+gapX))**2+((r-row)*(height+gapY))**2});
      }
      cells.sort((a,b)=>a.d-b.d);
      const next = new Map([...slots,...currentDesktop.iconSlots]);
      added.forEach((id,i)=>{if(cells[i]) next.set(id,{column:cells[i].column,row:cells[i].row});});
      currentDesktop.iconSlots=next;
      currentDesktop.selectedIcons=new Set(added);
      currentDesktop.iconAnchor=added[0];
      layoutDesktopIcons();
      syncDesktopSelection();
    }

    const taskObservers = new Set();
    let queuedTasks=false, taskStamp='';
    function listTasks() {
      return windows.map(win=>{
        const appId=appTaskbarId(win);
        return {id:win.id,appId,title:getAppTitle(win),
          exe:svPrograms[appId]?.[3] || svName(appId),minimized:!!win.minimized};
      });
    }
    function notifyTasks() {
      if (!taskObservers.size || queuedTasks) return;
      queuedTasks=true;
      queueMicrotask(()=>{
        queuedTasks=false;
        const tasks=listTasks(), next=JSON.stringify(tasks);
        if (next===taskStamp) return;
        taskStamp=next;
        for (const observer of [...taskObservers]) observer(tasks);
      });
    }
    const appApi = {
      listTasks,
      onTasksChanged(fn) {
        taskObservers.add(fn);
        return ()=>taskObservers.delete(fn);
      },
      closeTask: id => {
        if (!windows.some(w=>w.id===id))return false;
        closeWindow(id,true);
        return true;
      },
      activateTask: id => {
        if (!windows.some(w=>w.id===id))return false;
        focusWindowContent(id);
        return true;
      },
      open: openApp,
      atDesktopPoint,
      openVirtualItem,
      renderPreferences: svSettings,
      openPaint: item => openApp('paint', { image: item }),
      t,
      state,
      files,
      toast: (msg) => {
        // Arke updates the shared clipboard before announcing its cut or copy action.
        syncDesktopSelection();
        showToast(msg);
      },
      setFirewall,
      triggerRecovery,
      getShellStatus: () => shellStatus,
      onMaterialChange: () => {
        drawWallpaper();
      }
    };

    /* -----------------------------------------------------------
       Window Management
       ----------------------------------------------------------- */
    function windowForApp(appId) {
      let win = windows.find((w) => w.appId === appId);
      if (win) return win;
      const { clientWidth: stageW, clientHeight: stageH } = stageEl;
      const fallback=DEFAULT_GEOM[appId], ref=referenceFrames[appId];
      const [left,top,width,height]=ref || [fallback.x,fallback.y,fallback.w,fallback.h];
      const sw=stageW||1000, sh=stageH||580;
      // Preserve tool/dialog sizes. Large editors initially leave a rim
      // of desktop visible and can still be maximized or snapped.
      const w=Math.min(width, Math.max(360, sw - (width>=960 ? Math.round(sw*.074) : 16)));
      const h=Math.min(height, Math.max(192, sh - 16));
      const x=clamp(Math.round(left*(sw-w)/Math.max(1,1600-width)),0,Math.max(0,sw-w));
      const y=appId==='run' ? Math.max(0,sh-h-9) : clamp(Math.round(top*(sh-h)/Math.max(1,856-height)),0,Math.max(0,sh-h));
      win = { id:'win-'+appId, appId, x, y, w, h, desktop:currentDesktop, minimized:false, maximized:false, snapped:null, z:0 };
      if(appId==='tabtip'){
        win.x=Math.round((sw-w)/2);
        win.y=Math.max(0,sh-h);
      }
      if(appId==='arke')win.fileMode=fileWindowMode;
      windows.push(win);
      return win;
    }

    function windowIsVisible(win) {
      return win.desktop === currentDesktop && !currentDesktop.showingDesktop && !win.minimized
        && (!isMobileWidth(root) || currentDesktop.activeWinId === win.id);
    }

    function repairDesktopFocus(desk) {
      const visible = desktopWindows(desk).filter((win) => !win.minimized);
      const front = visible.sort((a, b) => b.z - a.z)[0];
      const active = visible.find((win) => win.id === desk.activeWinId) || front;
      desk.activeWinId = active?.id || null;
      if (active && active !== front) active.z = ++nextZ;
      if (!active) desk.showingDesktop = false;
    }

    function setCurrentDesktop(desk) {
      if (desk === currentDesktop) return;
      dismissSnapAssist();
      cancelGesture?.();
      cancelArkeDrag();
      if (!desktopEditor.hidden) closeDesktopEditor(false);
      currentDesktop = desk;
      repairDesktopFocus(desk);
      stageEl.dataset.wallpaper = desk.wallpaper;
      renderDesktopIcons();
      drawWallpaper();
    }

    function moveWindow(win, target) {
      const source = win.desktop;
      if (source === target) return;
      // A window moved to another desktop cannot evict an existing snap slot.
      if (win.snapped && snapOccupants(win, win.snapped, target).length) win.snapped = null;
      win.desktop = target;
      repairDesktopFocus(source);
    }

    function activateWindow(win) {
      dismissSnapAssist();
      setCurrentDesktop(win.desktop);
      currentDesktop.showingDesktop = false;
      win.minimized = false;
      win.z = ++nextZ;
      currentDesktop.activeWinId = win.id;
    }

    function renderWorkspace() {
      renderWindows();
      renderTaskbar();
      renderPopovers();
      renderMobileDock();
    }

    function openApp(appId, opts = {}) {
      if (appId === 'notepad') appId='notepad3';
      if (appId === 'wab') {
        state.arke.fs.Contacts ??= [];
        return openApp('arke',{...opts,path:'Contacts'});
      }
      if (appId !== 'paint' && !Object.hasOwn(DEFAULT_GEOM, appId)) return null;
      startOpen = false;
      quickOpen = false;
      switcherOpen = null;
      contextMenu = null;
      mobileWinPickerOpen = false;
      layoutsOpen = false;
      hideOverview();
      hideTaskPreview();

      const launchFeedback = window.SV09Media?.startupFeedback?.(appId,locale.slice(0,2));
      if (launchFeedback) {
        svLog(svName(appId)+' · '+launchFeedback);
        renderWorkspace();
        focusFrontSurface();
        showToast(svName(appId), launchFeedback);
        return null;
      }
      let needsRerender = false;
      if(appId==='argus' && ['processes','startup','performance','services'].includes(opts.tab)){
        state.argus.activeTab=opts.tab;needsRerender=true;
      }
      if(appId==='footage' && state.footage.clips.includes(opts.clip)){
        state.footage.activeClip=opts.clip;needsRerender=true;
      }
      if (appId === 'paint') {
        appsMod.preparePaint?.(state, opts.image);
        state.arch.tab = 'paint';
        appId = 'arch';
        needsRerender = true;
      } else if (appId === 'arch' && opts.subtab) {
        state.arch.tab = opts.subtab;
        needsRerender = true;
      }

      if (appId === 'arke' && opts.path && files.has(opts.path)) {
        const activeTab = state.arke.tabs.find((tb) => tb.id === state.arke.activeTabId) || state.arke.tabs[0];
        if (activeTab) {
          activeTab.path = opts.path;
          activeTab.selectedId = opts.fileId || null;
          activeTab.selectedIds = opts.fileId ? [opts.fileId] : [];
          activeTab.anchorId = opts.fileId || null;
          activeTab.query = '';
          needsRerender = true;
        }
      }

      const win = windowForApp(appId);
      if(Object.keys(opts).length||!win.svOptions||appId==='settings'||appId==='events'||(appId==='wabmig'&&win.svOptions.contactId)||win.svOptions.elevated){
        win.svOptions={...opts};
        if(Object.hasOwn(svSizes,appId)||appId==='settings')needsRerender=true;
      }
      svLog(svText('打开','Opened','열기')+' · '+svName(appTaskbarId(win)));
      if (needsRerender) win.needsRender = true;
      activateWindow(win);
      renderWorkspace();
      focusFrontSurface();

      if (appId === 'terminal') {
        const inp = root.querySelector(`.rw-win[data-win-id="${win.id}"] .rw-term-input`);
        if (inp) setTimeout(() => {
          if (currentDesktop.activeWinId === win.id && windowIsVisible(win)) inp.focus({ preventScroll: true });
        }, 20);
      }
      return win;
    }

    function focusWindow(winId) {
      const win = windows.find((w) => w.id === winId);
      if (!win) return;
      hideOverview();
      hideTaskPreview();
      startOpen = false;
      quickOpen = false;
      contextMenu = null;
      activateWindow(win);
      switcherOpen = null;
      mobileWinPickerOpen = false;
      layoutsOpen = false;
      renderWorkspace();
    }

    function focusWindowContent(winId) {
      focusWindow(winId);
      (root.querySelector(`.rw-win[data-win-id="${winId}"]:not(.is-minimized)`) || root).focus({ preventScroll: true });
    }

    function minimizeWindow(winId) {
      const win = windows.find((w) => w.id === winId);
      if (!win) return;
      hideTaskPreview();
      win.minimized = true;
      repairDesktopFocus(win.desktop);
      const hadFocus = document.activeElement?.closest('.rw-win')?.dataset.winId === winId;
      renderWorkspace();
      if (hadFocus) (root.querySelector('.rw-win.is-active') || root).focus({ preventScroll: true });
    }

    function snapOccupants(win, layout, desk = win.desktop) {
      return desktopWindows(desk).filter((other) => other !== win && snapSlotsOverlap(layout, other.snapped));
    }

    function setWindowLayout(win, layout) {
      if (layout === 'max') {
        if (!win.maximized) win.restoreSnap = win.snapped;
        win.maximized = true;
        win.snapped = null;
        return;
      }
      win.maximized = false;
      win.restoreSnap = null;
      win.snapped = layout;
      if (layout) {
        for (const other of snapOccupants(win, layout)) other.snapped = null;
      }
    }

    function toggleMaximizeWindow(win) {
      const restore = win.restoreSnap;
      const layout = win.maximized ? (restore && !snapOccupants(win, restore).length ? restore : null) : 'max';
      setWindowLayout(win, layout);
      activateWindow(win);
      renderWorkspace();
    }

    function closeWindow(winId, endTask = false) {
      const idx = windows.findIndex((w) => w.id === winId);
      if (idx === -1) return;
      // Only an explicit End task bypasses the app's normal close prompt.
      if (!endTask && windows[idx].appId === 'voiceaccess') {
        const view = root.querySelector('.rw-win[data-app-id="voiceaccess"]');
        if(view?.querySelector('[data-voice-welcome]:not([hidden]),[data-voice-confirm]:not([hidden])')) {
          focusWindowContent(winId);
          const cancel=view.querySelector('[data-action="voice-cancel"]');
          if(cancel) { cancel.click();return; }
        }
      }
      cancelGesture?.();
      hideTaskPreview();
      const hadFocus = document.activeElement?.closest('.rw-win')?.dataset.winId === winId;
      const [closed] = windows.splice(idx, 1);
      closed.svDispose?.();
      svLog(svText('关闭','Closed','닫기')+' · '+svName(appTaskbarId(closed)));
      repairDesktopFocus(closed.desktop);
      renderWorkspace();
      if (hadFocus) (root.querySelector('.rw-win.is-active') || root).focus({ preventScroll: true });
    }

    function toggleTaskbarApp(appId) {
      const existing = windows.find((w) => w.appId === appId);
      if (!existing) {
        openApp(appId);
        return;
      }
      if (!windowIsVisible(existing)) {
        focusWindow(existing.id);
      } else if (currentDesktop.activeWinId === existing.id && !isMobileWidth(root)) {
        minimizeWindow(existing.id);
      } else {
        focusWindow(existing.id);
      }
    }

    /* -----------------------------------------------------------
       Render Shell Frame
       ----------------------------------------------------------- */
    root.innerHTML = `
      <div class="rw-bezel">
        <div class="rw-bezel-bar">
          <div class="rw-bezel-left">
            <span class="rw-bezel-led"></span>
            <strong class="rw-bezel-title"></strong>
            <span class="rw-sim-badge" data-role="bezel-sim"></span>
          </div>
          <div class="rw-bezel-actions">
            <button type="button" class="rw-bezel-btn sv-switch" data-bezel="switcher" aria-haspopup="dialog" aria-keyshortcuts="Alt+Q"><svg viewBox="0 0 20 18" width="16" height="15" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="1.5" y="6" width="12" height="10" rx="1.4"/><path d="M6 4V2h12v10h-2.5"/></svg><span></span></button>
            <button type="button" class="rw-bezel-btn rw-wm-trigger" data-bezel="layouts" aria-expanded="false" aria-controls="rw-wm-layout-panel" aria-keyshortcuts="${LAYOUT_SHORTCUT}">${ICONS.layout}<span></span></button>
            <button type="button" class="rw-bezel-btn is-ember" data-bezel="crash"></button>
            <button type="button" class="rw-bezel-btn is-primary" data-bezel="fullscreen"></button>
          </div>
        </div>

        <div class="rw-os-viewport">
          <div class="rw-desktop-stage" data-wallpaper="venom" data-file-dest="desktop">
            <canvas class="rw-wallpaper-canvas" aria-hidden="true"></canvas>
            <div class="rw-desktop-icons" role="group"></div>
            <div class="rw-desktop-selection" aria-hidden="true" hidden></div>
            <div class="rw-desktop-drag-label" aria-hidden="true" hidden></div>
            <div class="rw-windows-layer"></div>
            <div class="rw-wm-snap-preview" hidden aria-hidden="true"></div>
            <section class="rw-sv-snap-assist" role="dialog" hidden></section>
            <canvas class="rw-shatter-canvas" aria-hidden="true"></canvas>
            <div class="rw-recovery-banner" hidden role="status" aria-live="assertive"></div>
            <div class="rw-toast" role="status" aria-live="polite"></div>
            <div class="rw-start-popover" hidden></div>
            <div class="rw-quick-popover" hidden></div>
            <div class="rw-switcher-overlay" hidden></div>
            <div class="rw-context-menu" role="menu" hidden></div>
            <div class="rw-desktop-editor" hidden></div>
            <div id="rw-ws-compact-windows" class="rw-mobile-winpicker" hidden></div>
            <section id="rw-wm-layout-panel" class="rw-wm-panel" hidden></section>
            <section id="rw-ws-overview" class="rw-ws-panel rw-ws-overview" role="dialog" hidden></section>
            <section id="rw-ws-preview" class="rw-ws-panel rw-ws-preview" role="dialog" hidden></section>
          </div>

          <div class="rw-taskbar"></div>
          <div class="rw-mobile-dock"></div>
        </div>

        <div class="rw-bezel-foot">
          <span class="rw-bezel-status"></span>
          <span class="rw-bezel-hint"></span>
        </div>
      </div>
    `;

    const stageEl = root.querySelector('.rw-desktop-stage');
    const desktopIconsLayer = root.querySelector('.rw-desktop-icons');
    const desktopSelection = stageEl.querySelector('.rw-desktop-selection');
    const desktopDragLabel = stageEl.querySelector('.rw-desktop-drag-label');
    const desktopEditor = stageEl.querySelector('.rw-desktop-editor');
    desktopEditor.addEventListener('pointerdown', (event) => {
      if (event.target === desktopEditor) closeDesktopEditor();
    });
    const snapPreview = root.querySelector('.rw-wm-snap-preview');
    const snapAssistant = root.querySelector('.rw-sv-snap-assist');
    const snapDivider = document.createElement('div');
    snapDivider.className = 'rw-sv-snap-divider';
    snapDivider.hidden = true;
    snapDivider.tabIndex = 0;
    snapDivider.setAttribute('role', 'separator');
    snapDivider.setAttribute('aria-orientation', 'vertical');
    root.querySelector('.rw-windows-layer').appendChild(snapDivider);
    let snapAssist = null;
    const layoutButton = root.querySelector('[data-bezel="layouts"]');
    const layoutsPanel = root.querySelector('.rw-wm-panel');
    const overviewPanel = root.querySelector('.rw-ws-overview');
    const previewPanel = root.querySelector('.rw-ws-preview');

    function renderBezel() {
      const tt = t().bezel;
      const isFs = cssFullscreen || Boolean(document.fullscreenElement && root.contains(document.fullscreenElement));
      root.classList.toggle('os-fullscreen', cssFullscreen);
      positionSnapDivider();

      if (!document.body.classList.contains('sv-standalone') || !root.querySelector('.sv-return')) {
        root.querySelector('.rw-bezel-title').textContent = tt.brand;
      }
      root.querySelector('[data-role="bezel-sim"]').textContent = tt.simBadge;
      const switchButton=root.querySelector('[data-bezel="switcher"]');
      switchButton.querySelector('span').textContent=LAYOUT_COPY[locale].switcher;
      switchButton.setAttribute('aria-label', LAYOUT_COPY[locale].switcher);
      switchButton.disabled=shellStatus==='recovering';
      switchButton.title=LAYOUT_COPY[locale].switcher+' (Alt + Q)';
      const layoutsTitle = LAYOUT_COPY[locale].title;
      layoutButton.querySelector('span').textContent = layoutsTitle;
      layoutButton.title = `${layoutsTitle} (${LAYOUT_SHORTCUT})`;
      layoutButton.setAttribute('aria-label', layoutsTitle);
      layoutButton.disabled = shellStatus === 'recovering';
      root.querySelector('[data-bezel="crash"]').textContent = tt.crashTest;
      root.querySelector('[data-bezel="fullscreen"]').textContent = isFs ? tt.exitFullscreen : tt.fullscreen;
      root.querySelector('.rw-bezel-status').textContent = shellStatus === 'recovering' ? tt.statusRecovering : tt.statusRunning;
      root.querySelector('.rw-bezel-hint').textContent = tt.shortcutHint;
    }

    function focusFrontSurface() {
      const active = currentDesktop.showingDesktop ? null :
        root.querySelector('.rw-windows-layer > .rw-win.is-active:not(.is-minimized)');
      if (active && active.contains(document.activeElement) && document.activeElement.matches('textarea,input,select,[contenteditable=true]')) return;
      const entry = active?.querySelector('.svdc-ise-area') || active?.querySelector('.sv-run-input,.sv-note-editor,.sv-console-input,.sv-wab select,.rw-term-input');
      (entry || active || root).focus({ preventScroll: true });
    }

    function toggleDesktop() {
      cancelGesture?.();
      hideOverview();
      hideTaskPreview();
      if (currentDesktop.showingDesktop || windows.some(windowIsVisible)) currentDesktop.showingDesktop = !currentDesktop.showingDesktop;
      startOpen = false;
      quickOpen = false;
      switcherOpen = null;
      contextMenu = null;
      mobileWinPickerOpen = false;
      renderWorkspace();
      if (!layoutsOpen) focusFrontSurface();
    }

    function toggleLayouts() {
      if (shellStatus === 'recovering') return;
      dismissSnapAssist();
      hideOverview();
      hideTaskPreview();
      layoutsOpen = !layoutsOpen;
      startOpen = false;
      quickOpen = false;
      switcherOpen = null;
      contextMenu = null;
      mobileWinPickerOpen = false;
      renderPopovers();
      renderTaskbar();
      renderMobileDock();
      if (layoutsOpen) layoutsPanel.querySelector('select:enabled,button:enabled')?.focus({ preventScroll: true });
      else layoutButton.focus({ preventScroll: true });
    }

    function renderLayouts() {
      layoutButton.setAttribute('aria-expanded', String(layoutsOpen));
      layoutsPanel.hidden = !layoutsOpen;
      if (!layoutsOpen) return;
      const copy = LAYOUT_COPY[locale];
      const compact = isMobileWidth(root);
      const apps = Object.keys(DEFAULT_GEOM).filter(id=>!['info','notepad','wab'].includes(id));
      const local = desktopWindows();
      const ordered = local.sort((a, b) => b.z - a.z);
      const snappedRight = ordered.find((w) => w.snapped === 'right')?.appId;
      const left = ordered.find((w) => w.snapped === 'left')?.appId || ordered.find((w) => w.appId !== snappedRight)?.appId
        || (snappedRight === 'arke' ? 'terminal' : 'arke');
      const right = snappedRight || ordered.find((w) => w.appId !== left)?.appId
        || (left === 'terminal' ? 'arke' : 'terminal');
      const options = (selected) => apps.map((appId) => {
        const label = getAppTitle({ appId });
        const win = windows.find((other) => other.appId === appId);
        const location = win && win.desktop !== currentDesktop ? ` · ${desktopName(win.desktop)} →` : '';
        return `<option value="${appId}"${appId === selected ? ' selected' : ''}>${esc(label + location)}</option>`;
      }).join('');

      layoutsPanel.setAttribute('aria-label', copy.title);
      layoutsPanel.innerHTML = `
        <header class="rw-wm-panel-head"><b>${esc(copy.title)}</b><kbd>${LAYOUT_SHORTCUT}</kbd></header>
        ${compact ? '' : `
          <div class="rw-wm-apps">
            <label>${esc(copy.left)}<select data-wm-app="left">${options(left)}</select></label>
            <label>${esc(copy.right)}<select data-wm-app="right">${options(right)}</select></label>
          </div>
          <button type="button" class="rw-wm-action is-primary" data-wm="pair">${ICONS.layout}<span>${esc(copy.pair)}</span></button>
          <button type="button" class="rw-wm-action" data-wm="restore" ${local.some((w) => w.maximized || w.snapped) ? '' : 'disabled'}>${ICONS.restore}<span>${esc(copy.restore)}</span></button>
        `}
        <button type="button" class="rw-wm-action" data-wm="desktop" aria-keyshortcuts="${DESKTOP_SHORTCUT}" ${currentDesktop.showingDesktop || windows.some(windowIsVisible) ? '' : 'disabled'}>${ICONS.thispc}<span>${esc(currentDesktop.showingDesktop ? copy.resume : copy.desktop)}</span><kbd>${DESKTOP_SHORTCUT}</kbd></button>
        <button type="button" class="rw-wm-action" data-wm="switcher">${ICONS.arch}<span>${esc(copy.switcher)}</span><kbd>Alt+Q</kbd></button>
        <p class="rw-wm-hint">${esc(compact ? copy.compact : SNAP_COPY[locale].hint)}</p>
      `;

      const leftSelect = layoutsPanel.querySelector('[data-wm-app="left"]');
      const rightSelect = layoutsPanel.querySelector('[data-wm-app="right"]');
      const pairBtn = layoutsPanel.querySelector('[data-wm="pair"]');
      layoutsPanel.onchange = () => {
        if (pairBtn) pairBtn.disabled = leftSelect.value === rightSelect.value;
      };
      layoutsPanel.onclick = (e) => {
        const action = e.target.closest('[data-wm]')?.dataset.wm;
        if (action === 'pair' && leftSelect.value !== rightSelect.value && !isMobileWidth(root)) {
          const leftWin = windowForApp(leftSelect.value);
          const rightWin = windowForApp(rightSelect.value);
          moveWindow(leftWin, currentDesktop);
          moveWindow(rightWin, currentDesktop);
          setWindowLayout(leftWin, 'left');
          setWindowLayout(rightWin, 'right');
          activateWindow(rightWin);
          activateWindow(leftWin);
          layoutsOpen = false;
          renderWorkspace();
          layoutButton.focus({ preventScroll: true });
        } else if (action === 'restore') {
          for (const win of desktopWindows()) setWindowLayout(win, null);
          layoutsOpen = false;
          renderWorkspace();
          layoutButton.focus({ preventScroll: true });
        } else if (action === 'desktop') {
          toggleDesktop();
          layoutsPanel.querySelector('[data-wm="desktop"]').focus({ preventScroll: true });
        } else if (action === 'switcher') {
          openSwitcher(0, layoutButton);
        }
      };
    }

    function layoutDesktopIcons() {
      const layer = desktopIconsLayer;
      const icons = Array.from(layer.querySelectorAll('.rw-desk-icon'));
      const size = currentDesktop.iconSize;
      for (const icon of icons) applyDesktopIconOffset(icon);
      const metrics = { ...DESKTOP_GRID, ...DESKTOP_VIEW_SIZES[size] };
      layer.dataset.iconSize = size;
      for (const [property, value] of Object.entries(metrics)) {
        layer.style.setProperty(`--rw-icon-${property}`, `${value}px`);
      }
      const wide = !isMobileWidth(root);
      layer.classList.toggle('rw-icons-grid', wide);
      if (!wide) {
        layer.classList.remove('rw-icons-scroll');
        iconGrid = null;
        return;
      }

      const { width, height, gapX, gapY, insetX, insetY } = metrics;
      const columnCount = (availableWidth) => Math.max(1, Math.floor((availableWidth - 2 * insetX + gapX) / (width + gapX)));
      const fitRows = Math.max(1, Math.floor((stageEl.clientHeight - 2 * insetY + gapY) / (height + gapY)));
      const fitColumns = columnCount(stageEl.clientWidth);
      const needsScroll = icons.length > fitRows * fitColumns;
      const columns = needsScroll ? columnCount(stageEl.clientWidth - 14) : fitColumns;
      const rows = Math.max(fitRows, Math.ceil(icons.length / columns));
      layer.classList.toggle('rw-icons-scroll', needsScroll);
      layer.style.setProperty('--rw-icon-columns', String(columns));
      layer.style.setProperty('--rw-icon-rows', String(rows));

      const slots = new Map();
      const occupied = new Map();
      const place = (icon, slot) => {
        slots.set(icon.dataset.iconId, slot);
        occupied.set(slot.column * rows + slot.row, icon.dataset.iconId);
        applyIconSlot(icon, slot);
      };

      if (currentDesktop.autoArrange) {
        const order = (icon) => {
          const slot = currentDesktop.iconSlots.get(icon.dataset.iconId);
          return slot ? slot.column * rows + slot.row : Infinity;
        };
        icons.sort((a, b) => order(a) - order(b));
      }
      // Keep visible manual cells when the desktop temporarily gets smaller.
      for (const icon of currentDesktop.autoArrange ? [] : icons) {
        const slot = currentDesktop.iconSlots.get(icon.dataset.iconId);
        if (slot && slot.column < columns && slot.row < rows && !occupied.has(slot.column * rows + slot.row)) {
          place(icon, slot);
        }
      }
      let nextCell = 0;
      for (const icon of icons) {
        if (slots.has(icon.dataset.iconId)) continue;
        while (occupied.has(nextCell)) nextCell++;
        place(icon, { column: Math.floor(nextCell / rows), row: nextCell % rows });
      }
      iconGrid = { columns, rows, slots, occupied, metrics };
    }

    function applyDesktopIconOffset(icon) {
      const offset = currentDesktop.iconOffsets.get(icon.dataset.iconId);
      icon.style.setProperty('--sv-icon-x', (offset?.x || 0) + 'px');
      icon.style.setProperty('--sv-icon-y', (offset?.y || 0) + 'px');
    }

    function applyIconSlot(el, { column, row }) {
      el.style.setProperty('--rw-icon-column', String(column + 1));
      el.style.setProperty('--rw-icon-row', String(row + 1));
    }

    function selectedDesktopFiles() {
      const selected = currentDesktop.selectedIcons;
      return files.list('desktop').filter((item) => selected.has(item.id)).map((item) => item.id);
    }

    function syncDesktopSelection() {
      const clipboard = state.arke.clipboard;
      for (const icon of desktopIconsLayer.querySelectorAll('.rw-desk-icon')) {
        const id = icon.dataset.iconId;
        const selected = currentDesktop.selectedIcons.has(id);
        icon.classList.toggle('is-selected', selected);
        icon.setAttribute('aria-pressed', String(selected));
        icon.classList.toggle('is-cut', clipboard?.move === true && clipboard.ids.includes(id));
      }
    }

    function desktopIconsInOrder() {
      const icons = Array.from(desktopIconsLayer.querySelectorAll('.rw-desk-icon'));
      if (iconGrid) {
        const cell = (icon) => {
          const slot = iconGrid.slots.get(icon.dataset.iconId);
          return slot ? slot.column * iconGrid.rows + slot.row : Number.MAX_SAFE_INTEGER;
        };
        icons.sort((a, b) => cell(a) - cell(b));
      }
      return icons;
    }

    function selectDesktopIcon(id, event) {
      const selected = currentDesktop.selectedIcons;
      const toggle = event.ctrlKey || event.metaKey;
      if (event.shiftKey && currentDesktop.iconAnchor) {
        const ids = desktopIconsInOrder().map((button) => button.dataset.iconId);
        const from = ids.indexOf(currentDesktop.iconAnchor);
        const to = ids.indexOf(id);
        if (!toggle) selected.clear();
        ids.slice(Math.min(from, to), Math.max(from, to) + 1).forEach((key) => selected.add(key));
      } else {
        if (!toggle) selected.clear();
        if (toggle && selected.has(id)) selected.delete(id);
        else selected.add(id);
        currentDesktop.iconAnchor = id;
      }
      syncDesktopSelection();
    }

    function selectAllDesktopIcons() {
      currentDesktop.selectedIcons = new Set(Array.from(desktopIconsLayer.querySelectorAll('.rw-desk-icon'), (button) => button.dataset.iconId));
      syncDesktopSelection();
    }

    function adjacentDesktopIcon(button, key) {
      const icons = desktopIconsInOrder();
      const forward = key === 'ArrowDown' || key === 'ArrowRight';
      if (!iconGrid || !button) return icons[button ? icons.indexOf(button) + (forward ? 1 : -1) : 0] || button;
      const start = iconGrid.slots.get(button.dataset.iconId);
      const horizontal = key === 'ArrowLeft' || key === 'ArrowRight';
      let best = Infinity;
      let next = button;
      for (const candidate of icons) {
        const slot = iconGrid.slots.get(candidate.dataset.iconId);
        const x = slot.column - start.column;
        const y = slot.row - start.row;
        const primary = horizontal ? x : y;
        if (!primary || (primary > 0) !== forward) continue;
        const score = Math.hypot(x, y) + Math.abs(horizontal ? y : x) * 2;
        if (score < best) {
          best = score;
          next = candidate;
        }
      }
      return next;
    }

    function trackDesktopSelection(e) {
      if (e.button !== 0 || e.pointerType !== 'mouse' || cancelGesture || shellStatus !== 'running') return;
      const origin = stagePoint(e);
      const initial = new Set(currentDesktop.selectedIcons);
      const additive = e.ctrlKey || e.metaKey;
      let dragged = false;
      root.focus({ preventScroll: true });
      if (!additive && !e.shiftKey) {
        currentDesktop.selectedIcons.clear();
        currentDesktop.iconAnchor = null;
        syncDesktopSelection();
      }

      function move(event) {
        const point = stagePoint(event);
        if (!dragged && Math.hypot(point.x - origin.x, point.y - origin.y) < 4) return;
        dragged = true;
        desktopSelection.hidden = false;
        event.preventDefault();
        const x = clamp(point.x, 0, point.w), y = clamp(point.y, 0, point.h);
        const left = Math.min(x, origin.x), top = Math.min(y, origin.y);
        desktopSelection.style.left = left + 'px';
        desktopSelection.style.top = top + 'px';
        desktopSelection.style.width = Math.abs(x - origin.x) + 'px';
        desktopSelection.style.height = Math.abs(y - origin.y) + 'px';

        const box = desktopSelection.getBoundingClientRect();
        const selected = new Set(additive || e.shiftKey ? initial : []);
        for (const icon of desktopIconsLayer.querySelectorAll('.rw-desk-icon')) {
          const bounds = icon.getBoundingClientRect();
          if (bounds.width <= 0 || bounds.height <= 0 ||
              bounds.left >= box.right || bounds.right <= box.left ||
              bounds.top >= box.bottom || bounds.bottom <= box.top) continue;
          const id = icon.dataset.iconId;
          if (additive && initial.has(id)) selected.delete(id);
          else selected.add(id);
        }
        currentDesktop.selectedIcons = selected;
        syncDesktopSelection();
      }

      desktopIconGesture = true;
      trackPointer(e, stageEl, move, (drop) => {
        desktopIconGesture = false;
        if (drop) move(drop);
        else currentDesktop.selectedIcons = initial;
        desktopSelection.hidden = true;
        syncDesktopSelection();
      });
    }

    function hitFileDestination(hit) {
      if (!hit || !stageEl.contains(hit)) return null;
      const owner = hit.closest('.rw-win, .rw-desk-icon');
      if (owner) {
        const dest = hit.closest('[data-file-dest]');
        return dest && owner.contains(dest) && files.accepts(dest.dataset.fileDest) ? dest : null;
      }
      return hit === stageEl || hit === desktopIconsLayer ? stageEl : null;
    }

    function highlightFileDestination(element) {
      if (element === dropTargetEl) return;
      dropTargetEl?.classList.remove('is-file-drop-target');
      dropTargetEl = element;
      dropTargetEl?.classList.add('is-file-drop-target');
    }

    function translatedIconSlots(grid, ids, columnDelta, rowDelta) {
      const initial = ids.map((id) => grid.slots.get(id));
      const minColumn = Math.min(...initial.map((slot) => slot.column));
      const maxColumn = Math.max(...initial.map((slot) => slot.column));
      const minRow = Math.min(...initial.map((slot) => slot.row));
      const maxRow = Math.max(...initial.map((slot) => slot.row));
      const columns = clamp(columnDelta, -minColumn, grid.columns - 1 - maxColumn);
      const rows = clamp(rowDelta, -minRow, grid.rows - 1 - maxRow);
      return new Map(ids.map((id, index) => [id, {
        column: initial[index].column + columns,
        row: initial[index].row + rows
      }]));
    }

    function applyTranslatedSlots(grid, translated) {
      const cell = (slot) => slot.column * grid.rows + slot.row;
      const used = new Set(Array.from(translated.values(), cell));
      const previous = Array.from(translated.keys(), (id) => grid.slots.get(id));
      const vacancies = previous.filter((slot) => !used.has(cell(slot)));
      const slots = new Map([...grid.slots, ...currentDesktop.iconSlots]);
      for (const [id, slot] of translated) {
        const occupant = grid.occupied.get(cell(slot));
        if (occupant && !translated.has(occupant)) slots.set(occupant, vacancies.shift());
        slots.set(id, slot);
      }
      currentDesktop.iconSlots = slots;
      layoutDesktopIcons();
    }

    function trackDesktopIcon(e, button, didDrag) {
      if (e.button !== 0 || e.pointerType !== 'mouse' || cancelGesture || shellStatus !== 'running') return;
      const id = button.dataset.iconId;
      const grid = iconGrid;
      if (!grid && !button.dataset.fileId) return;
      const origin = stagePoint(e);
      const scrollAtStart = desktopIconsLayer.scrollTop;
      const dropMarker = desktopIconsLayer.querySelector('.rw-desk-drop');
      const { width, height, gapX, gapY, insetX, insetY } = grid?.metrics || DESKTOP_GRID;
      let draggedIcons = [];
      let draggedIds = [];
      let fileIds = [];
      let position = null;
      let destination = '';
      let canPlace = false;
      let freeDelta = null;
      let copy = false;

      function move(event) {
        const point = stagePoint(event);
        const dx = point.x - origin.x;
        const dy = point.y - origin.y + desktopIconsLayer.scrollTop - scrollAtStart;
        if (!draggedIcons.length && Math.hypot(dx, dy) < 5) return;
        if (!draggedIcons.length) {
          if (!currentDesktop.selectedIcons.has(id)) {
            currentDesktop.selectedIcons = new Set([id]);
            currentDesktop.iconAnchor = id;
          }
          draggedIcons = Array.from(desktopIconsLayer.querySelectorAll('.rw-desk-icon'))
            .filter((icon) => currentDesktop.selectedIcons.has(icon.dataset.iconId));
          draggedIds = draggedIcons.map((icon) => icon.dataset.iconId);
          fileIds = draggedIcons.map((icon) => icon.dataset.fileId).filter(Boolean);
          syncDesktopSelection();
          draggedIcons.forEach((icon) => icon.classList.add('is-icon-dragging'));
          button.focus({ preventScroll: true });
        }
        event.preventDefault();
        for (const icon of draggedIcons) {
          icon.style.setProperty('--rw-icon-drag-x', `${dx}px`);
          icon.style.setProperty('--rw-icon-drag-y', `${dy}px`);
        }

        const hit = document.elementFromPoint(event.clientX, event.clientY);
        const destEl = fileIds.length ? hitFileDestination(hit) : null;
        const destPath = destEl?.dataset.fileDest;
        copy = Boolean((event.ctrlKey || event.metaKey) && destPath !== 'recycle');
        destination = destPath && destPath !== 'desktop' && !fileIds.some((fileId) => files.get(fileId)?.path === destPath)
          ? destPath : '';
        highlightFileDestination(destination ? destEl : null);
        const onDesktop = hit === stageEl || hit === desktopIconsLayer || desktopIconsLayer.contains(hit);
        let anchorMoved = false;
        if (grid) {
          position = translatedIconSlots(grid, draggedIds, Math.round(dx / (width + gapX)), Math.round(dy / (height + gapY)));
          const before = grid.slots.get(id), after = position.get(id);
          anchorMoved = after.column !== before.column || after.row !== before.row;
          applyIconSlot(dropMarker, after);
        }
        const free = grid && !currentDesktop.snapToGrid && !currentDesktop.autoArrange;
        freeDelta = free ? { x: dx, y: dy } : null;
        canPlace = !destination && onDesktop && (anchorMoved || free);
        dropMarker.hidden = !canPlace || free;

        const copyText = desktopCopy();
        desktopDragLabel.hidden = !destination && !canPlace;
        desktopDragLabel.textContent = destination
          ? `${copy ? copyText.copyTo : copyText.moveTo}${files.name(destination)}`
          : (draggedIcons.length > 1 ? draggedIcons.length + copyText.selected : copyText.moveGroup);
        desktopDragLabel.style.left = clamp(point.x + 14, 4, Math.max(4, point.w - desktopDragLabel.offsetWidth - 8)) + 'px';
        desktopDragLabel.style.top = clamp(point.y + 14, 4, Math.max(4, point.h - 34)) + 'px';
      }

      desktopIconGesture = true;
      trackPointer(e, button, move, (drop) => {
        desktopIconGesture = false;
        if (drop) move(drop);
        for (const icon of draggedIcons) icon.classList.remove('is-icon-dragging');
        dropMarker.hidden = true;
        desktopDragLabel.hidden = true;
        highlightFileDestination(null);
        if (draggedIcons.length) didDrag();
        if (!drop || !draggedIcons.length) return;
        if (destination === 'recycle') files.remove(fileIds);
        else if (destination) files.move(fileIds, destination, copy);
        else if (canPlace) {
          if (freeDelta) {
            for (const [movedId, to] of position) {
              const from = grid.slots.get(movedId);
              const before = currentDesktop.iconOffsets.get(movedId) || { x: 0, y: 0 };
              const maxX = Math.max(0, (width + gapX) / 2 - 1);
              const maxY = Math.max(0, (height + gapY) / 2 - 1);
              currentDesktop.iconOffsets.set(movedId, {
                x: clamp(before.x + freeDelta.x - (to.column - from.column) * (width + gapX),
                  to.column === 0 ? -insetX : -maxX, to.column === grid.columns - 1 ? insetX : maxX),
                y: clamp(before.y + freeDelta.y - (to.row - from.row) * (height + gapY),
                  to.row === 0 ? -insetY : -maxY, to.row === grid.rows - 1 ? insetY : maxY)
              });
            }
          }
          applyTranslatedSlots(grid, position);
        }
      });
    }

    function openDesktopIcon(button) {
      if (!button) return;
      const { appId, openPath, fileId } = button.dataset;
      const image = fileId && files.get(fileId);
      if(openVirtualItem(image))return;
      if (image?.frame) return openApp('paint', {image});
      openApp(appId, { path: openPath || undefined, fileId: openPath === 'desktop' ? fileId : undefined });
    }

    const desktopModified = new Map();

    function renderDesktopIcons() {
      if (desktopIconGesture) cancelGesture?.();
      const layer = desktopIconsLayer;
      const focusedId = document.activeElement?.closest('.rw-desk-icon')?.dataset.iconId;
      const items = files.list('desktop').map((item) => {
        const previous = desktopModified.get(item.id);
        if (previous?.name !== item.name || previous?.text !== item.textContent) {
          desktopModified.set(item.id, { name: item.name, text: item.textContent, time: item.modified || Date.now() });
        }
        return {
          id: item.id, fileId: item.id, appId: 'arke', openPath: item.path || 'desktop', dest: item.path,
          icon: item.path ? 'folder' : 'file', label: item.name, type: item.typeKey,
          modified: desktopModified.get(item.id).time
        };
      });
      if (currentDesktop.sortIcons) {
        const byName = (a, b) => a.label.localeCompare(b.label, locale, { numeric: true });
        const comparators = {
          type: (a, b) => String(a.type).localeCompare(String(b.type), locale) || byName(a, b),
          modified: (a, b) => b.modified - a.modified || byName(a, b)
        };
        items.sort(comparators[currentDesktop.sortIcons] || byName);
      }
      const allIcons = [...systemDesktopIcons(), ...items];
      const visibleIds = new Set(allIcons.map((icon) => icon.id));
      for (const desk of desktops) {
        desk.selectedIcons = new Set(Array.from(desk.selectedIcons).filter((id) => visibleIds.has(id)));
        if (!visibleIds.has(desk.iconAnchor)) desk.iconAnchor = null;
        for (const id of desk.iconSlots.keys()) if (!visibleIds.has(id)) desk.iconSlots.delete(id);
        for (const id of desk.iconOffsets.keys()) if (!visibleIds.has(id)) desk.iconOffsets.delete(id);
      }

      layer.setAttribute('aria-label', desktopCopy().group);
      layer.innerHTML = allIcons.map((icon) => `
        <button type="button" class="rw-desk-icon" data-icon-id="${esc(icon.id)}" data-app-id="${esc(icon.appId)}"
          data-open-path="${esc(icon.openPath || '')}" data-file-id="${esc(icon.fileId || '')}" ${icon.dest ? `data-file-dest="${esc(icon.dest)}"` : ''}
          title="${esc(icon.label)}" aria-pressed="false">
          <span class="rw-desk-glyph">${svIcon(files.get(icon.fileId)?.svAppId||({profile:'administrator',thispc:'pc',network:'net',recycle:'bin',settings:'panel'})[icon.id]||(icon.icon==='folder'?'folder':'text'))}</span>
          <span class="rw-desk-label">${esc(icon.label)}</span>
        </button>
      `).join('') + '<span class="rw-desk-drop" aria-hidden="true" hidden></span>';

      layer.querySelectorAll('.rw-desk-icon').forEach((button) => {
        let suppressClick = false;
        let lastDragEnd = -Infinity;
        button.onpointerdown = (e) => {
          suppressClick = false;
          trackDesktopIcon(e, button, () => {
            suppressClick = true;
            lastDragEnd = performance.now();
          });
        };
        button.onclick = (e) => {
          e.stopPropagation();
          if (e.detail && suppressClick) return;
          selectDesktopIcon(button.dataset.iconId, e);
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey && (e.detail === 0 || isMobileWidth(root) || e.pointerType === 'touch')) {
            openDesktopIcon(button);
          }
        };
        button.ondblclick = (e) => {
          e.stopPropagation();
          if (performance.now() - lastDragEnd < 350 || e.ctrlKey || e.metaKey || e.shiftKey) return;
          openDesktopIcon(button);
        };
        button.onkeydown = (e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return;
          e.preventDefault();
          if (e.key === ' ') selectDesktopIcon(button.dataset.iconId, e);
          else openDesktopIcon(button);
        };
        if (focusedId === button.dataset.iconId) button.focus({ preventScroll: true });
      });
      layoutDesktopIcons();
      syncDesktopSelection();
    }

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

    function floatingBounds(win) {
      const stageW = stageEl.clientWidth || 1000;
      const stageH = stageEl.clientHeight || 580;
      const w = Math.min(win.w, stageW);
      const h = Math.min(win.h, stageH);
      return { x: clamp(win.x, 0, stageW - w), y: clamp(win.y, 0, stageH - h), w, h };
    }

    const SNAP_GAP = 6;
    const SNAP_MIN_WIDTH = 320;

    function snapRatioLimits(width) {
      const usable = Math.max(1, width - SNAP_GAP * 3);
      const min = Math.min(.5, Math.max(.25, SNAP_MIN_WIDTH / usable));
      return { min, max: 1 - min };
    }

    function snapColumn(slot) {
      return slot.startsWith('left') ? 'left' : 'right';
    }

    function snapSlotsOverlap(slot, other) {
      return Boolean(other && snapColumn(slot) === snapColumn(other)
        && (slot === other || !slot.includes('-') || !other.includes('-')));
    }

    function layoutBounds(layout, desk = currentDesktop) {
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      if (layout === 'max') return { x: 0, y: 0, w, h };
      const gap = SNAP_GAP;
      const { min, max } = snapRatioLimits(w);
      const availableW = Math.max(0, w - gap * 3);
      const leftW = Math.floor(availableW * clamp(desk.snapRatio ?? .5, min, max));
      const availableH = Math.max(0, h - gap * (layout.includes('-') ? 3 : 2));
      const topH = Math.floor(availableH / 2);
      const left = snapColumn(layout) === 'left';
      const top = layout.endsWith('-top');
      const bottom = layout.endsWith('-bottom');
      return {
        x: left ? gap : leftW + gap * 2,
        y: bottom ? topH + gap * 2 : gap,
        w: left ? leftW : availableW - leftW,
        h: top ? topH : bottom ? availableH - topH : availableH
      };
    }

    function applyBounds(el, { x, y, w, h }) {
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
    }

    function renderWindows() {
      notifyTasks();
      const layer = root.querySelector('.rw-windows-layer');
      const wc = t().winControls;
      const existingEls = new Map();
      layer.querySelectorAll('.rw-win').forEach((el) => existingEls.set(el.dataset.winId, el));

      // Remove closed windows
      for (const [id, el] of existingEls.entries()) {
        if (!windows.some((w) => w.id === id)) {
          cancelArkeDrag(el);
          el.remove();
        }
      }

      windows.forEach((win) => {
        let el = existingEls.get(win.id);
        const isNew = !el;
        if (!el) {
          el = document.createElement('section');
          el.className = 'rw-win';
          el.tabIndex = -1;
          el.dataset.winId = win.id;
          el.dataset.appId = win.appId;
          el.dataset.frame = captionStyle(win.appId);
          if(win.fileMode)el.dataset.fileMode=win.fileMode;
          el.setAttribute('role', 'dialog');
          el.innerHTML = `
            <div class="rw-win-bar">
              <div class="rw-win-title">
                <span class="rw-win-glyph"></span>
                <span class="rw-win-name"></span>
              </div>
              <div class="rw-win-btns">
                <button type="button" class="rw-wc-btn rw-ws-move" data-wc="move" aria-haspopup="dialog" aria-controls="rw-ws-overview">${ICONS.move}</button>
                <button type="button" class="rw-wc-btn" data-wc="min"></button>
                <button type="button" class="rw-wc-btn" data-wc="max"></button>
                <button type="button" class="rw-wc-btn is-close" data-wc="close"></button>
              </div>
            </div>
            <div class="rw-win-body"></div>
            <div class="rw-rh rw-rh-n" data-resize="n"></div>
            <div class="rw-rh rw-rh-s" data-resize="s"></div>
            <div class="rw-rh rw-rh-e" data-resize="e"></div>
            <div class="rw-rh rw-rh-w" data-resize="w"></div>
            <div class="rw-rh rw-rh-ne" data-resize="ne"></div>
            <div class="rw-rh rw-rh-nw" data-resize="nw"></div>
            <div class="rw-rh rw-rh-se" data-resize="se"></div>
            <div class="rw-rh rw-rh-sw" data-resize="sw"></div>
          `;
          if (!reducedMotion) {
            el.classList.add('rw-wm-opening');
            el.addEventListener('animationend', () => el.classList.remove('rw-wm-opening'), { once: true });
          }
          layer.appendChild(el);
          bindWindowInteractions(el, win);
        }

        const title = getAppTitle(win);
        el.setAttribute('aria-label', title);
        const visible = windowIsVisible(win);
        if (!visible) cancelArkeDrag(el);
        const settled = win.maximized || win.snapped;
        el.classList.toggle('is-active', currentDesktop.activeWinId === win.id && visible);
        el.classList.toggle('is-minimized', !visible);
        el.classList.toggle('is-maximized', win.maximized);
        el.classList.toggle('rw-wm-snapped', Boolean(win.snapped));
        el.inert = !visible;
        el.setAttribute('aria-hidden', String(!visible));
        el.style.zIndex = String(win.z);
        applyBounds(el, settled ? layoutBounds(win.maximized ? 'max' : win.snapped, win.desktop) : floatingBounds(win));

        el.querySelector('.rw-win-glyph').innerHTML = windowIcon(win);
        el.querySelector('.rw-win-name').textContent = title;
        const moveBtn = el.querySelector('[data-wc="move"]');
        moveBtn.setAttribute('aria-label', workspaceCopy().move);
        moveBtn.title = workspaceCopy().move;
        moveBtn.disabled = shellStatus === 'recovering';
        const minBtn = el.querySelector('[data-wc="min"]');
        const maxBtn = el.querySelector('[data-wc="max"]');
        const closeBtn = el.querySelector('[data-wc="close"]');
        minBtn.setAttribute('aria-label', wc.minimize);
        minBtn.title = wc.minimize;
        minBtn.textContent = '─';
        maxBtn.setAttribute('aria-label', win.maximized ? wc.restore : wc.maximize);
        maxBtn.title = win.maximized ? wc.restore : wc.maximize;
        maxBtn.textContent = win.maximized ? '❐' : '□';
        closeBtn.setAttribute('aria-label', wc.close);
        closeBtn.title = wc.close;
        closeBtn.textContent = '✕';

        if (isNew || win.needsRender) {
          win.needsRender = false;
          mountSVApp(win,el.querySelector('.rw-win-body'));
        }
      });
      // Tied z-indices put the seam above the snapped windows and below newer floating windows.
      if (layer.lastElementChild !== snapDivider) layer.appendChild(snapDivider);
      positionSnapDivider();
    }

    function stagePoint(e) {
      const rect = stageEl.getBoundingClientRect();
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      return { x: (e.clientX - rect.left) * w / (rect.width || 1), y: (e.clientY - rect.top) * h / (rect.height || 1), w, h };
    }

    function snapAt({ x, y, w, h }) {
      if (y < -28 || y > h + 12 || x < -36 || x > w + 36) return null;
      const corner = x <= 44 ? 'left' : x >= w - 44 ? 'right' : null;
      if (corner && y <= 45) return `${corner}-top`;
      if (corner && y >= h - 45) return `${corner}-bottom`;
      if (y <= 20) return 'max';
      if (x <= 24) return 'left';
      if (x >= w - 24) return 'right';
      return null;
    }

    function snappedWindows() {
      return desktopWindows().filter((win) => win.snapped && windowIsVisible(win));
    }

    function positionSnapDivider() {
      if (isMobileWidth(root) || shellStatus !== 'running') {
        snapDivider.hidden = true;
        return;
      }
      const snapped = snappedWindows();
      const at = (column, row) => snapped.find((win) => win.snapped === column || win.snapped === `${column}-${row}`);
      const top = at('left', 'top') && at('right', 'top');
      const bottom = at('left', 'bottom') && at('right', 'bottom');
      snapDivider.hidden = !top && !bottom;
      if (snapDivider.hidden) return;

      const bounds = layoutBounds(top && bottom ? 'left' : top ? 'left-top' : 'left-bottom');
      const { min, max } = snapRatioLimits(stageEl.clientWidth);
      const value = clamp(currentDesktop.snapRatio ?? .5, min, max);
      applyBounds(snapDivider, { x: bounds.x + bounds.w + SNAP_GAP / 2 - 6, y: bounds.y, w: 12, h: bounds.h });
      snapDivider.style.zIndex = String(Math.max(...snapped.map((win) => win.z)));
      snapDivider.setAttribute('aria-label', SNAP_COPY[locale].divider);
      snapDivider.setAttribute('aria-valuemin', String(Math.round(min * 100)));
      snapDivider.setAttribute('aria-valuemax', String(Math.round(max * 100)));
      snapDivider.setAttribute('aria-valuenow', String(Math.round(value * 100)));
    }

    function resizeSnapSplit(desk, value) {
      const { min, max } = snapRatioLimits(stageEl.clientWidth);
      desk.snapRatio = clamp(value, min, max);
      applySnapSplit(desk);
    }

    function applySnapSplit(desk) {
      if (desk !== currentDesktop) return;
      for (const win of snappedWindows()) {
        const el = root.querySelector(`.rw-win[data-win-id="${win.id}"]`);
        if (el) applyBounds(el, layoutBounds(win.snapped, desk));
      }
      positionSnapDivider();
    }

    snapDivider.onpointerdown = (event) => {
      if (event.button !== 0 || cancelGesture || snapDivider.hidden) return;
      event.preventDefault();
      dismissSnapAssist();
      snapDivider.focus({ preventScroll: true });
      const desk = currentDesktop;
      const previous = desk.snapRatio;
      const start = stagePoint(event).x;
      const width = stageEl.clientWidth;
      const { min, max } = snapRatioLimits(width);
      const offset = clamp(previous ?? .5, min, max);
      let moved = false;
      const move = (ev) => {
        const delta = stagePoint(ev).x - start;
        if (!moved && Math.abs(delta) < 2) return;
        moved = true;
        snapDivider.classList.add('is-dragging');
        resizeSnapSplit(desk, offset + delta / Math.max(1, width - SNAP_GAP * 3));
      };
      trackPointer(event, snapDivider, move, (drop) => {
        if (drop) move(drop);
        else if (moved) {
          desk.snapRatio = previous;
          applySnapSplit(desk);
        }
        snapDivider.classList.remove('is-dragging');
      });
    };

    snapDivider.ondblclick = () => {
      if (!snapDivider.hidden) resizeSnapSplit(currentDesktop, .5);
    };

    snapDivider.onkeydown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || snapDivider.hidden) return;
      const { min, max } = snapRatioLimits(stageEl.clientWidth);
      const value = clamp(currentDesktop.snapRatio ?? .5, min, max);
      const values = { ArrowLeft: value - .03, ArrowRight: value + .03, Home: min, End: max, Enter: .5 };
      if (!Object.hasOwn(values, event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      resizeSnapSplit(currentDesktop, values[event.key]);
    };

    function snapCandidates(anchor, slot) {
      if (snapOccupants(anchor, slot).some(windowIsVisible)) return [];
      return desktopWindows(anchor.desktop)
        .filter((win) => win !== anchor && (!win.snapped || win.minimized))
        .sort((a, b) => b.z - a.z);
    }

    function dismissSnapAssist(restoreFocus = false) {
      if (!snapAssist) return;
      const { anchor } = snapAssist;
      snapAssist = null;
      snapAssistant.hidden = true;
      snapAssistant.replaceChildren();
      if (restoreFocus) {
        const el = windowIsVisible(anchor) && root.querySelector(`.rw-win[data-win-id="${anchor.id}"]`);
        (el || root).focus({ preventScroll: true });
      }
    }

    function showSnapAssist(anchor) {
      if (anchor.snapped !== 'left' && anchor.snapped !== 'right') return;
      const slot = anchor.snapped === 'left' ? 'right' : 'left';
      snapAssist = { anchor, slot };
      renderSnapAssist();
      snapAssistant.querySelector('[data-snap-win]')?.focus({ preventScroll: true });
    }

    function renderSnapAssist() {
      if (!snapAssist) return;
      const { anchor, slot } = snapAssist;
      const hadFocus = snapAssistant.contains(document.activeElement);
      if (shellStatus !== 'running' || !windows.includes(anchor) || !windowIsVisible(anchor)
        || anchor.snapped !== (slot === 'left' ? 'right' : 'left') || isMobileWidth(root)
        || overviewOpen || layoutsOpen || startOpen || quickOpen || switcherOpen || contextMenu || !desktopEditor.hidden) {
        dismissSnapAssist(hadFocus && windows.includes(anchor));
        return;
      }
      const candidates = snapCandidates(anchor, slot);
      if (!candidates.length) {
        dismissSnapAssist(hadFocus);
        return;
      }
      const copy = SNAP_COPY[locale];
      const focusedId = document.activeElement?.dataset.snapWin;
      const focusClose = document.activeElement?.hasAttribute('data-snap-dismiss');
      const bounds = layoutBounds(slot, anchor.desktop);
      snapAssistant.setAttribute('aria-label', copy.pick);
      applyBounds(snapAssistant, bounds);
      snapAssistant.innerHTML = `
        <header class="rw-sv-snap-head">
          <h2>${esc(copy.pick)}</h2>
          <button class="rw-sv-snap-close" type="button" data-snap-dismiss aria-keyshortcuts="Escape Alt+Q"
            title="${esc(copy.cancel)} (Esc)" aria-label="${esc(copy.cancel)}">${ICONS.close}</button>
        </header>
        <div class="rw-sv-snap-grid">
          ${candidates.map((win) => `<button class="rw-sv-snap-choice" type="button" data-snap-win="${win.id}">
            <span class="rw-sv-snap-title"><span aria-hidden="true">${windowIcon(win)}</span><span>${esc(getAppTitle(win))}</span></span>
            <span class="rw-sv-snap-thumb" aria-hidden="true"></span>
          </button>`).join('')}
        </div>`;
      snapAssistant.hidden = false;
      for (const win of candidates) {
        const frame = snapAssistant.querySelector(`[data-snap-win="${win.id}"] .rw-sv-snap-thumb`);
        const source = root.querySelector(`.rw-win[data-win-id="${win.id}"]`);
        if (typeof buildWindowThumbnail === 'function' && source) buildWindowThumbnail({ win, source, frame }, true);
        else frame.innerHTML = windowIcon(win);
      }
      if (hadFocus) {
        const focused = focusClose ? snapAssistant.querySelector('[data-snap-dismiss]')
          : snapAssistant.querySelector(`[data-snap-win="${focusedId}"]`) || snapAssistant.querySelector('[data-snap-win]');
        focused?.focus({ preventScroll: true });
      }
    }

    snapAssistant.onclick = (event) => {
      if (event.target.closest('[data-snap-dismiss]')) {
        dismissSnapAssist(true);
        return;
      }
      const id = event.target.closest('[data-snap-win]')?.dataset.snapWin;
      if (!snapAssist || !id) return;
      const { anchor, slot } = snapAssist;
      const win = snapCandidates(anchor, slot).find((candidate) => candidate.id === id);
      if (!win) return;
      dismissSnapAssist();
      setWindowLayout(win, slot);
      focusWindowContent(win.id);
    };

    function onSnapOutside(event) {
      if (snapAssist && !snapAssistant.contains(event.target)) dismissSnapAssist();
    }

    function onSnapKeydown(event) {
      if (!snapAssist || event.isComposing || event.defaultPrevented) return;
      const altQ = event.code === 'KeyQ' && event.altKey && !event.shiftKey && !event.metaKey && !event.ctrlKey;
      if (event.key === 'Escape' || altQ) {
        event.preventDefault();
        event.stopPropagation();
        dismissSnapAssist(true);
        return;
      }
      if (!snapAssistant.contains(event.target) || event.altKey || event.ctrlKey || event.metaKey) return;
      const buttons = [...snapAssistant.querySelectorAll('[data-snap-win]')];
      const current = buttons.indexOf(document.activeElement);
      if (current < 0) return;
      const grid = snapAssistant.querySelector('.rw-sv-snap-grid');
      const columns = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').length);
      const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
      if (!Object.hasOwn(offsets, event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      buttons[clamp(current + offsets[event.key], 0, buttons.length - 1)]?.focus();
    }

    document.addEventListener('pointerdown', onSnapOutside, true);
    root.addEventListener('keydown', onSnapKeydown, true);

    function trackPointer(e, target, move, end) {
      const pointerId = e.pointerId;
      const onMove = (ev) => { if (ev.pointerId === pointerId) move(ev); };
      const onUp = (ev) => { if (ev.pointerId === pointerId) finish(ev); };
      const onCancel = (ev) => { if (ev.pointerId === pointerId) finish(); };
      function finish(ev) {
        cancelGesture = null;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        window.removeEventListener('blur', cancel);
        target.removeEventListener('lostpointercapture', onCancel);
        if (target.hasPointerCapture(pointerId)) target.releasePointerCapture(pointerId);
        end(ev);
      }
      const cancel = () => finish();
      cancelGesture = cancel;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
      window.addEventListener('blur', cancel);
      target.addEventListener('lostpointercapture', onCancel);
      try { target.setPointerCapture(pointerId); } catch {}
    }

    function bindWindowInteractions(el, win) {
      if (win.appId === 'arke') {
        el.addEventListener('focusout', (event) => {
          if (!el.contains(event.relatedTarget)) cancelArkeDrag(el);
        });
      }
      const bringForward = () => {
        if (currentDesktop.activeWinId !== win.id && windowIsVisible(win)) focusWindow(win.id);
      };
      el.onpointerdown = bringForward;
      el.onfocusin = bringForward;

      el.querySelectorAll('[data-wc]').forEach((btn) => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const act = btn.dataset.wc;
          if (act === 'min') minimizeWindow(win.id);
          else if (act === 'max') toggleMaximizeWindow(win);
          else if (act === 'close') closeWindow(win.id);
          else if (act === 'move') showOverview(btn, win);
        };
      });

      const bar = el.querySelector('.rw-win-bar');
      const showSystemMenu = event => {
        if(event.target.closest('button, input, [data-svdc-action], [data-svdc-tab]'))return;
        event.preventDefault();event.stopPropagation();
        const wc=t().winControls;
        const opener=el.querySelector('.rw-win-glyph');
        const items=[
          {label:wc.restore,disabled:!win.maximized&&!win.snapped,run:()=>setWindowLayout(win,null)},
          {label:workspaceCopy().move,run:()=>showOverview(el,win)},
          {label:wc.minimize,run:()=>minimizeWindow(win.id)},
          {label:wc.maximize,disabled:win.maximized,run:()=>setWindowLayout(win,'max')},
          null,{label:wc.close,run:()=>closeWindow(win.id)}
        ];
        showBarMenu('caption:'+win.id,getAppTitle(win),opener,items,event);
        const panel=barPopup?.panel;
        if(!panel)return;
        const box=bar.getBoundingClientRect();
        const pos=stagePoint(event.type==='contextmenu' && (event.clientX || event.clientY) ? event : {clientX:box.left+2,clientY:box.bottom});
        panel.style.left=clamp(pos.x,3,Math.max(3,pos.w-panel.offsetWidth-3))+'px';
        panel.style.top=clamp(pos.y,3,Math.max(3,pos.h-panel.offsetHeight-3))+'px';
      };
      bar.oncontextmenu=showSystemMenu;
      bar.querySelector('.rw-win-glyph').onclick=showSystemMenu;
      el.addEventListener('keydown',event=>{
        if(event.altKey && event.key===' ' && !event.repeat)showSystemMenu(event);
      });
      let lastDragEnd = -Infinity;
      bar.ondblclick = (e) => {
        if (e.target.closest('button') || isMobileWidth(root) || performance.now() - lastDragEnd < 280) return;
        toggleMaximizeWindow(win);
      };

      bar.onpointerdown = (e) => {
        if (e.button !== 0 || e.target.closest('button') || isMobileWidth(root) || cancelGesture) return;
        bringForward();
        const origin = stagePoint(e);
        const layout = win.maximized ? 'max' : win.snapped;
        const start = layout ? layoutBounds(layout) : floatingBounds(win);
        const previousBounds = { x: win.x, y: win.y, w: win.w, h: win.h };
        const previousLayout = { maximized: win.maximized, snapped: win.snapped, restoreSnap: win.restoreSnap };
        const free = floatingBounds(win);
        const offsetX = layout ? clamp((origin.x - start.x) / Math.max(1, start.w), 0, 1) * free.w : origin.x - start.x;
        const offsetY = clamp(origin.y - start.y, 0, 32);
        let dragging = false;
        let candidate = null;

        const move = (ev) => {
          const point = stagePoint(ev);
          if (!dragging && (Math.hypot(point.x - origin.x, point.y - origin.y) < 5
            || (layout === 'max' && point.y < origin.y + 7))) return;
          if (!dragging) {
            dragging = true;
            if (!reducedMotion && currentDesktop.wallpaper === 'venom') alloy.attach(win,origin,e.timeStamp);
            setWindowLayout(win, null);
            el.classList.add('rw-wm-dragging');
            renderWindows();
          }
          Object.assign(win, {
            x: clamp(point.x - offsetX, 0, point.w - free.w),
            y: clamp(point.y - offsetY, 0, point.h - free.h),
            w: free.w,
            h: free.h
          });
          applyBounds(el, win);
          const nextCandidate = snapAt(point);
          if (candidate !== nextCandidate) {
            candidate = nextCandidate;
            snapPreview.hidden = !candidate;
            if (candidate) applyBounds(snapPreview, layoutBounds(candidate));
          }
          if (!reducedMotion && currentDesktop.wallpaper === 'venom') alloy.attach(win,point,ev.timeStamp);
        };
        trackPointer(e, bar, move, (drop) => {
          if (drop) move(drop);
          snapPreview.hidden = true;
          el.classList.remove('rw-wm-dragging');
          alloy.release();
          if (!dragging) return;
          lastDragEnd = performance.now();
          if (!drop) {
            const layoutStillFree = !previousLayout.snapped || !snapOccupants(win, previousLayout.snapped).length;
            Object.assign(win, previousBounds, previousLayout, { snapped: layoutStillFree ? previousLayout.snapped : null });
          } else if (candidate) {
            Object.assign(win, previousBounds);
            if (candidate === 'max' && layout === 'max') Object.assign(win, previousLayout);
            else {
              setWindowLayout(win, candidate);
              if (candidate === 'max') win.restoreSnap = previousLayout.snapped;
            }
          }
          renderWindows();
          if (drop && candidate) showSnapAssist(win);
        });
      };

      el.querySelectorAll('[data-resize]').forEach((handle) => {
        handle.onpointerdown = (e) => {
          if (e.button !== 0 || win.maximized || win.snapped || isMobileWidth(root) || cancelGesture) return;
          e.preventDefault();
          e.stopPropagation();
          bringForward();
          const dir = handle.dataset.resize;
          const origin = stagePoint(e);
          const previousBounds = { x: win.x, y: win.y, w: win.w, h: win.h };
          const start = floatingBounds(win);
          const right = start.x + start.w;
          const bottom = start.y + start.h;
          const minW = Math.min(360, start.w);
          const minH = Math.min(260, start.h);
          trackPointer(e, handle, (ev) => {
            const point = stagePoint(ev);
            const dx = point.x - origin.x;
            const dy = point.y - origin.y;
            const x = dir.includes('w') ? clamp(start.x + dx, 0, right - minW) : start.x;
            const y = dir.includes('n') ? clamp(start.y + dy, 0, bottom - minH) : start.y;
            const r = dir.includes('e') ? clamp(right + dx, x + minW, point.w) : right;
            const b = dir.includes('s') ? clamp(bottom + dy, y + minH, point.h) : bottom;
            Object.assign(win, { x, y, w: r - x, h: b - y });
            applyBounds(el, win);
          }, (drop) => {
            if (drop) return;
            Object.assign(win, previousBounds);
            applyBounds(el, floatingBounds(win));
          });
        };
      });
    }

    function closeShellPopovers() {
      dismissSnapAssist();
      startOpen = false;
      quickOpen = false;
      switcherOpen = null;
      contextMenu = null;
      mobileWinPickerOpen = false;
      layoutsOpen = false;
    }

    function overviewButton() {
      return root.querySelector('[data-tb="desktops"]');
    }

    function hideOverview(restoreFocus = false) {
      const returnTo = overviewReturn;
      overviewOpen = false;
      movingWinId = null;
      overviewReturn = null;
      overviewPanel.hidden = true;
      overviewButton()?.setAttribute('aria-expanded', 'false');
      overviewButton()?.classList.remove('is-open');
      if (restoreFocus) {
        const button = returnTo?.isConnected && !returnTo.closest('[inert]') ? returnTo : overviewButton();
        button?.focus({ preventScroll: true });
      }
    }

    function showOverview(returnTo, win = null) {
      if (shellStatus !== 'running') return;
      cancelGesture?.();
      hideTaskPreview();
      closeShellPopovers();
      overviewReturn = returnTo;
      overviewOpen = true;
      movingWinId = win?.id || null;
      renderPopovers();
      renderTaskbar();
      renderMobileDock();
      const focusTarget = win
        ? overviewPanel.querySelector('[data-ws-target]:enabled, [data-ws-add]')
        : overviewPanel.querySelector('[aria-current="true"]');
      focusTarget?.focus({ preventScroll: true });
    }

    function toggleOverview() {
      if (overviewOpen && !movingWinId) hideOverview(true);
      else showOverview(overviewButton());
    }

    function renderOverview() {
      overviewButton()?.setAttribute('aria-expanded', String(overviewOpen));
      overviewButton()?.classList.toggle('is-open', overviewOpen);
      overviewPanel.hidden = !overviewOpen;
      if (!overviewOpen) return;
      const copy = workspaceCopy();
      const moving = windows.find((win) => win.id === movingWinId);
      const title = moving ? copy.move + ' · ' + getAppTitle(moving) : copy.title;
      overviewPanel.setAttribute('aria-label', title);
      overviewPanel.innerHTML = `
        <header class="rw-ws-head">
          <b>${esc(title)}</b>
          <button type="button" class="rw-ws-icon-btn" data-ws-done title="${esc(copy.done)}" aria-label="${esc(copy.done)}">${ICONS.close}</button>
        </header>
        <div class="rw-ws-grid">
          ${desktops.map((desk) => {
            const entries = desktopWindows(desk);
            const name = desktopName(desk);
            const isCurrent = desk === currentDesktop;
            const label = moving && desk !== moving.desktop ? copy.moveHere + ' · ' + name : name;
            return `
              <div class="rw-ws-card${isCurrent ? ' is-current' : ''}">
                <button type="button" class="rw-ws-target" data-ws-target="${desk.number}" aria-label="${esc(label)}" aria-description="${esc(entries.map(getAppTitle).join(', ') || copy.empty)}"${isCurrent ? ' aria-current="true"' : ''}${moving?.desktop === desk ? ' disabled' : ''}>
                  <b>${esc(name)}</b>
                  <span class="rw-ws-apps" aria-hidden="true">
                    ${entries.length ? entries.map((win) => `<span title="${esc(getAppTitle(win))}">${windowIcon(win)}</span>`).join('') : esc(copy.empty)}
                  </span>
                  ${moving && moving.desktop !== desk ? `<small>${esc(copy.moveHere)}</small>` : ''}
                </button>
                ${!moving && desktops.length > 1 ? `<button type="button" class="rw-ws-icon-btn rw-ws-merge" data-ws-close="${desk.number}" title="${esc(copy.merge.replace('{desktop}', name))}" aria-label="${esc(copy.merge.replace('{desktop}', name))}">${ICONS.close}</button>` : ''}
              </div>
            `;
          }).join('')}
          <button type="button" class="rw-ws-add" data-ws-add>${ICONS.plus}<span>${esc(moving ? copy.moveNew : copy.add)}</span></button>
        </div>
        ${!moving && desktops.length > 1 ? `<p class="rw-ws-hint">${esc(copy.mergeHint)}</p>` : ''}
      `;
    }

    overviewPanel.onclick = (e) => {
      const button = e.target.closest('button');
      if (!button || shellStatus !== 'running') return;
      if (button.hasAttribute('data-ws-done')) {
        hideOverview(true);
        return;
      }
      const moving = windows.find((win) => win.id === movingWinId);
      const copy = workspaceCopy();
      let target;
      if (button.hasAttribute('data-ws-add')) {
        target = createDesktop(nextDesktopNumber++);
        desktops.push(target);
      } else if (button.hasAttribute('data-ws-close') && desktops.length > 1) {
        const index = desktops.findIndex((desk) => desk.number === Number(button.dataset.wsClose));
        const source = desktops[index];
        if (!source) return;
        target = source === currentDesktop ? desktops[index - 1] || desktops[index + 1] : currentDesktop;
        const activeBeforeMerge = target.activeWinId || source.activeWinId;
        for (const win of desktopWindows(source)) moveWindow(win, target);
        target.activeWinId = activeBeforeMerge;
        repairDesktopFocus(target);
        desktops.splice(index, 1);
        showToast(copy.merged.replace('{desktop}', desktopName(target)));
      } else {
        target = desktops.find((desk) => desk.number === Number(button.dataset.wsTarget));
      }
      if (!target) return;
      if (moving) {
        moveWindow(moving, target);
        repairDesktopFocus(target);
        hideOverview();
        renderWorkspace();
        overviewButton()?.focus({ preventScroll: true });
        showToast(copy.moved.replace('{desktop}', desktopName(target)));
        return;
      }
      setCurrentDesktop(target);
      if (button.hasAttribute('data-ws-target')) {
        hideOverview();
        renderWorkspace();
        overviewButton()?.focus({ preventScroll: true });
        return;
      }
      renderWorkspace();
      overviewPanel.querySelector('[aria-current="true"]')?.focus({ preventScroll: true });
    };

    function pinIdentity(id) {
      return id === 'paint' ? 'arch' : id === 'notepad' ? 'notepad3' : id;
    }

    function appPinned(id) {
      const key = pinIdentity(id);
      return taskbarPins.has(key) && (key !== 'arch' || preferredArchApp === id);
    }

    function toggleAppPin(id) {
      const key = pinIdentity(id);
      if (appPinned(id)) taskbarPins.delete(key);
      else {
        taskbarPins.add(key);
        if (key === 'arch') preferredArchApp = id;
      }
      try {
        localStorage.setItem(TASKBAR_PINS_KEY, JSON.stringify({ pins: [...taskbarPins], arch: preferredArchApp }));
      } catch { /* Pins still work when browser storage is disabled. */ }
      renderTaskbar();
    }

    function appTaskbarId(win) {
      return win.appId === 'arch' && state.arch.tab === 'paint' ? 'paint' : win.appId;
    }

    function launchFromBar(id) {
      if (id === 'arke') return openApp(id, { path: 'home' });
      return openApp(id, id === 'arch' ? { subtab: 'arch' } : {});
    }

    function barAnchor(anchor) {
      if (anchor?.isConnected) return anchor;
      const selector = anchor?.dataset.tbApp ? '[data-tb-app="' + anchor.dataset.tbApp + '"]'
        : anchor?.dataset.tb ? '[data-tb="' + anchor.dataset.tb + '"]' : null;
      return (selector && root.querySelector(selector)) || root;
    }

    function closeBarPopup(restoreFocus = false) {
      if (!barPopup) return;
      const { panel, anchor, expanded, controls } = barPopup;
      barPopup = null;
      panel.remove();
      if (anchor?.isConnected) {
        anchor.classList.remove('rw-sv-popup-open');
        if (expanded === null) anchor.removeAttribute('aria-expanded');
        else anchor.setAttribute('aria-expanded', expanded);
        if (controls === null) anchor.removeAttribute('aria-controls');
        else anchor.setAttribute('aria-controls', controls);
      }
      if (restoreFocus) barAnchor(anchor).focus({ preventScroll: true });
    }

    function positionBarPopup(panel, anchor, event) {
      const bounds = anchor?.getBoundingClientRect();
      const stage = stageEl.getBoundingClientRect();
      const pointer = event?.type === 'contextmenu' && (event.clientX || event.clientY);
      const alignRight = panel.classList.contains('rw-sv-calendar') || anchor?.dataset.tb === 'ime';
      const x = pointer && anchor?.dataset.tb !== 'start' ? event.clientX
        : alignRight ? bounds?.right ?? stage.right : bounds?.left ?? stage.left + 8;
      const y = root.querySelector('.rw-taskbar').getBoundingClientRect().top;
      const { x: left, y: top, w, h } = stagePoint({ clientX: x, clientY: y });
      const height = panel.offsetHeight;
      let vertical = top - height - 5;
      if (vertical < 6 && bounds) {
        const bottom = stagePoint({ clientX: x, clientY: bounds.bottom }).y;
        if (bottom + height + 5 < h) vertical = bottom + 5;
      }
      panel.style.left = clamp(alignRight ? left - panel.offsetWidth : left, 6, Math.max(6, w - panel.offsetWidth - 6)) + 'px';
      panel.style.top = clamp(vertical, 6, Math.max(6, h - height - 6)) + 'px';
    }

    function createBarPopup(kind, label, previousAnchor, event, keepStart = false) {
      if (barPopup?.kind === kind && !event) {
        closeBarPopup(true);
        return null;
      }
      closeBarPopup();
      hideOverview();
      hideTaskPreview();
      if (!keepStart) {
        closeShellPopovers();
        renderPopovers();
        renderTaskbar();
        renderMobileDock();
      }
      const anchor = previousAnchor ? barAnchor(previousAnchor) : null;
      const panel = document.createElement('div');
      panel.id = 'rw-sv-bar-popup';
      panel.className = 'rw-sv-bar-popup';
      panel.dataset.barPopup = kind;
      panel.tabIndex = -1;
      panel.setAttribute('aria-label', label);
      barPopup = {
        kind, panel, anchor, event,
        expanded: anchor?.getAttribute('aria-expanded') ?? null,
        controls: anchor?.getAttribute('aria-controls') ?? null
      };
      anchor?.classList.add('rw-sv-popup-open');
      anchor?.setAttribute('aria-expanded', 'true');
      anchor?.setAttribute('aria-controls', panel.id);
      stageEl.appendChild(panel);
      panel.onfocusout = (focusEvent) => {
        const next = focusEvent.relatedTarget;
        if (next && next !== anchor && !panel.contains(next)) closeBarPopup();
      };
      panel.onkeydown = (keyEvent) => {
        if (keyEvent.key === 'Escape' || keyEvent.key === 'Tab') {
          if (keyEvent.key === 'Escape') keyEvent.preventDefault();
          keyEvent.stopPropagation();
          closeBarPopup(true);
        }
      };
      return panel;
    }

    function showBarMenu(kind, label, anchor, items, event, keepStart = false) {
      const panel = createBarPopup(kind, label, anchor, event, keepStart);
      if (!panel) return;
      const opener = barPopup.anchor;
      if (['start-tools','taskbar-tools','arke-places'].includes(kind) || kind.startsWith('app:') || kind.startsWith('caption:')) {
        panel.classList.add('sv-native-menu');
      }
      panel.setAttribute('role', 'menu');
      panel.innerHTML = items.map((item, index) => {
        if (!item) return '<hr role="separator">';
        const checked = item.current !== undefined;
        return '<button type="button" class="rw-sv-menu-row" role="' + (checked ? 'menuitemradio' : 'menuitem') + '"' +
          (checked ? ' aria-checked="' + item.current + '"' : '') + ' data-menu-index="' + index + '"' +
          (item.disabled ? ' disabled>' : '>') + '<span aria-hidden="true" class="rw-sv-menu-glyph">' + (item.glyph || '') +
          '</span><span>' + esc(item.label) + '</span></button>';
      }).join('');
      panel.onclick = (clickEvent) => {
        const button = clickEvent.target.closest('[data-menu-index]');
        if (!button || button.disabled) return;
        const item = items[Number(button.dataset.menuIndex)];
        if (!item) return;
        closeBarPopup(true);
        item.run(barAnchor(opener));
      };
      const dismissKeys = panel.onkeydown;
      panel.onkeydown = (keyEvent) => {
        dismissKeys(keyEvent);
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(keyEvent.key)) return;
        const rows = [...panel.querySelectorAll('[data-menu-index]:enabled')];
        if (!rows.length) return;
        keyEvent.preventDefault();
        keyEvent.stopPropagation();
        const active = rows.indexOf(document.activeElement);
        const offset = keyEvent.key === 'ArrowDown' ? 1 : -1;
        const next = keyEvent.key === 'Home' ? 0 : keyEvent.key === 'End' ? rows.length - 1
          : (active + offset + rows.length) % rows.length;
        rows[next].focus();
      };
      positionBarPopup(panel, barPopup.anchor, event);
      (panel.querySelector('[data-menu-index]:enabled') || panel).focus({ preventScroll: true });
    }

    function taskbarEntries() {
      return [...new Set([...taskbarPins, ...windows.map((win) => win.appId)])];
    }

    function taskbarWindow(appId) {
      const matching = windows.filter((win) => win.appId === appId);
      return matching.find((win) => win.id === currentDesktop.activeWinId)
        || matching.find((win) => win.desktop === currentDesktop)
        || matching[0];
    }

    function fitTaskbar(tb = root.querySelector('.rw-taskbar')) {
      const band = tb.querySelector('.rw-sv-band');
      if (!band || !band.clientWidth) return;
      const more = band.querySelector('[data-tb="more"]');
      const apps = [...band.querySelectorAll('[data-tb-app]')];
      const pins = apps.filter((button) => !button.classList.contains('is-open')).length;
      const tasks = apps.length - pins;
      const space = band.clientWidth;
      const gap = 36 * apps.length + 4 * Math.max(0, apps.length - 1) <= space ? 4 : 2;
      const room = Math.max(0, space - gap * Math.max(0, apps.length - 1));
      const pinWidth = clamp(Math.floor(room / (apps.length || 1)), 30, 44);
      const taskWidth = clamp(Math.floor((room - pins * pinWidth) / (tasks || 1)), 30, root.classList.contains('sv-small-tasks')?42:176);
      const fitting = (limit) => {
        let used = 0;
        return apps.findIndex((button, index) => {
          used += (index ? gap : 0) + (button.classList.contains('is-open') ? taskWidth : pinWidth);
          return used > limit;
        });
      };
      const overflowing = fitting(space) >= 0;
      const firstHidden = overflowing ? fitting(space - 30 - gap) : -1;
      const focused = document.activeElement;
      band.style.setProperty('--sv-task-gap', gap + 'px');
      band.style.setProperty('--sv-pin-width', pinWidth + 'px');
      band.style.setProperty('--sv-task-width', taskWidth + 'px');
      more.hidden = !overflowing;
      apps.forEach((button, index) => {
        button.hidden = firstHidden >= 0 && index >= firstHidden;
        button.classList.toggle('rw-sv-icon-only', taskWidth < 60);
      });
      if (preview?.anchor?.hidden) hideTaskPreview();
      if (focused?.hidden && band.contains(focused)) {
        const replacement = overflowing ? more : apps.find((button) => !button.hidden);
        replacement?.focus({ preventScroll: true });
      }
    }

    function taskbarContext(anchor, event) {
      const copy = BAR_COPY[locale];
      const words = START_COPY[locale];
      const control = anchor?.dataset.tb;
      const appId = anchor?.dataset.tbApp;
      const win = appId && taskbarWindow(appId);
      const row = (label, run) => ({ label, run });
      const launch = (id, name = svName(id), opts) => row(name, () => openApp(id, opts));
      const desktop = row(locale==='zh-CN'?'显示桌面(S)':LAYOUT_COPY[locale].desktop, toggleDesktop);
      const setFileView = (mode) => {
        fileWindowMode=mode;
        showToast(svName('arke'),svText('已保存。关闭文件窗口后重新打开以应用。','Saved. Close and reopen the file window to apply.','저장되었습니다. 파일 창을 닫고 다시 열면 적용됩니다.'));
      };
      const fileViews = () => [
        { ...row(svText('文件窗口 · 自动检测','File windows · Automatic','파일 창 · 자동 감지'), () => setFileView('auto')), current:fileWindowMode==='auto' },
        { ...row(svText('文件窗口 · 兼容模式','File windows · Compatibility mode','파일 창 · 호환 모드'), () => setFileView('compat')), current:fileWindowMode==='compat' }
      ];
      if (control === 'start') {
        showBarMenu('start-tools', t().taskbar.start, anchor, [
          launch('arke', copy.explorer, { path: 'home' }),
          launch('argus', copy.taskManager),
          launch('settings', words.settings), null,
          launch('powershell', copy.terminal+' (PowerShell)'),
          launch('cmd', copy.commandPrompt+svText(' (管理员)',' (Admin)',' (관리자)'), {elevated:true}), null,
          launch('settings', copy.powerOptions, { section: 'power' }),
          launch('settings', copy.system, { section: 'system' }),
          launch('devmgr'),
          launch('compmgmt', copy.disks, {section:'diskManagement'}),
          launch('settings', svText('网络连接','Network connections','네트워크 연결'), {section:'network'}),
          launch('control'),
          launch('features'), null,
          launch('run',words.run),
          row(copy.lock+' (Win+L)', () => svPower('lock')),
          row(svText('重新启动',copy.restart,copy.restart), () => svPower('restart')),
          row(copy.shutdown, () => svPower('shutdown'))
        ], event);
      } else if (control === 'files') {
        const places = [
          launch('arke',svText('打开主页 / 此电脑','Open Home / This PC','홈 / 내 PC 열기'),{path:'home'}),
          launch('arke',svText('打开本地磁盘 (C:)','Open Local Disk (C:)','로컬 디스크 (C:) 열기'),{path:'driveC'}),
          launch('arke',svText('打开用户文件夹','Open user folder','사용자 폴더 열기'),{path:'profile'}),
          launch('arke',svText('打开回收站','Open Recycle Bin','휴지통 열기'),{path:'recycle'})
        ];
        showBarMenu('arke-places', svName('arke'), anchor, [
          ...places, null,
          row(svText('文件资源管理器选项','File Explorer Options','파일 탐색기 옵션'), () => {
            state.arke.arkeSettingsOpen = true;
            state.arke.showPlaces = false;
            const opened = openApp('arke');
            if (opened) {
              opened.needsRender = true;
              renderWindows();
              focusWindowContent(opened.id);
            }
          }), null, ...fileViews()
        ], event);
      } else if (appId) {
        const id = win ? appTaskbarId(win) : appId === 'arch' ? preferredArchApp : appId;
        const name = win ? getAppTitle(win) : svName(id);
        const items = [row(svName(id), () => launchFromBar(id))];
        if (START_EXECUTABLES.has(id))items.push(launch(id,words.admin,{elevated:true}));
        if (!win) items.push(null);
        items.push(row(appPinned(id) ? words.unpin : words.pin, () => {
          toggleAppPin(id);
          if (!taskbarEntries().includes(appId)) root.querySelector('[data-tb="files"]')?.focus({ preventScroll: true });
        }));
        if (win) {
          const wc = t().winControls;
          const matching = windows.filter((item) => item.appId === appId);
          const close = (ids) => {
            ids.forEach(id=>closeWindow(id));
            (root.querySelector('.rw-taskbar .rw-tb-app.is-active, [data-tb="files"]') || root)
              .focus({ preventScroll: true });
          };
          items.push(null,
            row(svText('还原(R)',wc.restore,wc.restore), () => {
              setWindowLayout(win, null);
              focusWindowContent(win.id);
            }),
            row(svText('最小化(N)',wc.minimize,wc.minimize), () => minimizeWindow(win.id)),
            row(svText('最大化(X)',wc.maximize,wc.maximize), () => {
              setWindowLayout(win, 'max');
              focusWindowContent(win.id);
            }), null,
            row(copy.closeWindow, () => close([win.id])),
            ...(matching.length > 1 ? [row(copy.closeAll, () => close(matching.map((item) => item.id)))] : []),
            row(copy.endTask, () => closeWindow(win.id,true))
          );
        } else {
          items.push(null,
            row(copy.openLocation, () => svAction(id, 'location')),
            row(copy.properties, () => svAction(id, 'properties'))
          );
        }
        showBarMenu('app:' + appId, name, anchor, items, event);
      } else if (control === 'quick') {
        showBarMenu('tray-options', copy.wifi, anchor, [
          row(copy.networkFlyout, () => openQuickPane('quick')), null,
          launch('settings', copy.networkSettings, { section: 'network' }),
          launch('devmgr', copy.adapters, { deviceId: 'network' })
        ], event);
      } else if (control === 'ime') {
        showTrayLanguages(anchor, event);
      } else if (control === 'devices' || control === 'volume') {
        const title = control === 'devices' ? t().quickSettings.bluetooth : t().quickSettings.volume;
        showBarMenu('tray-options', title, anchor, [
          row(title, () => openQuickPane(control)),
          control === 'devices' ? launch('devices') : launch('settings', copy.soundSettings, { section: 'sound' })
        ], event);
      } else {
        showBarMenu('taskbar-tools', copy.taskbar, anchor, [
          launch('argus', svText('任务管理器(K)',copy.taskManager,copy.taskManager)), null,
          desktop,
          row(svText('刷新桌面与任务栏','Refresh desktop and taskbar','바탕 화면 및 작업 표시줄 새로 고침'), () => {
            renderDesktopIcons();
            drawWallpaper();
            renderTaskbar();
          }), null,
          launch('settings', copy.taskbarSettings, { section: 'taskbar' }),
          launch('control'), null, ...fileViews()
        ], event);
      }
    }

    function showTaskbarOverflow(anchor) {
      const apps = [...root.querySelectorAll('.rw-tb-apps [data-tb-app]')];
      const entries = apps.filter((button) => button.hidden).map((button) => button.dataset.tbApp);
      if (!entries.length) return;
      showBarMenu('tasks', BAR_COPY[locale].taskList, anchor, entries.map((id) => {
        const win = taskbarWindow(id);
        const target = id === 'arch' ? (win ? appTaskbarId(win) : preferredArchApp) : id;
        const name = win ? getAppTitle(win) : svName(target);
        return {
          label: win && win.desktop !== currentDesktop ? name + ' · ' + desktopName(win.desktop) : name,
          run: win ? () => focusWindowContent(win.id) : () => launchFromBar(target),
          glyph: svIcon(target),
          current: Boolean(win && win.id === currentDesktop.activeWinId && windowIsVisible(win))
        };
      }));
    }

    function showTrayLanguages(anchor, event) {
      const labels = { 'zh-CN': '简体中文', en: 'English', ko: '한국어' };
      showBarMenu('languages', t().taskbar.trayIme, anchor, Object.entries(labels).map(([id, label]) => ({
        label, current: id === locale, run: () => setLocale(id)
      })), event);
    }

    function showTrayCalendar(anchor) {
      const copy = BAR_COPY[locale];
      const panel = createBarPopup('calendar', copy.calendar, anchor);
      if (!panel) return;
      panel.setAttribute('role', 'dialog');
      panel.classList.add('rw-sv-calendar');
      const now = new Date();
      let month = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthFormat = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long' });
      const dayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short' });
      const weekStart = locale === 'en' ? 0 : 1;
      const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'full' });

      function render(direction) {
        const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
        const empties = (month.getDay() - weekStart + 7) % 7;
        const present = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth();
        panel.innerHTML = [
          '<header><b aria-live="polite">' + esc(monthFormat.format(month)) + '</b>',
          '<button type="button" data-month="-1" aria-label="' + esc(copy.prevMonth) + '">' + START_ICONS.back + '</button>',
          '<button type="button" data-month="1" aria-label="' + esc(copy.nextMonth) + '">' + START_ICONS.next + '</button></header>',
          '<div class="rw-sv-calendar-grid">',
          ...Array.from({ length: 7 }, (_, i) => '<b>' + esc(dayFormat.format(new Date(2024, 0, 7 + weekStart + i))) + '</b>'),
          ...Array.from({ length: empties }, () => '<span aria-hidden="true"></span>'),
          ...Array.from({ length: days }, (_, i) => '<span' + (present && i + 1 === now.getDate() ? ' aria-current="date"' : '') + '>' + (i + 1) + '</span>'),
          '</div><button type="button" data-month="0" class="rw-sv-calendar-today">' + esc(dateFormat.format(now)) + '</button>'
        ].join('');
        positionBarPopup(panel, barPopup.anchor);
        panel.querySelector('[data-month="' + direction + '"]').focus({ preventScroll: true });
      }

      panel.onclick = (clickEvent) => {
        const button = clickEvent.target.closest('[data-month]');
        if (!button) return;
        const shift = Number(button.dataset.month);
        month = !shift ? new Date(now.getFullYear(), now.getMonth(), 1)
          : new Date(month.getFullYear(), month.getMonth() + shift, 1);
        render(shift);
      };
      render('0');
    }

    function openQuickPane(mode) {
      closeBarPopup();
      hideOverview();
      hideTaskPreview();
      const opening = !quickOpen || quickPane !== mode;
      closeShellPopovers();
      quickOpen = opening;
      quickPane = mode;
      renderPopovers();
      renderTaskbar();
      renderMobileDock();
      if (opening) {
        const target = mode === 'volume' ? '[data-qs-vol]' : mode === 'devices' ? '[data-qs="bt"]' : '[data-qs="wifi"]';
        root.querySelector('.rw-quick-popover').querySelector(target)?.focus({ preventScroll: true });
      }
    }


    function renderTaskbar() {
      closeBarPopup();
      const tt = t();
      const copy = BAR_COPY[locale];
      const tb = root.querySelector('.rw-taskbar');
      const entries = taskbarEntries();
      const focused = tb.contains(document.activeElement) ? document.activeElement : null;
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;

      const appButton = (appId) => {
        const win = taskbarWindow(appId);
        const active = win && currentDesktop.activeWinId === win.id && windowIsVisible(win);
        const elsewhere = win && win.desktop !== currentDesktop;
        const id = win ? appTaskbarId(win) : appId === 'arch' ? preferredArchApp : appId;
        const label = win ? getAppTitle(win) : svName(id);
        const title = elsewhere ? `${label} · ${desktopName(win.desktop)}` : label;
        return `
          <button type="button" class="rw-tb-app ${win ? 'is-open' : ''} ${active ? 'is-active' : ''}${elsewhere ? ' rw-ws-elsewhere' : ''}"
            data-tb-app="${appId}" title="${esc(title)}" aria-label="${esc(title)}"
            ${win ? 'aria-haspopup="dialog" aria-controls="rw-ws-preview" aria-keyshortcuts="ArrowUp Shift+F10" aria-expanded="false"' : 'aria-keyshortcuts="Shift+F10"'}>
            ${svIcon(id)}
            ${win ? `<span class="rw-tb-app-txt">${esc(label)}</span>` : ''}
            <i class="rw-tb-pill"></i>
          </button>
        `;
      };
      const traySettings = (id, label, glyph, flags = '') => `
        <button type="button" class="rw-tray-btn ${flags}${quickOpen && quickPane === id ? ' is-open' : ''}" data-tb="${id}"
          title="${esc(label)}" aria-label="${esc(label)}" aria-expanded="${quickOpen && quickPane === id}" aria-controls="rw-sv-tray-pane">${glyph}</button>
      `;
      const desktopLabel = currentDesktop.showingDesktop ? LAYOUT_COPY[locale].resume : LAYOUT_COPY[locale].desktop;
      const imeLabel = BAR_COPY[locale].ime;

      tb.innerHTML = `
        <div class="rw-tb-left">
          <button type="button" class="rw-tb-start${startOpen ? ' is-open' : ''}" data-tb="start" aria-label="${esc(tt.taskbar.start)}"
            title="${esc(tt.taskbar.start)}" aria-expanded="${startOpen}" aria-controls="rw-sv-start-menu" aria-keyshortcuts="Alt+S Control+Space Shift+F10">
            ${svIcon('start')}
          </button>
          <button type="button" class="rw-tb-app rw-tb-arke" data-tb="files" title="${esc(copy.explorer)}"
            aria-label="${esc(copy.explorer)}" aria-keyshortcuts="Shift+F10">${svIcon('arke')}</button>
        </div>
        <div class="rw-sv-band">
          <div class="rw-tb-apps">${entries.map(appButton).join('')}</div>
          <button type="button" class="rw-tray-btn rw-sv-more" data-tb="more" title="${esc(copy.taskList)}" aria-label="${esc(copy.taskList)}"
            aria-haspopup="menu" aria-expanded="false" hidden>${START_ICONS.more}</button>
        </div>
        <div class="rw-tb-tray">
          <button type="button" class="rw-tray-btn rw-ime-btn" data-tb="ime" title="${esc(tt.taskbar.trayIme)}"
            aria-haspopup="menu" aria-expanded="false" aria-label="${esc(tt.taskbar.trayIme)}">${esc(imeLabel)}</button>
          ${traySettings('devices', tt.quickSettings.bluetooth, svIcon('bluetooth'), 'rw-tray-bluetooth' + (state.quick.bluetooth ? '' : ' is-off'))}
          ${traySettings('quick', copy.wifi, svIcon(state.quick.wifi ? 'wired' : 'wifi'), 'rw-tray-network' + (state.quick.wifi ? '' : ' is-off'))}
          ${traySettings('volume', tt.quickSettings.volume, svIcon(state.quick.volume ? 'sound' : 'muted'), 'rw-tray-audio')}
          <button type="button" class="rw-tray-clock" data-tb="clock" title="${esc(copy.calendar)}"
            aria-label="${esc(copy.calendar)}" aria-haspopup="dialog" aria-expanded="false">
            <b>${esc(timeStr)}</b><span>${esc(dateStr)}</span>
          </button>
          <button type="button" class="rw-tray-btn rw-tray-desktop" data-tb="desktop" aria-pressed="${currentDesktop.showingDesktop}"
            title="${esc(desktopLabel)}" aria-label="${esc(desktopLabel)}"></button>
        </div>
      `;

      fitTaskbar(tb);
      if (focused) {
        const equivalent = barAnchor(focused);
        (equivalent.hidden ? tb.querySelector('[data-tb="more"]:not([hidden])') || root : equivalent)
          .focus({ preventScroll: true });
      }
      if (preview?.anchor && !preview.anchor.isConnected) {
        preview.anchor = tb.querySelector('[data-tb-app="' + preview.win.appId + '"]:not([hidden])');
        if (preview.anchor) {
          preview.anchor.setAttribute('aria-expanded', 'true');
          positionTaskPreview();
        } else hideTaskPreview();
      }

      tb.onclick = (event) => {
        if (taskbarPressKey && taskbarPressKey === taskbarTargetKey(event.target) && performance.now() < taskbarSuppressClickUntil) {
          event.preventDefault();
          taskbarSuppressClickUntil = 0;
          return;
        }
        const app = event.target.closest('[data-tb-app]');
        if (app) {
          closeBarPopup();
          hideTaskPreview();
          const id = app.dataset.tbApp;
          if (id === 'arch' && !windows.some((win) => win.appId === 'arch')) launchFromBar(preferredArchApp);
          else {
            const win = taskbarWindow(id);
            if (!win) launchFromBar(id);
            else if (currentDesktop.activeWinId === win.id && windowIsVisible(win) && !isMobileWidth(root)) minimizeWindow(win.id);
            else focusWindowContent(win.id);
          }
          return;
        }
        const button = event.target.closest('[data-tb]');
        if (!button) return;
        const action = button.dataset.tb;
        if (action === 'ime') showTrayLanguages(button);
        else if (action === 'clock') showTrayCalendar(button);
        else if (action === 'more') showTaskbarOverflow(button);
        else if (['quick', 'devices', 'volume'].includes(action)) openQuickPane(action);
        else {
          closeBarPopup();
          hideOverview();
          hideTaskPreview();
          if (action === 'files') launchFromBar('arke');
          else if (action === 'desktop') toggleDesktop();
          else if (action === 'start') {
            const opening = !startOpen;
            closeShellPopovers();
            startOpen = opening;
            renderPopovers();
            renderTaskbar();
            renderMobileDock();
          }
        }
      };
    }

    function hideTaskPreview(restoreFocus = false) {
      clearTimeout(previewTimer);
      clearTimeout(previewCloseTimer);
      if (!preview) return;
      const previous = preview;
      preview = null;
      previous.observer?.disconnect();
      clearTimeout(previous.refreshTimer);
      clearInterval(previous.interval);
      previous.source.removeEventListener('input', syncPreviewState);
      previous.source.removeEventListener('scroll', syncPreviewState, true);
      previous.anchor?.setAttribute('aria-expanded', 'false');
      previewPanel.hidden = true;
      previewPanel.replaceChildren();
      if (restoreFocus) {
        (previous.anchor?.isConnected ? previous.anchor : root.querySelector('[data-dock="windows"]') || root)
          .focus({ preventScroll: true });
      }
    }

    function positionTaskPreview() {
      if (!preview) return;
      const stageRect = stageEl.getBoundingClientRect();
      const anchorRect = preview.anchor?.getBoundingClientRect();
      const width = stageEl.clientWidth;
      const scale = width / (stageRect.width || 1);
      const center = anchorRect ? ((anchorRect.left + anchorRect.width / 2) - stageRect.left) * scale : width / 2;
      const panelWidth = previewPanel.offsetWidth;
      previewPanel.style.left = `${clamp(center - panelWidth / 2, 6, width - panelWidth - 6)}px`;
    }

    function buildPreviewThumbnail() {
      if (preview) buildWindowThumbnail(preview);
    }

    function buildWindowThumbnail(view, wholeWindow = false) {
      const { source, win, frame } = view;
      const clone = source.cloneNode(true);
      if (wholeWindow) {
        clone.className = 'rw-window-thumbnail';
        clone.removeAttribute('data-win-id');
        clone.removeAttribute('style');
      }
      clone.classList.add('rw-ws-thumbnail-body');
      clone.inert = true;
      const original = [source, ...source.querySelectorAll('*')];
      const copied = [clone, ...clone.querySelectorAll('*')];
      view.scrollers = [];
      view.fields = [];
      view.surfaces = [];
      for (let i = 0; i < original.length; i++) {
        const from = original[i];
        const to = copied[i];
        for (const attr of ['id', 'name', 'for', 'form', 'autofocus', 'aria-live', 'aria-controls', 'aria-labelledby', 'aria-describedby']) {
          to.removeAttribute(attr);
        }
        if (from.matches('canvas, video')) {
          const canvas = from.tagName === 'VIDEO' ? document.createElement('canvas') : to;
          if (canvas !== to) {
            canvas.className = to.className;
            to.replaceWith(canvas);
          }
          view.surfaces.push([from, canvas]);
        } else if (from.matches('audio, iframe, object, embed, source, .rw-rh')) {
          to.remove();
        } else {
          if (from.matches('input, textarea, select')) view.fields.push([from, to]);
          if (from === source || from.scrollHeight > from.clientHeight || from.scrollWidth > from.clientWidth) {
            view.scrollers.push([from, to]);
          }
        }
      }

      const size = win.maximized || win.snapped ? layoutBounds(win.maximized ? 'max' : win.snapped, win.desktop) : floatingBounds(win);
      const compact = isMobileWidth(root);
      const width = source.clientWidth || Math.max(1, (compact ? stageEl.clientWidth - 14 : size.w - 2));
      const height = source.clientHeight || Math.max(1, (compact ? stageEl.clientHeight - 14 : size.h) - (wholeWindow ? 2 : 38));
      const ratio = Math.min(frame.clientWidth / width, frame.clientHeight / height, 1);
      clone.style.width = `${width}px`;
      clone.style.height = `${height}px`;
      clone.style.left = `${Math.max(0, (frame.clientWidth - width * ratio) / 2)}px`;
      clone.style.top = `${Math.max(0, (frame.clientHeight - height * ratio) / 2)}px`;
      clone.style.transform = `scale(${ratio})`;
      frame.replaceChildren(clone);
      syncWindowThumbnail(view);
    }

    function syncPreviewState() {
      if (preview) syncWindowThumbnail(preview);
    }

    function syncWindowThumbnail(view) {
      for (const [from, to] of view.fields) {
        to.value = from.value;
        if (from.matches('[type="radio"],[type="checkbox"]')) to.checked = from.checked;
      }
      for (const [from, to] of view.scrollers) {
        to.scrollTop = from.scrollTop;
        to.scrollLeft = from.scrollLeft;
      }
      for (const [from, to] of view.surfaces) {
        const width = from.videoWidth || from.width;
        const height = from.videoHeight || from.height;
        if (!width || !height || (from.tagName === 'VIDEO' && from.readyState < 2)) {
          if (from.poster) {
            to.style.backgroundImage = `url("${from.poster}")`;
          }
          continue;
        }
        const scale = Math.min(1, 460 / width);
        const w = Math.max(1, Math.round(width * scale));
        const h = Math.max(1, Math.round(height * scale));
        if (to.width !== w) to.width = w;
        if (to.height !== h) to.height = h;
        try { to.getContext('2d')?.drawImage(from, 0, 0, w, h); } catch {}
      }
    }

    function showTaskPreview(win, anchor, keyboard = false) {
      if (shellStatus !== 'running' || overviewOpen || layoutsOpen || startOpen || quickOpen || switcherOpen || contextMenu) return;
      hideTaskPreview();
      const source = root.querySelector(`.rw-win[data-win-id="${win.id}"] .rw-win-body`);
      if (!source) return;
      const copy = workspaceCopy();
      const wc = t().winControls;
      const title = getAppTitle(win);
      const focused = currentDesktop.activeWinId === win.id && windowIsVisible(win);
      const status = win.minimized ? t().switcher.minimized : focused ? t().switcher.active : '';
      previewPanel.setAttribute('aria-label', copy.preview + ' · ' + title);
      previewPanel.innerHTML = `
        <div class="rw-ws-preview-target">
          <div class="rw-ws-frame" aria-hidden="true"></div>
          <div class="rw-ws-preview-meta"><span>${esc(desktopName(win.desktop))}</span>${status ? `<span>${esc(status)}</span>` : ''}</div>
          <button type="button" class="rw-ws-open-window" data-preview="focus" aria-label="${esc(copy.reopen + ' · ' + title)}"></button>
        </div>
        <header class="rw-ws-head rw-ws-preview-head">
          <b>${windowIcon(win)}<span>${esc(title)}</span></b>
          <div class="rw-ws-preview-controls">
            <button type="button" class="rw-ws-icon-btn" data-preview="move" title="${esc(copy.move)}" aria-label="${esc(copy.move)}">${ICONS.move}</button>
            ${win.minimized ? '' : `<button type="button" class="rw-ws-icon-btn" data-preview="minimize" title="${esc(wc.minimize)}" aria-label="${esc(wc.minimize)}">${ICONS.minimize}</button>`}
            <button type="button" class="rw-ws-icon-btn rw-ws-close-window" data-preview="close" title="${esc(wc.close)}" aria-label="${esc(wc.close)}">${ICONS.close}</button>
          </div>
        </header>
      `;
      const frame = previewPanel.querySelector('.rw-ws-frame');
      preview = { win, anchor, source, frame };
      previewPanel.hidden = false;
      anchor?.setAttribute('aria-expanded', 'true');
      positionTaskPreview();
      buildPreviewThumbnail();
      if ('MutationObserver' in window) {
        const shown = preview;
        preview.observer = new MutationObserver(() => {
          if (preview !== shown || shown.refreshTimer) return;
          shown.refreshTimer = setTimeout(() => {
            shown.refreshTimer = 0;
            buildPreviewThumbnail();
          }, 120);
        });
        preview.observer.observe(source, { childList: true, subtree: true, characterData: true, attributes: true });
      }
      source.addEventListener('input', syncPreviewState);
      source.addEventListener('scroll', syncPreviewState, true);
      preview.interval = setInterval(() => { if (!document.hidden) syncPreviewState(); }, 350);
      if (keyboard) previewPanel.querySelector('[data-preview="focus"]').focus({ preventScroll: true });
    }

    function queuePreviewClose() {
      clearTimeout(previewTimer);
      clearTimeout(previewCloseTimer);
      previewCloseTimer = setTimeout(() => {
        if (!previewPanel.contains(document.activeElement)) hideTaskPreview();
      }, 200);
    }

    previewPanel.onpointerenter = () => clearTimeout(previewCloseTimer);
    previewPanel.onpointerleave = (e) => {
      if (!preview?.anchor?.contains(e.relatedTarget)) queuePreviewClose();
    };
    previewPanel.onfocusout = (e) => {
      if (e.relatedTarget && !previewPanel.contains(e.relatedTarget)) hideTaskPreview();
    };
    previewPanel.onclick = (e) => {
      const action = e.target.closest('[data-preview]')?.dataset.preview;
      if (!action || !preview) return;
      const { win, anchor } = preview;
      if (action === 'focus') focusWindowContent(win.id);
      else if (action === 'move') showOverview(anchor, win);
      else {
        hideTaskPreview(true);
        if (action === 'minimize') minimizeWindow(win.id);
        if (action === 'close') closeWindow(win.id);
      }
    };

    const taskbarEl = root.querySelector('.rw-taskbar');
    let taskbarHold = null;
    let taskbarPressKey = '';
    let taskbarSuppressClickUntil = 0;
    function taskbarTargetKey(target) {
      const button = target.closest('[data-tb-app], [data-tb]');
      return button?.dataset.tbApp || button?.dataset.tb || '';
    }
    function clearTaskbarHold() {
      if (taskbarHold) clearTimeout(taskbarHold.timer);
      taskbarHold = null;
    }
    taskbarEl.onpointerdown = (event) => {
      clearTaskbarHold();
      if (event.pointerType !== 'touch' || !event.isPrimary || shellStatus !== 'running') return;
      taskbarPressKey = taskbarTargetKey(event.target);
      taskbarSuppressClickUntil = 0;
      const hold = { id: event.pointerId, x: event.clientX, y: event.clientY };
      hold.timer = setTimeout(() => {
        if (taskbarHold !== hold || shellStatus !== 'running') return;
        taskbarSuppressClickUntil = performance.now() + 900;
        taskbarContext(event.target.closest('[data-tb-app], [data-tb]'), {
          type: 'contextmenu', clientX: hold.x, clientY: hold.y
        });
      }, 520);
      taskbarHold = hold;
    };
    taskbarEl.onpointermove = (event) => {
      if (taskbarHold?.id === event.pointerId
        && Math.hypot(event.clientX - taskbarHold.x, event.clientY - taskbarHold.y) > 9) clearTaskbarHold();
    };
    taskbarEl.onpointerup = clearTaskbarHold;
    taskbarEl.onpointercancel = clearTaskbarHold;
    taskbarEl.onpointerleave = clearTaskbarHold;
    function previewTarget(e) {
      const button = e.target.closest('[data-tb-app]');
      const win = button && taskbarWindow(button.dataset.tbApp);
      return win ? { win, button } : null;
    }

    taskbarEl.onpointerover = (e) => {
      const target = previewTarget(e);
      if (barPopup || e.pointerType === 'touch' || !target || target.button.contains(e.relatedTarget)) return;
      clearTimeout(previewCloseTimer);
      clearTimeout(previewTimer);
      if (preview?.win === target.win) return;
      if (preview) hideTaskPreview();
      previewTimer = setTimeout(() => {
        if (target.button.isConnected) showTaskPreview(target.win, target.button);
      }, 220);
    };
    taskbarEl.onpointerout = (e) => {
      const target = previewTarget(e);
      if (!target || target.button.contains(e.relatedTarget)) return;
      clearTimeout(previewTimer);
      if (!previewPanel.contains(e.relatedTarget)) queuePreviewClose();
    };
    function keyboardMenuKey(event) {
      return event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');
    }

    taskbarEl.onkeydown = (event) => {
      if (keyboardMenuKey(event)) {
        event.preventDefault();
        event.stopPropagation();
        taskbarContext(event.target.closest('[data-tb-app], [data-tb]'), event);
        return;
      }
      const target = previewTarget(event);
      if (!target || event.key !== 'ArrowUp' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      closeBarPopup();
      showTaskPreview(target.win, target.button, true);
    };
    taskbarEl.oncontextmenu = (event) => {
      if (shellStatus !== 'running') return;
      event.preventDefault();
      event.stopPropagation();
      clearTaskbarHold();
      if (event.pointerType === 'touch' && performance.now() < taskbarSuppressClickUntil) return;
      if (event.pointerType === 'touch') taskbarSuppressClickUntil = performance.now() + 900;
      taskbarContext(event.target.closest('[data-tb-app], [data-tb]'), event);
    };
    root.addEventListener('keydown', (event) => {
      if (shellStatus !== 'running' || event.defaultPrevented || event.isComposing) return;
      if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.code === 'KeyX') {
        event.preventDefault();
        if (!event.repeat) taskbarContext(taskbarEl.querySelector('[data-tb="start"]'), event);
      }
    });
    root.addEventListener('pointerdown', (event) => {
      if (barPopup && !barPopup.panel.contains(event.target) && !barPopup.anchor?.contains(event.target)) closeBarPopup();
    }, true);

    function renderMobileDock() {
      const tt = t().mobileDock;
      const dock = root.querySelector('.rw-mobile-dock');
      const local = desktopWindows();
      const dockFocus = dock.contains(document.activeElement) && document.activeElement.dataset.dock;
      const anyVisible = windows.some(windowIsVisible);
      const desktopLabel = currentDesktop.showingDesktop ? LAYOUT_COPY[locale].resume : tt.desktop;

      dock.innerHTML = `
        <button type="button" class="rw-dock-btn ${!anyVisible && !startOpen && !quickOpen ? 'is-active' : ''}" data-dock="desktop" aria-pressed="${currentDesktop.showingDesktop}">
          ${ICONS.thispc}<span>${esc(desktopLabel)}</span>
        </button>
        <button type="button" class="rw-dock-btn ${startOpen ? 'is-active' : ''}" data-dock="start">
          ${ICONS.win}<span>${esc(tt.start)}</span>
        </button>
        <button type="button" class="rw-dock-btn ${anyVisible ? 'is-active' : ''}" data-dock="windows" aria-controls="rw-ws-compact-windows" aria-expanded="${mobileWinPickerOpen}">
          ${ICONS.arch}<span>${esc(tt.windows)}${local.length ? ` (${local.length})` : ''}</span>
        </button>
        <button type="button" class="rw-dock-btn ${quickOpen ? 'is-active' : ''}" data-dock="quick">
          ${ICONS.shield}<span>${esc(tt.quick)}</span>
        </button>
      `;
      if (dockFocus) dock.querySelector(`[data-dock="${dockFocus}"]`)?.focus({ preventScroll: true });

      dock.onclick = (e) => {
        const btn = e.target.closest('[data-dock]');
        if (!btn) return;
        hideOverview();
        hideTaskPreview();
        const mode = btn.dataset.dock;
        if (mode === 'desktop') {
          layoutsOpen = false;
          toggleDesktop();
          dock.querySelector('[data-dock="desktop"]').focus({ preventScroll: true });
        } else if (mode === 'start') {
          startOpen = !startOpen;
          quickOpen = false;
          mobileWinPickerOpen = false;
          renderPopovers();
          renderTaskbar();
          renderMobileDock();
        } else if (mode === 'quick') {
          quickPane = 'all';
          quickOpen = !quickOpen;
          startOpen = false;
          mobileWinPickerOpen = false;
          renderPopovers();
          renderTaskbar();
          renderMobileDock();
        } else if (mode === 'windows') {
          startOpen = false;
          quickOpen = false;
          if (!local.length) {
            renderPopovers();
            renderTaskbar();
            renderMobileDock();
            showToast(tt.noWindows);
            return;
          }
          mobileWinPickerOpen = !mobileWinPickerOpen;
          renderPopovers();
          renderTaskbar();
          renderMobileDock();
          if (mobileWinPickerOpen) root.querySelector('[data-mp-win]')?.focus({ preventScroll: true });
        }
      };
    }

    /* -----------------------------------------------------------
       Popovers: Start Menu, Quick Settings, Switcher, Context Menu
       ----------------------------------------------------------- */
    let barPopup = null;
    let quickPane = 'all';
    let volumeBeforeMute = state.quick.volume;
    const BAR_COPY = {
      'zh-CN': {
        taskbar: '任务栏', taskList: '任务栏应用', calendar: '日历', prevMonth: '上个月', nextMonth: '下个月',
        wifi: '网络', connected: '已连接', disconnected: '未连接', on: '已开启', off: '已关闭',
        mute: '静音', unmute: '取消静音', devices: '蓝牙和设备',
        open: '打开', ime: '中', explorer: '文件资源管理器', taskManager: '任务管理器', terminal: '终端',
        commandPrompt: '命令提示符', powerOptions: '电源选项', system: '系统', disks: '磁盘管理', adapters: '网络适配器',
        lock: '锁定', restart: '重启', shutdown: '关机', folderOptions: '文件夹选项', details: '详细信息', grid: '图标',
        refresh: '刷新外壳', taskbarSettings: '任务栏设置', closeWindow: '关闭窗口', closeAll: '关闭所有窗口',
        endTask: '结束任务', openLocation: '打开文件所在的位置', properties: '属性',
        networkFlyout: '打开网络', networkSettings: '网络设置', soundSettings: '声音设置'
      },
      en: {
        taskbar: 'Taskbar', taskList: 'Taskbar apps', calendar: 'Calendar', prevMonth: 'Previous month', nextMonth: 'Next month',
        wifi: 'Network', connected: 'Connected', disconnected: 'Disconnected', on: 'On', off: 'Off',
        mute: 'Mute', unmute: 'Unmute', devices: 'Bluetooth and devices',
        open: 'Open', ime: 'EN', explorer: 'File Explorer', taskManager: 'Task Manager', terminal: 'Terminal',
        commandPrompt: 'Command Prompt', powerOptions: 'Power Options', system: 'System', disks: 'Disk Management', adapters: 'Network Adapters',
        lock: 'Lock', restart: 'Restart', shutdown: 'Shut down', folderOptions: 'Folder Options', details: 'Details', grid: 'Icons',
        refresh: 'Refresh shell', taskbarSettings: 'Taskbar settings', closeWindow: 'Close window', closeAll: 'Close all windows',
        endTask: 'End task', openLocation: 'Open file location', properties: 'Properties',
        networkFlyout: 'Open network flyout', networkSettings: 'Network settings', soundSettings: 'Sound settings'
      },
      ko: {
        taskbar: '작업 표시줄', taskList: '작업 표시줄 앱', calendar: '달력', prevMonth: '이전 달', nextMonth: '다음 달',
        wifi: '네트워크', connected: '연결됨', disconnected: '연결되지 않음', on: '켜짐', off: '꺼짐',
        mute: '음소거', unmute: '음소거 해제', devices: '블루투스 및 장치',
        open: '열기', ime: '한', explorer: '파일 탐색기', taskManager: '작업 관리자', terminal: '터미널',
        commandPrompt: '명령 프롬프트', powerOptions: '전원 옵션', system: '시스템', disks: '디스크 관리', adapters: '네트워크 어댑터',
        lock: '잠금', restart: '다시 시작', shutdown: '시스템 종료', folderOptions: '폴더 옵션', details: '자세히', grid: '아이콘',
        refresh: '셸 새로 고침', taskbarSettings: '작업 표시줄 설정', closeWindow: '창 닫기', closeAll: '모든 창 닫기',
        endTask: '작업 끝내기', openLocation: '파일 위치 열기', properties: '속성',
        networkFlyout: '네트워크 열기', networkSettings: '네트워크 설정', soundSettings: '소리 설정'
      }
    };
    let startQuery = '';
    let startAllApps = false;
    const TASKBAR_PINS_KEY = 'rustwindows11.sv09.taskbar';
    const START_ICONS = {
      more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg>',
      search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/></svg>',
      all: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14M5 12h14M5 18h14"/></svg>',
      next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
      back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
      pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13 3 8 8-3 1-3.5 3.5v3l-9-9h3L12 6Zm-3 11-5 5"/></svg>',
      user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M5 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/></svg>',
      network: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-6 4v-4h12v4"/></svg>',
      bluetooth: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18l5-4-10-9m5-5 5 4L7 16"/></svg>',
      volume: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9Zm12 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></svg>',
      mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9Zm12 0 6 6m-6 0 6-6"/></svg>',
      power: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8m5-5a8 8 0 1 1-10 0"/></svg>'
    };
    const START_COPY = {
      'zh-CN': {
        frequent: '常用程序', all: '所有程序', back: '返回常用程序', search: '搜索程序、设置和文件…', results: '搜索结果',
        account: '本地管理员', mem: '内存', disk: '磁盘', net: '网络', pin: '固定到任务栏', unpin: '从任务栏取消固定',
        settings: '设置', run: '运行…', power: '电源选项', shutdown: '关机', restart: '重启', sleep: '睡眠', lock: '锁定',
        signout: '注销', switchUser: '切换用户', more: '更多操作', admin: '以管理员身份运行', shortcut: '发送到桌面快捷方式',
        location: '打开文件位置', permissions: 'NTFS 权限管理', properties: '属性'
      },
      en: {
        frequent: 'Frequently used', all: 'All programs', back: 'Back to frequently used', search: 'Search programs, settings, and files…', results: 'Search results',
        account: 'Local administrator', mem: 'Memory', disk: 'Disk', net: 'Network', pin: 'Pin to taskbar', unpin: 'Unpin from taskbar',
        settings: 'Settings', run: 'Run…', power: 'Power options', shutdown: 'Shut down', restart: 'Restart', sleep: 'Sleep', lock: 'Lock',
        signout: 'Sign out', switchUser: 'Switch user', more: 'More actions', admin: 'Run as administrator', shortcut: 'Send to desktop (create shortcut)',
        location: 'Open file location', permissions: 'NTFS permissions', properties: 'Properties'
      },
      ko: {
        frequent: '자주 쓰는 프로그램', all: '모든 프로그램', back: '자주 쓰는 프로그램으로', search: '프로그램, 설정 및 파일 검색…', results: '검색 결과',
        account: '로컬 관리자', mem: '메모리', disk: '디스크', net: '네트워크', pin: '작업 표시줄에 고정', unpin: '작업 표시줄에서 고정 해제',
        settings: '설정', run: '실행…', power: '전원 옵션', shutdown: '종료', restart: '다시 시작', sleep: '절전', lock: '잠금',
        signout: '로그아웃', switchUser: '사용자 전환', more: '추가 작업', admin: '관리자 권한으로 실행', shortcut: '바탕 화면에 바로 가기 만들기',
        location: '파일 위치 열기', permissions: 'NTFS 권한', properties: '속성'
      }
    };
    const START_FREQUENT = ['arke', 'argus', 'notepad', 'powershell', 'cmd', 'events', 'paint', 'snip'];
    const START_PLACES = ['thispc', 'network', 'settings', 'control', 'features', 'devices', 'devmgr', 'registry', 'run'];
    const START_APPS = catalog.ids;
    // List all recorded launchers from the first visit. Known native targets
    // are already navigable even before using “Open file location”.
    function syncProgramFiles() {
      const shortcuts = state.arke.fs.Programs;
      for (const id of START_APPS) {
        let item = shortcuts.find(row => row.svAppId === id);
        if (!item) {
          item = {id:'sv_program_'+id,typeKey:'lnk',fixed:true,svAppId:id,icon:'app',size:'1 KB'};
          shortcuts.push(item);
        }
        item.name = svName(id);
        item.meta = svPrograms[id]?.[3] || item.name;
        if (window.SV09Properties?.target?.(id)) fileLocation(id);
      }
    }
    syncProgramFiles();
    const pinnableIds=new Set([...START_APPS, ...START_FREQUENT, 'terminal','arch','footage','features','devices','devmgr']);
    const START_EXECUTABLES = new Set([...START_APPS.filter(id=>!catalog.packaged(id)), 'notepad','features','devmgr']);
    const START_ALIASES = {
      arke: 'wenjian ziyuanguanliqi wj wjzyglq files file explorer.exe',
      argus: 'renwuguanliqi rwglq argus taskmgr taskmgr.exe',
      notepad: 'jishiben jsb notepad3 notepad.exe',
      powershell: 'windows powershell powershell.exe powershell5',
      cmd: 'minglingtishifu mltf cmd.exe command prompt',
      events: 'shijianchakanqi sjckq eventvwr eventvwr.exe eventvwr.msc',
      paint: 'hua tu huatu ht mspaint mspaint.exe',
      snip: 'jietugongju jt snippingtool snippingtool.exe screenshot',
      thispc: 'cidiannao cdn computer',
      network: 'wangluo wl ncpa ncpa.cpl',
      settings: 'shezhi sz ms-settings s2c-settings',
      control: 'kongzhimianban kzmb control.exe s2c-control',
      features: 'windowsgongneng gongneng gn optionalfeatures optionalfeatures.exe',
      devices: 'lanyaheshebei lanya bluetooth devices',
      devmgr: 'shebeiguanliqi sbglq device manager devmgmt devmgmt.msc',
      registry: 'zhucebiao zcb regedit regedit.exe',
      run: 'yunxing yx run command win+r',
      terminal: 'zhongduan pwsh pwsh.exe powershell7',
      arch: 'jiagou architecture',
      footage: 'shilu sl footage video'
    };

    let preferredArchApp = 'arch';
    const taskbarPins = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(TASKBAR_PINS_KEY) || 'null');
      if (Array.isArray(saved?.pins)) {
        saved.pins.filter((id) => id !== 'paint' && pinnableIds.has(id)).forEach((id) => taskbarPins.add(pinIdentity(id)));
      }
      if (saved?.arch === 'paint') preferredArchApp = 'paint';
    } catch {
      // The browser can disable storage. The toolbar still remembers pins in this session.
    }

    function startArtwork(id) {
      return svIcon(id) || ICONS[id] || '';
    }

    function getStartCatalog() {
      const items = t().startMenu.items;
      return [...new Set([...START_FREQUENT, ...START_APPS, ...START_PLACES])].map((id) => ({
        ...items[id], id, title: svName(id), aliases: [START_ALIASES[id],catalog.terms[id]].filter(Boolean).join(' '), frequent: START_FREQUENT.includes(id)
      }));
    }

    function normalizeStartQuery(value) {
      return String(value ?? '').normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ');
    }

    function getStartMatches(q) {
      const items = getStartCatalog();
      const norm = normalizeStartQuery(q);
      if (!norm) {
        const byId = new Map(items.map(item => [item.id, item]));
        if (startAllApps) {
          const list = START_APPS.map(id => byId.get(id));
          if (locale !== 'zh-CN') list.sort((a,b) => {
            const l=a.title.toLowerCase(),r=b.title.toLowerCase();
            return l < r ? -1 : l > r ? 1 : 0;
          });
          return list;
        }
        return items.filter(item => item.frequent).map(item => item.id === 'powershell'
          ? {...item, title:'Windows PowerShell'} : item);
      }
      const matched = [], tokens = norm.split(' ');
      const command = catalog.resolve(norm);
      for (const item of items) {
        if (item.id === 'notepad') continue;
        const title = normalizeStartQuery(item.title);
        const haystack = normalizeStartQuery([title, item.aliases, item.name, item.keywords].filter(Boolean).join(' '));
        if (item.id===command || tokens.every(token => haystack.includes(token))) {
          matched.push({ item, rank:title===norm ? 0 : item.id===command ? 1 : title.startsWith(norm) ? 2 : 3 });
        }
      }
      return matched.sort((a,b) => a.rank-b.rank).map(({item}) => item);
    }

    function inRecycleBin(folder) {
      const visited = new Set();
      for (let path=folder; path && !visited.has(path); path=files.parent(path)) {
        if (path==='recycle') return true;
        visited.add(path);
      }
      return false;
    }

    function getStartFiles(q) {
      const norm = normalizeStartQuery(q);
      if (!norm) return [];
      const tokens = norm.split(' ');
      return Object.entries(state.arke.fs || {}).flatMap(([path, items]) => {
        if (!Array.isArray(items) || inRecycleBin(path)) return [];
        return items.filter((item) => !item.fixed && !item.shortcutApp && tokens.every((token) => normalizeStartQuery(item.name).includes(token)))
          .map((item) => ({ item, path }));
      }).slice(0, 25);
    }

    function renderStartResults(pop) {
      const host = pop.querySelector('.rw-start-results-host');
      const copy = START_COPY[locale];
      const searching = Boolean(normalizeStartQuery(startQuery));
      const matches = getStartMatches(startQuery);
      const fileMatches = getStartFiles(startQuery);
      const allPrograms = pop.querySelector('[data-start-programs]');
      allPrograms.setAttribute('aria-expanded', String(startAllApps));
      allPrograms.innerHTML = startAllApps
        ? `${START_ICONS.back}<span>${esc(copy.back)}</span>`
        : `${START_ICONS.all}<span>${esc(copy.all)} (${START_APPS.length})</span>${START_ICONS.next}`;
      const heading = searching ? copy.results : startAllApps ? copy.all : copy.frequent;
      const programs = matches.map(({ id, title }) => `
        <div class="rw-start-program" role="listitem">
          <button type="button" class="rw-start-item" data-start-launch="${id}" title="${esc(title)}"
            aria-keyshortcuts="Shift+F10">
            <span class="rw-start-glyph" data-glyph="${id}">${startArtwork(id)}</span>
            <span class="rw-start-meta"><b>${esc(title)}</b></span>
          </button>
          <button type="button" class="rw-start-more" data-start-more="${id}" aria-haspopup="menu"
            title="${esc(copy.more)}" aria-label="${esc(copy.more + ' · ' + title)}">${START_ICONS.more}</button>
        </div>`).join('');
      const itemIcon = (item) => item.path ? DESKTOP_ART.folder : DESKTOP_ART.file;
      const matchingFiles = fileMatches.map(({ item, path }) => `
        <div class="rw-start-program" role="listitem">
          <button type="button" class="rw-start-item" data-start-file="${esc(item.id)}" data-start-path="${esc(path)}" title="${esc(item.name)}">
            <span class="rw-start-glyph">${itemIcon(item)}</span>
            <span class="rw-start-meta"><b>${esc(item.name)}</b><small>${esc(files.name(path))}</small></span>
          </button>
        </div>`).join('');
      host.innerHTML = `
        <div class="rw-start-section-title">${esc(heading)}</div>
        ${programs || matchingFiles ? `<div class="rw-start-results" role="list">${programs}${matchingFiles}</div>`
          : `<div class="rw-start-empty" role="status">${esc(t().startMenu.noResults)}</div>`}
      `;
    }

    function updateStartVitals(pop) {
      const hist = state.argus.history;
      const idleDisk = [2, 2, 5, 2, 2, 3, 2, 38, 4, 3, 2, 3, 2, 86, 5, 2, 2, 4];
      const values = {
        cpu: (v) => `${Math.round(v)}%`, mem: (v) => `${(4 * v / 100).toFixed(1)}/4G`,
        disk: (v) => `${Math.round(v)} KB/s`, net: (v) => `${Math.round(v)} KB/s`
      };
      for (const key of ['cpu', 'mem', 'disk', 'net']) {
        const meter = pop.querySelector(`[data-meter="${key}"]`);
        if (!meter) continue;
        const series = (hist[key] || (key === 'disk' ? idleDisk : [0, 0])).slice(-18);
        const value = series.at(-1) || 0;
        const max = key === 'disk' || key === 'net' ? Math.max(12, ...series) : 100;
        const points = series.map((v, index) => {
          const x = index * 100 / Math.max(1, series.length - 1);
          const y = 23 - Math.min(1, Math.max(0, v / max)) * 22;
          return `${x.toFixed(1)},${y.toFixed(1)}`;
        }).join(' ');
        meter.querySelector('b').textContent = values[key](value);
        meter.querySelector('polyline').setAttribute('points', points);
      }
    }

    let startVitalsTimer = 0;

    function closeStartMenu(restoreFocus = false) {
      startOpen = false;
      renderPopovers();
      renderTaskbar();
      renderMobileDock();
      if (restoreFocus) {
        const selector = isMobileWidth(root) ? '[data-dock="start"]' : '[data-tb="start"]';
        root.querySelector(selector)?.focus({ preventScroll: true });
      }
    }

    function launchStartApp(id, options = {}) {
      startQuery = '';
      if(id==='network')return openApp('settings',{section:'network',...options});
      if(id==='thispc')return openApp('arke',{path:'home',...options});
      if(id==='profile')return openApp('arke',{path:id,...options});
      if (id === 'arke') return openApp('arke', { path: 'home', ...options });
      return openApp(id, id === 'arch' ? { subtab: 'arch', ...options } : options);
    }

    function startLineIcon(path) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"
        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
    }

    function showStartPopup(kind, title, button, commands, event) {
      if (barPopup?.kind === kind && event.type === 'click') {
        closeBarPopup(true);
        return;
      }
      showBarMenu(kind, title, button, commands, event, true);
      const panel = barPopup?.panel;
      if (!panel) return;
      panel.classList.add('rw-sv-start-popup');
      if(kind!=='start:power' && (button.dataset.startPlace || (!startAllApps&&!startQuery&&kind==='start:arke'))){
        const count=commands.filter(Boolean).length;
        panel.style.minWidth=Math.min(count<=2?122:count<=5?194:206,stageEl.clientWidth-12)+'px';
      }
      // The popup lives beside Start in the desktop stage.
      panel.addEventListener('pointerdown', (pointer) => pointer.stopPropagation());
      if (kind !== 'start:power') {
        // Arke opens program commands at the pointer. The bottom row flips up
        // when there is less space below the cursor than the menu needs.
        const box = button.getBoundingClientRect();
        const pointer = event.type === 'contextmenu' && (event.clientX || event.clientY);
        const origin = stagePoint(pointer ? event : {
          clientX:box.left + Math.min(102,box.width * .5), clientY:box.top + box.height * .5
        });
        const width=panel.offsetWidth, height=panel.offsetHeight;
        const x=origin.x+width<=origin.w ? origin.x : origin.x-width;
        const y=origin.y+height<=origin.h ? origin.y : origin.y-height;
        panel.style.left=clamp(Math.round(x), 3, Math.max(3,origin.w-width-3))+'px';
        panel.style.top=clamp(Math.round(y), 3, Math.max(3,origin.h-height-3))+'px';
      } else {
        panel.classList.add('rw-sv-start-power-popup');
        positionBarPopup(panel, button, event);
        const bounds = button.getBoundingClientRect();
        const point = stagePoint({ clientX: bounds.right, clientY: bounds.top });
        panel.style.left = `${clamp(point.x - panel.offsetWidth, 6, Math.max(6, point.w - panel.offsetWidth - 6))}px`;
      }
    }

    function showStartAppMenu(id, button, event) {
      if (!id || !button) return;
      const copy = START_COPY[locale];
      const title = id === 'profile' ? files.name(id) : svName(id);
      const place = button.dataset.startPlace;
      const bare = (place && ['run','settings','devices'].includes(id))
        || (id==='arke' && !startAllApps && !startQuery);
      const manageable = !bare && (START_EXECUTABLES.has(id) || place==='network');
      const commands = [{ label: BAR_COPY[locale].open, glyph: startArtwork(id), run: () => launchStartApp(id) }];
      const action = (key, glyph) => ({ label: copy[key], glyph, run: () => {
        if(key!=='shortcut')closeStartMenu();
        svAction(id, key);
      } });
      if (manageable) {
        commands.push({ label: copy.admin, glyph: startLineIcon('M12 3 5 6v5c0 5 3.5 8 7 10 3.5-2 7-5 7-10V6z'),
          run: () => launchStartApp(id, { elevated: true }) });
      }
      if (!bare && pinnableIds.has(id) && place!=='devmgr') {
        commands.push(null, { label: appPinned(id) ? copy.unpin : copy.pin, glyph: START_ICONS.pin, run: () => toggleAppPin(id) },
          action('shortcut', startLineIcon('M4 5h16v11H4zM8 20h8m-4-4v4m-3-10 4-3v5')));
      }
      if (manageable || place==='profile') {
        commands.push(null, action('location', DESKTOP_ART.folder),
          action('permissions', startLineIcon('M7 11h10v9H7zM9 11V8a3 3 0 0 1 6 0v3m-3 4v2')),
          action('properties', startLineIcon('M12 8h.01M12 11v5m9-4a9 9 0 1 1-18 0 9 9 0 1 1 18 0z')));
      } else if (id === 'thispc') {
        commands.push(null, action('properties', startArtwork('thispc')));
      }
      showStartPopup(`start:${id}`, title, button, commands, event);
    }

    function showStartPower(button, event) {
      const copy = START_COPY[locale];
      const row = (key, label, glyph) => ({ label, glyph, run: () => svPower(key) });
      showStartPopup('start:power', copy.power, button, [
        row('lock', copy.lock, startLineIcon('M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3')),
        row('signout', copy.signout, startLineIcon('M9 5H4v14h5m5-11 4 4-4 4m4-4H8')),
        row('switch-user', copy.switchUser, svIcon('user')), null,
        row('sleep', copy.sleep, startLineIcon('M18.9 16A8.7 8.7 0 0 1 8 5.1 8.8 8.8 0 1 0 18.9 16Z')),
        row('restart', copy.restart, startLineIcon('M20 7v5h-5m5-.5a8 8 0 1 0-2.3 5.7')),
        row('shutdown', copy.shutdown, svIcon('shutdown'))
      ], event);
    }

    function renderStartMenu() {
      const pop = root.querySelector('.rw-start-popover');
      const opening = startOpen && pop.hidden;
      pop.hidden = !startOpen;
      pop.id = 'rw-sv-start-menu';
      pop.setAttribute('role', 'region');
      pop.setAttribute('aria-label', t().taskbar.start);
      if (!startOpen) {
        clearInterval(startVitalsTimer);
        startVitalsTimer = 0;
        if (barPopup?.kind.startsWith('start:')) closeBarPopup();
        return;
      }
      if (!opening && pop.dataset.startLocale === locale) {
        updateStartVitals(pop);
        return;
      }
      if (opening) {
        startQuery = '';
        startAllApps = false;
      }
      pop.dataset.startLocale = locale;
      const copy = START_COPY[locale];
      const meters = [['cpu', 'CPU'], ['mem', copy.mem], ['disk', copy.disk], ['net', copy.net]];
      const arrow = startLineIcon('m6 15 6-6 6 6');
      pop.innerHTML = `
        <div class="rw-start-apps">
          <div class="rw-start-results-host" id="rw-sv-start-results"></div>
          <div class="rw-start-bottom">
            <button type="button" class="rw-start-all" data-start-programs aria-controls="rw-sv-start-results"></button>
            <label class="rw-start-searchbox">
              ${START_ICONS.search}
              <input type="search" class="rw-input rw-start-search" value="${esc(startQuery)}" aria-label="${esc(copy.search)}"
                placeholder="${esc(copy.search)}" autocomplete="off" spellcheck="false">
            </label>
          </div>
        </div>
        <div class="rw-start-system">
          <button type="button" class="rw-start-account" data-start-place="profile" title="${esc(files.name('profile'))}"
            aria-keyshortcuts="Shift+F10">
            <span>${svIcon('user')}</span><span><b>Administrator</b><small>${esc(copy.account)}</small></span>
          </button>
          <button class="rw-start-meters" type="button" data-start-place="argus" aria-label="${esc(svName('argus'))}">
            ${meters.map(([key, label]) => `<span class="rw-start-meter" data-meter="${key}"><small>${esc(label)}</small><b></b>
              <svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><polyline vector-effect="non-scaling-stroke"/></svg>
            </span>`).join('')}
          </button>
          <div class="rw-start-places">
            ${START_PLACES.map((id) => {
              const label = id === 'run' ? copy.run : svName(id);
              return `<button type="button" data-start-place="${id}" title="${esc(label)}"
                aria-keyshortcuts="Shift+F10">${placeIcon(id === 'settings' ? 'settings-line' : id)}<span>${esc(label)}</span></button>`;
            }).join('')}
          </div>
          <div class="rw-start-powerbar">
            <button type="button" data-start-shutdown title="${esc(copy.shutdown)}">${svIcon('shutdown')}<span>${esc(copy.shutdown)}</span></button>
            <button type="button" data-start-power aria-haspopup="menu" aria-expanded="false"
              aria-label="${esc(copy.power)}" title="${esc(copy.power)}">${arrow}</button>
          </div>
        </div>
      `;
      renderStartResults(pop);
      updateStartVitals(pop);
      clearInterval(startVitalsTimer);
      startVitalsTimer = setInterval(() => {
        if (pop.hidden || !pop.isConnected) {
          clearInterval(startVitalsTimer);
          startVitalsTimer = 0;
        } else if (!document.hidden) updateStartVitals(pop);
      }, 1000);

      const search = pop.querySelector('.rw-start-search');
      const fileOrApp = '[data-start-launch], [data-start-file]';
      const contextTarget = '[data-start-launch], [data-start-place]:not(.rw-start-meters), [data-start-more]';
      const contextId = (button) => button?.dataset.startLaunch || button?.dataset.startPlace || button?.dataset.startMore;
      function launchResult(button) {
        if (button.dataset.startLaunch) return launchStartApp(button.dataset.startLaunch);
        const id = button.dataset.startFile;
        const item = files.get(id);
        if (openVirtualItem(item))return;
        if (item?.frame) return openApp('paint', { image: item });
        if (item?.typeKey === 'text') return openApp('notepad', { fileId: id });
        if (item) return openApp('arke', { path: item.path || button.dataset.startPath, fileId: item.path ? undefined : id });
      }
      const positionResult = (node, scroll=true) => {
        if (!node) return;
        node.focus({ preventScroll:true });
        const list=node.closest('.rw-start-results');
        if (!list || !scroll) return;
        const rect=node.getBoundingClientRect(), view=list.getBoundingClientRect();
        if(rect.top<view.top) list.scrollTop+=rect.top-view.top;
        if(rect.bottom>view.bottom) list.scrollTop+=rect.bottom-view.bottom;
      };
      pop.onwheel = event => {
        const list=event.target.closest('.rw-start-results');
        if(!list || !event.deltaY || event.ctrlKey || list.scrollHeight<=list.clientHeight)return;
        event.preventDefault();
        const row=list.querySelector('.rw-start-program')?.offsetHeight||34;
        list.scrollTop+=event.deltaMode||Math.abs(event.deltaY)>=48 ? Math.sign(event.deltaY)*row*2 : event.deltaY;
      };
      search.oninput = () => {
        startQuery = search.value;
        renderStartResults(pop);
      };
      pop.oncontextmenu = (event) => {
        const button = event.target.closest(contextTarget);
        if (!button) return;
        event.preventDefault();
        showStartAppMenu(contextId(button), button, event);
      };
      pop.onclick = (event) => {
        const button = event.target.closest('button');
        if (!button) return;
        if (button.matches(fileOrApp)) launchResult(button);
        else if (button.dataset.startMore) showStartAppMenu(button.dataset.startMore, button, event);
        else if (button.hasAttribute('data-start-programs')) {
          startAllApps = !startAllApps;
          search.value = startQuery = '';
          renderStartResults(pop);
          const entries = pop.querySelectorAll(fileOrApp);
          positionResult(startAllApps ? entries[Math.min(8,entries.length-1)] : button, false);
        } else if (button.hasAttribute('data-start-power')) showStartPower(button, event);
        else if (button.hasAttribute('data-start-shutdown')) svPower('shutdown');
        else if (button.dataset.startPlace) launchStartApp(button.dataset.startPlace);
      };
      pop.onkeydown = (event) => {
        if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;
        if (keyboardMenuKey(event)) {
          const button = event.target.closest(contextTarget);
          if (!button) return;
          event.preventDefault();
          event.stopPropagation();
          showStartAppMenu(contextId(button), button, event);
          return;
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          closeStartMenu(true);
          return;
        }
        const results = [...pop.querySelectorAll(fileOrApp)];
        if (!results.length) return;
        const fromField = event.target === search;
        const index = results.indexOf(event.target.closest(fileOrApp));
        if(!fromField && ((event.key.length===1 && event.key!==' ') || event.key==='Backspace')){
          event.preventDefault();
          event.stopPropagation();
          search.focus({preventScroll:true});
          startQuery=event.key==='Backspace' ? Array.from(search.value).slice(0,-1).join('') : search.value+event.key;
          search.value=startQuery;
          renderStartResults(pop);
          return;
        }
        if (fromField && event.key === 'Enter') {
          event.preventDefault();
          launchResult(results[0]);
        } else if (index >= 0 && ['Home','End','PageUp','PageDown'].includes(event.key)) {
          event.preventDefault();
          event.stopPropagation();
          const dest = {Home:0,End:results.length-1,PageDown:index+8,PageUp:index-8}[event.key];
          positionResult(results[clamp(dest,0,results.length-1)]);
        } else if ((fromField || index >= 0) && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
          event.preventDefault();
          const step = event.key === 'ArrowDown' ? 1 : -1;
          const next = results[fromField ? (step === 1 ? 0 : results.length - 1) : index + step] || search;
          positionResult(next);
        }
      };
      if (opening && !isMobileWidth(root)) {
        requestAnimationFrame(() => {
          if (search.isConnected && !pop.hidden) search.focus({ preventScroll: true });
        });
      }
    }

    function renderQuickSettings() {
      const pop = root.querySelector('.rw-quick-popover');
      pop.hidden = !quickOpen;
      if (!quickOpen) return;
      const qs = t().quickSettings;
      const copy = BAR_COPY[locale];
      const fwOn = state.security.firewallOn;
      const mode = quickPane;
      const title = mode === 'devices' ? qs.bluetooth : mode === 'volume' ? qs.volume : mode === 'quick' ? copy.wifi : qs.title;
      const focused = pop.contains(document.activeElement) ? document.activeElement : null;
      const lastAction = focused?.dataset.qs;
      const volumeFocused = focused?.hasAttribute('data-qs-vol');
      const audioGlyph = svIcon(state.quick.volume ? 'sound' : 'muted');
      const toggle = (id, label, status, glyph, enabled) => `
        <button type="button" class="rw-qtile${enabled ? ' is-on' : ''}" data-qs="${id}" aria-pressed="${enabled}">
          ${glyph}<span><b>${esc(label)}</b><small>${esc(status)}</small></span>
        </button>
      `;
      pop.dataset.trayPane = mode;
      pop.id = 'rw-sv-tray-pane';
      pop.setAttribute('role', 'region');
      pop.setAttribute('aria-label', title);
      pop.innerHTML = `
        <div class="rw-quick-hd">
          <b>${esc(title)}</b>
          <button type="button" class="rw-sv-tray-close" data-qs="dismiss" aria-label="${esc(t().winControls.close)}">${ICONS.close}</button>
        </div>
        ${mode !== 'volume' ? `<div class="rw-quick-toggles">
          ${mode !== 'devices' ? toggle('wifi', qs.wifi, state.quick.wifi ? copy.connected : copy.disconnected, svIcon('wired'), state.quick.wifi) : ''}
          ${mode !== 'quick' ? toggle('bt', qs.bluetooth, state.quick.bluetooth ? copy.on : copy.off, svIcon('bluetooth'), state.quick.bluetooth) : ''}
          ${mode === 'all' ? `
            <button type="button" class="rw-qtile is-full ${fwOn ? 'is-safe' : 'is-risk'}" data-qs="fw" aria-pressed="${fwOn}">
              ${ICONS.shield}<span><b>${esc(qs.firewall)}</b><small>${esc(fwOn ? qs.firewallOn : qs.firewallOff)}</small></span>
            </button>` : ''}
        </div>` : ''}
        ${mode === 'all' || mode === 'volume' ? `
          <div class="rw-sv-tray-volume">
            <button type="button" data-qs="mute" aria-pressed="${!state.quick.volume}"
              aria-label="${esc(state.quick.volume ? copy.mute : copy.unmute)}">${audioGlyph}</button>
            <label class="rw-quick-vol">
              <span>${esc(qs.volume)} (${state.quick.volume}%)</span>
              <input type="range" min="0" max="100" value="${state.quick.volume}" data-qs-vol>
            </label>
          </div>` : ''}
        ${mode !== 'volume' ? `<button type="button" class="rw-btn-sm rw-wfull" data-qs="open-settings">${esc(qs.openSettings)}</button>` : ''}
      `;

      function dismiss() {
        quickOpen = false;
        renderPopovers();
        renderTaskbar();
        renderMobileDock();
        (root.querySelector(mode === 'all' ? '[data-dock="quick"]' : '[data-tb="' + mode + '"]') || root)
          .focus({ preventScroll: true });
      }

      pop.onclick = (event) => {
        const action = event.target.closest('[data-qs]')?.dataset.qs;
        if (action === 'dismiss') dismiss();
        else if (action === 'open-settings') openApp('settings');
        else if (action === 'fw') setFirewall(!state.security.firewallOn);
        else if (action === 'wifi' || action === 'bt' || action === 'mute') {
          if (action === 'wifi') state.quick.wifi = !state.quick.wifi;
          if (action === 'bt') state.quick.bluetooth = !state.quick.bluetooth;
          window.SV09Panel?.sync(state);
          window.SV09Panel?.sync(state);
          if (action === 'mute') {
            if (state.quick.volume) {
              volumeBeforeMute = state.quick.volume;
              state.quick.volume = 0;
            } else state.quick.volume = volumeBeforeMute || 72;
          }
          renderQuickSettings();
          renderTaskbar();
        }
      };
      pop.onkeydown = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          dismiss();
        }
      };

      const volume = pop.querySelector('[data-qs-vol]');
      if (volume) {
        volume.onchange = () => renderTaskbar();
        volume.oninput = () => {
          state.quick.volume = Number(volume.value);
          if (state.quick.volume) volumeBeforeMute = state.quick.volume;
          const mute = pop.querySelector('[data-qs="mute"]');
          mute.innerHTML = svIcon(state.quick.volume ? 'sound' : 'muted');
          mute.setAttribute('aria-label', state.quick.volume ? copy.mute : copy.unmute);
          mute.setAttribute('aria-pressed', String(!state.quick.volume));
          pop.querySelector('.rw-quick-vol span').textContent = qs.volume + ' (' + state.quick.volume + '%)';
        };
      }
      if (volumeFocused) volume?.focus({ preventScroll: true });
      if (lastAction) pop.querySelector('[data-qs="' + lastAction + '"]')?.focus({ preventScroll: true });
    }

    function openSwitcher(direction = 0, origin = document.activeElement) {
      if (shellStatus !== 'running' || !desktopEditor.hidden) return;
      if (switcherOpen) {
        if (direction) {
          switcherOpen.waitForAlt = true;
          stepSwitcher(direction);
        }
        return;
      }

      // SV09 puts the foreground task first and freezes the Z order while browsing.
      const front = currentDesktop.showingDesktop ? null : currentDesktop.activeWinId;
      const cards = desktopWindows().sort((a, b) =>
        Number(b.id === front) - Number(a.id === front) || b.z - a.z);
      if (direction && !cards.length) return;
      const selected = direction < 0 ? cards.length - 1 :
        direction > 0 && cards.length > 1 && cards[0].id === front ? 1 : 0;

      cancelGesture?.();
      cancelArkeDrag();
      hideOverview();
      hideTaskPreview();
      closeShellPopovers();
      switcherOpen = { cards, selected, origin, waitForAlt: Boolean(direction) };
      renderPopovers();
      renderTaskbar();
      renderMobileDock();
    }

    function finishSwitcher(accept, restoreFocus = true) {
      if (!switcherOpen) return;
      const { cards, selected, origin } = switcherOpen;
      const win = cards[selected];
      switcherOpen = null;
      if (accept && windows.includes(win) && win.desktop === currentDesktop) {
        focusWindowContent(win.id);
        return;
      }
      renderSwitcher();
      if (restoreFocus) {
        const target = origin?.isConnected && !origin.closest('[hidden], [inert]') ? origin : root;
        target.focus({ preventScroll: true });
      }
    }

    function reflectSwitcherSelection() {
      const panel = root.querySelector('.rw-switcher-card');
      const options = panel?.querySelectorAll('[data-sw-win]');
      if (!options?.length) {
        panel?.focus({ preventScroll: true });
        return;
      }
      const chosen = options[switcherOpen.selected];
      for (const option of options) {
        const selected = option === chosen;
        option.classList.toggle('is-active', selected);
        option.setAttribute('aria-selected', String(selected));
      }
      chosen.focus({ preventScroll: true });
      if (chosen.offsetTop < panel.scrollTop) panel.scrollTop = chosen.offsetTop - 4;
      const bottom = chosen.offsetTop + chosen.offsetHeight + 4;
      if (bottom > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom - panel.clientHeight;
    }

    function stepSwitcher(direction) {
      const list = switcherOpen;
      if (!list?.cards.length) return;
      list.selected = (list.selected + direction + list.cards.length) % list.cards.length;
      reflectSwitcherSelection();
    }

    function renderSwitcher() {
      const ov = root.querySelector('.rw-switcher-overlay');
      clearSwitcherThumbnails?.();
      clearSwitcherThumbnails = null;
      ov.hidden = !switcherOpen;
      if (!switcherOpen) {
        ov.replaceChildren();
        return;
      }

      const list = switcherOpen;
      const oldChoice = list.cards[list.selected];
      list.cards = list.cards.filter((win) => windows.includes(win) && win.desktop === currentDesktop);
      if (oldChoice && !list.cards.length) {
        finishSwitcher(false);
        return;
      }
      const keptChoice = list.cards.indexOf(oldChoice);
      list.selected = keptChoice >= 0 ? keptChoice : Math.min(list.selected, Math.max(0, list.cards.length - 1));

      const copy = LAYOUT_COPY[locale];
      const sw = t().switcher;
      ov.innerHTML = `
        <section class="rw-switcher-card" role="dialog" aria-label="${esc(copy.switcher)}" tabindex="-1">
          ${list.cards.length ? `
            <div class="rw-switcher-grid" role="listbox" aria-label="${esc(copy.switcher)}">
              ${list.cards.map((win) => {
                const title = getAppTitle(win);
                const label = win.minimized ? title + ' · ' + sw.minimized : title;
                return `
                  <div class="rw-switcher-item" data-sw-win="${esc(win.id)}" role="option"
                       aria-selected="false" aria-label="${esc(label)}" tabindex="-1">
                    <div class="rw-switcher-label">
                      <span class="rw-switcher-glyph" aria-hidden="true">${windowIcon(win)}</span>
                      <span class="rw-switcher-name">${esc(title)}</span>
                    </div>
                    <div class="rw-switcher-thumb" aria-hidden="true"></div>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `<p class="rw-switcher-empty">${esc(sw.empty)}</p>`}
        </section>
      `;

      const panel = ov.querySelector('.rw-switcher-card');
      const w = ov.clientWidth;
      const padding = clamp(Math.round(w * .017), 12, 24);
      const gap = w < 600 ? 9 : 12;
      const room = Math.max(1, w - 2 * (padding + 8));
      const cardWidth = Math.min(room, clamp(Math.round(w * .247), 132, 358));
      const capacity = Math.max(1, Math.floor((room + gap) / (cardWidth + gap)));
      const rows = Math.max(1, Math.ceil(list.cards.length / capacity));
      const columns = Math.max(1, Math.ceil(list.cards.length / rows));
      panel.style.setProperty('--sv-cycle-pad', `${padding}px`);
      panel.style.setProperty('--sv-cycle-gap', `${gap}px`);
      panel.style.setProperty('--sv-cycle-width', `${cardWidth}px`);
      panel.style.setProperty('--sv-cycle-row', `${columns * cardWidth + (columns - 1) * gap}px`);

      const views = [...ov.querySelectorAll('[data-sw-win]')].flatMap((option, index) => {
        option.onclick = () => {
          list.selected = index;
          finishSwitcher(true);
        };
        // Pointer movement changes the choice. Opening under a stationary pointer does not.
        option.onpointermove = (event) => {
          if (event.pointerType === 'touch' || list.selected === index) return;
          list.selected = index;
          reflectSwitcherSelection();
        };
        const win = list.cards[index];
        const source = root.querySelector(`.rw-windows-layer .rw-win[data-win-id="${win.id}"]`);
        if (!source) return [];
        const view = { win, source, frame: option.querySelector('.rw-switcher-thumb') };
        buildWindowThumbnail(view, true);
        return [view];
      });
      if (views.length) {
        const observers = views.map((view) => {
          if (!('MutationObserver' in window)) return null;
          const observer = new MutationObserver(() => { view.dirty = true; });
          observer.observe(view.source, {
            childList: true, characterData: true, subtree: true,
            attributes: true, attributeFilter: ['class', 'd', 'hidden', 'src', 'points']
          });
          return observer;
        });
        const timer = setInterval(() => {
          for (const view of views) {
            if (view.dirty) {
              view.dirty = false;
              buildWindowThumbnail(view, true);
            } else {
              syncWindowThumbnail(view);
            }
          }
        }, 250);
        clearSwitcherThumbnails = () => {
          clearInterval(timer);
          for (const observer of observers) observer?.disconnect();
        };
      }
      reflectSwitcherSelection();
    }


    function handleSwitcherKeydown(event) {
      const { key, code, altKey, shiftKey, ctrlKey, metaKey } = event;
      const cycle = altKey && !ctrlKey && !metaKey && (code === 'KeyQ' || key === 'Tab');
      if (cycle && event.repeat && !switcherOpen) {
        if (code === 'KeyQ') event.preventDefault();
        return true;
      }
      if (cycle && shellStatus === 'running' && desktopEditor.hidden) {
        // Alt+Tab is only observed when the platform supplies it to this page.
        if (code === 'KeyQ') event.preventDefault();
        openSwitcher(shiftKey ? -1 : 1);
        return true;
      }
      if (!switcherOpen || ctrlKey || metaKey) return false;

      if (key === 'Escape') finishSwitcher(false);
      else if (key === 'Enter' || key === ' ') finishSwitcher(true);
      else if (key === 'Tab') stepSwitcher(shiftKey ? -1 : 1);
      else if (key === 'ArrowLeft') stepSwitcher(-1);
      else if (key === 'ArrowRight') stepSwitcher(1);
      else if (key === 'Home' || key === 'End') {
        switcherOpen.selected = key === 'Home' ? 0 : Math.max(0, switcherOpen.cards.length - 1);
        reflectSwitcherSelection();
      } else if (key === 'ArrowUp' || key === 'ArrowDown') {
        const options = [...root.querySelectorAll('.rw-switcher-card [data-sw-win]')];
        const chosen = options[switcherOpen.selected];
        if (chosen) {
          const direction = key === 'ArrowUp' ? -1 : 1;
          const row = options.filter((option) => (option.offsetTop - chosen.offsetTop) * direction > 0);
          row.sort((a, b) => Math.abs(a.offsetTop - chosen.offsetTop) - Math.abs(b.offsetTop - chosen.offsetTop) ||
            Math.abs(a.offsetLeft - chosen.offsetLeft) - Math.abs(b.offsetLeft - chosen.offsetLeft));
          if (row.length) {
            switcherOpen.selected = options.indexOf(row[0]);
            reflectSwitcherSelection();
          }
        }
      } else {
        return false;
      }
      event.preventDefault();
      event.stopPropagation();
      return true;
    }

    const onSwitcherKeyup = (event) => {
      if (switcherOpen?.waitForAlt && event.key === 'Alt' && !event.altKey) finishSwitcher(true);
    };
    const onSwitcherBlur = () => finishSwitcher(false, false);
    const onSwitcherFocusOut = (event) => {
      if (switcherOpen && event.relatedTarget && !event.relatedTarget.closest?.('.rw-switcher-card')) onSwitcherBlur();
    };
    const onSwitcherVisibility = () => {
      if (document.hidden) onSwitcherBlur();
    };

    function renderMobileWinPicker() {
      const el = root.querySelector('.rw-mobile-winpicker');
      el.hidden = !mobileWinPickerOpen;
      if (!mobileWinPickerOpen) return;
      const sw = t().switcher;
      const copy = workspaceCopy();
      el.innerHTML = `
        <div class="rw-switcher-hd"><b>${esc(t().mobileDock.windows)}</b></div>
        <div class="rw-mobile-winlist">
          ${desktopWindows().sort((a, b) => b.z - a.z).map((w) => `
            <div class="rw-ws-picker-row">
              <button type="button" class="rw-btn-sm ${currentDesktop.activeWinId === w.id && windowIsVisible(w) ? 'is-accent' : ''}" data-mp-win="${esc(w.id)}">
                ${esc(getAppTitle(w))}${w.minimized ? ` (${esc(sw.minimized)})` : ''}
              </button>
              <button type="button" class="rw-ws-icon-btn" data-mp-preview="${esc(w.id)}" aria-haspopup="dialog" aria-controls="rw-ws-preview" aria-label="${esc(copy.preview + ' · ' + getAppTitle(w))}" title="${esc(copy.preview)}">${ICONS.layout}</button>
            </div>
          `).join('')}
        </div>
      `;
      el.querySelectorAll('[data-mp-win]').forEach((b) => {
        b.onclick = () => focusWindowContent(b.dataset.mpWin);
      });
      el.querySelectorAll('[data-mp-preview]').forEach((b) => {
        b.onclick = () => {
          const win = windows.find((item) => item.id === b.dataset.mpPreview);
          if (!win) return;
          mobileWinPickerOpen = false;
          renderMobileWinPicker();
          renderMobileDock();
          showTaskPreview(win, null, true);
        };
      });
    }

    function copyDesktopSelection(cut) {
      const ids = selectedDesktopFiles();
      if (!ids.length) return;
      state.arke.clipboard = { ids, move: cut };
      syncDesktopSelection();
    }

    function pasteDesktopSelection(dest = 'desktop') {
      const clipboard = state.arke.clipboard;
      if (!clipboard || !clipboard.ids.some((id) => files.get(id))) {
        showToast(desktopCopy().noPaste);
        return;
      }
      if (files.move(clipboard.ids, dest, !clipboard.move) && clipboard.move) {
        state.arke.clipboard = null;
        syncDesktopSelection();
      }
    }

    function focusDesktopIcon(id) {
      const icon = Array.from(desktopIconsLayer.querySelectorAll('.rw-desk-icon'))
        .find((button) => button.dataset.iconId === id);
      (icon || root).focus({ preventScroll: true });
    }

    function closeDesktopEditor(focus = true) {
      const id = desktopEditor.dataset.rename;
      desktopEditor.hidden = true;
      desktopEditor.innerHTML = '';
      delete desktopEditor.dataset.rename;
      if (focus) focusDesktopIcon(id);
    }

    function renameDesktopFile(id) {
      const item = files.list('desktop').find((file) => file.id === id);
      if (!item) return;
      const copy = desktopCopy();
      desktopEditor.dataset.rename = id;
      desktopEditor.hidden = false;
      desktopEditor.innerHTML = `
        <form class="rw-desktop-form" role="dialog" aria-modal="true" aria-label="${esc(copy.rename)}">
          <label for="rw-rename-desktop">${esc(copy.rename)}</label>
          <input id="rw-rename-desktop" autocomplete="off" spellcheck="false" maxlength="255"
            required value="${esc(item.name)}">
          <div class="rw-desktop-form-actions">
            <button type="button" data-desk-cancel>${esc(copy.cancel)}</button>
            <button type="submit">${esc(copy.save)}</button>
          </div>
        </form>`;
      const form = desktopEditor.querySelector('form');
      const input = form.querySelector('input');
      input.focus({ preventScroll: true });
      const extension = item.path ? -1 : item.name.lastIndexOf('.');
      input.setSelectionRange(0, extension > 0 ? extension : input.value.length);
      input.addEventListener('input', () => input.setCustomValidity(''));
      form.querySelector('[data-desk-cancel]').onclick = () => closeDesktopEditor();
      form.onsubmit = (event) => {
        event.preventDefault();
        if (input.value === item.name || files.rename(id, input.value)) {
          closeDesktopEditor();
        } else {
          input.setCustomValidity(copy.invalidName);
          input.reportValidity();
        }
      };
      form.onkeydown = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          closeDesktopEditor();
        }
        if (event.key !== 'Tab') return;
        const focusable = [...form.querySelectorAll('input, button')];
        const index = focusable.indexOf(document.activeElement);
        if ((event.shiftKey && index === 0) || (!event.shiftKey && index === focusable.length - 1)) {
          event.preventDefault();
          focusable[event.shiftKey ? focusable.length - 1 : 0].focus();
        }
      };
    }


    const contextCopy = () => SV_CONTEXT_COPY[locale] || SV_CONTEXT_COPY.en;
    const desktopDirectory = 'C:\\Users\\Administrator\\Desktop';
    const contextPath = (file) => file ? desktopDirectory + '\\' + file.name : desktopDirectory;
    let contextHoverTimer = 0;

    function openDesktopShortcut(shortcut) {
      const target = files.get(shortcut.svTargetId);
      if (!target) return showToast(contextCopy().missing);
      const parent = Object.keys(state.arke.fs).find((path) => files.list(path).includes(target));
      if (inRecycleBin(parent)) return showToast(contextCopy().missing);
      if (target.path) return openApp('arke', { path: target.path });
      if (target.frame) return openApp('paint', { image: target });
      if (openVirtualItem(target))return;
      openApp('arke', { path: parent, fileId: target.id });
    }

    function createDesktopDocument(name, properties = {}) {
      const before = new Set(files.list('desktop').map((entry) => entry.id));
      if (!files.importFiles([new File([''], name, { type: 'text/plain' })], 'desktop')) return null;
      const item = files.list('desktop').find((entry) => !before.has(entry.id));
      if (!item) return null;
      Object.assign(item, properties);
      renderDesktopIcons();
      return item;
    }

    function showContextDialog(title, markup, returnId, accept) {
      desktopEditor.hidden = false;
      desktopEditor.dataset.rename = returnId || '';
      desktopEditor.innerHTML = `<form class="rw-desktop-form sv-context-dialog" role="dialog"
        aria-modal="true" aria-label="${esc(title)}">
        <h3>${esc(title)}</h3>${markup}
        <div class="rw-desktop-form-actions">
          <button type="button" data-close>${esc(accept ? desktopCopy().cancel : contextCopy().close)}</button>
          ${accept ? `<button type="submit">${esc(contextCopy().confirmDelete)}</button>` : ''}
        </div>
      </form>`;
      const form = desktopEditor.firstElementChild;
      form.querySelector('[data-close]').onclick = () => closeDesktopEditor();
      form.onsubmit = (event) => {
        event.preventDefault();
        if (accept) accept();
        closeDesktopEditor();
      };
      form.onkeydown = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          closeDesktopEditor();
        }
        if (event.key !== 'Tab') return;
        const controls = [...form.querySelectorAll('button')];
        const edge = event.shiftKey ? controls[0] : controls.at(-1);
        if (document.activeElement !== edge) return;
        event.preventDefault();
        (event.shiftKey ? controls.at(-1) : controls[0]).focus();
      };
      form.querySelector('[data-close]').focus({ preventScroll: true });
    }

    function showDesktopContextMenu(point, returnTo = root, item = null, byPointer = false) {
      hideOverview();
      hideTaskPreview();
      closeShellPopovers();
      if (item && !currentDesktop.selectedIcons.has(item.dataset.iconId)) {
        currentDesktop.selectedIcons = new Set([item.dataset.iconId]);
        currentDesktop.iconAnchor = item.dataset.iconId;
        syncDesktopSelection();
      }
      contextMenu = { x: point.x, y: point.y, item, returnTo, panel: '' };
      renderPopovers();
      renderTaskbar();
      renderMobileDock();
      const top = root.querySelector('.sv-context-main');
      (byPointer ? top : top.querySelector('button:enabled'))?.focus({ preventScroll: true });
    }

    function renderContextMenu() {
      const element = root.querySelector('.rw-context-menu');
      element.hidden = !contextMenu;
      clearTimeout(contextHoverTimer);
      if (!contextMenu) {
        element.replaceChildren();
        return;
      }
      element.classList.add('sv-context');
      element.removeAttribute('role');
      const menu = contextMenu;
      const labels = contextCopy();
      const copy = { ...desktopCopy(), ...labels };
      const item = menu.item;
      const itemId = item?.dataset.iconId;
      const target = item && files.get(item.dataset.fileId);
      const place = item?.dataset.openPath;
      const directory = itemId === 'profile' ? 'C:\\Users\\Administrator' : contextPath(target);
      const selected = selectedDesktopFiles();
      const clipReady = state.arke.clipboard?.ids.some((id) => files.get(id));
      const canRename = selected.length === 1 && currentDesktop.selectedIcons.size === 1;
      const recycle = itemId === 'recycle';
      const isText = target?.typeKey === 'text';
      const appShortcut = target?.svAppId;
      const pinnable = appShortcut && pinnableIds.has(appShortcut);
      const shellShortcut = appShortcut === 'cmd' || appShortcut === 'powershell';
      const startLabels = START_COPY[locale] || START_COPY.en;
      const sep = '<div class="rw-context-separator" role="separator"></div>';
      const row = (action, label, { hint = '', submenu = false, disabled = false, checked, role = 'menuitem' } = {}) => {
        return `<button type="button" role="${role}" data-ctx="${action}" tabindex="-1"
          ${checked !== undefined ? `aria-checked="${checked}"` : ''}
          ${submenu ? 'aria-haspopup="menu" aria-expanded="false"' : ''} ${disabled ? 'disabled' : ''}>
          <span class="rw-context-check" aria-hidden="true">${checked ? '✓' : ''}</span><span>${esc(label)}</span>
          <small aria-hidden="true">${submenu ? '<i class="sv-context-arrow"></i>' : esc(hint)}</small>
        </button>`;
      };
      const radio = (action, label, checked) => row(action, label, { checked, role: 'menuitemradio' });
      const checkbox = (action, label, checked) => row(action, label, { checked, role: 'menuitemcheckbox' });
      const branch = (action, label) => row(action, label, { submenu: true });
      const paste = row('paste', copy.paste, { hint: 'Ctrl+V', disabled: !clipReady });
      const menuLabel = item?.title || copy.menu;
      const commands = (regular) => [
        regular ? row('cmd', labels.cmd) : '',
        row('cmd-admin', labels.adminCmd),
        row('ps-admin', labels.adminPs)
      ].join('');
      const panels = {
        view: ['large', 'medium', 'small'].map((size) => radio('size-' + size, copy[size], currentDesktop.iconSize === size)).join('')
          + sep + checkbox('arrange', labels.auto, currentDesktop.autoArrange)
          + checkbox('align', labels.grid, currentDesktop.snapToGrid),
        sort: ['name', 'type', 'modified'].map((kind) =>
          radio('sort-' + kind, labels[kind] || copy[kind], currentDesktop.sortIcons === kind)).join(''),
        new: row('folder', labels.folder) + row('text', labels.text),
        'open-with': (isText ? row('notepad', svName('notepad')) : '') + row('reveal', svName('arke')),
        more: row('path', labels.path) + (isText && typeof target?.textContent === 'string' ? row('download', labels.download) : '')
      };
      let rows;
      if (!item) {
        rows = [
          branch('view', copy.view), branch('sort', copy.sort), row('refresh', labels.refresh || t().desktop.context.refresh),
          sep, paste, branch('new', copy.new), sep, commands(true), sep,
          row('display', labels.display), row('personalize', copy.personalize)
        ].join('');
      } else if (recycle) {
        rows = row('open', copy.open) + sep + row('empty', labels.empty, { disabled: !files.list('recycle').length })
          + sep + row('properties', labels.properties);
      } else {
        rows = [
          row('open', copy.open),
          shellShortcut ? row('run-as', startLabels.admin) : '',
          target && !target.path && !appShortcut ? branch('open-with', labels.openWith) : '',
          isText ? row('notepad', labels.edit) : '',
          target?.path || itemId === 'profile' ? commands(false) : '',
          pinnable ? sep + row('pin-app', appPinned(appShortcut) ? startLabels.unpin : startLabels.pin) : '',
          target || itemId === 'profile' ? sep + row('reveal', labels.reveal) + row('path', labels.path) : '',
          target && selected.length ? [
            sep, row('cut', copy.cut, { hint: 'Ctrl+X' }), row('copy', copy.copy, { hint: 'Ctrl+C' }),
            target.path ? paste : '', row('shortcut', labels.shortcut), row('delete', copy.delete),
            canRename ? row('rename', copy.rename) : '', branch('more', labels.more)
          ].join('') : '',
          sep, row('properties', labels.properties)
        ].join('');
      }

      element.innerHTML = `<div class="sv-context-popup sv-context-main" role="menu" tabindex="-1"
        aria-label="${esc(menuLabel)}">${rows}</div>
        <div class="sv-context-popup sv-context-sub" role="menu" tabindex="-1" hidden></div>`;
      const main = element.firstElementChild;
      const sub = element.lastElementChild;
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      const mobile = w < 620;
      const bounded = (value, size, total) => clamp(value, 4, Math.max(4, total - size - 4));
      function placeMain() {
        main.style.left = bounded(menu.x, main.offsetWidth, w) + 'px';
        main.style.top = bounded(menu.y, main.offsetHeight, h) + 'px';
      }
      placeMain();

      function selectPanel(panel, focus = false) {
        clearTimeout(contextHoverTimer);
        if (contextMenu !== menu) return;
        const old = menu.panel;
        const anchor = main.querySelector(`[data-ctx="${panel || old}"]`);
        main.querySelector('[aria-expanded="true"]')?.setAttribute('aria-expanded', 'false');
        menu.panel = panel;
        sub.hidden = !panel;
        main.hidden = Boolean(panel && mobile);
        if (!panel) {
          placeMain();
          if (focus) (anchor || main).focus({ preventScroll: true });
          return;
        }
        anchor.setAttribute('aria-expanded', 'true');
        const label = anchor.children[1].textContent;
        sub.setAttribute('aria-label', label);
        sub.innerHTML = (mobile ? row('back', '‹  ' + label) + sep : '') + panels[panel];
        const x = main.offsetLeft;
        const right = x + main.offsetWidth - 2;
        const left = right + sub.offsetWidth + 4 <= w ? right : x - sub.offsetWidth + 2;
        sub.style.left = bounded(mobile ? menu.x : left, sub.offsetWidth, w) + 'px';
        sub.style.top = bounded(mobile ? menu.y : main.offsetTop + anchor.offsetTop - main.scrollTop - 3, sub.offsetHeight, h) + 'px';
        if (focus) (sub.querySelector('button:enabled') || sub).focus({ preventScroll: true });
      }
      if (menu.panel) selectPanel(menu.panel);
      main.onpointerover = (event) => {
        if (mobile || event.pointerType === 'touch') return;
        const button = event.target.closest('button');
        if (!button) return;
        clearTimeout(contextHoverTimer);
        const panel = button.hasAttribute('aria-haspopup') ? button.dataset.ctx : '';
        if (menu.panel !== panel) contextHoverTimer = setTimeout(() => selectPanel(panel), 160);
      };
      sub.onpointerenter = () => clearTimeout(contextHoverTimer);
      main.onscroll = () => { if (menu.panel && !mobile) selectPanel(menu.panel); };

      function close() {
        contextMenu = null;
        renderContextMenu();
        if (item) focusDesktopIcon(itemId);
        else (menu.returnTo.isConnected ? menu.returnTo : root).focus({ preventScroll: true });
      }

      element.onclick = async (event) => {
        const button = event.target.closest('[data-ctx]');
        const action = button?.dataset.ctx;
        if (!action) return;
        event.stopPropagation();
        if (Object.hasOwn(panels, action) || action === 'back') {
          selectPanel(action === 'back' ? '' : action, true);
          return;
        }
        close();
        if (action === 'refresh') {
          renderDesktopIcons();
          drawWallpaper();
        } else if (action.startsWith('size-')) {
          currentDesktop.iconSize = action.slice(5);
          currentDesktop.iconOffsets.clear();
          layoutDesktopIcons();
        } else if (action.startsWith('sort-') || action === 'arrange' || action === 'align') {
          if (action.startsWith('sort-')) {
            currentDesktop.sortIcons = action.slice(5);
            currentDesktop.iconSlots.clear();
          } else if (action === 'arrange') {
            currentDesktop.autoArrange = !currentDesktop.autoArrange;
          } else {
            currentDesktop.snapToGrid = !currentDesktop.snapToGrid;
          }
          currentDesktop.iconOffsets.clear();
          renderDesktopIcons();
        } else if (action === 'folder' || action === 'text') {
          const rect = stageEl.getBoundingClientRect();
          let created;
          atDesktopPoint({ clientX: rect.left + menu.x * rect.width / w, clientY: rect.top + menu.y * rect.height / h }, () => {
            created = action === 'folder' ? files.mkdir('desktop')
              : createDesktopDocument(labels.newText + '.txt', { typeKey: 'text', textContent: '' });
            return created;
          });
          if (created) {
            currentDesktop.selectedIcons = new Set([created.id]);
            currentDesktop.iconAnchor = created.id;
            syncDesktopSelection();
            focusDesktopIcon(created.id);
          }
        } else if (action === 'open') {
          openDesktopIcon(item);
        } else if (action === 'run-as' && shellShortcut) {
          openApp(appShortcut, { directory: desktopDirectory, elevated: true });
        } else if (action === 'pin-app' && pinnable) {
          toggleAppPin(appShortcut);
        } else if (action === 'copy' || action === 'cut') {
          copyDesktopSelection(action === 'cut');
        } else if (action === 'paste') {
          pasteDesktopSelection(target?.path || 'desktop');
        } else if (action === 'rename' && canRename) {
          renameDesktopFile(selected[0]);
        } else if (action === 'delete') {
          files.remove(selected);
        } else if (action === 'cmd' || action === 'cmd-admin' || action === 'ps-admin') {
          const key=target?.path || place || 'desktop';
          openApp(action === 'ps-admin' ? 'powershell' : 'cmd', { directory:key, path:key, cwd:key, elevated: action !== 'cmd' });
        } else if (action === 'display' || action === 'personalize') {
          openApp('settings', { section: action });
        } else if (action === 'notepad' && target) {
          openApp('notepad', { fileId: target.id });
        } else if (action === 'reveal') {
          openApp('arke', { path: target ? 'desktop' : place, fileId: target?.id });
        } else if (action === 'path') {
          const paths = target && selected.length ? selected.map((id) => '"' + contextPath(files.get(id)) + '"') : ['"' + directory + '"'];
          const value = paths.join('\r\n');
          try {
            await navigator.clipboard.writeText(value);
            showToast(labels.copiedPath);
          } catch {
            showContextDialog(labels.path, `<textarea readonly onfocus="this.select()">${esc(value)}</textarea>`, itemId);
          }
        } else if (action === 'shortcut') {
          for (const id of selected) {
            const file = files.get(id);
            if (!file) continue;
            createDesktopDocument(file.name + labels.shortcutSuffix + '.lnk',
              { typeKey: 'shortcut', svTargetId: file.svTargetId || id, svAppId: file.svAppId });
          }
        } else if (action === 'download') {
          const url = URL.createObjectURL(new Blob([target.textContent], { type: 'text/plain' }));
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = target.name;
          anchor.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        } else if (action === 'properties') {
          const data = [[labels.name, item.title], [labels.location, target ? contextPath(target) : item.title]];
          if (target) data.push([labels.kind, target.path ? labels.folder : isText ? labels.text : target.name.split('.').pop()]);
          if (target && !target.path) data.push([labels.size, target.size || '—']);
          if (target?.svTargetId) data.push([labels.target, files.get(target.svTargetId)?.name || labels.missing]);
          if (recycle || target?.path) data.push([labels.items, files.list(recycle ? 'recycle' : target.path).length]);
          showContextDialog(labels.properties, '<dl>' + data.map(([key, value]) =>
            `<dt>${esc(key)}</dt><dd>${esc(value)}</dd>`).join('') + '</dl>', itemId);
        } else if (action === 'empty') {
          showContextDialog(labels.empty, `<p>${esc(labels.confirm)}</p>`, itemId, () => {
            const erase = (entry) => {
              if (!entry.path || entry.fixed) return;
              files.list(entry.path).forEach(erase);
              delete state.arke.fs[entry.path];
            };
            const bin = files.list('recycle');
            bin.forEach(erase);
            bin.length = 0;
            for (const win of windows.filter((win) => win.appId === 'arke')) win.needsRender = true;
            renderWindows();
            renderDesktopIcons();
            showToast(labels.deleted);
          });
        }
      };

      element.onkeydown = (event) => {
        const keys = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape', 'Tab'];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        event.stopPropagation();
        const inSub = !sub.hidden && sub.contains(document.activeElement);
        const panel = inSub ? sub : main;
        const buttons = [...panel.querySelectorAll('button:enabled')];
        const index = buttons.indexOf(document.activeElement);
        if (event.key === 'Escape' || event.key === 'Tab' || event.key === 'ArrowLeft') {
          if (menu.panel && event.key !== 'Tab') selectPanel('', true);
          else if (event.key !== 'ArrowLeft') close();
          return;
        }
        if (event.key === 'ArrowRight') {
          if (!inSub && buttons[index]?.hasAttribute('aria-haspopup')) selectPanel(buttons[index].dataset.ctx, true);
          return;
        }
        let next = index + (event.key === 'ArrowUp' ? -1 : 1);
        if (event.key === 'Home') next = 0;
        if (event.key === 'End' || (index < 0 && event.key === 'ArrowUp')) next = buttons.length - 1;
        buttons[(next + buttons.length) % buttons.length]?.focus();
      };
    }

    function renderPopovers() {
      renderStartMenu();
      renderQuickSettings();
      renderSwitcher();
      renderContextMenu();
      renderMobileWinPicker();
      renderLayouts();
      renderOverview();
      renderSnapAssist();
    }

    /* -----------------------------------------------------------
       Locale Switcher (Live, Preserves Open Windows & App State)
       ----------------------------------------------------------- */
    function setLocale(nextLoc) {
      hideTaskPreview();
      const terminalDrafts = Array.from(root.querySelectorAll('.rw-win[data-app-id="terminal"] .rw-term-input'), (input) => ({
        winId: input.closest('.rw-win').dataset.winId,
        value: input.value,
        start: input.selectionStart,
        end: input.selectionEnd,
        direction: input.selectionDirection,
        hadFocus: document.activeElement === input
      }));
      locale = i18n.resolveLocale(nextLoc);
      syncProgramFiles();
      windows.forEach((w) => { w.needsRender = true; });
      renderBezel();
      renderDesktopIcons();
      renderWindows();
      for (const draft of terminalDrafts) {
        const input = root.querySelector(`.rw-win[data-win-id="${draft.winId}"] .rw-term-input`);
        if (!input) continue;
        input.value = draft.value;
        if (Number.isInteger(draft.start) && Number.isInteger(draft.end)) {
          input.setSelectionRange(draft.start, draft.end, draft.direction || 'none');
        }
        if (draft.hadFocus && !input.closest('[inert]')) input.focus({ preventScroll: true });
      }
      renderTaskbar();
      renderPopovers();
      renderMobileDock();
    }

    /* -----------------------------------------------------------
       Fullscreen Toggle (Native + CSS Fixed-Viewport Fallback)
       ----------------------------------------------------------- */
    async function toggleFullscreen() {
      cancelArkeDrag();
      const bezel = root.querySelector('.rw-bezel');
      const nativeActive = Boolean(document.fullscreenElement && root.contains(document.fullscreenElement));
      if (nativeActive) {
        try { await document.exitFullscreen(); } catch {}
        cssFullscreen = false;
        renderBezel();
        return;
      }
      if (cssFullscreen) {
        cssFullscreen = false;
        renderBezel();
        return;
      }
      if (bezel && typeof bezel.requestFullscreen === 'function') {
        try {
          await bezel.requestFullscreen();
          renderBezel();
          return;
        } catch {
          // Fall back cleanly to CSS fixed-viewport fullscreen
        }
      }
      cssFullscreen = true;
      renderBezel();
    }

    /* -----------------------------------------------------------
       Stage Events, Bezel Actions & Scoped Keyboard Shortcuts
       ----------------------------------------------------------- */
    root.querySelector('.rw-bezel-bar').onclick = (e) => {
      const bezelBtn = e.target.closest('[data-bezel]');
      if (!bezelBtn) return;
      const act = bezelBtn.dataset.bezel;
      if (act === 'switcher') {
        openSwitcher(0, bezelBtn);
      } else if (act === 'crash') {
        triggerRecovery();
      } else if (act === 'fullscreen') {
        toggleFullscreen();
      } else if (act === 'layouts') {
        toggleLayouts();
      }
    };

    stageEl.onpointermove = (e) => {
      const sr = stageEl.getBoundingClientRect();
      if (!sr.width || !sr.height) return;
      const nx = (e.clientX - sr.left) / sr.width;
      const ny = (e.clientY - sr.top) / sr.height;
      updatePointerWake(nx, ny);

      // Cursor-tracking 1px metallic rim highlight on active window
      const activeEl = root.querySelector('.rw-win.is-active');
      if (activeEl) {
        const wr = activeEl.getBoundingClientRect();
        if (wr.width && wr.height) {
          const rx = ((e.clientX - wr.left) / wr.width) * 100;
          const ry = ((e.clientY - wr.top) / wr.height) * 100;
          activeEl.style.setProperty('--mx', `${rx.toFixed(1)}%`);
          activeEl.style.setProperty('--my', `${ry.toFixed(1)}%`);
        }
      }
    };

    stageEl.onpointerdown = (e) => {
      if (!e.target.closest('.rw-start-popover') && !e.target.closest('.rw-tb-start') && !e.target.closest('.rw-tb-search, .rw-sv-bar-popup')) {
        if (startOpen) { startOpen = false; renderStartMenu(); renderTaskbar(); renderMobileDock(); }
      }
      if (!e.target.closest('.rw-quick-popover') && !e.target.closest('[data-tb="quick"]')) {
        if (quickOpen) { quickOpen = false; renderQuickSettings(); renderTaskbar(); renderMobileDock(); }
      }
      if (switcherOpen && !e.target.closest('.rw-switcher-card')) finishSwitcher(false);
      if (!e.target.closest('.rw-context-menu')) {
        if (contextMenu) { contextMenu = null; renderContextMenu(); }
      }
      if (!e.target.closest('.rw-mobile-winpicker') && !e.target.closest('[data-dock="windows"]')) {
        if (mobileWinPickerOpen) { mobileWinPickerOpen = false; renderMobileWinPicker(); renderMobileDock(); }
      }
      if (e.target === stageEl || e.target === desktopIconsLayer) trackDesktopSelection(e);
    };


    let desktopHold = null;
    let suppressDesktopTapUntil = 0;
    function cancelDesktopHold() {
      clearTimeout(desktopHold?.timer);
      desktopHold = null;
    }
    stageEl.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'touch' || !event.isPrimary) return;
      const item = event.target.closest('.rw-desk-icon');
      if (!item && event.target !== stageEl && event.target !== desktopIconsLayer) return;
      cancelDesktopHold();
      suppressDesktopTapUntil = 0;
      const { pointerId, clientX, clientY } = event;
      desktopHold = {
        pointerId, clientX, clientY,
        timer: setTimeout(() => {
          desktopHold = null;
          if (shellStatus !== 'running' || (item && !item.isConnected)) return;
          suppressDesktopTapUntil = performance.now() + 1000;
          showDesktopContextMenu(stagePoint({ clientX, clientY }), item || root, item, true);
        }, 525)
      };
    });
    stageEl.addEventListener('pointermove', (event) => {
      const hold = desktopHold;
      if (hold?.pointerId === event.pointerId && Math.hypot(event.clientX - hold.clientX, event.clientY - hold.clientY) > 10) cancelDesktopHold();
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      stageEl.addEventListener(name, (event) => {
        if (desktopHold?.pointerId === event.pointerId) cancelDesktopHold();
      });
    }
    stageEl.addEventListener('click', (event) => {
      if (performance.now() >= suppressDesktopTapUntil || event.target.closest('.sv-context-popup')) return;
      if (event.pointerType && event.pointerType !== 'touch') return;
      suppressDesktopTapUntil = 0;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);

    stageEl.oncontextmenu = (e) => {
      const item = e.target.closest('.rw-desk-icon');
      if (!item && e.target !== stageEl && e.target !== desktopIconsLayer) return;
      e.preventDefault();
      if (shellStatus !== 'running' || !desktopEditor.hidden) return;
      if (e.pointerType === 'touch' && performance.now() < suppressDesktopTapUntil) return;
      if (desktopHold || e.pointerType === 'touch') suppressDesktopTapUntil = performance.now() + 1000;
      cancelDesktopHold();
      cancelGesture?.();
      const bounds = item?.getBoundingClientRect();
      const point = e.clientX || e.clientY ? stagePoint(e)
        : bounds ? stagePoint({ clientX: bounds.left + 12, clientY: bounds.bottom }) : { x: 12, y: 12 };
      showDesktopContextMenu(point, item || root, item, Boolean(e.clientX || e.clientY));
    };

    root.addEventListener('dragover', (event) => {
      if (!Array.from(event.dataTransfer?.types || []).includes('Files')) return;
      event.preventDefault();
      const target = shellStatus === 'running' ? hitFileDestination(event.target) : null;
      const accepted = files.writable(target?.dataset.fileDest);
      event.dataTransfer.dropEffect = accepted ? 'copy' : 'none';
      highlightFileDestination(accepted ? target : null);
    });
    root.addEventListener('dragleave', (event) => {
      if (!root.contains(event.relatedTarget)) highlightFileDestination(null);
    });
    root.addEventListener('drop', (event) => {
      if (!Array.from(event.dataTransfer?.types || []).includes('Files')) return;
      event.preventDefault();
      highlightFileDestination(null);
      const path = hitFileDestination(event.target)?.dataset.fileDest;
      if (shellStatus === 'running' && files.writable(path)) {
        const perform = () => files.importFiles(event.dataTransfer.files, path);
        if (path === 'desktop') atDesktopPoint(event,perform); else perform();
      }
    });

    root.addEventListener('pointerdown', (e) => {
      if (contextMenu && !e.target.closest('.rw-context-menu')) {
        contextMenu = null;
        renderContextMenu();
      }
      if (overviewOpen && !e.target.closest('.rw-ws-overview, [data-tb="desktops"], [data-wc="move"]')) hideOverview();
      if (!e.target.closest('.rw-ws-preview, [data-tb-app]')) hideTaskPreview();
      if (layoutsOpen && !e.target.closest('.rw-wm-panel, [data-bezel="layouts"]')) {
        layoutsOpen = false;
        renderLayouts();
      }
    });

    // Keep keyboard focus inside #desktop-os after clicks or inner app re-renders
    root.addEventListener('click', () => {
      if (!root.contains(document.activeElement)) {
        focusFrontSurface();
      }
    });

    // Focus-scoped keyboard shortcuts on #desktop-os / rw-os-root (never hijacks global page scroll)
    const onRootKeydown = (e) => {
      const hasFocus = root.contains(document.activeElement) || document.activeElement === root || cssFullscreen;
      if (!hasFocus || e.defaultPrevented || e.isComposing) return;
      if (handleSwitcherKeydown(e)) return;

      if (e.key === 'Escape' && cancelGesture) {
        e.preventDefault();
        e.stopPropagation();
        cancelGesture();
        return;
      }

      const editing = e.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
      if (!editing && shellStatus === 'running' && desktopEditor.hidden) {
        const icon = e.target.closest('.rw-desk-icon');
        const onDesktop = e.target === root || Boolean(icon);
        if (onDesktop && (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10'))) {
          e.preventDefault();
          const bounds = icon?.getBoundingClientRect();
          const point = bounds ? stagePoint({ clientX: bounds.left + 12, clientY: bounds.bottom }) : { x: 12, y: 12 };
          showDesktopContextMenu(point, icon || root, icon);
          return;
        }
        if (onDesktop && !e.altKey && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
          const next = adjacentDesktopIcon(icon, e.key);
          if (next) {
            e.preventDefault();
            next.focus();
            if ((!e.ctrlKey && !e.metaKey) || e.shiftKey) selectDesktopIcon(next.dataset.iconId, e);
          }
          return;
        }
        if (onDesktop && !e.altKey && (e.ctrlKey || e.metaKey)) {
          const key = e.key.toLowerCase();
          if (['a', 'c', 'x', 'v'].includes(key)) {
            e.preventDefault();
            if (key === 'a') {
              selectAllDesktopIcons();
            } else if (key === 'v') {
              const path = icon?.dataset.fileDest;
              pasteDesktopSelection(path && path !== 'recycle' ? path : 'desktop');
            } else {
              copyDesktopSelection(key === 'x');
            }
            return;
          }
        }
        if (onDesktop && !e.ctrlKey && !e.metaKey && !e.altKey && ['Delete', 'F2', 'F5'].includes(e.key)) {
          e.preventDefault();
          if (e.key === 'F5') {
            renderDesktopIcons();
            drawWallpaper();
          } else {
            const ids = selectedDesktopFiles();
            if (e.key === 'Delete' && ids.length) files.remove(ids);
            if (e.key === 'F2' && ids.length === 1 && currentDesktop.selectedIcons.size === 1) renameDesktopFile(ids[0]);
          }
          return;
        }
      }
      if (shellStatus === 'running' && (!editing || layoutsPanel.contains(e.target)) && e.altKey && e.shiftKey && !e.ctrlKey && !e.metaKey) {
        if (e.code === 'KeyL' || e.code === 'KeyD' || e.code === 'KeyW') {
          e.preventDefault();
          if (e.repeat) return;
          if (e.code === 'KeyL') toggleLayouts();
          else if (e.code === 'KeyW') toggleOverview();
          else {
            toggleDesktop();
            if (layoutsOpen) layoutsPanel.querySelector('button[data-wm="desktop"]:enabled, button[data-wm="switcher"]')?.focus({ preventScroll: true });
            else focusFrontSurface();
          }
          return;
        }
      }

      const altOnly = e.altKey && !e.ctrlKey && !e.shiftKey && !e.metaKey;
      const ctrlSpace = e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey && e.code === 'Space';
      if (ctrlSpace || (altOnly && e.code === 'KeyS')) {
        e.preventDefault();
        hideOverview();
        hideTaskPreview();
        startOpen = !startOpen;
        quickOpen = false;
        switcherOpen = null;
        layoutsOpen = false;
        renderPopovers();
        renderTaskbar();
        renderMobileDock();
        if (startOpen) {
          const inp = root.querySelector('.rw-start-search');
          if (inp) setTimeout(() => inp.focus(), 10);
        }
        return;
      }

      if (e.key === 'Escape') {
        if (overviewOpen || preview) {
          e.preventDefault();
          e.stopPropagation();
          if (overviewOpen) hideOverview(true);
          else hideTaskPreview(previewPanel.contains(document.activeElement));
        } else if (startOpen || quickOpen || contextMenu || mobileWinPickerOpen || layoutsOpen) {
          e.preventDefault();
          e.stopPropagation();
          const hadLayouts = layoutsOpen;
          const hadPicker = mobileWinPickerOpen;
          startOpen = false;
          quickOpen = false;
          contextMenu = null;
          mobileWinPickerOpen = false;
          layoutsOpen = false;
          renderPopovers();
          renderTaskbar();
          renderMobileDock();
          if (hadLayouts) layoutButton.focus({ preventScroll: true });
          else if (hadPicker) root.querySelector('[data-dock="windows"]')?.focus({ preventScroll: true });
          else if (!root.contains(document.activeElement)) root.focus({ preventScroll: true });
        } else if (cssFullscreen) {
          e.preventDefault();
          e.stopPropagation();
          cssFullscreen = false;
          renderBezel();
        }
      }
    };
    root.addEventListener('keydown', onRootKeydown);
    root.addEventListener('focusout', onSwitcherFocusOut);
    window.addEventListener('keyup', onSwitcherKeyup);
    window.addEventListener('blur', onSwitcherBlur);
    document.addEventListener('visibilitychange', onSwitcherVisibility);

    function cancelArkeDrag(win = root.querySelector('.rw-win[data-app-id="arke"]')) {
      const body = win?.querySelector('.rw-win-body');
      if (typeof body?._cancelArkeDrag !== 'function') return false;
      body._cancelArkeDrag();
      return true;
    }

    const onArkeEscape = (event) => {
      if (event.key !== 'Escape' || event.isComposing || !cancelArkeDrag()) return;
      event.preventDefault();
      event.stopPropagation();
    };
    document.addEventListener('keydown', onArkeEscape, true);

    const onDocEscapeForCssFs = (e) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape' && cssFullscreen) {
        cssFullscreen = false;
        renderBezel();
      }
    };
    document.addEventListener('keydown', onDocEscapeForCssFs);

    const onFsChange = () => {
      cancelArkeDrag();
      renderBezel();
    };
    document.addEventListener('fullscreenchange', onFsChange);

    function syncWorkspaceSize() {
      const compact = isMobileWidth(root);
      const changed = compact !== root.classList.contains('rw-wm-compact');
      root.classList.toggle('rw-wm-compact', compact);
      fitTaskbar();
      cancelGesture?.();
      cancelArkeDrag();
      layoutDesktopIcons();
      renderWindows();
      renderSnapAssist();
      if (changed) {
        hideTaskPreview();
        if (!compact) mobileWinPickerOpen = false;
        renderTaskbar();
        renderPopovers();
        renderMobileDock();
      } else if (switcherOpen) {
        renderSwitcher();
      } else if (preview) {
        positionTaskPreview();
        buildPreviewThumbnail();
      }
    }
    if ('ResizeObserver' in window) {
      workspaceObserver = new ResizeObserver(() => {
        cancelAnimationFrame(workspaceResize);
        workspaceResize=requestAnimationFrame(syncWorkspaceSize);
      });
      workspaceObserver.observe(stageEl);
    } else {
      window.addEventListener('resize', syncWorkspaceSize);
    }

    /* -----------------------------------------------------------
       Reactive Non-Newtonian Liquid-Metal Wallpaper + Shatter FX
       ----------------------------------------------------------- */
    const wpCanvas = root.querySelector('.rw-wallpaper-canvas');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    function onMotionChange(e) {
      reducedMotion = motionQuery.matches || !!e.detail;
      if (reducedMotion) {alloy.reset();drawWallpaper();}
      if (reducedMotion) root.querySelectorAll('.rw-footage-video').forEach(v => v.pause());
      scheduleWallpaper();
    }
    document.addEventListener('metal-pause', onMotionChange);
    const alloy = window.SV09Alloy(wpCanvas);
    stageEl.addEventListener('pointerleave',()=>alloy.leave());
    let lastWpFrameTs = 0;
    function updatePointerWake(nx, ny) {
      if (!reducedMotion) alloy.point(nx, ny);
    }
    function drawWallpaper(dt = 0) {
      if (!wpCanvas.isConnected) return;
      if (currentDesktop.wallpaper === 'venom') alloy.update(dt, state.material);
      else alloy.reset();
    }
    const surfaceObserver = new ResizeObserver(() => drawWallpaper());
    surfaceObserver.observe(stageEl);

    function createShatterShards(canvas) {
      if (!canvas) return [];
      const w = Math.max(320, Math.min(960, canvas.clientWidth || 800));
      const h = Math.max(200, Math.min(540, canvas.clientHeight || 480));
      canvas.width = w;
      canvas.height = h;
      const list = [];
      const count = 42;
      for (let i = 0; i < count; i++) {
        const sx = ((i + 0.5) / count) * w + (Math.random() - 0.5) * 28;
        const sy = h - 18 - Math.random() * 52;
        const angle = -Math.PI * (0.18 + Math.random() * 0.64);
        const speed = 110 + Math.random() * 210;
        list.push({
          ox: sx,
          oy: sy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 11,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 8,
          isEmber: i % 5 === 0
        });
      }
      return list;
    }

    function drawShatterFrame(canvas, shards, p) {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Phase 1 (0..0.42): shatter burst; Phase 2 (0.42..1): non-Newtonian re-coalesce back to shell edge
      const burst = p < 0.42 ? p / 0.42 : 1 - (p - 0.42) / 0.58;
      const ease = Math.sin(Math.min(1, Math.max(0, burst)) * Math.PI * 0.5);
      const alpha = p < 0.85 ? 1 : (1 - p) / 0.15;

      // Coalescing metallic meniscus band at shell taskbar edge
      const bandGrad = ctx.createLinearGradient(0, h - 56, 0, h);
      bandGrad.addColorStop(0, 'rgba(177, 164, 255, 0)');
      bandGrad.addColorStop(0.65, `rgba(177, 164, 255, ${(0.18 * alpha).toFixed(3)})`);
      bandGrad.addColorStop(1, `rgba(242, 182, 116, ${(0.28 * alpha).toFixed(3)})`);
      ctx.fillStyle = bandGrad;
      ctx.fillRect(0, h - 56, w, 56);

      for (const s of shards) {
        const x = s.ox + s.vx * ease * 0.65;
        const y = s.oy + s.vy * ease * 0.65 + (p > 0.42 ? Math.pow((p - 0.42) / 0.58, 2) * 26 : 0);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(s.rot + s.vrot * p);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.beginPath();
        ctx.moveTo(-s.size * 0.6, 0);
        ctx.lineTo(0, -s.size * 0.42);
        ctx.lineTo(s.size * 0.65, 0);
        ctx.lineTo(0, s.size * 0.35);
        ctx.closePath();
        ctx.fillStyle = s.isEmber ? '#f2b674' : '#cfc8fa';
        ctx.fill();
        ctx.strokeStyle = s.isEmber ? '#f5dbb6' : '#ffffff';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();
      }
    }

    function scheduleWallpaper() {
      if (wallpaperRaf) cancelAnimationFrame(wallpaperRaf);
      wallpaperRaf = 0;
      lastWpFrameTs = 0;
      if (root.isConnected && !document.hidden && isStageVisible && !reducedMotion) {
        wallpaperRaf = requestAnimationFrame(stepWallpaper);
      }
    }
    function stepWallpaper(now) {
      if (!root.isConnected || document.hidden || !isStageVisible || reducedMotion) return;
      wallpaperRaf = requestAnimationFrame(stepWallpaper);
      if (currentDesktop.wallpaper !== 'venom') return;
      if (now - lastWpFrameTs < (alloy.active() ? 13 : 30)) return;
      const dt = lastWpFrameTs ? Math.min(.078, (now - lastWpFrameTs) * .001) : .033;
      lastWpFrameTs = now;
      drawWallpaper(dt);
    }

    // Sync optionally with VenomEngine if available (external Material Lab or hero calls)
    if (typeof window.VenomEngine?.subscribe === 'function') {
      venomUnsub = window.VenomEngine.subscribe((eng) => {
        if (!eng) return;
        if (eng.preset) state.material.preset = eng.preset;
        if (eng.physics) {
          state.material.physics = {
            viscosity: eng.physics.viscosity ?? state.material.physics.viscosity,
            shearThreshold: eng.physics.shearThreshold ?? state.material.physics.shearThreshold,
            tension: eng.physics.tension ?? state.material.physics.tension,
            emberGlow: eng.physics.emberGlow ?? state.material.physics.emberGlow
          };
        }
        drawWallpaper();
      });
    }

    if ('IntersectionObserver' in window) {
      const targetObs = root.closest('#desktop-os') || root;
      stageObserver = new IntersectionObserver((entries) => {
        isStageVisible = entries.some((en) => en.isIntersecting);
        scheduleWallpaper();
      }, { threshold: 0.05 });
      stageObserver.observe(targetObs);
    }

    drawWallpaper();
    document.addEventListener('visibilitychange', scheduleWallpaper);
    scheduleWallpaper();

    argusTimer = setInterval(() => {
      if (document.hidden) return;
      const argusWin = windows.find((w) => w.appId === 'argus' && windowIsVisible(w));
      if (argusWin) {
        const body = root.querySelector(`.rw-win[data-win-id="${argusWin.id}"] .rw-win-body`);
        if (body) appsMod.tickArgus(body, appApi);
      }
    }, 250);

    clockTimer = setInterval(() => {
      const clk = root.querySelector('.rw-tray-clock b');
      if (clk) {
        clk.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      }
    }, 15000);

    // Match the recorded SV09 shell at sign-in. Arke is on the taskbar.
    renderBezel();
    renderDesktopIcons();
    renderTaskbar();
    renderMobileDock();
    syncWorkspaceSize();

    function destroy() {
      taskObservers.clear();
      windows.forEach(w=>w.svDispose?.());
      cancelGesture?.();
      cancelArkeDrag();
      hideTaskPreview();
      clearTimeout(recoveryTimer);
      clearTimeout(toastTimer);
      clearInterval(argusTimer);
      clearInterval(clockTimer);
      cancelAnimationFrame(wallpaperRaf);
      cancelAnimationFrame(recoveryRaf);
      if (typeof venomUnsub === 'function') {
        try { venomUnsub(); } catch {}
        venomUnsub = null;
      }
      if (stageObserver) {
        try { stageObserver.disconnect(); } catch {}
        stageObserver = null;
      }
      workspaceObserver?.disconnect();
      cancelAnimationFrame(workspaceResize);
      surfaceObserver.disconnect();
      alloy.dispose();
      window.removeEventListener('resize', syncWorkspaceSize);
      document.removeEventListener('visibilitychange', scheduleWallpaper);
      document.removeEventListener('metal-pause', onMotionChange);
      root.removeEventListener('keydown', onRootKeydown);
      root.removeEventListener('keydown', onSnapKeydown, true);
      document.removeEventListener('pointerdown', onSnapOutside, true);
      root.removeEventListener('focusout', onSwitcherFocusOut);
      window.removeEventListener('keyup', onSwitcherKeyup);
      window.removeEventListener('blur', onSwitcherBlur);
      document.removeEventListener('visibilitychange', onSwitcherVisibility);
      clearSwitcherThumbnails?.();
      document.removeEventListener('keydown', onArkeEscape, true);
      document.removeEventListener('keydown', onDocEscapeForCssFs);
      document.removeEventListener('fullscreenchange', onFsChange);
      if (hostContainer.rwInstance === instance) delete hostContainer.rwInstance;
      root.remove();
    }

    const instance = {
      wallpaperState:()=>alloy.motion(),
      setLocale,
      openApp,
      triggerRecovery,
      setFirewall,
      destroy
    };
    hostContainer.rwInstance = instance;
    return instance;
  }

  let activeInstance = null;

  window.RustWinOS = {
    mount(container, locale) {
      const target = typeof container === 'string' ? document.querySelector(container) : container;
      if (!target) return null;
      if (activeInstance) {
        try { activeInstance.destroy(); } catch {}
      }
      activeInstance = createOSInstance(target, locale);
      return activeInstance;
    }
  };
})();
