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
    const fs = {
      thispc: [
        { id: 'c_drive', name: 'Local Disk (C:)', typeKey: 'drive', size: '48.2 GB / 120 GB', meta: 'NTFS · SV09 System Root', targetPath: 'windows', icon: 'drive' },
        { id: 's_drive', name: 'source\\Arke', typeKey: 'folder', size: '39.3 MB', meta: 'Rust Workspace · 1,291 upstream commits', targetPath: 'source', icon: 'folder' },
        { id: 'esd_file', name: 'install.esd', typeKey: 'esd', size: '4.01 GB', meta: 'C:\\sources\\install.esd · SV09 29716.1001 IoT', icon: 'image' },
        { id: 'xml_file', name: 'autounattend.xml', typeKey: 'xml', size: '18.4 KB', meta: 'Offline setup · Disk selection only', icon: 'code' }
      ],
      windows: [
        { id: 'explorer_bin', name: 'explorer.exe', typeKey: 'rust_pe', size: '53.96 MB', meta: 'C:\\Windows\\explorer.exe · Arke GPUI Shell 0.14.1+12', icon: 'app' },
        { id: 'taskmgr_bin', name: 'Taskmgr.exe', typeKey: 'rust_pe', size: '47.57 MB', meta: 'C:\\Windows\\System32\\Taskmgr.exe · Argus 0.9.2', icon: 'pulse' },
        { id: 'rex_bin', name: 'rex-ext-host.exe', typeKey: 'rust_pe', size: '584 KB', meta: 'C:\\Windows\\System32\\rex-ext-host.exe · 584,192 bytes · Shell Extension Host', icon: 'chip' },
        { id: 'shell_rt', name: 'ShellAppRuntime.exe', typeKey: 'exe', size: '1.75 MiB', meta: 'C:\\Windows\\System32\\ShellAppRuntime.exe · 1,832,688 bytes · Winlogon Job Object', icon: 'shield' },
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
      dropMove: '移到 {place}', dropCopy: '复制到 {place}', dropRecycle: '移到回收站', sort: '按名称排序', options: '更多操作'
    },
    en: {
      favorites: 'Favorites', tabs: 'Tabs', settings: 'Settings', back: 'Back', forward: 'Forward', refresh: 'Refresh',
      details: 'Details', grid: 'Large icons', search: 'Search “{place}” (Ctrl+F)', empty: 'This folder is empty',
      noResults: 'No matching files', noNetwork: 'No network devices in the web demo', count: '{count} items',
      selected: '{count} selected', open: 'Open', rename: 'Rename', cut: 'Cut', copy: 'Copy', paste: 'Paste',
      remove: 'Delete', restore: 'Restore', copyDesktop: 'Copy to Desktop', close: 'Close', file: 'File',
      image: 'Image', text: 'Text document', newName: 'Enter a new name', save: 'OK', cancel: 'Cancel',
      clipboardMove: 'Selected items cut', clipboardCopy: 'Selected items copied', sidebar: 'Favorites and tabs',
      dropMove: 'Move to {place}', dropCopy: 'Copy to {place}', dropRecycle: 'Move to Recycle Bin', sort: 'Sort by name', options: 'More actions'
    },
    ko: {
      favorites: '즐겨찾기', tabs: '탭', settings: '설정', back: '뒤로', forward: '앞으로', refresh: '새로 고침',
      details: '자세히', grid: '큰 아이콘', search: '‘{place}’ 검색 (Ctrl+F)', empty: '이 폴더는 비어 있습니다',
      noResults: '검색 결과가 없습니다', noNetwork: '웹 데모에는 네트워크 장치가 없습니다', count: '{count}개 항목',
      selected: '{count}개 선택됨', open: '열기', rename: '이름 바꾸기', cut: '잘라내기', copy: '복사', paste: '붙여넣기',
      remove: '삭제', restore: '복원', copyDesktop: '바탕 화면으로 복사', close: '닫기', file: '파일',
      image: '이미지', text: '텍스트 문서', newName: '새 이름 입력', save: '확인', cancel: '취소',
      clipboardMove: '선택 항목 잘라냄', clipboardCopy: '선택 항목 복사됨', sidebar: '즐겨찾기와 탭',
      dropMove: '{place}(으)로 이동', dropCopy: '{place}(으)로 복사', dropRecycle: '휴지통으로 이동', sort: '이름순 정렬', options: '추가 작업'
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
    network: 'M4 4h16v11H4zm8 11v5m-6 0h12', info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9-1v5m0-9h.01'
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
    const view = activeTab.view || (path === 'pictures' ? 'grid' : 'details');
    const targetAttr = (target) => target && fs.accepts(target) ? ' data-file-dest="' + esc(target) + '"' : '';
    const button = (action, icon, title, extras = '') => '<button type="button" class="rw-arke-command" data-action="' + action
      + '" title="' + esc(title) + '" aria-label="' + esc(title) + '" ' + extras + '>' + arkeIcon(icon) + '</button>';
    const navButton = (place, icon) => '<button type="button" class="rw-arke-nav-item' + (place === path ? ' is-current' : '')
      + '" data-action="nav" data-path="' + place + '"' + targetAttr(place) + (place === path ? ' aria-current="location"' : '')
      + '>' + arkeIcon(icon) + '<span>' + esc(fs.name(place)) + '</span></button>';
    const crumbPaths = [path];
    for (let place = fs.parent(path); place && crumbPaths.length < 3; place = fs.parent(place)) crumbPaths.unshift(place);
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
      <div class="rw-arke-pro">
        <div class="rw-arke-header">
          ${button('back', 'back', text('back'), history.index <= 0 ? 'disabled' : '')}
          ${button('forward', 'forward', text('forward'), history.index >= history.pages.length - 1 ? 'disabled' : '')}
          ${button('refresh', 'refresh', text('refresh'))}
          ${button('sidebar', 'tabs', text('sidebar'), 'aria-expanded="' + Boolean(st.showPlaces) + '"')}
          <label class="rw-arke-search">
            ${arkeIcon('search')}
            <input class="rw-arke-query" type="search" autocomplete="off" spellcheck="false" aria-label="${esc(text('search', { place: fs.name(path) }))}" placeholder="${esc(text('search', { place: fs.name(path) }))}" value="${esc(activeTab.query || '')}">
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
            </div>
            <div class="rw-arke-tab-stack">
              <header><b>${arkeIcon('tabs')}${esc(text('tabs'))}</b><span>${st.tabs.length}</span>${button('new-tab','add',t.newTab)}</header>
              <div class="rw-arke-tab-scroll">
                ${st.tabs.map((tab) => `
                  <div class="rw-arke-side-tab ${tab === activeTab ? 'is-current' : ''}">
                    <button type="button" data-action="switch-tab" data-tab-id="${esc(tab.id)}"${tab === activeTab ? ' aria-current="page"' : ''}${targetAttr(tab.path)}>${arkeIcon('folder')}<span>${esc(fs.name(tab.path))}</span></button>
                    ${st.tabs.length > 1 ? button('close-tab','close',t.closeTab,'data-tab-id="' + esc(tab.id) + '"') : ''}
                  </div>`).join('')}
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
              </nav>
              ${button('new-folder','folder',t.toolbar.newFolder,fs.writable(path) ? '' : 'disabled')}
              ${button('more','more',text('options'),'aria-haspopup="true"')}
              ${button('view',view === 'grid' ? 'details' : 'grid',view === 'grid' ? text('details') : text('grid'))}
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
    const renamePanel = root.querySelector('.rw-arke-rename');
    const renameField = renamePanel.querySelector('input');
    let renameId;
    let pointerCleanup = null;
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
          + '<div class="rw-arke-settings-options"><button type="button" data-action="view-grid" aria-pressed="' + (view === 'grid') + '">'
          + arkeIcon('grid') + esc(text('grid')) + '</button><button type="button" data-action="view-details" aria-pressed="'
          + (view === 'details') + '">' + arkeIcon('details') + esc(text('details')) + '</button></div>';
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
      items = fs.list(path).filter((item) => !query || fs.itemName(item).toLocaleLowerCase().includes(query));
      if (activeTab.sort) items.sort((a, b) => fs.itemName(a).localeCompare(fs.itemName(b), undefined, { numeric: true }) * activeTab.sort);
      const attrs = (item) => ' data-action="select-item" data-item-id="' + esc(item.id) + '"'
        + targetAttr(fs.pathOf(item)) + ' aria-selected="' + selected.has(item.id) + '" tabindex="-1"';
      if (!items.length) {
        const reason = query ? 'noResults' : path === 'network' ? 'noNetwork' : 'empty';
        region.innerHTML = '<div class="rw-arke-empty">' + arkeIcon(path === 'network' ? 'network' : 'folder') + '<span>' + esc(text(reason)) + '</span></div>';
      } else if (view === 'grid') {
        region.innerHTML = '<div class="rw-arke-icon-grid" role="listbox" aria-multiselectable="true">' + items.map((item) =>
          '<button type="button" role="option" class="rw-arke-card' + tone(item) + '"' + attrs(item) + '>'
            + fileIcon(item, true) + '<span>' + esc(fs.itemName(item)) + '</span></button>').join('') + '</div>';
      } else {
        region.innerHTML = '<table class="rw-arke-detail" role="grid" aria-multiselectable="true"><thead><tr>'
          + '<th scope="col"><button type="button" data-action="sort">' + esc(t.columns.name)
          + (activeTab.sort ? (activeTab.sort === 1 ? ' ↑' : ' ↓') : '') + '</button></th><th scope="col">'
          + esc(t.columns.type) + '</th><th scope="col">' + esc(t.columns.size) + '</th></tr></thead><tbody>'
          + items.map((item) => '<tr class="rw-arke-row' + tone(item) + '"' + attrs(item) + '><td>' + fileIcon(item)
            + '<span title="' + esc(fs.itemName(item)) + '">' + esc(fs.itemName(item)) + '</span></td><td>'
            + esc(typeLabel(item)) + '</td><td>' + esc(item.size) + '</td></tr>').join('') + '</tbody></table>';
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
      if (returnFocus) (menuReturn?.isConnected ? menuReturn : region).focus({ preventScroll: true });
    }
    function showMenu(clientX, clientY, item, returnTo) {
      if (item && !selected.has(item.id)) showSelection(item.id);
      menuReturn = returnTo;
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
        actions.push(['refresh', text('refresh')], ['view', view === 'grid' ? text('details') : text('grid')]);
      }
      menu.innerHTML = actions.map(([id, label, shortcut]) => '<button type="button" data-action="' + id + '"><span>'
        + esc(label) + '</span>' + (shortcut ? '<kbd>' + shortcut + '</kbd>' : '') + '</button>').join('');
      menu.hidden = false;
      const rect = root.getBoundingClientRect();
      const x = (clientX - rect.left) * root.clientWidth / (rect.width || 1);
      const y = (clientY - rect.top) * root.clientHeight / (rect.height || 1);
      menu.style.left = Math.max(4, Math.min(x, root.clientWidth - menu.offsetWidth - 4)) + 'px';
      menu.style.top = Math.max(4, Math.min(y, root.clientHeight - menu.offsetHeight - 4)) + 'px';
      menu.querySelector('button')?.focus({ preventScroll: true });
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
        case 'nav': navigate(control.dataset.path); return;
        case 'go-up': navigate(fs.parent(path)); return;
        case 'sidebar': st.showPlaces = !st.showPlaces; rerender(); return;
        case 'settings':
          st.arkeSettingsOpen = !st.arkeSettingsOpen;
          st.showPlaces = false;
          root.querySelector('.rw-arke-nav').classList.remove('is-expanded');
          root.querySelector('[data-action="sidebar"]').setAttribute('aria-expanded', 'false');
          updateSelection();
          return;
        case 'inspector':
          st.inspectorOpen = st.arkeSettingsOpen || !st.inspectorOpen;
          st.arkeSettingsOpen = false;
          updateSelection();
          return;
        case 'view-grid': activeTab.view = 'grid'; rerender(); return;
        case 'view-details': activeTab.view = 'details'; rerender(); return;
        case 'view': activeTab.view = view === 'grid' ? 'details' : 'grid'; rerender(); return;
        case 'sort': activeTab.sort = activeTab.sort === 1 ? -1 : 1; renderItems(); return;
        case 'switch-tab': st.activeTabId = control.dataset.tabId; rerender(); return;
        case 'close-tab': {
          if (st.tabs.length < 2) return;
          const idx = st.tabs.findIndex((tab) => tab.id === control.dataset.tabId);
          if (idx < 0) return;
          const [closed] = st.tabs.splice(idx, 1);
          if (st.activeTabId === closed.id) st.activeTabId = st.tabs[Math.max(0, idx - 1)].id;
          rerender();
          return;
        }
        case 'new-tab': {
          const id = 'tab-' + st.nextTabSeq++;
          st.tabs.push({ id, path: 'home', selectedId: null });
          st.activeTabId = id;
          rerender();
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
      if (control?.dataset.action === 'more') {
        if (!menu.hidden) { dismissMenu(true); return; }
        const rect = control.getBoundingClientRect();
        showMenu(rect.left, rect.bottom + 3, null, control);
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
    root.addEventListener('keydown', (event) => {
      if (event.isComposing) return;
      const key = event.key.toLowerCase();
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
      if ((event.ctrlKey || event.metaKey) && key === 'f') {
        event.preventDefault();
        event.stopPropagation();
        search.focus();
        search.select();
        return;
      }
      if (event.target.closest('input,textarea') || !region.contains(event.target)) return;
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
      zoom: '缩放', original: '适合窗口', canvas: '标注画布', capture: '实录缩略图', captureRegion: '实录可见区域', arch: '系统组件'
    },
    en: {
      title: 'Paint', untitled: 'Untitled', file: 'File', home: 'Home', view: 'View', tools: 'Tools',
      width: 'Size', colors: 'Colors', pencil: 'Pencil', brush: 'Brush', eraser: 'Eraser',
      undo: 'Undo', redo: 'Redo', clear: 'Clear marks', blank: 'New canvas', sample: 'Open sunset capture',
      zoom: 'Zoom', original: 'Fit to window', canvas: 'Annotation canvas', capture: 'Recording thumbnail', captureRegion: 'Visible area from recording', arch: 'System components'
    },
    ko: {
      title: '그림판', untitled: '제목 없음', file: '파일', home: '홈', view: '보기', tools: '도구',
      width: '크기', colors: '색', pencil: '연필', brush: '붓', eraser: '지우개',
      undo: '실행 취소', redo: '다시 실행', clear: '표시 지우기', blank: '새 캔버스', sample: '일몰 캡처 열기',
      zoom: '확대/축소', original: '창에 맞추기', canvas: '주석 캔버스', capture: '실록 썸네일', captureRegion: '실록에 보이는 영역', arch: '시스템 구성 요소'
    }
  };
  const paintText = (locale = '') => PAINT_COPY[String(locale).slice(0, 2).toLowerCase()] || PAINT_COPY.en;
  const paintColors = ['#1a191b', '#f5f5f5', '#6a6a74', '#c6c6cc', '#79449e', '#c79de0', '#df314f', '#eea1a8',
    '#bb6134', '#ffb263', '#e8ae00', '#f9d35e', '#38499c', '#8ca2ed', '#1375bf', '#85c7ef'];
  const paintIconPath = {
    pencil: 'm4 20 3-1 13-13-3-3L4 16v4zm11-15 3 3',
    brush: 'm10 12 8-9c2-2 5 1 3 3l-9 8m-2-2c-3-1-5 1-5 4 0 2-1 3-3 4 5 0 9 0 10-6z',
    eraser: 'm4 13 8-9a2 2 0 0 1 3 0l5 4a2 2 0 0 1 0 3l-8 9H9zm4-4 8 7M12 20h9',
    undo: 'm8 4-5 5 5 5M3 9h11a6 6 0 0 1 0 12', redo: 'm16 4 5 5-5 5m5-5H10a6 6 0 0 0 0 12',
    clear: 'M4 7h16m-14 0 1 13h10l1-13M9 7V4h6v3', open: 'M3 6h7l2 3h9v11H3z',
    menu: 'm6 9 6 6 6-6', minus: 'M6 12h12', plus: 'M6 12h12m-6-6v12'
  };
  const paintIcon = (key) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paintIconPath[key] + '"/></svg>';

  function preparePaint(state, item) {
    const paint = state.arch.paint;
    if (item === undefined) return;
    if (item && !isPaintImage(item)) return;
    if ((!item && !paint.picture) || (item && paint.picture?.id === item.id)) return;
    paint.picture = item ? { id: item.id, name: item.name, frame: [...item.frame] } : null;
    paint.strokes = [];
    paint.redo = [];
    paint.zoom = 100;
  }

  function isPaintImage(item) {
    return Array.isArray(item?.frame) && item.frame.length === 2 &&
      item.frame.every((n, i) => Number.isInteger(n) && n >= 0 && n <= (i ? 1080 - 98 : 1920 - 158));
  }

  function getPaintTitle(state, locale) {
    const labels = paintText(locale);
    return (state.arch.paint.picture?.name || labels.untitled) + ' - ' + labels.title;
  }

  function renderPaint(container, api) {
    const st = api.state.arch;
    const paint = st.paint;
    const locale = api.t().apps.arke.places.desktop === '桌面' ? 'zh'
      : api.t().apps.arke.places.desktop === '바탕 화면' ? 'ko' : 'en';
    const t = paintText(locale);
    const picture = paint.picture;
    const frame = picture?.frame;
    // The sunset tile references this crop in the Arke recording. Copies keep the same frame.
    const sunset = frame?.[0] === 1423 && frame?.[1] === 495;
    const size = sunset ? 1152 : 800;
    const height = sunset ? 518 : frame ? 496 : 450;
    const zoom = (paint.zoom ||= 100);
    const action = (id, icon, label) => '<button type="button" data-paint="' + id + '" title="' + esc(label)
      + '" aria-label="' + esc(label) + '">' + (icon ? paintIcon(icon) : '') + '<span>' + esc(label) + '</span></button>';

    container.onclick = null;
    container.innerHTML = `
      <div class="sv-paint">
        <header class="sv-paint-tabs">
          <button type="button" data-paint="file" class="sv-paint-file" aria-haspopup="true" aria-expanded="false">${esc(t.file)}</button>
          <button type="button" data-paint="home" aria-pressed="true">${esc(t.home)}</button>
          <button type="button" data-paint="view" aria-pressed="false">${esc(t.view)}</button>
          <span class="sv-paint-quick">${action('undo', 'undo', t.undo)}${action('redo', 'redo', t.redo)}</span>
        </header>
        <div class="sv-paint-file-menu" hidden>
          ${action('blank', null, t.blank)}
          ${action('sample', 'open', t.sample)}
          ${action('arch', null, t.arch)}
        </div>
        <div class="sv-paint-ribbon">
          <section class="sv-paint-group">
            <div class="sv-paint-tool-row">
              ${['pencil','brush','eraser'].map(tool => `<button type="button" data-tool="${tool}" title="${esc(t[tool])}" aria-label="${esc(t[tool])}" aria-pressed="${paint.tool === tool}">${paintIcon(tool)}</button>`).join('')}
            </div>
            <span>${esc(t.tools)}</span>
          </section>
          <section class="sv-paint-group">
            <div class="sv-paint-tool-row">
              <input type="range" class="sv-paint-size" aria-label="${esc(t.width)}" min="1" max="40" value="${paint.size}">
              <output class="sv-paint-px">${paint.size} px</output>
            </div>
            <span>${esc(t.width)}</span>
          </section>
          <section class="sv-paint-group sv-paint-colors">
            <div class="sv-paint-swatches">
              <span class="sv-paint-current" aria-hidden="true"></span>
              ${paintColors.map((color, i) => `<button type="button" data-color="${i}" aria-label="${color}" title="${color}" style="--swatch:${color}" aria-pressed="${paint.color === color}"></button>`).join('')}
            </div>
            <span>${esc(t.colors)}</span>
          </section>
          <section class="sv-paint-group sv-paint-clear">${action('clear','clear',t.clear)}</section>
        </div>
        <div class="sv-paint-ribbon sv-paint-view" hidden>
          <section class="sv-paint-group">${action('fit',null,t.original)}</section>
          <section class="sv-paint-group">${action('less','minus',t.zoom + ' −')}</section>
          <section class="sv-paint-group">${action('more','plus',t.zoom + ' +')}</section>
        </div>
        <div class="sv-paint-well">
          <div class="sv-paint-sheet" style="--paint-zoom:${zoom}%;--paint-scale:${zoom / 100};--paint-ratio:${size}/${height}">
            ${frame ? `<svg class="sv-paint-picture" aria-hidden="true" viewBox="${frame.join(' ')} 158 98"><image href="assets/pictures.webp" width="1920" height="1080"/></svg>` : ''}
            ${sunset ? '<img class="sv-paint-picture sv-paint-capture" src="assets/sunset.webp?v=sv09sunset1" alt="" draggable="false">' : ''}
            <canvas width="${size}" height="${height}" aria-label="${esc(t.canvas)}"></canvas>
          </div>
        </div>
        <footer class="sv-paint-footer">
          <span class="sv-paint-document-note">${frame ? esc(sunset ? t.captureRegion : t.capture) + ' · ' + esc(paint.picture.name) : esc(t.untitled)}</span>
          <label><output class="sv-paint-zoom-value">${zoom}%</output><input type="range" aria-label="${esc(t.zoom)}" min="25" max="175" step="5" value="${zoom}"></label>
        </footer>
      </div>`;

    const root = container.querySelector('.sv-paint');
    const canvas = root.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const redo = (paint.redo ||= []);
    const fileMenu = root.querySelector('.sv-paint-file-menu');
    const sheet = root.querySelector('.sv-paint-sheet');
    const zoomInput = root.querySelector('.sv-paint-footer input');
    const largeCapture = root.querySelector('.sv-paint-capture');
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

    function setMenu(open) {
      fileMenu.hidden = !open;
      root.querySelector('[data-paint="file"]').setAttribute('aria-expanded', String(open));
    }
    function controls() {
      root.querySelector('[data-paint="undo"]').disabled = paint.strokes.length === 0;
      root.querySelector('[data-paint="redo"]').disabled = redo.length === 0;
      root.querySelector('[data-paint="clear"]').disabled = paint.strokes.length === 0;
      root.querySelector('.sv-paint-current').style.setProperty('--swatch', paint.color);
    }
    function segment(mark, first, last) {
      if (!ctx) return;
      ctx.globalCompositeOperation = mark.tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = mark.color;
      ctx.fillStyle = mark.color;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = mark.width;
      ctx.beginPath();
      if (!last) {
        ctx.arc(first[0], first[1], mark.width / 2, 0, 2 * Math.PI);
        ctx.fill();
      } else {
        ctx.moveTo(...first);
        ctx.lineTo(...last);
        ctx.stroke();
      }
    }
    function repaint() {
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const mark of paint.strokes) {
          if (!mark.points.length) continue;
          segment(mark, mark.points[0]);
          for (let i = 1; i < mark.points.length; i++) segment(mark, mark.points[i - 1], mark.points[i]);
        }
      }
      controls();
    }
    function setZoom(value) {
      paint.zoom = Math.max(25, Math.min(175, Number(value) || 100));
      sheet.style.setProperty('--paint-zoom', paint.zoom + '%');
      sheet.style.setProperty('--paint-scale', String(paint.zoom / 100));
      root.querySelector('.sv-paint-zoom-value').textContent = paint.zoom + '%';
      zoomInput.value = paint.zoom;
    }
    function setTab(view) {
      root.querySelector('.sv-paint-ribbon:not(.sv-paint-view)').hidden = view;
      root.querySelector('.sv-paint-view').hidden = !view;
      root.querySelector('[data-paint="view"]').setAttribute('aria-pressed', String(view));
      root.querySelector('[data-paint="home"]').setAttribute('aria-pressed', String(!view));
    }
    function undo() {
      if (stroke || !paint.strokes.length) return;
      redo.push(paint.strokes.pop());
      repaint();
    }
    function redoMark() {
      if (stroke || !redo.length) return;
      paint.strokes.push(redo.pop());
      repaint();
    }
    function open(item) {
      preparePaint(api.state, item);
      renderPaint(container, api);
      container.querySelector('.sv-paint-file').focus();
    }
    root.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      const key = button?.dataset.paint;
      if (!button) return;
      if (key === 'file') { setMenu(fileMenu.hidden); return; }
      setMenu(false);
      if (button.dataset.tool) {
        paint.tool = button.dataset.tool;
        root.querySelectorAll('[data-tool]').forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
      } else if (button.dataset.color !== undefined) {
        paint.color = paintColors[Number(button.dataset.color)];
        root.querySelectorAll('[data-color]').forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
        controls();
      } else if (key === 'undo') undo();
      else if (key === 'redo') redoMark();
      else if (key === 'clear' && !stroke) { paint.strokes.length = redo.length = 0; repaint(); }
      else if (key === 'blank') { paint.strokes.length = redo.length = 0; open(null); }
      else if (key === 'sample') {
        const item = api.files?.get('sample_frame_5');
        if (item) open(item);
      } else if (key === 'arch') { st.tab = 'arch'; renderArch(container, api); }
      else if (key === 'home' || key === 'view') setTab(key === 'view');
      else if (key === 'fit') setZoom(100);
      else if (key === 'less' || key === 'more') setZoom(paint.zoom + (key === 'more' ? 10 : -10));
    });
    root.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !fileMenu.hidden) {
        event.stopPropagation();
        setMenu(false);
        root.querySelector('[data-paint="file"]').focus();
      }
      if (event.ctrlKey || event.metaKey) {
        const key = event.key.toLowerCase();
        if (key !== 'z' && key !== 'y') return;
        event.preventDefault();
        event.stopPropagation();
        if (key === 'y' || event.shiftKey) redoMark(); else undo();
      }
    });
    root.querySelector('.sv-paint-size').addEventListener('input', (event) => {
      paint.size = Number(event.target.value);
      root.querySelector('.sv-paint-px').textContent = paint.size + ' px';
    });
    zoomInput.addEventListener('input', () => setZoom(zoomInput.value));

    const point = (event) => {
      const box = canvas.getBoundingClientRect();
      return [Math.min(size, Math.max(0, (event.clientX - box.left) * size / (box.width || 1))),
        Math.min(height, Math.max(0, (event.clientY - box.top) * height / (box.height || 1)))];
    };
    canvas.addEventListener('pointerdown', (event) => {
      if (pointerId !== null || event.button !== 0) return;
      event.preventDefault();
      setMenu(false);
      pointerId = event.pointerId;
      canvas.setPointerCapture(pointerId);
      const first = point(event);
      const width = paint.tool === 'pencil' ? Math.max(1, paint.size * .42) : paint.size;
      stroke = { tool: paint.tool, color: paint.color, width, points: [first] };
      paint.strokes.push(stroke);
      redo.length = 0;
      segment(stroke, first);
      controls();
    });
    canvas.addEventListener('pointermove', (event) => {
      if (!stroke || pointerId !== event.pointerId) return;
      const next = point(event);
      const previous = stroke.points[stroke.points.length - 1];
      if (Math.hypot(next[0] - previous[0], next[1] - previous[1]) < .35) return;
      stroke.points.push(next);
      segment(stroke, previous, next);
    });
    const end = (event) => {
      if (pointerId === event.pointerId) { stroke = null; pointerId = null; }
    };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, end);

    repaint();
    container.dispatchEvent(new CustomEvent('rw-paint-document', {
      bubbles: true,
      detail: { name: paint.picture?.name || t.untitled, title: getPaintTitle(api.state, locale) }
    }));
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
