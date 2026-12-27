/* os-apps.js — Shared OS state and interactive system applications for RustWindows11 Web OS */
(() => {
  'use strict';

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createInitialState() {
    const dir = (path, name) => ({
      id: 'sv_dir_' + path, name, path, fixed: true, svSystem: true,
      typeKey: 'folder', icon: 'folder', size: '—'
    });
    // An in-memory example tree. The drive, Windows and System32 are distinct
    // destinations and use the same keys as Arke, Settings and the terminals.
    const fs = {
      thispc: [
        { id: 'c_drive', name: 'Local Disk (C:)', typeKey: 'drive', size: '48.2 GB / 120 GB', meta: 'NTFS · SV09 System Root', targetPath: 'driveC', icon: 'drive' }
      ],
      driveC: [
        dir('programFiles', 'Program Files'), dir('programFilesX86', 'Program Files (x86)'),
        dir('programData', 'ProgramData'), dir('driveSource', 'source'), dir('sources', 'sources'),
        dir('users', 'Users'), dir('windows', 'Windows'),
        { id: 'xml_file', name: 'autounattend.xml', typeKey: 'xml', size: '18.4 KB', meta: 'Offline setup · Disk selection only', icon: 'code' }
      ],
      programFiles: [], programFilesX86: [],
      programData: [dir('pdMicrosoft', 'Microsoft')],
      pdMicrosoft: [dir('pdWindows', 'Windows')],
      pdWindows: [dir('startMenu', 'Start Menu')],
      startMenu: [dir('Programs', 'Programs')],
      Programs: [],
      users: [dir('profile', 'Administrator')],
      Contacts: [],
      driveSource: [dir('source', 'Arke')],
      sources: [
        { id: 'esd_file', name: 'install.esd', typeKey: 'esd', size: '4.01 GB', meta: 'C:\\sources\\install.esd · SV09 29716.1001 IoT', icon: 'image' }
      ],
      windows: [
        dir('windows_Panther', 'Panther'), dir('windows_System32', 'System32'), dir('windows_SysWOW64', 'SysWOW64'),
        { id: 'explorer_bin', name: 'explorer.exe', typeKey: 'rust_pe', size: '53.96 MB', meta: 'C:\\Windows\\explorer.exe · Arke GPUI Shell 0.14.1+12', icon: 'app', fixed: true, svAppId: 'arke' }
      ],
      windows_System32: [
        { id: 'taskmgr_bin', name: 'Taskmgr.exe', typeKey: 'rust_pe', size: '47.57 MB', meta: 'C:\\Windows\\System32\\Taskmgr.exe · Argus 0.9.2', icon: 'pulse', fixed: true, svAppId: 'argus' },
        { id: 'rex_bin', name: 'rex-ext-host.exe', typeKey: 'rust_pe', size: '584 KB', meta: 'C:\\Windows\\System32\\rex-ext-host.exe · 584,192 bytes · Shell Extension Host', icon: 'chip', fixed: true },
        { id: 'shell_rt', name: 'ShellAppRuntime.exe', typeKey: 'exe', size: '1.75 MiB', meta: 'C:\\Windows\\System32\\ShellAppRuntime.exe · 1,832,688 bytes · Winlogon Job Object', icon: 'shield', fixed: true }
      ],
      windows_SysWOW64: [],
      windows_Panther: [
        { id: 'win_autounattend', name: 'autounattend.xml', typeKey: 'xml', size: '18.4 KB', meta: 'C:\\Windows\\Panther\\autounattend.xml', icon: 'code' }
      ],
      source: [
        { id: 'arke_crate', name: 's2c_shell\\mod.rs', typeKey: 'rs', size: '142 KB', meta: 'crates\\app\\src\\s2c_shell · Start/Taskbar/Desktop', icon: 'code' },
        { id: 'argus_crate', name: 'argus-26100\\Cargo.toml', typeKey: 'toml', size: '4.8 KB', meta: 'source\\Argus\\argus-26100 · 302 upstream commits', icon: 'code' },
        { id: 'build_ps1', name: 'Build-SV09.ps1', typeKey: 'xml', size: '24.6 KB', meta: 'source\\tools\\Build-SV09.ps1', icon: 'terminal' },
        { id: 'readme_img', name: 'Image\\README.md', typeKey: 'xml', size: '19.2 KB', meta: 'SV09 29716.1001 Server-to-IoT Conversion Notes', icon: 'doc' }
      ],
      desktop: [
        { id: 'd_note', name: 'SV09-Checklist.txt', typeKey: 'text', size: '2.1 KB', meta: 'Desktop · Four pre-online security steps', icon: 'doc' },
        { id: 'd_shot', name: 'Arke-Build-Note.md', typeKey: 'text', size: '3.4 KB', meta: 'Desktop · Drag or pin files here', icon: 'doc' }
      ],
      recycle: [
        { id: 'r_edge', name: 'MicrosoftEdgeStub.exe', typeKey: 'exe', size: '0 KB (Removed)', meta: 'Stripped cleanly from SV09 image', icon: 'trash' },
        { id: 'r_telemetry', name: 'DiagTrack-Legacy.xml', typeKey: 'xml', size: '12 KB (Removed)', meta: 'Replaced with opt-in SV09-GetLogs.cmd', icon: 'trash' }
      ]
    };

    return {
      arke: {
        tabs: [
          { id: 'tab-1', path: 'pictures', selectedId: null },
          { id: 'tab-2', path: 'source', selectedId: 'arke_crate' }
        ],
        activeTabId: 'tab-1',
        nextTabSeq: 3,
        nextFolderSeq: 1,
        inspectorOpen: false,
        fs
      },
      footage: {
        activeClip: 'start',
        clips: ['start', 'switch', 'arke', 'argus', 'recover', 'firewall', 'boot', 'setup']
      },
      argus: {
        activeTab: 'processes',
        query: '',
        selectedPid: 4120,
        processes: [
          { id: 'explorer', exe: 'explorer.exe', pid: 4120, cpu: 3.4, mem: 148, killable: true, zh: '资源管理器 arke shell desktop', en: 'explorer arke shell desktop' },
          { id: 'taskmgr', exe: 'Taskmgr.exe', pid: 5388, cpu: 1.8, mem: 96, killable: false, zh: '任务管理器 argus', en: 'argus task manager taskmgr' },
          { id: 'rex', exe: 'rex-ext-host.exe', pid: 4416, cpu: 0.4, mem: 34, killable: false, zh: '扩展宿主 rex', en: 'rex extension host' },
          { id: 'shellruntime', exe: 'ShellAppRuntime.exe', pid: 3912, cpu: 0.2, mem: 28, killable: false, zh: '外壳看护 job', en: 'shell runtime lifeline' },
          { id: 'dwm', exe: 'dwm.exe', pid: 1408, cpu: 2.1, mem: 112, killable: false, zh: '桌面窗口管理器', en: 'desktop window manager dwm' },
          { id: 'svchost', exe: 'svchost.exe', pid: 1024, cpu: 0.6, mem: 64, killable: false, zh: '系统服务宿主', en: 'service host svchost' },
          { id: 'winlogon', exe: 'winlogon.exe', pid: 816, cpu: 0.1, mem: 18, killable: false, zh: '登录管理器', en: 'windows logon' }
        ],
        startup: [
          { id: 'st_arke', name: 'Arke Shell (explorer.exe)', publisher: 'SV09 / Koimsurai', enabled: true },
          { id: 'st_argus', name: 'Argus Tray Monitor', publisher: 'SV09 / Ray-lea', enabled: true },
          { id: 'st_ime', name: 'Input Indicator (IME)', publisher: 'SV09 Runtime', enabled: true },
          { id: 'st_wsl', name: 'WSL Offline Service', publisher: 'Microsoft / SV09', enabled: false }
        ],
        history: {
          cpu: Array.from({ length: 32 }, (_, i) => 12 + Math.round(Math.sin(i * 0.45) * 6 + Math.random() * 5)),
          mem: Array.from({ length: 32 }, (_, i) => 42 + Math.round(Math.cos(i * 0.25) * 3)),
          gpu: Array.from({ length: 32 }, (_, i) => 7 + Math.round(Math.sin(i * 0.6) * 2.5 + Math.random() * 2))
        }
      },
      terminal: {
        lines: [],
        initialized: false,
        cmdHistory: [],
        historyIndex: -1
      },
      security: {
        adminPasswordSet: false,
        autoAdminLogon: true,
        firewallOn: false,
        uacEnabled: false
      },
      material: {
        preset: 'obsidian-symbiote',
        physics: {
          viscosity: 0.56,
          shearThreshold: 0.36,
          tension: 0.64,
          emberGlow: 0.52
        }
      },
      arch: {
        tab: 'arch',
        selectedLayer: 'arke',
        paint: {
          tool: 'brush',
          color: '#1a191b',
          size: 6,
          strokes: [],
          picture: null,
          redo: [],
          zoom: 100
        }
      },
      quick: {
        wifi: true,
        bluetooth: true,
        volume: 72
      }
    };
  }

  /* Arke · sidebar, vertical tabs and file views */
  const ARKE_COPY = {
    zh: {
      favorites: '收藏夹', tabs: '标签页', settings: '设置', back: '后退', forward: '前进', refresh: '刷新',
      details: '详细信息', grid: '大图标', search: '搜索“{place}” (Ctrl+F)', empty: '此文件夹为空',
      noResults: '没有匹配的文件', noNetwork: '网页演示中没有网络设备', count: '{count} 个项目',
      selected: '已选择 {count} 个项目', open: '打开', rename: '重命名', cut: '剪切', copy: '复制', paste: '粘贴',
      remove: '删除', restore: '还原', copyDesktop: '复制到桌面', close: '关闭', file: '文件',
      image: '图像', text: '文本文档', newName: '输入新名称', save: '确定', cancel: '取消',
      clipboardMove: '已剪切所选项目', clipboardCopy: '已复制所选项目', sidebar: '收藏与标签',
      dropMove: '移到 {place}', dropCopy: '复制到 {place}', dropRecycle: '移到回收站', sort: '按名称排序', options: '更多操作',
      address: '编辑地址', places: '地址位置', badAddress: '找不到此位置', allTabs: '所有标签页', duplicate: '复制标签页',
      layout: '视图选项', list: '列表', photos: '照片', modified: '修改日期', sortAsc: '名称升序', sortDesc: '名称降序', importContacts: '导入联系人',
      drives: '驱动器', optical: 'CD 驱动器 (D:)', noDisc: '无介质', driveSpace: '{free} GB 可用，共 {total} GB', globalSearch: '搜索整个网页桌面 (Ctrl+F)'
    },
    en: {
      favorites: 'Favorites', tabs: 'Tabs', settings: 'Settings', back: 'Back', forward: 'Forward', refresh: 'Refresh',
      details: 'Details', grid: 'Large icons', search: 'Search “{place}” (Ctrl+F)', empty: 'This folder is empty',
      noResults: 'No matching files', noNetwork: 'No network devices in the web demo', count: '{count} items',
      selected: '{count} selected', open: 'Open', rename: 'Rename', cut: 'Cut', copy: 'Copy', paste: 'Paste',
      remove: 'Delete', restore: 'Restore', copyDesktop: 'Copy to Desktop', close: 'Close', file: 'File',
      image: 'Image', text: 'Text document', newName: 'Enter a new name', save: 'OK', cancel: 'Cancel',
      clipboardMove: 'Selected items cut', clipboardCopy: 'Selected items copied', sidebar: 'Favorites and tabs',
      dropMove: 'Move to {place}', dropCopy: 'Copy to {place}', dropRecycle: 'Move to Recycle Bin', sort: 'Sort by name', options: 'More actions',
      address: 'Edit address', places: 'Address locations', badAddress: 'Location could not be found', allTabs: 'All tabs', duplicate: 'Duplicate tab',
      layout: 'View options', list: 'List', photos: 'Photos', modified: 'Date modified', sortAsc: 'Name ascending', sortDesc: 'Name descending', importContacts: 'Import contacts',
      drives: 'Drives', optical: 'CD Drive (D:)', noDisc: 'No media', driveSpace: '{free} GB free of {total} GB', globalSearch: 'Search the web desktop (Ctrl+F)'
    },
    ko: {
      favorites: '즐겨찾기', tabs: '탭', settings: '설정', back: '뒤로', forward: '앞으로', refresh: '새로 고침',
      details: '자세히', grid: '큰 아이콘', search: '‘{place}’ 검색 (Ctrl+F)', empty: '이 폴더는 비어 있습니다',
      noResults: '검색 결과가 없습니다', noNetwork: '웹 데모에는 네트워크 장치가 없습니다', count: '{count}개 항목',
      selected: '{count}개 선택됨', open: '열기', rename: '이름 바꾸기', cut: '잘라내기', copy: '복사', paste: '붙여넣기',
      remove: '삭제', restore: '복원', copyDesktop: '바탕 화면으로 복사', close: '닫기', file: '파일',
      image: '이미지', text: '텍스트 문서', newName: '새 이름 입력', save: '확인', cancel: '취소',
      clipboardMove: '선택 항목 잘라냄', clipboardCopy: '선택 항목 복사됨', sidebar: '즐겨찾기와 탭',
      dropMove: '{place}(으)로 이동', dropCopy: '{place}(으)로 복사', dropRecycle: '휴지통으로 이동', sort: '이름순 정렬', options: '추가 작업',
      address: '주소 편집', places: '주소 위치', badAddress: '위치를 찾을 수 없습니다', allTabs: '모든 탭', duplicate: '탭 복제',
      layout: '보기 옵션', list: '목록', photos: '사진', modified: '수정한 날짜', sortAsc: '이름 오름차순', sortDesc: '이름 내림차순', importContacts: '연락처 가져오기',
      drives: '드라이브', optical: 'CD 드라이브 (D:)', noDisc: '미디어 없음', driveSpace: '{total}GB 중 {free}GB 사용 가능', globalSearch: '웹 데스크톱 검색 (Ctrl+F)'
    }
  };
  const ARKE_ICON = {
    home: 'm3 10 9-7 9 7v10h-6v-6H9v6H3z', desktop: 'M3 5h18v12H3zM9 21h6m-3-4v4',
    downloads: 'M12 3v13m-5-5 5 5 5-5M4 21h16', documents: 'M6 3h8l4 4v14H6zM9 11h6m-6 4h6',
    pictures: 'M4 5h16v14H4zm1 12 5-5 4 4 2-2 4 4m-4-8h.01', music: 'M9 18V7l11-4v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
    videos: 'M3 6h18v12H3zm7 3 5 3-5 3z', recycle: 'M4 7h16m-14 0 1 14h10l1-14M9 7V4h6v3m-5 4v6m4-6v6',
    shelf: 'M3 15 6 5h12l3 10v5H3zm0 0h5l2 2h4l2-2h5', thispc: 'M4 6h16v12H4zm11 8h2',
    profile: 'M15.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0zM4 20a8 8 0 0 1 16 0z',
    tabs: 'M3 5h18v14H3zm5 0v14', settings: 'M4 7h16M4 17h16M9 4v6m6 4v6',
    back: 'm12 5-7 7 7 7M5 12h14', forward: 'm12 5 7 7-7 7M5 12h14',
    refresh: 'M20 11a8 8 0 1 0-2 6m2-12v6h-6', up: 'm6 11 6-6 6 6m-6-6v14',
    details: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    grid: 'M4 4h6v6H4zm10 0h6v6h-6zm0 10h6v6h-6zM4 14h6v6H4z',
    folder: 'M3 6h7l2 3h9v11H3z', add: 'M12 5v14M5 12h14', more: 'M5 12h.01M12 12h.01M19 12h.01',
    close: 'm6 6 12 12M18 6 6 18', search: 'M15 10a5 5 0 1 1-10 0 5 5 0 0 1 10 0zm-1 4 5 5',
    chevron: 'm9 6 6 6-6 6', pin: 'M8 4h8l-2 6 3 3v2H7v-2l3-3zm4 11v5',
    network: 'M4 4h16v11H4zm8 11v5m-6 0h12', info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9-1v5m0-9h.01',
    down: 'm6 9 6 6 6-6', edit: 'm4 20 4-1 12-12-3-3L5 16zM15 6l3 3',
    duplicate: 'M8 8V4h12v12h-4M4 8h12v12H4z', folderAdd: 'M3 6h7l2 3h9v11H3zM9 14h6m-3-3v6',
    import: 'M12 3v12m-4-4 4 4 4-4M5 16v4h14v-4'
  };
  const arkeIcon = (key) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' + ARKE_ICON[key] + '"/></svg>';

  function renderArke(container, api) {
    container._cancelArkeDrag?.();
    const t = api.t().apps.arke;
    const st = api.state.arke;
    const fs = api.files || (st.previewFiles ||= window.RWFiles.create(st));
    const strings = ARKE_COPY[container.closest('.rw-os-root')?.lang?.slice(0, 2)]
      || ARKE_COPY[{ '桌面': 'zh', '바탕 화면': 'ko' }[t.places.desktop]] || ARKE_COPY.en;
    const text = (key, replacements = {}) => (strings[key] || t.toolbar[key] || t[key] || key).replace(/\{(\w+)\}/g, (_, name) => replacements[name] ?? '');
    const activeTab = st.tabs.find((tab) => tab.id === st.activeTabId) || st.tabs[0];
    if (!fs.has(activeTab.path)) activeTab.path = 'home';
    const { path } = activeTab;
    const atHome = path === 'home';
    const searchLabel = text(atHome ? 'globalSearch' : 'search', { place: fs.name(path) });
    const history = (activeTab.history ||= { pages: [path], index: 0 });
    if (history.pages[history.index] !== path) {
      history.pages = [path];
      history.index = 0;
    }
    const favorites = ['desktop', 'downloads', 'documents', 'pictures', 'music', 'videos'];
    let selected = new Set(activeTab.selectedIds || (activeTab.selectedId ? [activeTab.selectedId] : []));
    let anchor = activeTab.anchorId || activeTab.selectedId;
    let items = [];
    let drag = null;
    let suppressClick = false;
    let suppressDoubleClickUntil = 0;
    let menuReturn;
    let menuAnchor;
    const compactView=container.closest('.rw-win')?.dataset.fileMode==='compat';
    const view = activeTab.view || (compactView ? 'list' : path === 'pictures' ? 'grid' : 'details');
    const viewNames = ['details', 'list', 'grid', 'photos'];
    const cardView = view === 'grid' || view === 'photos';
    const targetAttr = (target) => target && fs.accepts(target) ? ' data-file-dest="' + esc(target) + '"' : '';
    const button = (action, icon, title, extras = '') => '<button type="button" class="rw-arke-command" data-action="' + action
      + '" title="' + esc(title) + '" aria-label="' + esc(title) + '" ' + extras + '>' + arkeIcon(icon) + '</button>';
    const navButton = (place, icon) => '<button type="button" class="rw-arke-nav-item' + (place === path ? ' is-current' : '')
      + '" data-action="nav" data-path="' + place + '"' + targetAttr(place) + (place === path ? ' aria-current="location"' : '')
      + '>' + arkeIcon(icon) + '<span>' + esc(fs.name(place)) + '</span></button>';
    const getPathParts = (target) => {
      const parts = [target];
      for (let place = fs.parent(target); place && !parts.includes(place); place = fs.parent(place)) parts.unshift(place);
      return parts;
    };
    const displayAddress = (target) => getPathParts(target).map(fs.name).join(' / ');
    const virtualAddress = (target) => {
      const parts = getPathParts(target);
      const base = parts.indexOf('driveC');
      if (base < 0) return '';
      const folders = parts.slice(base + 1).map(p => favorites.includes(p)
        ? p[0].toUpperCase() + p.slice(1) : p === 'profile' ? 'Administrator' : fs.name(p));
      return 'C:\\' + folders.join('\\');
    };
    function searchable(folder) {
      const seen = new Set();
      for (let p=folder; p; p=fs.parent(p)) {
        if (p === 'recycle' || p === 'shelf' || seen.has(p)) return false;
        seen.add(p);
      }
      return true;
    }
    const crumbPaths = getPathParts(path).slice(-3);
    const photo = (item) => {
      const [x,y] = item.frame;
      return '<svg class="sv-photo" aria-hidden="true" viewBox="' + x + ' ' + y + ' 158 98"><image width="1920" height="1080" href="assets/pictures.webp"/></svg>';
    };
    const fileIcon = (item, big = false) => {
      if (item.svAppId && window.SV09Icon) return '<span class="rw-arke-file-icon sv-link-icon">' + window.SV09Icon(item.svAppId,'apps') + '</span>';
      if (big && item.frame) return photo(item);
      if (big && item.preview) return '<img class="rw-arke-thumbnail" src="' + esc(item.preview) + '" alt="" draggable="false">';
      return '<span class="rw-arke-file-icon" data-kind="' + esc(item.icon) + '">' + arkeIcon(fs.pathOf(item) ? (item.icon === 'drive' ? 'thispc' : 'folder') : item.icon === 'image' ? 'pictures' : 'documents') + '</span>';
    };

    container.innerHTML = `
      <div class="rw-arke-pro${st.hidePlaces ? ' rw-arke-no-sidebar' : ''}" data-arke-path="${esc(path)}">
        <div class="rw-arke-header" data-sv-caption-tools>
          ${button('back', 'back', text('back'), history.index <= 0 ? 'disabled' : '')}
          ${button('forward', 'forward', text('forward'), history.index >= history.pages.length - 1 ? 'disabled' : '')}
          ${button('refresh', 'refresh', text('refresh'))}
          ${button('address-edit', 'edit', text('address'))}
          ${button('sidebar', 'tabs', text('sidebar'))}
          <label class="rw-arke-search">
            ${arkeIcon('search')}
            <input class="rw-arke-query" type="search" autocomplete="off" spellcheck="false" aria-label="${esc(searchLabel)}" placeholder="${esc(searchLabel)}" value="${esc(activeTab.query || '')}">
          </label>
        </div>
        <div class="rw-arke-columns">
          <aside class="rw-arke-nav ${st.showPlaces ? 'is-expanded' : ''}" aria-label="${esc(text('sidebar'))}">
            <div class="rw-arke-places">
              ${navButton('home','home')}
              <div class="rw-arke-favorites">
                <b>${arkeIcon('pin')}${esc(text('favorites'))}</b>
                <div class="rw-arke-tiles">${favorites.map((place) => navButton(place, place)).join('')}</div>
              </div>
              ${navButton('recycle','recycle')}
              ${navButton('shelf','shelf')}
              ${navButton('thispc','thispc')}
              <div class="rw-arke-pc-places">${navButton('profile','profile')}${navButton('driveC','thispc')}</div>
              ${navButton('network','network')}
            </div>
            <div class="rw-arke-tab-stack">
              <header><b>${arkeIcon('tabs')}${esc(text('tabs'))}</b><span>${st.tabs.length}</span>${button('new-tab','add',t.newTab)}${button('duplicate-tab','duplicate',text('duplicate'))}</header>
              <div class="rw-arke-tab-scroll">
                <div class="rw-arke-side-tab is-current${st.tabs.length > 1 ? ' is-stacked' : ''}">
                  <button type="button" data-action="all-tabs" aria-haspopup="true" aria-label="${esc(text('allTabs'))}"${targetAttr(path)}>${arkeIcon('folder')}<span>${esc(fs.name(path))}</span></button>
                  ${st.tabs.length > 1 ? button('close-tab','close',t.closeTab,'data-tab-id="' + esc(activeTab.id) + '"') : ''}
                </div>
                ${st.tabs.length > 1 ? button('all-tabs','down',text('allTabs'),'aria-haspopup="true"') : ''}
              </div>
            </div>
            <button type="button" data-action="settings" class="rw-arke-nav-item rw-arke-settings">${arkeIcon('settings')}<span>${esc(text('settings'))}</span></button>
          </aside>
          <section class="rw-arke-files">
            <header class="rw-arke-addressbar">
              ${button('go-up','up',t.toolbar.up,fs.parent(path) ? '' : 'disabled')}
              <nav class="rw-arke-address" aria-label="${esc(fs.name(path))}">
                ${crumbPaths.map((place, i) => `${i ? arkeIcon('chevron') : ''}${i === crumbPaths.length - 1
                  ? '<strong aria-current="location">' + esc(fs.name(place)) + '</strong>'
                  : '<button type="button" data-action="nav" data-path="' + esc(place) + '"' + targetAttr(place) + '>' + esc(fs.name(place)) + '</button>'}`).join('')}
                ${button('address-locations','down',text('places'),'aria-haspopup="true"')}
              </nav>
              <form class="rw-arke-address-form" hidden>
                <input type="text" aria-label="${esc(text('address'))}" autocomplete="off" spellcheck="false">
                <button type="submit" title="${esc(text('open'))}" aria-label="${esc(text('open'))}">${arkeIcon('forward')}</button>
              </form>
              ${button('new-folder','folderAdd',t.toolbar.newFolder,fs.writable(path) ? '' : 'disabled')}
              ${path === 'Contacts' && api.open ? button('import-contacts','import',text('importContacts')) : ''}
              ${button('more','more',text('options'),'aria-haspopup="true"')}
              <span class="rw-arke-view-switch">${button('view',cardView ? 'grid' : 'details',cardView ? text('details') : text('grid'))}${button('view-menu','down',text('layout'),'aria-haspopup="true"')}</span>
              ${button('inspector','info',t.toolbar.inspector,'aria-pressed="' + Boolean(st.inspectorOpen) + '"')}
            </header>
            <div class="rw-arke-items" tabindex="0" aria-label="${esc(fs.name(path))}"${targetAttr(path)}></div>
            <footer class="rw-arke-status"><span class="rw-arke-count"></span><span class="rw-arke-selection"></span><span class="rw-arke-drag-note" role="status"></span></footer>
            <aside class="rw-arke-properties" hidden></aside>
          </section>
        </div>
        <div class="rw-arke-menu" role="group" hidden></div>
        <div class="rw-arke-rename" hidden>
          <form class="rw-arke-rename-dialog" role="dialog" aria-label="${esc(text('rename'))}">
            <label class="rw-arke-rename-label" for="arke-rename-field">${esc(text('newName'))}</label>
            <input id="arke-rename-field" maxlength="180" required autocomplete="off" spellcheck="false">
            <div><button type="button" data-action="cancel-rename">${esc(text('cancel'))}</button><button type="submit">${esc(text('save'))}</button></div>
          </form>
        </div>
      </div>`;

    const root = container.querySelector('.rw-arke-pro');
    const region = root.querySelector('.rw-arke-items');
    const search = root.querySelector('.rw-arke-query');
    const inspector = root.querySelector('.rw-arke-properties');
    const count = root.querySelector('.rw-arke-count');
    const status = root.querySelector('.rw-arke-selection');
    const dragNote = root.querySelector('.rw-arke-drag-note');
    const menu = root.querySelector('.rw-arke-menu');
    const sidebar = root.querySelector('[data-action="sidebar"]');
    const renamePanel = root.querySelector('.rw-arke-rename');
    const renameField = renamePanel.querySelector('input');
    const addressForm = root.querySelector('.rw-arke-address-form');
    const addressField = addressForm.querySelector('input');
    let renameId;
    let pointerCleanup = null;
    const compact = () => root.clientWidth <= 530;
    const syncSidebar = () => sidebar.setAttribute('aria-expanded', String(compact() ? Boolean(st.showPlaces) : !st.hidePlaces));
    syncSidebar();
    // The same button controls the docked sidebar or the drawer, depending on width.
    root.addEventListener('focusin', syncSidebar);
    root.addEventListener('pointerover', syncSidebar);
    const typeLabel = (item) => t.types[item.typeKey] || strings[item.typeKey] || item.typeKey;
    const primary = () => fs.get(activeTab.selectedId);
    const clipboard = () => st.clipboard?.ids?.some((id) => fs.get(id));
    const tone = (item) => selected.has(item.id) ? ' is-selected' : '';
    const rerender = () => {
      pointerCleanup?.();
      renderArke(container, api);
    };
    const openPreview = (item) => {
      if (!item) return;
      const next = fs.pathOf(item);
      if (fs.has(next)) { navigate(next); return; }
      if (path !== 'recycle' && api.openVirtualItem?.(item)) return;
      if (isPaintImage(item) && api.openPaint) { api.openPaint(item); return; }
      st.arkeSettingsOpen = false;
      st.inspectorOpen = true;
      updateSelection();
    };

    function updateSelection() {
      const visible = new Set(items.map((item) => item.id));
      selected = new Set([...selected].filter((id) => visible.has(id)));
      activeTab.selectedIds = [...selected];
      if (!selected.has(activeTab.selectedId)) activeTab.selectedId = selected.values().next().value || null;
      activeTab.anchorId = anchor;
      region.querySelectorAll('[data-item-id]').forEach((row) => {
        const on = selected.has(row.dataset.itemId);
        row.classList.toggle('is-selected', on);
        row.setAttribute('aria-selected', String(on));
        row.tabIndex = on && row.dataset.itemId === activeTab.selectedId ? 0 : -1;
      });
      count.textContent = text('count', { count: items.length });
      status.textContent = selected.size ? text('selected', { count: selected.size }) + (selected.size === 1 ? ' · ' + (primary()?.size || '') : '') : '';
      root.querySelector('[data-action="inspector"]').setAttribute('aria-pressed', String(Boolean(st.inspectorOpen && !st.arkeSettingsOpen)));
      const item = primary();
      inspector.hidden = !st.inspectorOpen && !st.arkeSettingsOpen;
      if (st.arkeSettingsOpen) {
        inspector.innerHTML = '<div class="rw-arke-properties-head"><b>' + esc(text('settings')) + '</b>' + button('settings','close',text('close')) + '</div>'
          + '<div class="rw-arke-settings-options">' + viewNames.map(mode => '<button type="button" data-action="view-' + mode
            + '" aria-pressed="' + (view === mode) + '">' + arkeIcon(mode === 'list' ? 'details' : mode === 'photos' ? 'pictures' : mode)
            + esc(text(mode)) + '</button>').join('') + '</div>';
        return;
      }
      inspector.innerHTML = [
        '<div class="rw-arke-properties-head"><b>' + esc(t.toolbar.inspector) + '</b>' + button('inspector', 'close', text('close')) + '</div>',
        item ? '<b class="rw-arke-properties-name">' + esc(fs.itemName(item)) + '</b>' : '<p>' + esc(t.inspectorEmpty) + '</p>',
        item?.frame ? photo(item) : item?.preview ? '<img src="' + esc(item.preview) + '" alt="">' : '',
        item ? '<dl><dt>' + esc(t.columns.type) + '</dt><dd>' + esc(typeLabel(item)) + '</dd><dt>' + esc(t.columns.size) + '</dt><dd>' + esc(item.size) + '</dd></dl>' : '',
        item?.meta ? '<p>' + esc(item.meta) + '</p>' : ''
      ].join('');
    }

    function renderItems() {
      const query = (activeTab.query || '').trim().toLocaleLowerCase();
      if (atHome && !query) {
        items = [];
        const drive = fs.get('c_drive');
        const sizes = drive?.size.match(/^([\d.]+) GB\s*\/\s*([\d.]+) GB$/);
        const used = sizes ? Number(sizes[1]) : 0;
        const total = sizes ? Number(sizes[2]) : 0;
        const space = sizes ? text('driveSpace', { free: +(total - used).toFixed(1), total }) : drive?.size;
        region.innerHTML = '<div class="rw-arke-home"><section><h3>' + esc(text('favorites')) + '</h3><div class="rw-arke-home-tiles">'
          + favorites.map(place => navButton(place, place)).join('') + '</div></section><section><h3>' + esc(text('drives'))
          + '</h3><div class="rw-arke-home-drives">'
          + (drive ? '<button type="button" class="rw-arke-drive" data-action="nav" data-path="driveC"' + targetAttr('driveC') + '>'
            + arkeIcon('thispc') + '<span>' + esc(fs.itemName(drive)) + (total ? '<meter min="0" max="' + total + '" value="' + used
              + '" aria-label="' + esc(space) + '"></meter>' : '') + '<small>' + esc(space) + '</small></span></button>' : '')
          + '<div class="rw-arke-drive rw-arke-drive-absent">' + arkeIcon('thispc') + '<span>' + esc(text('optical')) + '<small>'
          + esc(text('noDisc')) + '</small></span></div></div></section></div>';
        updateSelection();
        return;
      }
      const entries = atHome ? Object.keys(st.fs).filter(searchable).flatMap(fs.list) : fs.list(path);
      const unique = atHome ? [...new Map(entries.map(item => [fs.pathOf(item) || item.id, item])).values()] : entries;
      items = unique.filter((item) => !query || fs.itemName(item).toLocaleLowerCase().includes(query));
      if (activeTab.sort) items.sort((a, b) => fs.itemName(a).localeCompare(fs.itemName(b), undefined, { numeric: true }) * activeTab.sort);
      const attrs = (item) => ' data-action="select-item" data-item-id="' + esc(item.id) + '"'
        + targetAttr(fs.pathOf(item)) + ' aria-selected="' + selected.has(item.id) + '" tabindex="-1"';
      if (!items.length) {
        const reason = query ? 'noResults' : path === 'network' ? 'noNetwork' : 'empty';
        region.innerHTML = '<div class="rw-arke-empty">' + arkeIcon(path === 'network' ? 'network' : 'folder') + '<span>' + esc(text(reason)) + '</span></div>';
      } else if (cardView) {
        region.innerHTML = '<div class="rw-arke-icon-grid' + (view === 'photos' ? ' rw-arke-photo-grid' : '') + '" role="listbox" aria-multiselectable="true">' + items.map((item) =>
          '<button type="button" role="option" class="rw-arke-card' + tone(item) + '"' + attrs(item) + '>'
            + fileIcon(item, true) + '<span>' + esc(fs.itemName(item)) + '</span></button>').join('') + '</div>';
      } else {
        region.innerHTML = '<table class="rw-arke-detail' + (view === 'list' ? ' rw-arke-list' : '') + '" role="grid" aria-multiselectable="true"><thead><tr>'
          + '<th scope="col"><button type="button" data-action="sort">' + esc(t.columns.name)
          + (activeTab.sort ? (activeTab.sort === 1 ? ' ↑' : ' ↓') : '') + '</button></th>'
          + (view === 'list' ? '' : '<th scope="col">' + esc(text('modified')) + '</th><th scope="col">'
            + esc(t.columns.type) + '</th><th scope="col">' + esc(t.columns.size) + '</th>') + '</tr></thead><tbody>'
          + items.map((item) => '<tr class="rw-arke-row' + tone(item) + '"' + attrs(item) + '><td>' + fileIcon(item)
            + '<span title="' + esc(fs.itemName(item)) + '">' + esc(fs.itemName(item)) + '</span></td>'
            + (view === 'list' ? '' : '<td>' + esc(item.modified || '—') + '</td><td>' + esc(typeLabel(item))
              + '</td><td>' + esc(item.size) + '</td>') + '</tr>').join('') + '</tbody></table>';
      }
      updateSelection();
      if (activeTab.selectedId && path === 'Programs') {
        const current = region.querySelector('[aria-selected="true"]');
        if (current) requestAnimationFrame(() => {
          if (current.isConnected) region.scrollTop = Math.max(0, current.getBoundingClientRect().top - region.getBoundingClientRect().top + region.scrollTop - region.clientHeight / 2);
        });
      }
    }

    function navigate(next, record = true) {
      if (!fs.has(next)) return;
      if (record && next !== path) {
        history.pages.splice(history.index + 1, Infinity, next);
        history.index = history.pages.length - 1;
      }
      activeTab.path = next;
      activeTab.query = '';
      activeTab.selectedId = activeTab.anchorId = null;
      activeTab.selectedIds = [];
      st.showPlaces = false;
      rerender();
      container.querySelector('.rw-arke-items').focus({ preventScroll: true });
    }

    function showSelection(id, modifier = {}) {
      if (modifier.shiftKey && anchor) {
        const first = items.findIndex((item) => item.id === anchor);
        const last = items.findIndex((item) => item.id === id);
        const from = first < 0 ? last : first;
        const range = items.slice(Math.min(from, last), Math.max(from, last) + 1).map((item) => item.id);
        selected = new Set(modifier.ctrlKey || modifier.metaKey ? [...selected, ...range] : range);
      } else if (modifier.ctrlKey || modifier.metaKey) {
        if (selected.has(id)) selected.delete(id);
        else selected.add(id);
        anchor = id;
      } else {
        selected = new Set([id]);
        anchor = id;
      }
      activeTab.selectedId = id;
      updateSelection();
    }

    function dismissMenu(returnFocus = false) {
      menu.hidden = true;
      menuReturn?.removeAttribute('aria-expanded');
      if (returnFocus) (menuReturn?.isConnected ? menuReturn : region).focus({ preventScroll: true });
    }
    function displayMenu(actions, clientX, clientY, returnTo) {
      menuReturn = returnTo;
      if (returnTo?.hasAttribute('aria-haspopup')) returnTo.setAttribute('aria-expanded', 'true');
      menu.innerHTML = actions.map(([id, label, shortcut, value, checked]) => '<button type="button" data-action="' + id
        + '"' + (value ? ' data-value="' + esc(value) + '"' : '') + (checked == null ? '' : ' aria-pressed="' + checked + '"')
        + '><span>' + esc(label) + '</span>' + (shortcut ? '<kbd>' + esc(shortcut) + '</kbd>' : '') + '</button>').join('');
      menu.hidden = false;
      const rect = root.getBoundingClientRect();
      const x = (clientX - rect.left) * root.clientWidth / (rect.width || 1);
      const y = (clientY - rect.top) * root.clientHeight / (rect.height || 1);
      menu.style.left = Math.max(4, Math.min(x, root.clientWidth - menu.offsetWidth - 4)) + 'px';
      menu.style.top = Math.max(4, Math.min(y, root.clientHeight - menu.offsetHeight - 4)) + 'px';
      menu.querySelector('button')?.focus({ preventScroll: true });
    }
    function showMenu(clientX, clientY, item, returnTo) {
      if (item && !selected.has(item.id)) showSelection(item.id);
      menuAnchor = item;
      const actions = [];
      if (item) {
        actions.push(['open', text('open')]);
        if (path === 'recycle') actions.push(['restore', text('restore')]);
        else if (!item.fixed && fs.writable(path)) {
          actions.push(['cut', text('cut'), 'Ctrl+X'], ['copy', text('copy'), 'Ctrl+C']);
          if (path !== 'desktop') actions.push(['send-desktop', text('copyDesktop')]);
          if (selected.size === 1) actions.push(['rename', text('rename'), 'F2']);
          actions.push(['remove', text('remove'), 'Del']);
        }
      } else {
        if (fs.writable(path)) {
          actions.push(['new-folder', t.toolbar.newFolder]);
          if (clipboard()) actions.push(['paste', text('paste'), 'Ctrl+V']);
        }
        actions.push(['refresh', text('refresh')], ['view', cardView ? text('details') : text('grid')]);
        if (returnTo?.dataset.action === 'more') actions.push(['sort-asc', text('sortAsc')], ['sort-desc', text('sortDesc')]);
      }
      displayMenu(actions, clientX, clientY, returnTo);
    }
    function editAddress() {
      addressForm.hidden = false;
      root.querySelector('.rw-arke-address').hidden = true;
      addressField.value = virtualAddress(path) || displayAddress(path);
      addressField.setCustomValidity('');
      addressField.focus();
      addressField.select();
    }
    function closeAddress(returnFocus = true) {
      addressForm.hidden = true;
      root.querySelector('.rw-arke-address').hidden = false;
      if (returnFocus) root.querySelector('[data-action="address-edit"]').focus({ preventScroll: true });
    }
    function startRename() {
      const item = selected.size === 1 ? primary() : null;
      if (!item || item.fixed || !fs.writable(path)) return;
      renameId = item.id;
      renameField.value = fs.itemName(item);
      renamePanel.hidden = false;
      renameField.focus();
      const dot = renameField.value.lastIndexOf('.');
      renameField.setSelectionRange(0, !item.path && dot > 0 ? dot : renameField.value.length);
    }
    function closeRename() {
      renamePanel.hidden = true;
      region.focus({ preventScroll: true });
    }
    function handleAction(action, control) {
      switch (action) {
        case 'back':
        case 'forward': {
          const next = history.index + (action === 'back' ? -1 : 1);
          if (!history.pages[next]) return;
          history.index = next;
          navigate(history.pages[next], false);
          return;
        }
        case 'refresh': renderItems(); return;
        case 'nav': navigate(control.dataset.path || control.dataset.value); return;
        case 'go-up': navigate(fs.parent(path)); return;
        case 'address-edit': editAddress(); return;
        case 'import-contacts': api.open?.('wabmig'); return;
        case 'sidebar':
          if (compact()) st.showPlaces = !st.showPlaces;
          else st.hidePlaces = !st.hidePlaces;
          rerender();
          container.querySelector('[data-action="sidebar"]').focus({ preventScroll: true });
          return;
        case 'settings':
          st.arkeSettingsOpen = !st.arkeSettingsOpen;
          st.showPlaces = false;
          root.querySelector('.rw-arke-nav').classList.remove('is-expanded');
          syncSidebar();
          updateSelection();
          return;
        case 'inspector':
          st.inspectorOpen = st.arkeSettingsOpen || !st.inspectorOpen;
          st.arkeSettingsOpen = false;
          updateSelection();
          return;
        case 'view-grid': case 'view-details': case 'view-list': case 'view-photos': case 'view':
          activeTab.view = action === 'view' ? (cardView ? 'details' : 'grid') : action.slice(5);
          rerender();
          container.querySelector('[data-action="view"]').focus({ preventScroll: true });
          return;
        case 'sort': activeTab.sort = activeTab.sort === 1 ? -1 : 1; renderItems(); return;
        case 'sort-asc': case 'sort-desc':
          activeTab.sort = action === 'sort-asc' ? 1 : -1;
          renderItems();
          root.querySelector('[data-action="more"]').focus({ preventScroll: true });
          return;
        case 'switch-tab':
          st.activeTabId = control.dataset.tabId || control.dataset.value;
          rerender();
          container.querySelector('.rw-arke-items').focus({ preventScroll: true });
          return;
        case 'close-tab': {
          if (st.tabs.length < 2) return;
          const idx = st.tabs.findIndex((tab) => tab.id === control.dataset.tabId);
          if (idx < 0) return;
          const [closed] = st.tabs.splice(idx, 1);
          if (st.activeTabId === closed.id) st.activeTabId = st.tabs[Math.max(0, idx - 1)].id;
          rerender();
          return;
        }
        case 'new-tab': case 'duplicate-tab': {
          const id = 'tab-' + st.nextTabSeq++;
          st.tabs.push(action === 'duplicate-tab' ? { id, path, view, sort: activeTab.sort, query: activeTab.query }
            : { id, path: 'profile', selectedId: null });
          st.activeTabId = id;
          rerender();
          container.querySelector('.rw-arke-items').focus({ preventScroll: true });
          return;
        }
        case 'new-folder': {
          const folder = fs.mkdir(path);
          if (folder) {
            activeTab.query = '';
            activeTab.selectedId = activeTab.anchorId = folder.id;
            activeTab.selectedIds = [folder.id];
            rerender();
          }
          return;
        }
        case 'open': openPreview(menuAnchor || primary()); return;
        case 'rename': startRename(); return;
        case 'cancel-rename': closeRename(); return;
        case 'remove': fs.remove([...selected]); return;
        case 'restore': fs.restore([...selected]); return;
        case 'send-desktop': fs.move([...selected], 'desktop', true); return;
        case 'cut':
        case 'copy':
          if (selected.size && path !== 'recycle' && [...selected].some((id) => !fs.get(id)?.fixed)) {
            st.clipboard = { ids: [...selected], move: action === 'cut' };
            api.toast(text(action === 'cut' ? 'clipboardMove' : 'clipboardCopy'));
          }
          return;
        case 'paste':
          if (clipboard() && fs.writable(path) && fs.move(st.clipboard.ids, path, !st.clipboard.move) && st.clipboard.move) st.clipboard = null;
          return;
      }
    }

    root.addEventListener('click', (event) => {
      if (suppressClick) { event.preventDefault(); return; }
      const control = event.target.closest('[data-action]');
      const action = control?.dataset.action;
      if (['more', 'view-menu', 'all-tabs', 'address-locations'].includes(action)) {
        if (!menu.hidden && menuReturn === control) { dismissMenu(true); return; }
        dismissMenu();
        const rect = control.getBoundingClientRect();
        const x = rect.left, y = rect.bottom + 3;
        if (action === 'more') showMenu(x, y, null, control);
        else if (action === 'view-menu') displayMenu(viewNames.map(mode => ['view-' + mode, text(mode), '', '', mode === view]), x, y, control);
        else if (action === 'all-tabs') displayMenu(st.tabs.map(tab => ['switch-tab', fs.name(tab.path), '', tab.id, tab === activeTab]), x, y, control);
        else {
          const options = [...new Set([...getPathParts(path), ...history.pages.slice().reverse(), ...favorites, 'thispc'])];
          displayMenu(options.map(location => ['nav', fs.name(location), '', location, location === path]), x, y, control);
        }
        return;
      }
      dismissMenu();
      if (!control) {
        if (region.contains(event.target) && !event.ctrlKey && !event.shiftKey && !event.metaKey) {
          selected.clear();
          updateSelection();
        }
        return;
      }
      if (control.dataset.itemId) {
        showSelection(control.dataset.itemId, event);
        control.focus({ preventScroll: true });
        if (event.pointerType === 'touch') openPreview(fs.get(control.dataset.itemId));
      } else handleAction(control.dataset.action, control);
    });
    root.addEventListener('dblclick', (event) => {
      const item = event.target.closest('[data-item-id]');
      if (item && performance.now() >= suppressDoubleClickUntil && !event.ctrlKey && !event.shiftKey && !event.metaKey) openPreview(fs.get(item.dataset.itemId));
    });
    root.addEventListener('contextmenu', (event) => {
      if (!region.contains(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      const row = event.target.closest('[data-item-id]');
      const rect = (row || region).getBoundingClientRect();
      showMenu(event.clientX || rect.left + 12, event.clientY || rect.top + 12, row && fs.get(row.dataset.itemId), row || region);
    });
    renamePanel.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      if (fs.rename(renameId, renameField.value)) closeRename();
      else renameField.focus();
    });
    addressForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const normalize = (value) => value.trim().replace(/\s*[\\/]\s*/g, '/').replace(/\/$/, '').toLocaleLowerCase();
      const value = normalize(addressField.value);
      const paths = Object.keys(st.fs).filter(fs.has);
      // Favorites previously displayed paths under Home / Administrator.
      const favorite = location => {
        const chain = getPathParts(location);
        const index = chain.indexOf('profile');
        return index < 0 ? '' : ['home', ...chain.slice(index)].map(fs.name).join(' / ');
      };
      const exact = value && paths.find(location => value === normalize(displayAddress(location))
        || value === normalize(location) || value === normalize(virtualAddress(location))
        || value === normalize(favorite(location)));
      const named = paths.filter(location => value === normalize(fs.name(location)));
      const sourceAlias = value === 'source/arke'
        || value === normalize([fs.name('home'), fs.name('thispc'), 'source/Arke'].join('/'));
      const next = exact || (sourceAlias ? 'source' : value === 'c:' ? 'driveC' : named.length === 1 ? named[0] : null);
      if (next) navigate(next);
      else { addressField.setCustomValidity(text('badAddress')); addressField.reportValidity(); }
    });
    addressField.addEventListener('input', () => addressField.setCustomValidity(''));
    addressForm.addEventListener('focusout', (event) => {
      if (!addressForm.hidden && !addressForm.contains(event.relatedTarget)) closeAddress(false);
    });
    root.addEventListener('keydown', (event) => {
      if (event.isComposing) return;
      const key = event.key.toLowerCase();
      const command = event.ctrlKey || event.metaKey;
      if (!addressForm.hidden && key === 'escape') {
        event.preventDefault();
        event.stopPropagation();
        closeAddress();
        return;
      }
      if (key === 'escape' && (!menu.hidden || !renamePanel.hidden)) {
        event.preventDefault();
        event.stopPropagation();
        if (!renamePanel.hidden) closeRename();
        else dismissMenu(true);
        return;
      }
      if ((key === 'arrowdown' || key === 'arrowup') && menu.contains(event.target)) {
        event.preventDefault();
        const controls = [...menu.querySelectorAll('button')];
        const next = controls.indexOf(event.target) + (key === 'arrowdown' ? 1 : -1);
        controls[(next + controls.length) % controls.length]?.focus();
        return;
      }
      if ((command && key === 'l') || key === 'f4') {
        event.preventDefault();
        event.stopPropagation();
        editAddress();
        return;
      }
      if (command && key === 't' && !event.target.closest('input,textarea')) {
        event.preventDefault();
        event.stopPropagation();
        handleAction('new-tab');
        return;
      }
      if (command && key === 'f') {
        event.preventDefault();
        event.stopPropagation();
        search.focus();
        search.select();
        return;
      }
      if (event.target.closest('input,textarea') || !region.contains(event.target)) return;
      if (key === 'enter' && event.target.closest('button:not([data-item-id]),a[href]')) return;
      if (event.ctrlKey || event.metaKey) {
        const action = { x: 'cut', c: 'copy', v: 'paste' }[key];
        if (action) {
          event.preventDefault();
          event.stopPropagation();
          handleAction(action);
        } else if (key === 'a') {
          event.preventDefault();
          selected = new Set(items.map((item) => item.id));
          updateSelection();
        }
        return;
      }
      if (key === 'f2' || key === 'delete' || key === 'enter') {
        event.preventDefault();
        event.stopPropagation();
        if (key === 'f2') startRename();
        else if (key === 'delete') { if (selected.size && path !== 'recycle') fs.remove([...selected]); }
        else openPreview(fs.get(event.target.dataset.itemId) || primary());
        return;
      }
      if (key === 'arrowdown' || key === 'arrowup') {
        event.preventDefault();
        const pos = items.findIndex((item) => item.id === event.target.dataset.itemId);
        const next = Math.min(items.length - 1, Math.max(0, pos + (key === 'arrowdown' ? 1 : -1)));
        const row = [...region.querySelectorAll('[data-item-id]')][next];
        if (row) {
          showSelection(row.dataset.itemId, event);
          row.focus();
        }
      }
    });
    search.addEventListener('input', () => {
      activeTab.query = search.value;
      renderItems();
    });
    menu.addEventListener('focusout', (event) => {
      if (!menu.contains(event.relatedTarget)) dismissMenu();
    });
    root.addEventListener('pointerdown', (event) => {
      if (!menu.hidden && event.target.closest('button') === menuReturn) event.preventDefault();
      if (event.button !== 0 || event.pointerType !== 'mouse' || pointerCleanup) return;
      const row = event.target.closest('[data-item-id]');
      const item = row && fs.get(row.dataset.itemId);
      if (!item || item.fixed || (!fs.writable(path) && path !== 'recycle')) return;
      const at = { x: event.clientX, y: event.clientY };
      const id = event.pointerId;
      row.setPointerCapture(id);
      let target;
      let destination;
      let ghost;
      const clearTarget = () => { target?.classList.remove('rw-arke-drop-target'); target = null; };
      const copyDrop = (pointer) => pointer.ctrlKey || pointer.metaKey || (destination === 'desktop' && path !== 'desktop' && !pointer.shiftKey);
      const movePointer = (pointer) => {
        if (pointer.pointerId !== id) return;
        if (!drag && Math.hypot(pointer.clientX - at.x, pointer.clientY - at.y) < 5) return;
        if (!drag) {
          // During a drag, modifiers choose the drop action. Only a click extends the selection.
          if (!selected.has(item.id)) showSelection(item.id);
          drag = [...selected].filter((fileId) => !fs.get(fileId)?.fixed);
          row.classList.add('rw-arke-dragging');
        }
        pointer.preventDefault();
        const under = document.elementFromPoint(pointer.clientX, pointer.clientY);
        const stage = root.closest('.rw-desktop-stage');
        if (stage && typeof stage.getBoundingClientRect === 'function') {
          const frame = stage.getBoundingClientRect();
          if (!ghost) {
            ghost = document.createElement('span');
            ghost.className = 'ark-floating';
            ghost.setAttribute('aria-hidden', 'true');
            ghost.textContent = drag.length === 1 ? fs.itemName(item) : text('selected', {count:drag.length});
            stage.appendChild(ghost);
          }
          ghost.style.left = Math.max(2,Math.min(frame.width-ghost.offsetWidth-5,pointer.clientX-frame.left+17))+'px';
          ghost.style.top = Math.max(2,Math.min(frame.height-ghost.offsetHeight-4,pointer.clientY-frame.top+16))+'px';
        }
        const area = under?.closest('.rw-win, .rw-desk-icon, .rw-desktop-stage');
        const candidate = under?.closest('[data-file-dest]');
        const emptyDesktop = under === area || under?.classList.contains('rw-desktop-icons');
        const validArea = area && (!area.classList.contains('rw-desktop-stage') || emptyDesktop);
        const dest = candidate && validArea && area.contains(candidate) && root.closest('.rw-os-root')?.contains(candidate)
          ? candidate : null;
        const blocked = under?.closest('.rw-ws-preview,.rw-ws-overview,.rw-start-popover,.rw-context-menu,.rw-taskbar');
        const next = dest?.dataset.fileDest;
        const sourceFolder = dest?.closest('[data-item-id]')?.dataset.itemId;
        const usable = dest && !blocked && fs.accepts(next) && !drag.includes(sourceFolder)
          && (next !== path || pointer.ctrlKey || pointer.metaKey);
        if (target !== dest || !usable) clearTarget();
        if (usable) {
          target = dest;
          destination = next;
          target.classList.add('rw-arke-drop-target');
          dragNote.textContent = next === 'recycle' ? text('dropRecycle') : text(copyDrop(pointer) ? 'dropCopy' : 'dropMove', { place: fs.name(next) });
        } else {
          destination = null;
          dragNote.textContent = text('selected', { count: drag.length });
        }
      };
      function finish(pointer, drop = false) {
        if (pointer && pointer.pointerId !== id) return;
        const dest = drop && destination;
        const payload = drag;
        const shouldCopy = Boolean(dest && copyDrop(pointer));
        pointerCleanup = null;
        if (container._cancelArkeDrag === cancel) container._cancelArkeDrag = null;
        drag = null;
        clearTarget();
        dragNote.textContent = '';
        ghost?.remove();
        row.classList.remove('rw-arke-dragging');
        row.removeEventListener('pointermove', movePointer);
        row.removeEventListener('pointerup', release);
        row.removeEventListener('pointercancel', cancel);
        row.removeEventListener('lostpointercapture', cancel);
        window.removeEventListener('blur', cancel);
        if (row.hasPointerCapture(id)) row.releasePointerCapture(id);
        if (payload) {
          suppressClick = true;
          suppressDoubleClickUntil = performance.now() + 350;
          setTimeout(() => { suppressClick = false; }, 0);
          if (dest === 'desktop' && api.atDesktopPoint && pointer) {
            api.atDesktopPoint(pointer, () => fs.move(payload, dest, shouldCopy));
          } else if (dest) fs.move(payload, dest, shouldCopy);
        }
      }
      const release = (pointer) => { if (drag) movePointer(pointer); finish(pointer, true); };
      const cancel = () => finish(null);
      pointerCleanup = cancel;
      container._cancelArkeDrag = cancel;
      row.addEventListener('pointermove', movePointer);
      row.addEventListener('pointerup', release);
      row.addEventListener('pointercancel', cancel);
      row.addEventListener('lostpointercapture', cancel);
      window.addEventListener('blur', cancel);
    });

    renderItems();
    container.dispatchEvent(new CustomEvent('rw-arke-location', {
      bubbles: true,
      detail: { path, name: fs.name(path) }
    }));
  }

  /* -------------------------------------------------------------
     2. Argus Task Manager
     ------------------------------------------------------------- */
  function drawSparkline(canvas, values, strokeColor, fillColor) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(180, canvas.clientWidth || 260);
    const h = Math.max(70, canvas.clientHeight || 86);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let y = 16; y < h; y += 18) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const maxVal = Math.max(100, ...values);
    const step = w / Math.max(1, values.length - 1);
    ctx.beginPath();
    values.forEach((v, idx) => {
      const x = idx * step;
      const y = h - 6 - (Math.min(maxVal, Math.max(0, v)) / maxVal) * (h - 14);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = fillColor;
    ctx.fill();
    ctx.restore();
  }

  function renderArgusRows(tbody, t, st, isRecovering) {
    if (!tbody) return;
    const q = st.query.trim().toLowerCase();
    const filtered = st.processes.filter((p) => {
      if (!q) return true;
      const localized = (t.processNames[p.id] || '').toLowerCase();
      return (
        p.exe.toLowerCase().includes(q) ||
        localized.includes(q) ||
        p.zh.includes(q) ||
        p.en.includes(q)
      );
    });
    tbody.innerHTML = filtered.map((p) => `
      <tr class="${p.pid === st.selectedPid ? 'is-selected' : ''}" data-action="select-proc" data-pid="${p.pid}">
        <td>
          <div class="rw-proc-main">${esc(t.processNames[p.id] || p.exe)}</div>
          <div class="rw-proc-sub rw-mono">${esc(p.exe)}</div>
        </td>
        <td class="rw-mono">${p.pid}</td>
        <td class="rw-mono" data-metric-cpu="${p.pid}">${p.cpu.toFixed(1)}%</td>
        <td class="rw-mono" data-metric-mem="${p.pid}">${p.mem} MB</td>
        <td class="rw-col-hide-sm">
          ${p.killable
            ? `<button type="button" class="rw-btn-xs is-danger" data-action="end-pid" data-pid="${p.pid}" ${isRecovering ? 'disabled' : ''}>${esc(t.endTask)}</button>`
            : `<span class="rw-muted">Win32 / System</span>`}
        </td>
      </tr>
    `).join('');
  }

  function renderArgus(container, api) {
    const t = api.t().apps.argus;
    const st = api.state.argus;
    const isRecovering = api.getShellStatus() === 'recovering';

    container.innerHTML = `
      <div class="rw-argus">
        <div class="rw-argus-tabs" role="tablist">
          <button type="button" class="rw-argus-tab ${st.activeTab === 'processes' ? 'is-active' : ''}" data-action="tab" data-tab="processes">${esc(t.tabs.processes)}</button>
          <button type="button" class="rw-argus-tab ${st.activeTab === 'performance' ? 'is-active' : ''}" data-action="tab" data-tab="performance">${esc(t.tabs.performance)}</button>
          <button type="button" class="rw-argus-tab ${st.activeTab === 'startup' ? 'is-active' : ''}" data-action="tab" data-tab="startup">${esc(t.tabs.startup)}</button>
          <span class="rw-sim-badge rw-argus-sim">${esc(t.simBadge)}</span>
        </div>

        ${st.activeTab === 'processes' ? `
          <div class="rw-argus-bar">
            <input type="search" class="rw-input rw-argus-search" data-role="proc-search" value="${esc(st.query)}" placeholder="${esc(t.searchPlaceholder)}" />
            <button type="button" class="rw-btn-sm is-danger" data-action="end-task" ${isRecovering ? 'disabled' : ''}>${esc(isRecovering ? t.recoveringHint : t.endTask)}</button>
          </div>
          <div class="rw-argus-scroll">
            <table class="rw-table">
              <thead>
                <tr>
                  <th>${esc(t.cols.name)}</th>
                  <th>${esc(t.cols.pid)}</th>
                  <th>${esc(t.cols.cpu)}</th>
                  <th>${esc(t.cols.mem)}</th>
                  <th class="rw-col-hide-sm">${esc(t.cols.role)}</th>
                </tr>
              </thead>
              <tbody data-role="proc-tbody"></tbody>
            </table>
          </div>
        ` : ''}

        ${st.activeTab === 'performance' ? `
          <div class="rw-perf-grid">
            <div class="rw-perf-card">
              <div class="rw-perf-head"><span>${esc(t.perf.cpuTitle)}</span><b class="rw-mono" data-perf="cpu">${st.history.cpu[st.history.cpu.length - 1]}%</b></div>
              <div class="rw-perf-sub">${esc(t.perf.utilization)}</div>
              <canvas class="rw-spark" data-spark="cpu" width="300" height="90"></canvas>
            </div>
            <div class="rw-perf-card">
              <div class="rw-perf-head"><span>${esc(t.perf.memTitle)}</span><b class="rw-mono" data-perf="mem">${(st.history.mem[st.history.mem.length - 1] * 0.04).toFixed(1)} GB</b></div>
              <div class="rw-perf-sub">${esc(t.perf.committed)}</div>
              <canvas class="rw-spark" data-spark="mem" width="300" height="90"></canvas>
            </div>
            <div class="rw-perf-card">
              <div class="rw-perf-head"><span>${esc(t.perf.gpuTitle)}</span><b class="rw-mono" data-perf="gpu">${st.history.gpu[st.history.gpu.length - 1].toFixed(1)} ms</b></div>
              <div class="rw-perf-sub">${esc(t.perf.frameTime)} · ${esc(t.perf.nominal)}</div>
              <canvas class="rw-spark" data-spark="gpu" width="300" height="90"></canvas>
            </div>
          </div>
        ` : ''}

        ${st.activeTab === 'startup' ? `
          <div class="rw-argus-scroll">
            <table class="rw-table">
              <thead>
                <tr>
                  <th>${esc(t.startupCols.name)}</th>
                  <th class="rw-col-hide-sm">${esc(t.startupCols.publisher)}</th>
                  <th>${esc(t.startupCols.status)}</th>
                </tr>
              </thead>
              <tbody>
                ${st.startup.map((item) => `
                  <tr>
                    <td><b>${esc(item.name)}</b></td>
                    <td class="rw-col-hide-sm rw-muted">${esc(item.publisher)}</td>
                    <td>
                      <button type="button" class="rw-switch ${item.enabled ? 'is-on' : ''}" role="switch" aria-checked="${item.enabled}" data-action="toggle-startup" data-id="${esc(item.id)}">
                        <span>${esc(item.enabled ? t.startupEnabled : t.startupDisabled)}</span>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
      </div>
    `;

    if (st.activeTab === 'processes') {
      renderArgusRows(container.querySelector('[data-role="proc-tbody"]'), t, st, isRecovering);
    }

    if (st.activeTab === 'performance') {
      drawSparkline(container.querySelector('[data-spark="cpu"]'), st.history.cpu, '#b1a4ff', 'rgba(177,164,255,0.16)');
      drawSparkline(container.querySelector('[data-spark="mem"]'), st.history.mem, '#9fc6e9', 'rgba(159,198,233,0.14)');
      drawSparkline(container.querySelector('[data-spark="gpu"]'), st.history.gpu, '#d6b279', 'rgba(214,178,121,0.15)');
    }

    const searchInput = container.querySelector('[data-role="proc-search"]');
    if (searchInput) {
      searchInput.oninput = (ev) => {
        st.query = ev.target.value;
        renderArgusRows(container.querySelector('[data-role="proc-tbody"]'), t, st, api.getShellStatus() === 'recovering');
      };
    }

    container.onclick = (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;

      if (action === 'tab') {
        st.activeTab = btn.dataset.tab;
        renderArgus(container, api);
      } else if (action === 'select-proc') {
        st.selectedPid = Number(btn.dataset.pid);
        renderArgus(container, api);
      } else if (action === 'end-task' || action === 'end-pid') {
        const pid = action === 'end-pid' ? Number(btn.dataset.pid) : st.selectedPid;
        const proc = st.processes.find((x) => x.pid === pid);
        if (!proc) return;
        if (proc.killable) {
          api.triggerRecovery();
        } else {
          api.toast(t.endTaskBlocked);
        }
      } else if (action === 'toggle-startup') {
        const item = st.startup.find((x) => x.id === btn.dataset.id);
        if (item) {
          item.enabled = !item.enabled;
          renderArgus(container, api);
        }
      }
    };
  }

  function tickArgus(container, api) {
    const st = api.state.argus;
    st.processes.forEach((p) => {
      const delta = (Math.random() - 0.48) * 0.4;
      p.cpu = Math.max(0.1, Math.min(18.5, Number((p.cpu + delta).toFixed(1))));
      const cpuCell = container.querySelector(`[data-metric-cpu="${p.pid}"]`);
      if (cpuCell) cpuCell.textContent = `${p.cpu.toFixed(1)}%`;
    });

    const lastCpu = st.history.cpu[st.history.cpu.length - 1];
    const nextCpu = Math.max(4, Math.min(68, Math.round(lastCpu + (Math.random() - 0.5) * 8)));
    st.history.cpu.push(nextCpu);
    if (st.history.cpu.length > 32) st.history.cpu.shift();

    const lastMem = st.history.mem[st.history.mem.length - 1];
    const nextMem = Math.max(36, Math.min(64, Math.round(lastMem + (Math.random() - 0.5) * 2)));
    st.history.mem.push(nextMem);
    if (st.history.mem.length > 32) st.history.mem.shift();

    const lastGpu = st.history.gpu[st.history.gpu.length - 1];
    const nextGpu = Math.max(4.2, Math.min(14.8, Number((lastGpu + (Math.random() - 0.5) * 1.8).toFixed(1))));
    st.history.gpu.push(nextGpu);
    if (st.history.gpu.length > 32) st.history.gpu.shift();

    if (st.activeTab === 'performance') {
      const cpuLbl = container.querySelector('[data-perf="cpu"]');
      const memLbl = container.querySelector('[data-perf="mem"]');
      const gpuLbl = container.querySelector('[data-perf="gpu"]');
      if (cpuLbl) cpuLbl.textContent = `${nextCpu}%`;
      if (memLbl) memLbl.textContent = `${(nextMem * 0.04).toFixed(1)} GB`;
      if (gpuLbl) gpuLbl.textContent = `${nextGpu.toFixed(1)} ms`;
      drawSparkline(container.querySelector('[data-spark="cpu"]'), st.history.cpu, '#b1a4ff', 'rgba(177,164,255,0.16)');
      drawSparkline(container.querySelector('[data-spark="mem"]'), st.history.mem, '#9fc6e9', 'rgba(159,198,233,0.14)');
      drawSparkline(container.querySelector('[data-spark="gpu"]'), st.history.gpu, '#d6b279', 'rgba(214,178,121,0.15)');
    }
  }

  /* -------------------------------------------------------------
     3. PowerShell 7 Terminal
     ------------------------------------------------------------- */
  function execTerminalCommand(raw, api) {
    const t = api.t().apps.terminal;
    const st = api.state.terminal;
    const cmd = raw.trim();
    if (!cmd) return;

    st.cmdHistory.push(cmd);
    st.historyIndex = st.cmdHistory.length;
    st.lines.push({ kind: 'cmd', text: `${t.prompt} ${cmd}` });

    const norm = cmd.toLowerCase().replace(/\s+/g, ' ');

    if (norm === 'clear' || norm === 'cls') {
      st.lines = [];
      return;
    }

    if (norm === 'help' || norm === '?') {
      st.lines.push({ kind: 'out', text: t.helpText });
      return;
    }

    if (norm === 'ver' || norm === 'sysinfo') {
      st.lines.push({
        kind: 'ok',
        text: 'Windows 11 IoT Enterprise 29716.1001 x64 (SV09 · Arke 0.14.1+12 + Argus 0.9.2)\nKernel: NT 10.0.29716.1001 · Shell: Arke GPUI · Recovery: ShellAppRuntime.exe'
      });
      return;
    }

    if (norm === 'dir' || norm === 'ls') {
      st.lines.push({
        kind: 'out',
        text: [
          'Mode                 LastWriteTime         Length Name',
          '----                 -------------         ------ ----',
          'd-----        2026-12-26     09:12                Arke',
          'd-----        2026-12-26     09:12                Argus',
          'd-----        2026-12-26     09:12                Image',
          'd-----        2026-12-26     09:12                tools',
          '-a----        2026-12-26     09:12           2048 BUILD.md',
          '-a----        2026-12-26     09:12           4180 UPSTREAM.md'
        ].join('\n')
      });
      return;
    }

    if (norm === 'sv09-selfcheck') {
      const fwText = api.state.security.firewallOn ? t.fwStateOn : t.fwStateOff;
      st.lines.push({ kind: 'ok', text: t.selfcheckOut.replace('{fw}', fwText) });
      return;
    }

    if (/^netsh\s+advfirewall\s+set\s+allprofiles\s+state\s+(on|off)$/.test(norm)) {
      const turnOn = norm.endsWith('on');
      api.setFirewall(turnOn);
      st.lines.push({ kind: turnOn ? 'ok' : 'warn', text: turnOn ? t.firewallOnOut : t.firewallOffOut });
      return;
    }

    if (/^taskkill\b/.test(norm) && /explorer\.exe/.test(norm)) {
      st.lines.push({ kind: 'warn', text: t.taskkillOut });
      api.triggerRecovery();
      return;
    }

    const buildMatch = norm.match(/^\.?\\?tools\\?build-sv09\.ps1\s+-program\s+(arke|argus|forwarders)$/);
    if (buildMatch) {
      const prog = buildMatch[1];
      const details = {
        arke: {
          bin: 'explorer.exe',
          size: '53.96 MB',
          sha: '8d9c4b21f0a619e8e13a73b4498a22f6f41e80b3e7f12894d2e4c9a1b0f31e24'
        },
        argus: {
          bin: 'Taskmgr.exe',
          size: '47.57 MB',
          sha: '3a7e19c4b820d174a51f90c3b6a472e19c28f7b0d6e4a1c3f8b2e5d9a0c71f11'
        },
        forwarders: {
          bin: 'rex-ext-host.exe + DLL forwarders',
          size: '584 KB',
          sha: '6f2a90e3c148b70d2e84a9f15c7d3b628a40e1f9b7c2d5a8e3f6b1c9d0e42a88'
        }
      }[prog];
      st.lines.push({
        kind: 'ok',
        text: [
          `[Build-SV09 · ${t.simBadge}] Target: ${prog.toUpperCase()} (x86_64-pc-windows-msvc --release)`,
          `   Compiling s2c_${prog} v0.14.1 (E:\\s2c\\source\\${prog})`,
          `   Linking ${details.bin} (${details.size})`,
          `[OK] SHA-256: ${details.sha}`,
          '[INFO] Simulated build output in build\\out\\ (host system untouched).'
        ].join('\n')
      });
      return;
    }

    st.lines.push({ kind: 'err', text: t.unknownCmd.replace('{cmd}', cmd) });
  }

  function renderTerminal(container, api) {
    const t = api.t().apps.terminal;
    const st = api.state.terminal;
    if (!st.initialized) {
      st.initialized = true;
      st.lines.push({ kind: 'info', text: t.banner });
    }

    const quickCmds = [
      'help',
      'ver',
      'netsh advfirewall set allprofiles state on',
      'taskkill /f /im explorer.exe',
      '.\\tools\\Build-SV09.ps1 -Program Arke',
      'sv09-selfcheck'
    ];

    container.innerHTML = `
      <div class="rw-term">
        <div class="rw-term-quick">
          <span class="rw-muted">${esc(t.quickCmdsLabel)}</span>
          ${quickCmds.map((c) => `<button type="button" class="rw-chip" data-quick-cmd="${esc(c)}">${esc(c)}</button>`).join('')}
          <span class="rw-sim-badge rw-term-sim">${esc(t.simBadge)}</span>
        </div>
        <div class="rw-term-log" role="log" aria-live="polite">
          ${st.lines.map((ln) => `<pre class="rw-term-line is-${esc(ln.kind)}">${esc(ln.text)}</pre>`).join('')}
        </div>
        <form class="rw-term-form">
          <span class="rw-term-prompt rw-mono">${esc(t.prompt)}</span>
          <input type="text" class="rw-term-input rw-mono" autocomplete="off" spellcheck="false" aria-label="PowerShell command" />
          <button type="submit" class="rw-btn-sm is-accent">${esc(t.runBtn)}</button>
        </form>
      </div>
    `;

    const logEl = container.querySelector('.rw-term-log');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;

    const inputEl = container.querySelector('.rw-term-input');
    const formEl = container.querySelector('.rw-term-form');

    container.querySelectorAll('[data-quick-cmd]').forEach((btn) => {
      btn.onclick = () => {
        execTerminalCommand(btn.dataset.quickCmd, api);
        renderTerminal(container, api);
        const inp = container.querySelector('.rw-term-input');
        if (inp) inp.focus();
      };
    });

    if (formEl && inputEl) {
      formEl.onsubmit = (e) => {
        e.preventDefault();
        const val = inputEl.value;
        if (!val.trim()) return;
        execTerminalCommand(val, api);
        renderTerminal(container, api);
        const inp = container.querySelector('.rw-term-input');
        if (inp) inp.focus();
      };

      inputEl.onkeydown = (e) => {
        if (e.key === 'ArrowUp' && st.cmdHistory.length) {
          e.preventDefault();
          st.historyIndex = Math.max(0, st.historyIndex - 1);
          inputEl.value = st.cmdHistory[st.historyIndex] || '';
        } else if (e.key === 'ArrowDown' && st.cmdHistory.length) {
          e.preventDefault();
          st.historyIndex = Math.min(st.cmdHistory.length, st.historyIndex + 1);
          inputEl.value = st.cmdHistory[st.historyIndex] || '';
        }
      };
    }
  }

  /* -------------------------------------------------------------
     4. Settings & Venom Material Lab
     ------------------------------------------------------------- */
  const MATERIAL_PRESETS = {
    'obsidian-symbiote': { viscosity: 0.56, shearThreshold: 0.36, tension: 0.64, emberGlow: 0.52 },
    'liquid-titanium': { viscosity: 0.42, shearThreshold: 0.30, tension: 0.76, emberGlow: 0.32 },
    'palladium-ember': { viscosity: 0.52, shearThreshold: 0.32, tension: 0.60, emberGlow: 0.82 },
    'iridium-obsidian': { viscosity: 0.74, shearThreshold: 0.46, tension: 0.52, emberGlow: 0.40 }
  };

  function renderSettings(container, api) {
    const t = api.t().apps.settings;
    const sec = api.state.security;
    const mat = api.state.material;
    const engState = window.VenomEngine?.getState?.();
    const engineReady = Boolean(engState && engState.mode && engState.mode !== 'static');
    const presetOrder = ['obsidian-symbiote', 'liquid-titanium', 'palladium-ember', 'iridium-obsidian'];
    const sliderOrder = ['viscosity', 'shearThreshold', 'tension', 'emberGlow'];

    container.innerHTML = `
      <div class="rw-settings">
        <section class="rw-card">
          <div class="rw-card-hd">
            <div>
              <h3>${esc(t.secTitle)}</h3>
              <p class="rw-muted">${esc(t.secDesc)}</p>
            </div>
            <button type="button" class="rw-btn-sm is-accent" data-action="apply-security">${esc(t.applyBtn)}</button>
          </div>
          <div class="rw-check-grid">
            <button type="button" class="rw-check-item ${sec.adminPasswordSet ? 'is-ok' : 'is-warn'}" data-action="toggle-sec" data-key="adminPasswordSet">
              <span class="rw-shield-dot"></span>
              <div>
                <b>${esc(t.checks.adminPwd)}</b>
                <small>${esc(sec.adminPasswordSet ? t.checks.adminPwdSet : t.checks.adminPwdEmpty)}</small>
              </div>
            </button>
            <button type="button" class="rw-check-item ${!sec.autoAdminLogon ? 'is-ok' : 'is-warn'}" data-action="toggle-sec" data-key="autoAdminLogon">
              <span class="rw-shield-dot"></span>
              <div>
                <b>${esc(t.checks.autoLogon)}</b>
                <small>${esc(!sec.autoAdminLogon ? t.checks.autoLogonOff : t.checks.autoLogonOn)}</small>
              </div>
            </button>
            <button type="button" class="rw-check-item ${sec.firewallOn ? 'is-ok' : 'is-warn'}" data-action="toggle-firewall">
              <span class="rw-shield-dot"></span>
              <div>
                <b>${esc(t.checks.firewall)}</b>
                <small>${esc(sec.firewallOn ? t.checks.firewallOn : t.checks.firewallOff)}</small>
              </div>
            </button>
            <button type="button" class="rw-check-item ${sec.uacEnabled ? 'is-ok' : 'is-warn'}" data-action="toggle-sec" data-key="uacEnabled">
              <span class="rw-shield-dot"></span>
              <div>
                <b>${esc(t.checks.uac)}</b>
                <small>${esc(sec.uacEnabled ? t.checks.uacOn : t.checks.uacOff)}</small>
              </div>
            </button>
          </div>
        </section>

        <section class="rw-card">
          <div class="rw-card-hd">
            <div>
              <h3>${esc(t.labTitle)}</h3>
              <p class="rw-muted">${esc(t.labDesc)}</p>
            </div>
            <span class="rw-pill-status ${engineReady ? 'is-ok' : ''}">${esc(engineReady ? t.engineActive : t.engineFallback)}</span>
          </div>

          <div class="rw-preset-row">
            ${presetOrder.map((p) => `
              <button type="button" class="rw-preset-btn ${mat.preset === p ? 'is-active' : ''}" data-action="preset" data-preset="${p}">
                <span class="rw-swatch" data-swatch="${p}"></span>
                ${esc(t.presets[p])}
              </button>
            `).join('')}
          </div>

          <div class="rw-slider-grid">
            ${sliderOrder.map((key) => `
              <label class="rw-slider-row">
                <div class="rw-slider-meta">
                  <span>${esc(t.sliders[key])}</span>
                  <b class="rw-mono" data-val-for="${key}">${Math.round(mat.physics[key] * 100)}%</b>
                </div>
                <input type="range" min="${key === 'emberGlow' ? 0 : 10}" max="100" value="${Math.round(mat.physics[key] * 100)}" data-physics="${key}" />
              </label>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    container.onclick = (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;

      if (action === 'toggle-firewall') {
        api.setFirewall(!sec.firewallOn);
        renderSettings(container, api);
      } else if (action === 'toggle-sec') {
        const key = btn.dataset.key;
        sec[key] = !sec[key];
        renderSettings(container, api);
      } else if (action === 'apply-security') {
        sec.adminPasswordSet = true;
        sec.autoAdminLogon = false;
        sec.uacEnabled = true;
        api.setFirewall(true);
        api.toast(t.appliedToast);
        renderSettings(container, api);
      } else if (action === 'preset') {
        mat.preset = btn.dataset.preset;
        window.VenomEngine?.setPreset?.(mat.preset);
        const synced = window.VenomEngine?.getState?.()?.physics || MATERIAL_PRESETS[mat.preset];
        if (synced) {
          mat.physics = {
            viscosity: synced.viscosity,
            shearThreshold: synced.shearThreshold,
            tension: synced.tension,
            emberGlow: synced.emberGlow
          };
        }
        api.onMaterialChange?.();
        renderSettings(container, api);
      }
    };

    api.renderPreferences?.(container);
    container.querySelectorAll('input[data-physics]').forEach((inp) => {
      inp.oninput = (e) => {
        const key = e.target.dataset.physics;
        const val = Number(e.target.value) / 100;
        mat.physics[key] = val;
        const valEl = container.querySelector(`[data-val-for="${key}"]`);
        if (valEl) valEl.textContent = `${e.target.value}%`;
        window.VenomEngine?.setPhysics?.({ ...mat.physics });
        api.onMaterialChange?.();
      };
    });
  }

  /* -------------------------------------------------------------
     5. SV09 Architecture & Paint (画图)
     ------------------------------------------------------------- */
  function renderArch(container, api) {
    if (api.state.arch.tab === 'paint') return renderPaint(container, api);
    const t = api.t().apps.arch;
    const st = api.state.arch;
    const activeLayer = t.layers.find((l) => l.id === st.selectedLayer) || t.layers[0];

    container.innerHTML = `
      <div class="rw-arch">
        <div class="rw-argus-tabs" role="tablist">
          <button type="button" class="rw-argus-tab ${st.tab === 'arch' ? 'is-active' : ''}" data-action="subtab" data-tab="arch">${esc(t.tabArch)}</button>
          <button type="button" class="rw-argus-tab ${st.tab === 'paint' ? 'is-active' : ''}" data-action="subtab" data-tab="paint">${esc(t.tabPaint)}</button>
        </div>

          <div class="rw-arch-view">
            <h3>${esc(t.archHeading)}</h3>
            <div class="rw-stack">
              ${t.layers.map((layer, idx) => `
                <button type="button" class="rw-stack-layer ${layer.id === activeLayer.id ? 'is-active' : ''}" data-action="layer" data-id="${layer.id}">
                  <span class="rw-stack-idx rw-mono">0${idx + 1}</span>
                  <div class="rw-stack-info">
                    <b>${esc(layer.name)}</b>
                    <small class="rw-mono">${esc(layer.badge)}</small>
                  </div>
                </button>
              `).join('')}
            </div>
            <div class="rw-stack-detail">
              <div class="rw-mono rw-hot-text">${esc(activeLayer.badge)}</div>
              <p>${esc(activeLayer.desc)}</p>
            </div>
          </div>
      </div>
    `;

    container.onclick = (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;

      if (action === 'subtab') {
        st.tab = btn.dataset.tab;
        renderArch(container, api);
      } else if (action === 'layer') {
        st.selectedLayer = btn.dataset.id;
        renderArch(container, api);
      }
    };
  }

  /* Paint, using the image shown in the SV09 recording as a read-only backdrop. */
  const PAINT_COPY = {
    zh: {
      title: '画图', untitled: '无标题', file: '文件', home: '主页', view: '查看', tools: '工具',
      width: '粗细', colors: '颜色', pencil: '铅笔', brush: '画笔', eraser: '橡皮擦',
      undo: '撤销', redo: '重做', clear: '清空标注', blank: '新建画布', sample: '打开日落实录',
      zoom: '缩放', original: '适合窗口', canvas: '标注画布', capture: '实录缩略图', captureRegion: '实录可见区域', arch: '系统组件',
      shapes: '形状', line: '直线', rectangle: '矩形', ellipse: '椭圆', solid: '用颜色 2 填充', color1: '颜色 1', color2: '颜色 2',
      editColors: '编辑颜色', grid: '网格线', status: '状态栏', pixels: '像素', collapse: '折叠功能区',
      save: '保存到网页会话', saved: '本次会话的画作', savedMessage: '已保存画作'
    },
    en: {
      title: 'Paint', untitled: 'Untitled', file: 'File', home: 'Home', view: 'View', tools: 'Tools',
      width: 'Size', colors: 'Colors', pencil: 'Pencil', brush: 'Brush', eraser: 'Eraser',
      undo: 'Undo', redo: 'Redo', clear: 'Clear marks', blank: 'New canvas', sample: 'Open sunset capture',
      zoom: 'Zoom', original: 'Fit to window', canvas: 'Annotation canvas', capture: 'Recording thumbnail', captureRegion: 'Visible area from recording', arch: 'System components',
      shapes: 'Shapes', line: 'Line', rectangle: 'Rectangle', ellipse: 'Ellipse', solid: 'Fill with Color 2', color1: 'Color 1', color2: 'Color 2',
      editColors: 'Edit colors', grid: 'Gridlines', status: 'Status bar', pixels: 'px', collapse: 'Collapse ribbon',
      save: 'Save in this session', saved: 'Saved in this session', savedMessage: 'Drawing saved'
    },
    ko: {
      title: '그림판', untitled: '제목 없음', file: '파일', home: '홈', view: '보기', tools: '도구',
      width: '크기', colors: '색', pencil: '연필', brush: '붓', eraser: '지우개',
      undo: '실행 취소', redo: '다시 실행', clear: '표시 지우기', blank: '새 캔버스', sample: '일몰 캡처 열기',
      zoom: '확대/축소', original: '창에 맞추기', canvas: '주석 캔버스', capture: '실록 썸네일', captureRegion: '실록에 보이는 영역', arch: '시스템 구성 요소',
      shapes: '도형', line: '직선', rectangle: '직사각형', ellipse: '타원', solid: '색 2로 채우기', color1: '색 1', color2: '색 2',
      editColors: '색 편집', grid: '눈금선', status: '상태 표시줄', pixels: '픽셀', collapse: '리본 접기',
      save: '이 세션에 저장', saved: '이 세션에 저장된 그림', savedMessage: '그림 저장됨'
    }
  };
  const paintText = (locale = '') => PAINT_COPY[String(locale).slice(0, 2).toLowerCase()] || PAINT_COPY.en;
  const paintRibbonCopy = {
    clipboard: ['剪贴板', 'Clipboard', '클립보드'], paste: ['粘贴', 'Paste', '붙여넣기'],
    cut: ['剪切', 'Cut', '잘라내기'], copy: ['复制', 'Copy', '복사'], image: ['图像', 'Image', '이미지'],
    select: ['选择', 'Select', '선택'], crop: ['裁剪', 'Crop', '자르기'], resize: ['调整大小', 'Resize', '크기 조정'],
    rotate: ['旋转', 'Rotate', '회전'], rotateRight: ['向右旋转 90°', 'Rotate right 90°', '오른쪽으로 90° 회전'],
    rotateLeft: ['向左旋转 90°', 'Rotate left 90°', '왼쪽으로 90° 회전'], rotateHalf: ['旋转 180°', 'Rotate 180°', '180° 회전'],
    flipX: ['水平翻转', 'Flip horizontal', '가로 대칭'], shapeFill: ['填充', 'Fill', '채우기'],
    flipY: ['垂直翻转', 'Flip vertical', '세로 대칭'], horizontal: ['宽度', 'Width', '너비'], vertical: ['高度', 'Height', '높이'],
    cancel: ['取消', 'Cancel', '취소'], apply: ['确定', 'Apply', '적용'], text: ['文字', 'Text', '텍스트'],
    bucket: ['颜色填充', 'Fill with color', '색 채우기'], eyedropper: ['取色器', 'Color picker', '색 추출'],
    magnifier: ['放大镜', 'Magnifier', '돋보기'], outline: ['轮廓', 'Outline', '윤곽선'],
    round: ['圆头画笔', 'Round brush', '둥근 붓'], flat: ['平头画笔', 'Flat brush', '평평한 붓'],
    curve: ['曲线', 'Curve', '곡선'], roundRect: ['圆角矩形', 'Rounded rectangle', '둥근 사각형'],
    trapezoid: ['梯形', 'Trapezoid', '사다리꼴'], hexagon: ['六边形', 'Hexagon', '육각형'],
    triangle: ['三角形', 'Triangle', '삼각형'], rightTriangle: ['直角三角形', 'Right triangle', '직각삼각형'],
    diamond: ['菱形', 'Diamond', '마름모'], pentagon: ['五边形', 'Pentagon', '오각형'],
    arrowRight: ['右箭头', 'Right arrow', '오른쪽 화살표'], arrowLeft: ['左箭头', 'Left arrow', '왼쪽 화살표'],
    arrowUp: ['上箭头', 'Up arrow', '위쪽 화살표'], arrowDown: ['下箭头', 'Down arrow', '아래쪽 화살표'],
    star4: ['四角星', 'Four-point star', '네 꼭짓점 별'], star5: ['五角星', 'Five-point star', '다섯 꼭짓점 별'],
    star6: ['六角星', 'Six-point star', '여섯 꼭짓점 별'], bubble: ['单角对话框', 'Speech bubble', '말풍선'],
    cloud: ['云形', 'Cloud', '구름'], unreadable: ['图片像素当前不可读取', 'Image pixels are currently unavailable', '현재 이미지 픽셀을 읽을 수 없습니다']
  };
  const paintColors = ['#1a191b', '#ffffff', '#6a6a74', '#c6c6cc', '#8f223d', '#eea1a8', '#df314f', '#f6c5e8',
    '#ed7424', '#f9d35e', '#ecd300', '#f4e6a9', '#339568', '#aad03e', '#168acc', '#85c7ef', '#38499c', '#8ca2ed', '#79449e', '#c79de0',
    '#414246', '#e9e9ea', '#b76438', '#f2a1a2', '#fbcc9b', '#f6f3c4', '#c6ebc8', '#a5e5ea', '#d1d9f5', '#e9d5ef'];
  const paintPolygon = {
    trapezoid: [[.22,0],[.78,0],[1,1],[0,1]], hexagon: [[.23,0],[.77,0],[1,.5],[.77,1],[.23,1],[0,.5]],
    triangle: [[.5,0],[1,1],[0,1]], rightTriangle: [[0,0],[1,1],[0,1]], diamond: [[.5,0],[1,.5],[.5,1],[0,.5]],
    pentagon: [[.5,0],[1,.4],[.8,1],[.2,1],[0,.4]], arrowRight: [[0,.3],[.58,.3],[.58,0],[1,.5],[.58,1],[.58,.7],[0,.7]],
    bubble: [[0,0],[1,0],[1,.75],[.45,.75],[.22,1],[.22,.75],[0,.75]]
  };
  paintPolygon.arrowLeft = paintPolygon.arrowRight.map(([x,y]) => [1-x,y]);
  paintPolygon.arrowUp = paintPolygon.arrowRight.map(([x,y]) => [y,1-x]);
  paintPolygon.arrowDown = paintPolygon.arrowRight.map(([x,y]) => [y,x]);
  for (const tips of [4,5,6]) {
    paintPolygon['star' + tips] = Array.from({length: tips*2}, (_, i) => {
      const angle = i * Math.PI / tips - Math.PI / 2;
      const radius = i % 2 ? .23 : .5;
      return [.5 + Math.cos(angle)*radius, .5 + Math.sin(angle)*radius];
    });
  }
  const paintShapes = ['line','curve','ellipse','rectangle','roundRect','trapezoid','triangle','rightTriangle','diamond','pentagon',
    'hexagon','arrowRight','arrowLeft','arrowUp','arrowDown','star4','star5','star6','bubble','cloud'];
  const paintIconPath = {
    pencil: 'm4 20 3-1 13-13-3-3L4 16v4zm11-15 3 3',
    brush: 'm10 12 8-9c2-2 5 1 3 3l-9 8m-2-2c-3-1-5 1-5 4 0 2-1 3-3 4 5 0 9 0 10-6z',
    eraser: 'm4 13 8-9a2 2 0 0 1 3 0l5 4a2 2 0 0 1 0 3l-8 9H9zm4-4 8 7M12 20h9',
    undo: 'm8 4-5 5 5 5M3 9h11a6 6 0 0 1 0 12', redo: 'm16 4 5 5-5 5m5-5H10a6 6 0 0 0 0 12',
    clear: 'M4 7h16m-14 0 1 13h10l1-13M9 7V4h6v3', open: 'M3 6h7l2 3h9v11H3z',
    menu: 'm6 9 6 6 6-6', minus: 'M6 12h12', plus: 'M6 12h12m-6-6v12',
    line: 'M5 19 19 5', rectangle: 'M4 6h16v12H4z', ellipse: 'M22 12a10 6 0 1 1-20 0 10 6 0 1 1 20 0z',
    grid: 'M4 4h16v16H4zm5 0v16m6-16v16M4 9h16M4 15h16', size: 'M4 5h16M4 9h16M4 14h16M4 19h16',
    solid: 'm4 13 7-8 8 8-7 7zm15 0 2 4a1 1 0 0 1-2 0zM7 10h10', save: 'M4 4h13l3 3v13H4zM8 4v5h8V4M8 20v-6h8v6',
    paste: 'M9 4h6v4H9zM9 6H5v15h14V6h-4M8 12h8m-8 4h8', copy: 'M9 9h11v12H9zM15 6V3H4v12h3',
    cut: 'M8 9a3 3 0 1 1-4-4 3 3 0 0 1 4 4zm0 6a3 3 0 1 0-4 4 3 3 0 0 0 4-4zM7 9l13 10M7 15 20 5',
    select: 'M4 4h2m3 0h2m3 0h2m3 0h1v1m0 3v2m0 3v2m0 3v2h-1m-3 0h-2m-3 0H9m-3 0H4v-2m0-3v-2m0-3V8',
    crop: 'M6 2v16h16M2 6h16v16M8 16l9-9', resize: 'M10 4h10v10M4 10h10v10H4zM14 10l6-6',
    rotate: 'M7 6h9a4 4 0 0 1 0 8h-4m-2-11L6 6l4 3M3 12h6v8H3z', text: 'm4 20 7-16h2l7 16M7 14h10',
    bucket: 'm3 12 8-8 8 8-8 8zm5-9 4 5m-8 4h14m2 3c2 3 2 5 0 5s-2-2 0-5z',
    eyedropper: 'm4 20 1-5 9-9 4 4-9 9zm8-15 7 7m-4-7 2-2c2-2 6 2 4 4l-2 2',
    magnifier: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6', curve: 'M3 18C9 1 15 23 21 5',
    roundRect: 'M7 6h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z',
    cloud: 'M6 17a4 4 0 1 1 0-8 5 5 0 0 1 9-2 4 4 0 1 1 2 10z'
  };
  const paintIcon = (key) => {
    const path = paintIconPath[key] || 'M' + paintPolygon[key].map(([x,y]) => [3+x*18,4+y*16].join(' ')).join('L') + 'Z';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
  };

  function preparePaint(state, item) {
    const paint = state.arch.paint;
    if (item === undefined) return;
    if (item && !isPaintImage(item)) return;
    if ((!item && !paint.picture) || (item && paint.picture?.id === item.id)) return;
    paint.picture = item ? { id: item.id, name: item.name, frame: [...item.frame] } : null;
    paint.strokes = [];
    paint.redo = [];
    paint.zoom = 100;
    paint.savedId = null;
  }

  const clonePaintMarks = (marks) => marks.map(mark => ({ ...mark, points: mark.points?.map(point => [...point]) }));

  function isPaintImage(item) {
    return Array.isArray(item?.frame) && item.frame.length === 2 &&
      item.frame.every((n, i) => Number.isInteger(n) && n >= 0 && n <= (i ? 1080 - 98 : 1920 - 158));
  }

  function getPaintTitle(state, locale) {
    const labels = paintText(locale);
    return paintDocumentName(state.arch.paint, labels) + ' - ' + labels.title;
  }

  const paintDocumentName = (paint, labels) => paint.picture?.name || paint.saved?.find(item => item.id === paint.savedId)?.name || labels.untitled;

  function paintFlood(image, x, y, color) {
    const {data, width, height} = image;
    const rgb = color.slice(1).match(/../g).map(part => Number.parseInt(part, 16));
    const replacement = new Uint32Array(Uint8ClampedArray.of(...rgb,255).buffer)[0];
    const pixels = new Uint32Array(data.buffer, data.byteOffset, data.length / 4);
    const start = y * width + x;
    const target = pixels[start];
    if (target === replacement) return false;
    const stack = new Uint32Array(width * height);
    let count = 0;
    const visit = index => {
      if (pixels[index] !== target) return;
      pixels[index] = replacement;
      stack[count++] = index;
    };
    visit(start);
    while (count) {
      const i = stack[--count];
      const col = i % width;
      if (col) visit(i-1);
      if (col + 1 < width) visit(i+1);
      if (i >= width) visit(i-width);
      if (i + width < pixels.length) visit(i+width);
    }
    return true;
  }

  function renderPaint(container, api) {
    const st = api.state.arch;
    const paint = st.paint;
    const locale = api.t().apps.arke.places.desktop === '桌面' ? 'zh'
      : api.t().apps.arke.places.desktop === '바탕 화면' ? 'ko' : 'en';
    const language = ['zh','en','ko'].indexOf(locale);
    const t = { ...paintText(locale), ...Object.fromEntries(Object.entries(paintRibbonCopy).map(([key, values]) => [key, values[language]])) };
    const picture = paint.picture;
    const frame = picture?.frame;
    // The sunset tile references this crop in the Arke recording. Copies keep the same frame.
    const sunset = frame?.[0] === 1423 && frame?.[1] === 495;
    const baseWidth = sunset ? 1152 : frame ? 800 : 960;
    const baseHeight = sunset ? 518 : frame ? 496 : 540;
    const zoom = (paint.zoom ||= 100);
    paint.color2 ??= '#ffffff';
    paint.colorSlot ??= 'color';
    const saved = (paint.saved ||= []);
    const action = (id, icon, label, extra = '', caption = label) => '<button type="button" data-paint="' + id + '" title="' + esc(label)
      + '" aria-label="' + esc(label) + '" ' + extra + '>' + (icon ? paintIcon(icon) : '') + '<span>' + esc(caption) + '</span></button>';
    const tool = (key, caption = false) => `<button type="button" data-tool="${key}" title="${esc(t[key])}" aria-label="${esc(t[key])}" aria-pressed="${paint.tool === key}">${paintIcon(key)}${caption ? '<span>' + esc(t[key]) + '</span>' : ''}</button>`;
    const firstRow = Array.from({length:10}, (_, i) => i*2);
    const paletteOrder = [...firstRow, ...firstRow.map(i => i+1), ...firstRow.map((_,i) => i+20)];

    container.onclick = null;
    container.innerHTML = `
      <div class="sv-paint">
        <header class="sv-paint-tabs">
          <button type="button" data-paint="file" class="sv-paint-file" aria-haspopup="true" aria-expanded="false">${esc(t.file)}</button>
          <button type="button" data-paint="home" aria-pressed="true">${esc(t.home)}</button>
          <button type="button" data-paint="view" aria-pressed="false">${esc(t.view)}</button>
          <span class="sv-paint-quick">${action('save', 'save', t.save)}${action('undo', 'undo', t.undo)}${action('redo', 'redo', t.redo)}${action('collapse','menu',t.collapse)}</span>
        </header>
        <div class="sv-paint-file-menu" hidden>
          ${action('blank', null, t.blank)}
          ${action('sample', 'open', t.sample)}
          ${action('save', 'save', t.save)}
          <div class="sv-paint-saved"></div>
          ${action('arch', null, t.arch)}
        </div>
        <div class="sv-paint-ribbon sv-paint-home">
          <section class="sv-paint-group sv-paint-clipboard">
            <div class="sv-paint-pair"><div class="sv-paint-tall">${action('paste','paste',t.paste)}</div>
              <div class="sv-paint-small-stack">${action('cut','cut',t.cut)}${action('copy','copy',t.copy)}</div></div>
            <span>${esc(t.clipboard)}</span>
          </section>
          <section class="sv-paint-group sv-paint-image">
            <div class="sv-paint-pair"><div class="sv-paint-tall">${tool('select',true)}</div>
              <div class="sv-paint-small-stack">${action('crop','crop',t.crop)}${action('resize','resize',t.resize)}${action('rotate','rotate',t.rotate,'aria-expanded="false"')}</div></div>
            <span>${esc(t.image)}</span>
          </section>
          <section class="sv-paint-group sv-paint-tools">
            <div class="sv-paint-tool-matrix">${['pencil','bucket','text','eraser','eyedropper','magnifier'].map(key => tool(key)).join('')}</div>
            <span>${esc(t.tools)}</span>
          </section>
          <section class="sv-paint-group sv-paint-brush">
            <div class="sv-paint-tall">${tool('brush',true)}${action('brush-menu','menu',t.brush,'aria-expanded="false"')}</div>
          </section>
          <section class="sv-paint-group sv-paint-shapes">
            <div class="sv-paint-pair"><div class="sv-paint-shape-matrix">${paintShapes.map(key => tool(key)).join('')}</div>
              <div class="sv-paint-small-stack">${action('outline','pencil',t.outline)}${action('solid','solid',t.solid,'',t.shapeFill)}</div></div>
            <span>${esc(t.shapes)}</span>
          </section>
          <section class="sv-paint-group sv-paint-width">
            <div class="sv-paint-size-stack">
              ${action('size-menu','size',t.width,'aria-expanded="false"')}
              <input type="range" class="sv-paint-size" aria-label="${esc(t.width)}" min="1" max="40" value="${paint.size}">
              <output class="sv-paint-px">${paint.size} px</output>
            </div>
            <span>${esc(t.width)}</span>
          </section>
          <section class="sv-paint-group sv-paint-colors">
            <div class="sv-paint-palette">
              <button type="button" data-slot="color" class="sv-paint-current"><i aria-hidden="true"></i>${esc(t.color1)}</button>
              <button type="button" data-slot="color2" class="sv-paint-current"><i aria-hidden="true"></i>${esc(t.color2)}</button>
              <div class="sv-paint-swatches">
                ${paletteOrder.map(i => `<button type="button" data-color="${i}" aria-label="${paintColors[i]}" title="${paintColors[i]}" style="--swatch:${paintColors[i]}"></button>`).join('')}
              </div>
              <label class="sv-paint-edit" title="${esc(t.editColors)}"><input type="color" aria-label="${esc(t.editColors)}"><span>${esc(t.editColors)}</span></label>
            </div>
            <span>${esc(t.colors)}</span>
          </section>
          <section class="sv-paint-group sv-paint-clear">${action('clear','clear',t.clear)}</section>
        </div>
        <div class="sv-paint-ribbon sv-paint-view" hidden>
          <section class="sv-paint-group">${action('fit',null,t.original)}</section>
          <section class="sv-paint-group">${action('less','minus',t.zoom + ' −')}</section>
          <section class="sv-paint-group">${action('more','plus',t.zoom + ' +')}</section>
          <section class="sv-paint-group">${action('grid','grid',t.grid)}${action('status',null,t.status)}</section>
        </div>
        <div class="sv-paint-well">
          <div class="sv-paint-sheet" style="--paint-zoom:${zoom}%;--paint-scale:${zoom / 100};--paint-ratio:${baseWidth}/${baseHeight};--paint-base-width:${baseWidth}px">
            ${frame ? `<svg class="sv-paint-picture" aria-hidden="true" viewBox="${frame.join(' ')} 158 98"><image href="assets/pictures.webp" width="1920" height="1080"/></svg>` : ''}
            ${frame ? '<img class="sv-paint-sample-source" src="assets/pictures.webp" alt="" hidden>' : ''}
            ${sunset ? '<img class="sv-paint-picture sv-paint-capture" src="assets/sunset.webp?v=sv09sunset1" alt="" draggable="false">' : ''}
            <canvas width="${baseWidth}" height="${baseHeight}" aria-label="${esc(t.canvas)}" tabindex="0"></canvas>
            <div class="sv-paint-selection" aria-hidden="true" hidden></div>
          </div>
        </div>
        <footer class="sv-paint-footer">
          <span class="sv-paint-document-note">${frame ? esc(sunset ? t.captureRegion : t.capture) + ' · ' + esc(paint.picture.name) : esc(paintDocumentName(paint, t))}</span>
          <output class="sv-paint-coordinate" aria-hidden="true"></output>
          <output class="sv-paint-selection-size" aria-hidden="true"></output>
          <span class="sv-paint-dimensions">${baseWidth} × ${baseHeight} ${esc(t.pixels)}</span>
          <div class="sv-paint-zoom">${action('less','minus',t.zoom + ' −')}<output class="sv-paint-zoom-value">${zoom}%</output><input type="range" aria-label="${esc(t.zoom)}" min="25" max="175" step="5" value="${zoom}">${action('more','plus',t.zoom + ' +')}</div>
        </footer>
        <div class="sv-paint-command-menu" role="group" hidden></div>
        <div class="sv-paint-edit-layer" hidden>
          <form class="sv-paint-edit-dialog" role="dialog" aria-modal="true" aria-labelledby="sv-paint-edit-title">
            <h3 id="sv-paint-edit-title"></h3>
            <div class="sv-paint-size-fields"><label>${esc(t.horizontal)}<input name="width" type="number" min="1" max="2048" required></label>
            <label>${esc(t.vertical)}<input name="height" type="number" min="1" max="2048" required></label></div>
            <label class="sv-paint-text-field">${esc(t.text)}<input name="caption" type="text" maxlength="120" required></label>
            <div class="sv-paint-edit-actions">${action('cancel-edit',null,t.cancel)}<button type="submit">${esc(t.apply)}</button></div>
          </form>
        </div>
      </div>`;

    const root = container.querySelector('.sv-paint');
    const canvas = root.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const redo = (paint.redo ||= []);
    const fileMenu = root.querySelector('.sv-paint-file-menu');
    const sheet = root.querySelector('.sv-paint-sheet');
    const zoomInput = root.querySelector('.sv-paint-footer input');
    const colorInput = root.querySelector('.sv-paint-edit input');
    const coordinate = root.querySelector('.sv-paint-coordinate');
    const savedList = root.querySelector('.sv-paint-saved');
    const selectionBox = root.querySelector('.sv-paint-selection');
    const commandMenu = root.querySelector('.sv-paint-command-menu');
    const editor = root.querySelector('.sv-paint-edit-layer');
    const form = editor.querySelector('form');
    const largeCapture = root.querySelector('.sv-paint-capture');
    const sampleSource = root.querySelector('.sv-paint-sample-source');
    if (largeCapture) {
      const useThumbnail = () => {
        largeCapture.hidden = true;
        root.querySelector('.sv-paint-document-note').textContent = t.capture + ' · ' + picture.name;
      };
      largeCapture.addEventListener('error', useThumbnail, { once: true });
      if (largeCapture.complete && !largeCapture.naturalWidth) useThumbnail();
    }
    let stroke = null;
    let pointerId = null;
    let selection = null;
    let selectionStart = null;
    let menuAnchor = null;
    let editReturn = null;
    let textOrigin = null;
    let flattened = false;

    function setMenu(open) {
      fileMenu.hidden = !open;
      root.querySelector('[data-paint="file"]').setAttribute('aria-expanded', String(open));
    }
    function showSaved() {
      savedList.hidden = saved.length === 0;
      savedList.innerHTML = '<span>' + esc(t.saved) + '</span>' + saved.map(item => '<button type="button" data-paint="load" data-saved-id="'
        + item.id + '">' + paintIcon('open') + '<span>' + esc(item.name) + '</span></button>').join('');
    }
    function saveWork() {
      if (stroke) return;
      let item = saved.find(entry => entry.id === paint.savedId);
      if (!item) {
        const id = (paint.saveSeq || 0) + 1;
        paint.saveSeq = paint.savedId = id;
        item = { id, name: picture?.name || t.untitled + ' ' + id };
        saved.unshift(item);
      }
      item.picture = picture;
      item.strokes = clonePaintMarks(paint.strokes);
      showSaved();
      if (!picture) root.querySelector('.sv-paint-document-note').textContent = item.name;
      notifyDocument();
      api.toast?.(t.savedMessage + ' · ' + item.name);
    }
    function notifyDocument() {
      container.dispatchEvent(new CustomEvent('rw-paint-document', {
        bubbles: true,
        detail: { name: paintDocumentName(paint, t), title: getPaintTitle(api.state, locale) }
      }));
    }
    function loadWork(id) {
      const item = saved.find(entry => entry.id === Number(id));
      if (!item) return;
      paint.savedId = item.id;
      paint.picture = item.picture;
      paint.strokes = clonePaintMarks(item.strokes);
      paint.redo = [];
      paint.zoom = 100;
      renderPaint(container, api);
      container.querySelector('.sv-paint-file').focus();
    }
    function controls() {
      root.querySelector('[data-paint="undo"]').disabled = paint.strokes.length === 0;
      root.querySelector('[data-paint="redo"]').disabled = redo.length === 0;
      root.querySelector('[data-paint="clear"]').disabled = !paint.strokes.length || paint.strokes.at(-1).tool === 'clear';
      for (const id of ['cut','copy','crop']) root.querySelector('[data-paint="' + id + '"]').disabled = !selection;
      root.querySelector('[data-paint="paste"]').disabled = !paint.clipboard;
      root.querySelector('[data-paint="outline"]').disabled = !paint.solid;
      root.querySelector('[data-paint="outline"]').setAttribute('aria-pressed', String(!paint.noOutline));
      root.querySelectorAll('[data-tool]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tool === paint.tool)));
      root.querySelectorAll('[data-slot]').forEach(slot => {
        slot.style.setProperty('--swatch', paint[slot.dataset.slot]);
        slot.setAttribute('aria-pressed', String(paint.colorSlot === slot.dataset.slot));
      });
      root.querySelectorAll('[data-color]').forEach(button => {
        button.setAttribute('aria-pressed', String(paint[paint.colorSlot] === paintColors[Number(button.dataset.color)]));
      });
      colorInput.value = paint[paint.colorSlot];
      for (const setting of ['solid', 'grid', 'status', 'collapse']) {
        const on = setting === 'status' ? paint.showStatus !== false : setting === 'collapse' ? paint.ribbonCollapsed : paint[setting];
        root.querySelector('[data-paint="' + setting + '"]').setAttribute('aria-pressed', String(Boolean(on)));
      }
    }
    function segment(mark, first, last) {
      if (!ctx) return;
      ctx.globalCompositeOperation = mark.tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = mark.color;
      ctx.fillStyle = mark.color;
      ctx.lineCap = mark.flat ? 'square' : 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = mark.width;
      ctx.beginPath();
      if (!last) {
        if (mark.flat) ctx.rect(first[0] - mark.width / 2, first[1] - mark.width / 2, mark.width, mark.width);
        else ctx.arc(first[0], first[1], mark.width / 2, 0, 2 * Math.PI);
        ctx.fill();
      } else {
        ctx.moveTo(...first);
        ctx.lineTo(...last);
        ctx.stroke();
      }
    }
    function drawShape(mark) {
      const [first, last] = mark.points;
      if (!last || !ctx) return;
      if (mark.tool === 'line') { segment(mark, first, last); return; }
      const x = Math.min(first[0], last[0]), y = Math.min(first[1], last[1]);
      const width = Math.abs(last[0] - first[0]), height = Math.abs(last[1] - first[1]);
      if (width === 0 || height === 0) return;
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = mark.color;
      ctx.lineWidth = mark.width;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (mark.tool === 'rectangle') ctx.rect(x, y, width, height);
      else if (mark.tool === 'roundRect') ctx.roundRect(x, y, width, height, Math.min(width,height) * .18);
      else if (mark.tool === 'ellipse') ctx.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, 2 * Math.PI);
      else if (mark.tool === 'curve') {
        ctx.moveTo(...first);
        ctx.bezierCurveTo(first[0] + (last[0] - first[0]) * .28, last[1], first[0] + (last[0] - first[0]) * .72, first[1], ...last);
        ctx.stroke();
        return;
      } else if (mark.tool === 'cloud') {
        ctx.moveTo(x + width*.2, y + height*.86);
        ctx.bezierCurveTo(x - width*.07, y + height*.86, x - width*.05, y + height*.33, x + width*.23, y + height*.38);
        ctx.bezierCurveTo(x + width*.28, y - height*.05, x + width*.59, y - height*.1, x + width*.72, y + height*.29);
        ctx.bezierCurveTo(x + width*1.08, y + height*.18, x + width*1.09, y + height*.94, x + width*.78, y + height*.86);
        ctx.closePath();
      } else {
        for (const [index, [px,py]] of paintPolygon[mark.tool].entries()) {
          ctx[index ? 'lineTo' : 'moveTo'](x + width * px, y + height * py);
        }
        ctx.closePath();
      }
      if (mark.fill) { ctx.fillStyle = mark.fill; ctx.fill(); }
      if (mark.outline !== false || !mark.fill) ctx.stroke();
    }
    function repaint() {
      const base = paint.strokes.findLastIndex(mark => mark.tool === 'raster');
      const image = paint.strokes[base]?.image;
      const width = image?.width ?? baseWidth;
      const height = image?.height ?? baseHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        setSelection(null);
      }
      flattened = !!image;
      sheet.classList.toggle('sv-paint-flattened', flattened);
      sheet.style.setProperty('--paint-ratio', width + '/' + height);
      sheet.style.setProperty('--paint-base-width', width + 'px');
      root.querySelector('.sv-paint-dimensions').textContent = width + ' × ' + height + ' ' + t.pixels;
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (image) ctx.putImageData(image, 0, 0);
        for (const mark of paint.strokes.slice(base + 1)) {
          if (mark.tool === 'clear') { ctx.clearRect(0, 0, canvas.width, canvas.height); continue; }
          if (mark.tool === 'text') {
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = mark.color;
            ctx.font = mark.font + 'px Segoe UI, sans-serif';
            ctx.textBaseline = 'top';
            ctx.fillText(mark.value, ...mark.points[0]);
            continue;
          }
          if (paintShapes.includes(mark.tool)) { drawShape(mark); continue; }
          if (!mark.points?.length) continue;
          segment(mark, mark.points[0]);
          for (let i = 1; i < mark.points.length; i++) segment(mark, mark.points[i - 1], mark.points[i]);
        }
      }
      controls();
    }
    function setZoom(value, fit = false) {
      paint.zoom = Math.max(25, Math.min(175, Number(value) || 100));
      paint.fit = fit;
      sheet.classList.toggle('sv-paint-fit', fit);
      sheet.style.setProperty('--paint-zoom', paint.zoom + '%');
      sheet.style.setProperty('--paint-scale', String(paint.zoom / 100));
      root.querySelector('.sv-paint-zoom-value').textContent = paint.zoom + '%';
      zoomInput.value = paint.zoom;
    }
    function setTab(view) {
      paint.showView = view;
      root.querySelector('.sv-paint-ribbon:not(.sv-paint-view)').hidden = view || paint.ribbonCollapsed;
      root.querySelector('.sv-paint-view').hidden = !view || paint.ribbonCollapsed;
      root.querySelector('[data-paint="view"]').setAttribute('aria-pressed', String(view));
      root.querySelector('[data-paint="home"]').setAttribute('aria-pressed', String(!view));
    }
    function updateView() {
      sheet.classList.toggle('sv-paint-grid', Boolean(paint.grid));
      sheet.classList.toggle('sv-paint-fit', Boolean(paint.fit));
      root.querySelector('.sv-paint-footer').hidden = paint.showStatus === false;
      setTab(Boolean(paint.showView));
      controls();
    }
    function undo() {
      if (stroke || !paint.strokes.length) return;
      setSelection(null);
      redo.push(paint.strokes.pop());
      repaint();
    }
    function redoMark() {
      if (stroke || !redo.length) return;
      setSelection(null);
      paint.strokes.push(redo.pop());
      repaint();
    }
    function open(item) {
      preparePaint(api.state, item);
      renderPaint(container, api);
      container.querySelector('.sv-paint-file').focus();
    }
    function setSelection(rect) {
      selection = rect?.width && rect.height ? rect : null;
      selectionBox.hidden = !selection;
      root.querySelector('.sv-paint-selection-size').textContent = selection ? selection.width + ' × ' + selection.height : '';
      if (!selection) return;
      selectionBox.style.left = selection.x / canvas.width * 100 + '%';
      selectionBox.style.top = selection.y / canvas.height * 100 + '%';
      selectionBox.style.width = selection.width / canvas.width * 100 + '%';
      selectionBox.style.height = selection.height / canvas.height * 100 + '%';
    }
    function selectBetween(first, last) {
      const [x,y] = first.map(Math.round);
      const [xx,yy] = last.map(Math.round);
      setSelection({x: Math.min(x,xx), y: Math.min(y,yy), width: Math.abs(x-xx), height: Math.abs(y-yy)});
    }
    function makeSurface(width, height) {
      const target = document.createElement('canvas');
      target.width = width;
      target.height = height;
      return {canvas: target, ctx: target.getContext('2d', { willReadFrequently: true })};
    }
    function surfaceWithArtwork() {
      const surface = makeSurface(canvas.width, canvas.height);
      const context = surface.ctx;
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      if (frame && !flattened) {
        if (largeCapture?.naturalWidth) {
          const scale = Math.min(canvas.width/largeCapture.naturalWidth, canvas.height/largeCapture.naturalHeight);
          const width = largeCapture.naturalWidth * scale, height = largeCapture.naturalHeight * scale;
          context.drawImage(largeCapture, (canvas.width-width)/2, (canvas.height-height)/2, width, height);
        } else {
          if (!sampleSource?.naturalWidth) throw new Error('Paint sample is not ready');
          context.drawImage(sampleSource, ...frame, 158, 98, 0, 0, canvas.width, canvas.height);
        }
      }
      context.drawImage(canvas, 0, 0);
      return surface;
    }
    function withArtwork(callback) {
      if (stroke || !ctx) return;
      try { callback(surfaceWithArtwork()); }
      catch (error) {
        if (error.name !== 'SecurityError' && error.message !== 'Paint sample is not ready') throw error;
        api.toast?.(t.unreadable);
      }
    }
    function commit(mark, nextSelection = null) {
      paint.strokes.push(mark);
      redo.length = 0;
      repaint();
      setSelection(nextSelection);
      controls();
    }
    function raster(surface, nextSelection) {
      commit({tool: 'raster', image: surface.ctx.getImageData(0, 0, surface.canvas.width, surface.canvas.height)}, nextSelection);
    }
    function editSelection(operation) {
      if (operation === 'paste' ? !paint.clipboard : !selection) return;
      withArtwork(surface => {
        const context = surface.ctx;
        if (operation === 'paste') {
          const {x = 0,y = 0} = selection || {};
          context.putImageData(paint.clipboard, x, y);
          raster(surface, {x,y,width: Math.min(paint.clipboard.width,canvas.width-x),height: Math.min(paint.clipboard.height,canvas.height-y)});
        } else {
          const {x,y,width,height} = selection;
          const image = context.getImageData(x,y,width,height);
          if (operation === 'crop') { commit({tool:'raster', image}); return; }
          paint.clipboard = image;
          if (operation === 'cut') {
            context.fillStyle = '#ffffff';
            context.fillRect(x,y,width,height);
            raster(surface);
          } else controls();
        }
      });
    }
    function transformArtwork(operation, width = canvas.width, height = canvas.height) {
      withArtwork(source => {
        const rotate = operation === 'rotate-right' || operation === 'rotate-left';
        const target = makeSurface(rotate ? height : width, rotate ? width : height);
        const context = target.ctx;
        if (operation === 'rotate-right') { context.translate(height,0); context.rotate(Math.PI/2); }
        else if (operation === 'rotate-left') { context.translate(0,width); context.rotate(-Math.PI/2); }
        else if (operation === 'rotate-half') { context.translate(width,height); context.rotate(Math.PI); }
        else if (operation === 'flip-x') { context.translate(width,0); context.scale(-1,1); }
        else if (operation === 'flip-y') { context.translate(0,height); context.scale(1,-1); }
        context.drawImage(source.canvas,0,0,width,height);
        raster(target);
      });
    }
    function pickPixel(origin, slot, fill) {
      withArtwork(surface => {
        const x = Math.min(canvas.width-1,Math.floor(origin[0]));
        const y = Math.min(canvas.height-1,Math.floor(origin[1]));
        if (fill) {
          const image = surface.ctx.getImageData(0,0,canvas.width,canvas.height);
          if (paintFlood(image,x,y,paint[slot])) commit({tool:'raster', image});
          return;
        }
        const {data} = surface.ctx.getImageData(x,y,1,1);
        paint[slot] = '#' + [...data.slice(0,3)].map(value => value.toString(16).padStart(2,'0')).join('');
        paint.colorSlot = slot;
        controls();
      });
    }
    function closeCommandMenu(focus = false) {
      commandMenu.hidden = true;
      menuAnchor?.setAttribute('aria-expanded','false');
      if (focus) menuAnchor?.focus({preventScroll:true});
      menuAnchor = null;
    }
    function showCommandMenu(button, key) {
      if (menuAnchor === button) { closeCommandMenu(true); return; }
      closeCommandMenu();
      menuAnchor = button;
      button.setAttribute('aria-expanded','true');
      const rotations = [['rotate-right',t.rotateRight],['rotate-left',t.rotateLeft],['rotate-half',t.rotateHalf],['flip-x',t.flipX],['flip-y',t.flipY]];
      commandMenu.innerHTML = key === 'rotate' ? rotations.map(([id,label]) => action(id,'rotate',label)).join('')
        : key === 'brush-menu' ? ['round','flat'].map(name => action('brush-' + name,'brush',t[name], 'aria-pressed="' + ((paint.brushStyle || 'round') === name) + '"')).join('')
          : [1,3,6,12,20].map(size => action('width-' + size,'size',size + ' px', 'aria-pressed="' + (paint.size === size) + '"')).join('');
      commandMenu.hidden = false;
      const bounds = root.getBoundingClientRect();
      const origin = button.getBoundingClientRect();
      const scale = root.clientWidth / (bounds.width || 1);
      commandMenu.style.left = Math.max(2, Math.min((origin.left-bounds.left)*scale, root.clientWidth-commandMenu.offsetWidth-2)) + 'px';
      commandMenu.style.top = Math.max(2, Math.min((origin.bottom-bounds.top)*scale, root.clientHeight-commandMenu.offsetHeight-2)) + 'px';
      commandMenu.querySelector('button')?.focus({preventScroll:true});
    }
    function setWidth(value) {
      paint.size = Number(value);
      root.querySelector('.sv-paint-size').value = paint.size;
      root.querySelector('.sv-paint-px').textContent = paint.size + ' px';
    }
    function showEditor(mode, anchor, origin) {
      editReturn = anchor;
      textOrigin = origin;
      const resize = mode === 'resize';
      form.querySelector('h3').textContent = resize ? t.resize : t.text;
      form.querySelector('.sv-paint-size-fields').hidden = !resize;
      form.querySelector('.sv-paint-text-field').hidden = resize;
      const {width,height,caption} = form.elements;
      width.disabled = height.disabled = !resize;
      caption.disabled = resize;
      width.value = canvas.width;
      height.value = canvas.height;
      caption.value = '';
      editor.hidden = false;
      (resize ? width : caption).focus({preventScroll:true});
    }
    function closeEditor() {
      editor.hidden = true;
      textOrigin = null;
      editReturn?.focus({preventScroll:true});
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      const {width,height,caption} = form.elements;
      if (!caption.disabled && caption.value.trim() && textOrigin) {
        commit({tool:'text',color:paint.color,font:Math.max(12,paint.size*4),value:caption.value,points:[textOrigin]});
      } else if (caption.disabled && form.checkValidity()) {
        const nextWidth = width.valueAsNumber;
        const nextHeight = height.valueAsNumber;
        if (nextWidth !== canvas.width || nextHeight !== canvas.height) transformArtwork('resize',nextWidth,nextHeight);
      }
      closeEditor();
    });
    root.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      const key = button?.dataset.paint;
      if (!fileMenu.contains(event.target) && key !== 'file') setMenu(false);
      if (['rotate','brush-menu','size-menu'].includes(key)) { showCommandMenu(button,key); return; }
      closeCommandMenu(commandMenu.contains(event.target));
      if (!button) return;
      if (key === 'file') { setMenu(fileMenu.hidden); return; }
      setMenu(false);
      if (button.dataset.tool) {
        paint.tool = button.dataset.tool;
        controls();
      } else if (button.dataset.slot) {
        paint.colorSlot = button.dataset.slot;
        controls();
      } else if (button.dataset.color !== undefined) {
        paint[paint.colorSlot] = paintColors[Number(button.dataset.color)];
        controls();
      } else if (key === 'undo') undo();
      else if (key === 'redo') redoMark();
      else if (key === 'clear' && !stroke) commit({tool:'clear'});
      else if (key === 'blank') { paint.strokes.length = redo.length = 0; paint.zoom = 100; paint.fit = false; paint.savedId = null; open(null); }
      else if (key === 'save') saveWork();
      else if (key === 'load') loadWork(button.dataset.savedId);
      else if (['copy','cut','paste','crop'].includes(key)) editSelection(key);
      else if (['rotate-right','rotate-left','rotate-half','flip-x','flip-y'].includes(key)) transformArtwork(key);
      else if (key === 'resize') showEditor('resize',button);
      else if (key === 'cancel-edit') closeEditor();
      else if (key?.startsWith('width-')) setWidth(key.slice(6));
      else if (key?.startsWith('brush-')) { paint.brushStyle = key.slice(6); paint.tool = 'brush'; controls(); }
      else if (key === 'sample') {
        const item = api.files?.get('sample_frame_5');
        if (item) open(item);
      } else if (key === 'arch') { st.tab = 'arch'; renderArch(container, api); }
      else if (key === 'home' || key === 'view') { paint.ribbonCollapsed = false; setTab(key === 'view'); controls(); }
      else if (key === 'collapse') { paint.ribbonCollapsed = !paint.ribbonCollapsed; updateView(); }
      else if (key === 'solid' || key === 'grid') { paint[key] = !paint[key]; updateView(); }
      else if (key === 'outline') { paint.noOutline = !paint.noOutline; controls(); }
      else if (key === 'status') { paint.showStatus = paint.showStatus === false; updateView(); }
      else if (key === 'fit') setZoom(100,true);
      else if (key === 'less' || key === 'more') setZoom(paint.zoom + (key === 'more' ? 10 : -10));
    });
    root.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && (!editor.hidden || !commandMenu.hidden || !fileMenu.hidden || selection)) {
        event.preventDefault();
        event.stopPropagation();
        if (!editor.hidden) closeEditor();
        else if (!commandMenu.hidden) closeCommandMenu(true);
        else if (!fileMenu.hidden) { setMenu(false); root.querySelector('[data-paint="file"]').focus(); }
        else { setSelection(null); controls(); }
        return;
      }
      if (!commandMenu.hidden && commandMenu.contains(event.target) && ['ArrowUp','ArrowDown','Home','End'].includes(event.key)) {
        const buttons = [...commandMenu.querySelectorAll('button')];
        const index = buttons.indexOf(event.target);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length-1
          : (index + (event.key === 'ArrowUp' ? buttons.length-1 : 1)) % buttons.length;
        event.preventDefault();
        buttons[next]?.focus({preventScroll:true});
        return;
      }
      if (event.target.matches('input,textarea') || !editor.hidden) return;
      if (event.ctrlKey || event.metaKey) {
        const key = event.key.toLowerCase();
        if (!['z','y','n','s','a','x','c','v'].includes(key)) return;
        event.preventDefault();
        event.stopPropagation();
        if (key === 'n') root.querySelector('[data-paint="blank"]').click();
        else if (key === 's') saveWork();
        else if (key === 'a') { setSelection({x:0,y:0,width:canvas.width,height:canvas.height}); controls(); }
        else if (key === 'x' || key === 'c' || key === 'v') editSelection({x:'cut',c:'copy',v:'paste'}[key]);
        else if (key === 'y' || event.shiftKey) redoMark();
        else undo();
      }
    });
    root.querySelector('.sv-paint-size').addEventListener('input', (event) => setWidth(event.target.value));
    colorInput.addEventListener('input', () => { paint[paint.colorSlot] = colorInput.value; controls(); });
    zoomInput.addEventListener('input', () => setZoom(zoomInput.value));

    const point = (event) => {
      const box = canvas.getBoundingClientRect();
      return [Math.min(canvas.width, Math.max(0, (event.clientX - box.left) * canvas.width / (box.width || 1))),
        Math.min(canvas.height, Math.max(0, (event.clientY - box.top) * canvas.height / (box.height || 1)))];
    };
    canvas.addEventListener('pointerdown', (event) => {
      if (pointerId !== null || ![0, 2].includes(event.button)) return;
      event.preventDefault();
      canvas.focus({preventScroll:true});
      setMenu(false);
      closeCommandMenu();
      const first = point(event);
      const slot = event.button === 2 ? 'color2' : 'color';
      if (paint.tool === 'bucket' || paint.tool === 'eyedropper') { pickPixel(first, slot, paint.tool === 'bucket'); return; }
      if (paint.tool === 'magnifier') { setZoom(paint.zoom + (event.button === 2 ? -25 : 25)); return; }
      if (paint.tool === 'text') { showEditor('text',canvas,first); return; }
      pointerId = event.pointerId;
      canvas.setPointerCapture(pointerId);
      setSelection(null);
      if (paint.tool === 'select') { selectionStart = first; controls(); return; }
      const width = paint.tool === 'pencil' ? Math.max(1, paint.size * .42) : paint.size;
      const color = paint[slot];
      stroke = { tool: paint.tool, color, width, fill: paint.solid ? (event.button === 2 ? paint.color : paint.color2) : null,
        outline: !paint.noOutline, flat: paint.tool === 'brush' && paint.brushStyle === 'flat', points: [first] };
      paint.strokes.push(stroke);
      redo.length = 0;
      if (!paintShapes.includes(stroke.tool)) segment(stroke, first);
      controls();
    });
    canvas.addEventListener('pointermove', (event) => {
      const next = point(event);
      coordinate.textContent = Math.min(canvas.width - 1, Math.round(next[0])) + ', ' + Math.min(canvas.height - 1, Math.round(next[1])) + ' ' + t.pixels;
      if (selectionStart && pointerId === event.pointerId) { selectBetween(selectionStart, next); return; }
      if (!stroke || pointerId !== event.pointerId) return;
      const previous = stroke.points[stroke.points.length - 1];
      if (Math.hypot(next[0] - previous[0], next[1] - previous[1]) < .35) return;
      if (paintShapes.includes(stroke.tool)) {
        stroke.points[1] = next;
        repaint();
      } else {
        stroke.points.push(next);
        segment(stroke, previous, next);
      }
    });
    const end = (event) => {
      if (pointerId !== event.pointerId) return;
      if (selectionStart && event.type === 'pointerup') selectBetween(selectionStart, point(event));
      if (stroke && paintShapes.includes(stroke.tool) && stroke.points.length === 1) {
        if (event.type === 'pointerup') {
          const next = point(event);
          if (Math.hypot(next[0]-stroke.points[0][0],next[1]-stroke.points[0][1]) > .35) stroke.points[1] = next;
        }
        if (stroke.points.length === 1) paint.strokes.pop();
        repaint();
      }
      selectionStart = null;
      stroke = null;
      pointerId = null;
      controls();
    };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, end);
    canvas.addEventListener('contextmenu', event => { event.preventDefault(); event.stopPropagation(); });

    repaint();
    showSaved();
    updateView();
    notifyDocument();
  }


  /* -------------------------------------------------------------
     6. Real Footage Player (Verified VM Captures & Telemetry)
     ------------------------------------------------------------- */
  function renderFootage(container, api) {
    const t = api.t().apps.footage;
    const st = api.state.footage;
    const clip = st.clips.includes(st.activeClip) ? st.activeClip : st.clips[0];
    const clipInfo = t.clips[clip] || { title: clip, desc: '' };
    const V = '?v=20261226v3';

    container.innerHTML = `
      <div class="rw-footage">
        <div class="rw-footage-hd">
          <div class="rw-footage-hd-left">
            <span class="rw-footage-badge">${esc(t.badge)}</span>
            <strong>${esc(clipInfo.title)}</strong>
          </div>
          <span class="rw-mono rw-muted">${esc(clip)}.mp4</span>
        </div>

        <div class="rw-footage-body">
          <aside class="rw-footage-list" role="tablist" aria-label="${esc(t.listHeading)}">
            ${st.clips.map((id, idx) => {
              const info = t.clips[id] || { title: id };
              return `
                <button type="button" class="rw-footage-item ${id === clip ? 'is-active' : ''}" role="tab" aria-selected="${id === clip}" data-action="pick-clip" data-clip="${esc(id)}">
                  <span class="rw-footage-num rw-mono">0${idx + 1}</span>
                  <span class="rw-footage-item-title">${esc(info.title)}</span>
                </button>
              `;
            }).join('')}
          </aside>

          <div class="rw-footage-stage">
            <div class="rw-footage-video-wrap">
              <video class="rw-footage-video" controls muted loop playsinline preload="metadata" poster="media/${esc(clip)}.webp${V}" src="media/${esc(clip)}.mp4${V}"></video>
            </div>
            <p class="rw-footage-desc">${esc(clipInfo.desc)}</p>
            <div class="rw-footage-telemetry">
              <div class="rw-footage-tel-hd">${esc(t.telemetryHeading)}</div>
              <div class="rw-footage-metrics">
                ${t.metrics.map((m) => `
                  <div class="rw-footage-metric">
                    <span>${esc(m.label)}</span>
                    <b class="rw-mono">${esc(m.val)}</b>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const videoEl = container.querySelector('.rw-footage-video');
    if (videoEl && !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.querySelector('.pause.paused')) {
      videoEl.play().catch(() => {});
    }

    container.onclick = (e) => {
      const btn = e.target.closest('[data-action="pick-clip"]');
      if (!btn) return;
      st.activeClip = btn.dataset.clip;
      renderFootage(container, api);
    };
  }

  window.RustWinApps = {
    createInitialState,
    preparePaint,
    getPaintTitle,
    renderApp(appId, container, api) {
      if (appId === 'arke') return renderArke(container, api);
      if (appId === 'argus') return renderArgus(container, api);
      if (appId === 'terminal') return renderTerminal(container, api);
      if (appId === 'settings') return renderSettings(container, api);
      if (appId === 'arch' || appId === 'paint') return renderArch(container, api);
      if (appId === 'footage') return renderFootage(container, api);
    },
    tickArgus
  };
})();
