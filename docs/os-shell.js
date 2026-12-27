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

  const LAYOUT_SHORTCUT = 'Alt+Shift+L';
  const DESKTOP_SHORTCUT = 'Alt+Shift+D';
  const WORKSPACE_SHORTCUT = 'Alt+Shift+W';
  const DESKTOP_GRID = { width: 104, height: 76, gapX: 6, gapY: 4, insetX: 10, insetY: 9 };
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
      iconAnchor: null, sortIcons: '', iconSize: 'medium', iconSlots: new Map(), wallpaper: 'venom'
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
    let switcherOpen = false;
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
    let isStageVisible = true;
    let cancelGesture = null;
    let desktopIconGesture = false;
    let iconGrid = null;
    let dropTargetEl = null;

    function systemDesktopIcons() {
      const labels = t().desktop.icons;
      const copy = desktopCopy();
      return [
        { id: 'profile', appId: 'arke', openPath: 'profile', icon: 'folder', label: 'Administrator' },
        { id: 'thispc', appId: 'arke', openPath: 'thispc', icon: 'thispc', label: labels.thispc },
        { id: 'network', appId: 'arke', openPath: 'network', icon: 'network', label: copy.network },
        { id: 'recycle', appId: 'arke', openPath: 'recycle', dest: 'recycle', icon: 'recycle', label: labels.recycle },
        { id: 'settings', appId: 'settings', icon: 'settings', label: copy.settings }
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
    const windowIcon = (win) => win.appId === 'arke' ? '<img class="sv-app-icon" alt="" src="assets/arke.png">' :
      win.appId === 'argus' ? '<img class="sv-app-icon" alt="" src="assets/argus.svg">' : ICONS[win.appId === 'arch' && state.arch.tab === 'paint' ? 'paint' : win.appId];

    // Default staggered bounds cleanly separated from the left icon column (Column 1 <= 136px)
    const DEFAULT_GEOM = {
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

    root.addEventListener('rw-arke-location', e => {
      const win=e.target.closest('.rw-win');
      if (!win) return;
      const title=e.detail.name + ' - Arke';
      win.querySelector('.rw-win-name').textContent=title;
      win.setAttribute('aria-label',title);
      const task=root.querySelector('[data-tb-app="arke"]');
      if (task?.querySelector('.rw-tb-app-txt')) {
        task.querySelector('.rw-tb-app-txt').textContent=title;
        task.title=title; task.setAttribute('aria-label',title);
      }
    });

    function getAppTitle(win) {
      if (win.appId === 'argus') return 'Argus';
      if (win.appId === 'arke') {
        const tab = state.arke.tabs.find(x => x.id === state.arke.activeTabId);
        if (tab) return files.name(tab.path) + ' - Arke';
      }
      const tt = t();
      if (win.appId === 'arch' && state.arch.tab === 'paint') {
        return tt.startMenu.items.paint.name;
      }
      return tt.apps[win.appId]?.title || win.appId;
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

    function triggerRecovery() {
      // Idempotency lock: repeated triggers during recovery window are no-ops
      if (shellStatus === 'recovering') return false;
      shellStatus = 'recovering';
      startOpen = false;
      quickOpen = false;
      switcherOpen = false;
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
      if (!perform() || !iconGrid) return;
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

    const appApi = {
      atDesktopPoint,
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
      const base = DEFAULT_GEOM[appId];
      const w = Math.min(base.w, Math.max(360, (stageW || 1000) - base.x - 16));
      const h = Math.min(base.h, Math.max(260, (stageH || 580) - 28));
      const x = Math.min(base.x, Math.max(140, (stageW || 1000) - w - 12));
      const y = Math.max(10, Math.min(base.y, (stageH || 580) - h - 10));
      win = { id: 'win-' + appId, appId, x, y, w, h, desktop: currentDesktop, minimized: false, maximized: false, snapped: null, z: 0 };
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
      // An occupied snap slot keeps its window. The incoming window keeps its floating bounds.
      if (win.snapped && desktopWindows(target).some((other) => other.snapped === win.snapped)) {
        win.snapped = null;
      }
      win.desktop = target;
      repairDesktopFocus(source);
    }

    function activateWindow(win) {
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
      if (appId !== 'paint' && !Object.hasOwn(DEFAULT_GEOM, appId)) return null;
      startOpen = false;
      quickOpen = false;
      switcherOpen = false;
      contextMenu = null;
      mobileWinPickerOpen = false;
      layoutsOpen = false;
      hideOverview();
      hideTaskPreview();

      let needsRerender = false;
      if (appId === 'paint') {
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
      if (needsRerender) win.needsRender = true;
      activateWindow(win);
      renderWorkspace();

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
      switcherOpen = false;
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

    function setWindowLayout(win, layout) {
      win.maximized = layout === 'max';
      win.snapped = layout === 'left' || layout === 'right' ? layout : null;
      if (win.snapped) {
        for (const other of desktopWindows(win.desktop)) {
          if (other !== win && other.snapped === win.snapped) other.snapped = null;
        }
      }
    }

    function toggleMaximizeWindow(win) {
      setWindowLayout(win, win.maximized ? null : 'max');
      activateWindow(win);
      renderWorkspace();
    }

    function closeWindow(winId) {
      const idx = windows.findIndex((w) => w.id === winId);
      if (idx === -1) return;
      cancelGesture?.();
      hideTaskPreview();
      const hadFocus = document.activeElement?.closest('.rw-win')?.dataset.winId === winId;
      const [closed] = windows.splice(idx, 1);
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
    const layoutButton = root.querySelector('[data-bezel="layouts"]');
    const layoutsPanel = root.querySelector('.rw-wm-panel');
    const overviewPanel = root.querySelector('.rw-ws-overview');
    const previewPanel = root.querySelector('.rw-ws-preview');

    function renderBezel() {
      const tt = t().bezel;
      const isFs = cssFullscreen || Boolean(document.fullscreenElement && root.contains(document.fullscreenElement));
      root.classList.toggle('os-fullscreen', cssFullscreen);

      root.querySelector('.rw-bezel-title').textContent = tt.brand;
      root.querySelector('[data-role="bezel-sim"]').textContent = tt.simBadge;
      const layoutsTitle = LAYOUT_COPY[locale].title;
      layoutButton.querySelector('span').textContent = layoutsTitle;
      layoutButton.title = `${layoutsTitle} (${LAYOUT_SHORTCUT})`;
      layoutButton.disabled = shellStatus === 'recovering';
      root.querySelector('[data-bezel="crash"]').textContent = tt.crashTest;
      root.querySelector('[data-bezel="fullscreen"]').textContent = isFs ? tt.exitFullscreen : tt.fullscreen;
      root.querySelector('.rw-bezel-status').textContent = shellStatus === 'recovering' ? tt.statusRecovering : tt.statusRunning;
      root.querySelector('.rw-bezel-hint').textContent = tt.shortcutHint;
    }

    function toggleDesktop() {
      cancelGesture?.();
      hideOverview();
      hideTaskPreview();
      if (currentDesktop.showingDesktop || windows.some(windowIsVisible)) currentDesktop.showingDesktop = !currentDesktop.showingDesktop;
      startOpen = false;
      quickOpen = false;
      switcherOpen = false;
      contextMenu = null;
      mobileWinPickerOpen = false;
      renderWorkspace();
    }

    function toggleLayouts() {
      if (shellStatus === 'recovering') return;
      hideOverview();
      hideTaskPreview();
      layoutsOpen = !layoutsOpen;
      startOpen = false;
      quickOpen = false;
      switcherOpen = false;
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
      const apps = Object.keys(DEFAULT_GEOM);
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
        <p class="rw-wm-hint">${esc(compact ? copy.compact : copy.hint)}</p>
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
          layoutsOpen = false;
          switcherOpen = true;
          renderPopovers();
          (root.querySelector('[data-sw-win]') || root).focus({ preventScroll: true });
        }
      };
    }

    function layoutDesktopIcons() {
      const layer = desktopIconsLayer;
      const icons = Array.from(layer.querySelectorAll('.rw-desk-icon'));
      const size = currentDesktop.iconSize;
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

      // Keep visible manual cells when the desktop temporarily gets smaller.
      for (const icon of icons) {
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
      const { width, height, gapX, gapY } = grid?.metrics || DESKTOP_GRID;
      let draggedIcons = [];
      let draggedIds = [];
      let fileIds = [];
      let position = null;
      let destination = '';
      let canPlace = false;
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
        canPlace = !destination && onDesktop && anchorMoved;
        dropMarker.hidden = !canPlace;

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
        else if (canPlace) applyTranslatedSlots(grid, position);
      });
    }

    function openDesktopIcon(button) {
      if (!button) return;
      const { appId, openPath, fileId } = button.dataset;
      openApp(appId, { path: openPath || undefined, fileId: openPath === 'desktop' ? fileId : undefined });
    }

    function renderDesktopIcons() {
      if (desktopIconGesture) cancelGesture?.();
      const layer = desktopIconsLayer;
      const focusedId = document.activeElement?.closest('.rw-desk-icon')?.dataset.iconId;
      const items = files.list('desktop').map((item) => ({
        id: item.id, fileId: item.id, appId: 'arke', openPath: item.path || 'desktop', dest: item.path,
        icon: item.path ? 'folder' : 'file', label: item.name, type: item.typeKey
      }));
      if (currentDesktop.sortIcons) {
        const byName = (a, b) => a.label.localeCompare(b.label, locale, { numeric: true });
        items.sort(currentDesktop.sortIcons === 'type'
          ? (a, b) => String(a.type).localeCompare(String(b.type), locale) || byName(a, b)
          : byName);
      }
      const allIcons = [...systemDesktopIcons(), ...items];
      const visibleIds = new Set(allIcons.map((icon) => icon.id));
      for (const desk of desktops) {
        desk.selectedIcons = new Set(Array.from(desk.selectedIcons).filter((id) => visibleIds.has(id)));
        if (!visibleIds.has(desk.iconAnchor)) desk.iconAnchor = null;
        for (const id of desk.iconSlots.keys()) if (!visibleIds.has(id)) desk.iconSlots.delete(id);
      }

      layer.setAttribute('aria-label', desktopCopy().group);
      layer.innerHTML = allIcons.map((icon) => `
        <button type="button" class="rw-desk-icon" data-icon-id="${esc(icon.id)}" data-app-id="${esc(icon.appId)}"
          data-open-path="${esc(icon.openPath || '')}" data-file-id="${esc(icon.fileId || '')}" ${icon.dest ? `data-file-dest="${esc(icon.dest)}"` : ''}
          title="${esc(icon.label)}" aria-pressed="false">
          <span class="rw-desk-glyph">${DESKTOP_ART[icon.icon]}</span>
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

    function layoutBounds(layout) {
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      if (layout === 'max') return { x: 0, y: 0, w, h };
      const gap = 6;
      const leftW = Math.floor((w - gap * 3) / 2);
      return layout === 'left'
        ? { x: gap, y: gap, w: leftW, h: h - gap * 2 }
        : { x: leftW + gap * 2, y: gap, w: w - leftW - gap * 3, h: h - gap * 2 };
    }

    function applyBounds(el, { x, y, w, h }) {
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
    }

    function renderWindows() {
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
        applyBounds(el, settled ? layoutBounds(win.maximized ? 'max' : win.snapped) : floatingBounds(win));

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
          appsMod.renderApp(win.appId, el.querySelector('.rw-win-body'), appApi);
        }
      });
    }

    function stagePoint(e) {
      const rect = stageEl.getBoundingClientRect();
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      return { x: (e.clientX - rect.left) * w / (rect.width || 1), y: (e.clientY - rect.top) * h / (rect.height || 1), w, h };
    }

    function snapAt({ x, y, w, h }) {
      if (y < -28 || y > h + 12 || x < -36 || x > w + 36) return null;
      if (y <= 20) return 'max';
      if (x <= 24) return 'left';
      if (x >= w - 24) return 'right';
      return null;
    }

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
        const free = floatingBounds(win);
        const offsetX = layout ? clamp((origin.x - start.x) / Math.max(1, start.w), 0, 1) * free.w : origin.x - start.x;
        const offsetY = clamp(origin.y - start.y, 0, 32);
        let dragging = false;
        let candidate = null;

        const move = (ev) => {
          const point = stagePoint(ev);
          if (!dragging && Math.hypot(point.x - origin.x, point.y - origin.y) < 5) return;
          if (!dragging) {
            dragging = true;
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
          if (!reducedMotion && currentDesktop.wallpaper === 'venom') alloy.attach(win);
        };
        trackPointer(e, bar, move, (drop) => {
          if (drop) move(drop);
          snapPreview.hidden = true;
          el.classList.remove('rw-wm-dragging');
          alloy.release();
          if (!dragging) return;
          lastDragEnd = performance.now();
          if (!drop || candidate) Object.assign(win, previousBounds);
          setWindowLayout(win, drop ? candidate : layout);
          renderWindows();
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
      startOpen = false;
      quickOpen = false;
      switcherOpen = false;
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

    function renderTaskbar() {
      const tt = t();
      const tb = root.querySelector('.rw-taskbar');
      const runningIds = windows.map((win) => win.appId);
      const openOrPinned = new Set([...[...taskbarPins].filter(id => id !== 'arke'), ...runningIds]);
      const fwOn = state.security.firewallOn;
      const focused = tb.contains(document.activeElement) ? document.activeElement : null;
      const appScroll = tb.querySelector('.rw-tb-apps')?.scrollLeft ?? 0;
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;

      function appButton(appId) {
        const win = windows.find((item) => item.appId === appId);
        const isActive = win && currentDesktop.activeWinId === win.id && windowIsVisible(win);
        const elsewhere = win && win.desktop !== currentDesktop;
        const arke = appId === 'arke';
        const paint = appId === 'arch' && (win ? state.arch.tab === 'paint' : preferredArchApp === 'paint');
        const label = win ? getAppTitle(win) : paint ? tt.startMenu.items.paint.name : tt.apps[appId].title;
        const title = elsewhere ? `${label} · ${desktopName(win.desktop)}` : label;
        return `
          <button type="button" class="rw-tb-app ${arke ? 'rw-tb-arke' : ''} ${win ? 'is-open' : ''} ${isActive ? 'is-active' : ''}${elsewhere ? ' rw-ws-elsewhere' : ''}"
            data-tb-app="${appId}" title="${esc(title)}" aria-label="${esc(title)}"
            ${win ? 'aria-haspopup="dialog" aria-controls="rw-ws-preview" aria-keyshortcuts="ArrowUp" aria-expanded="false"' : ''}>
            ${startArtwork(paint ? 'paint' : appId)}
            ${win ? `<span class="rw-tb-app-txt">${esc(label)}</span>` : ''}
            <i class="rw-tb-pill"></i>
          </button>
        `;
      }

      tb.innerHTML = `
        <div class="rw-tb-left">
          <button type="button" class="rw-tb-start ${startOpen ? 'is-open' : ''}" data-tb="start" aria-label="${esc(tt.taskbar.start)}"
            title="${esc(tt.taskbar.start)}" aria-expanded="${startOpen}" aria-controls="rw-sv-start-menu" aria-keyshortcuts="Alt+S Control+Space">
            ${ICONS.win}
          </button>
          ${runningIds.includes('arke') ? `<button type="button" class="rw-tb-app rw-tb-arke" data-tb="files" title="${esc(tt.apps.arke.title)}" aria-label="${esc(tt.apps.arke.title)}">${startArtwork('arke')}</button>` : appButton('arke')}
        </div>

        <div class="rw-tb-apps">
          ${[...openOrPinned].map(appButton).join('')}
        </div>

        <div class="rw-tb-tray">
          <button type="button" class="rw-tray-btn rw-ws-trigger${overviewOpen ? ' is-open' : ''}" data-tb="desktops" title="${esc(workspaceCopy().title)} (${WORKSPACE_SHORTCUT})" aria-label="${esc(workspaceCopy().title + ' · ' + desktopName(currentDesktop))}" aria-expanded="${overviewOpen}" aria-controls="rw-ws-overview" aria-haspopup="dialog" aria-keyshortcuts="${WORKSPACE_SHORTCUT}"${shellStatus === 'recovering' ? ' disabled' : ''}>
            ${ICONS.desktops}<span aria-hidden="true">${currentDesktop.number}</span>
          </button>
          <button type="button" class="rw-tray-btn rw-fw-badge ${fwOn ? 'is-safe' : 'is-risk'}" data-tb="firewall" title="${esc(fwOn ? tt.taskbar.trayFirewallOn : tt.taskbar.trayFirewallOff)}">
            ${ICONS.shield}
          </button>
          <button type="button" class="rw-tray-btn rw-ime-btn" data-tb="ime" title="${esc(tt.taskbar.trayIme)}" aria-label="${esc(tt.taskbar.trayIme)}">${esc(tt.langLabel)}</button>
          <button type="button" class="rw-tray-btn rw-tray-bluetooth${state.quick.bluetooth ? '' : ' is-off'}" data-tb="devices"
            title="${esc(tt.quickSettings.bluetooth)}" aria-label="${esc(tt.quickSettings.bluetooth)}">${START_ICONS.bluetooth}</button>
          <button type="button" class="rw-tray-btn rw-tray-connect${quickOpen ? ' is-open' : ''}" data-tb="quick"
            title="${esc(tt.taskbar.trayQuick)}" aria-label="${esc(tt.taskbar.trayQuick)}" aria-expanded="${quickOpen}">
            <span aria-hidden="true" class="${state.quick.wifi ? '' : 'is-off'}">${ICONS.thispc}</span>
            <span aria-hidden="true">${state.quick.volume > 0 ? START_ICONS.volume : START_ICONS.mute}</span>
          </button>
          <div class="rw-tray-clock" title="${esc(tt.taskbar.trayClockTitle)}">
            <b>${esc(timeStr)}</b>
            <span>${esc(dateStr)}</span>
          </div>
          <button type="button" class="rw-tray-btn rw-tray-desktop" data-tb="desktop" aria-pressed="${currentDesktop.showingDesktop}"
            title="${esc(currentDesktop.showingDesktop ? LAYOUT_COPY[locale].resume : LAYOUT_COPY[locale].desktop)}"
            aria-label="${esc(currentDesktop.showingDesktop ? LAYOUT_COPY[locale].resume : LAYOUT_COPY[locale].desktop)}"></button>
        </div>
      `;

      tb.querySelector('.rw-tb-apps').scrollLeft = appScroll;
      if (focused?.dataset.tbApp) tb.querySelector(`[data-tb-app="${focused.dataset.tbApp}"]`)?.focus({ preventScroll: true });
      if (focused?.dataset.tb) tb.querySelector(`[data-tb="${focused.dataset.tb}"]`)?.focus({ preventScroll: true });
      if (preview?.anchor && !preview.anchor.isConnected) {
        preview.anchor = tb.querySelector(`[data-tb-app="${preview.win.appId}"]`);
        preview.anchor?.setAttribute('aria-expanded', 'true');
        positionTaskPreview();
      }

      tb.onclick = (e) => {
        const appBtn = e.target.closest('[data-tb-app]');
        if (appBtn) {
          hideTaskPreview();
          const appId = appBtn.dataset.tbApp;
          if (appId === 'arch' && preferredArchApp === 'paint' && !windows.some((win) => win.appId === 'arch')) openApp('paint');
          else toggleTaskbarApp(appId);
          return;
        }
        const actBtn = e.target.closest('[data-tb]');
        if (!actBtn) return;
        const act = actBtn.dataset.tb;
        if (act === 'files') { openApp('arke'); return; }
        if (act === 'desktops') {
          toggleOverview();
          return;
        }
        if (act === 'desktop') {
          toggleDesktop();
          return;
        }
        hideOverview();
        hideTaskPreview();
        if (act === 'start') {
          startOpen = !startOpen;
          quickOpen = false;
          switcherOpen = false;
          renderPopovers();
          renderTaskbar();
        } else if (act === 'firewall') {
          openApp('settings');
        } else if (act === 'ime') {
          const order = ['zh-CN', 'en', 'ko'];
          const next = order[(order.indexOf(locale) + 1) % order.length];
          setLocale(next);
        } else if (act === 'quick' || act === 'devices') {
          quickOpen = act === 'devices' || !quickOpen;
          startOpen = false;
          switcherOpen = false;
          renderPopovers();
          renderTaskbar();
          if (act === 'devices') root.querySelector('[data-qs="bt"]')?.focus({ preventScroll: true });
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
      if (!preview) return;
      const { source, win, frame } = preview;
      const clone = source.cloneNode(true);
      clone.classList.add('rw-ws-thumbnail-body');
      clone.inert = true;
      const original = [source, ...source.querySelectorAll('*')];
      const copied = [clone, ...clone.querySelectorAll('*')];
      preview.scrollers = [];
      preview.fields = [];
      preview.surfaces = [];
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
          preview.surfaces.push([from, canvas]);
        } else if (from.matches('audio, iframe, object, embed, source')) {
          to.remove();
        } else {
          if (from.matches('input, textarea, select')) preview.fields.push([from, to]);
          if (from === source || from.scrollHeight > from.clientHeight || from.scrollWidth > from.clientWidth) {
            preview.scrollers.push([from, to]);
          }
        }
      }

      const size = win.maximized || win.snapped ? layoutBounds(win.maximized ? 'max' : win.snapped) : floatingBounds(win);
      const compact = isMobileWidth(root);
      const width = source.clientWidth || Math.max(1, (compact ? stageEl.clientWidth - 14 : size.w - 2));
      const height = source.clientHeight || Math.max(1, (compact ? stageEl.clientHeight - 14 : size.h) - 38);
      const ratio = Math.min(frame.clientWidth / width, frame.clientHeight / height, 1);
      clone.style.width = `${width}px`;
      clone.style.height = `${height}px`;
      clone.style.left = `${Math.max(0, (frame.clientWidth - width * ratio) / 2)}px`;
      clone.style.top = `${Math.max(0, (frame.clientHeight - height * ratio) / 2)}px`;
      clone.style.transform = `scale(${ratio})`;
      frame.replaceChildren(clone);
      syncPreviewState();
    }

    function syncPreviewState() {
      if (!preview) return;
      for (const [from, to] of preview.fields) {
        to.value = from.value;
        if (from.matches('[type="radio"],[type="checkbox"]')) to.checked = from.checked;
      }
      for (const [from, to] of preview.scrollers) {
        to.scrollTop = from.scrollTop;
        to.scrollLeft = from.scrollLeft;
      }
      for (const [from, to] of preview.surfaces) {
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
    function previewTarget(e) {
      const button = e.target.closest('[data-tb-app]');
      const win = button && windows.find((item) => item.appId === button.dataset.tbApp);
      return win ? { win, button } : null;
    }

    taskbarEl.onpointerover = (e) => {
      const target = previewTarget(e);
      if (e.pointerType === 'touch' || !target || target.button.contains(e.relatedTarget)) return;
      clearTimeout(previewCloseTimer);
      clearTimeout(previewTimer);
      if (preview?.win === target.win) return;
      previewTimer = setTimeout(() => {
        if (target.button.isConnected) showTaskPreview(target.win, target.button);
      }, 220);
    };
    taskbarEl.onpointerout = (e) => {
      const target = previewTarget(e);
      if (!target || target.button.contains(e.relatedTarget) || previewPanel.contains(e.relatedTarget)) return;
      queuePreviewClose();
    };
    taskbarEl.onkeydown = (e) => {
      const target = previewTarget(e);
      if (!target || e.key !== 'ArrowUp' || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      showTaskPreview(target.win, target.button, true);
    };
    taskbarEl.oncontextmenu = (e) => {
      const target = previewTarget(e);
      if (!target) return;
      e.preventDefault();
      showTaskPreview(target.win, target.button, true);
    };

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
    let startQuery = '';
    let startAllApps = false;
    const TASKBAR_PINS_KEY = 'rustwindows11.sv09.taskbar';
    const START_ICONS = {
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
        frequent: '常用程序', all: '所有程序', back: '返回常用程序', search: '搜索程序和设置…', results: '搜索结果',
        account: 'SV09 网页会话', mem: '内存', disk: '磁盘', net: '网络', offline: '离线', pin: '固定到任务栏',
        unpin: '从任务栏取消固定', thispc: '此电脑', desktop: '桌面', recycle: '回收站', network: '网络和设备',
        settings: '设置', run: '运行命令…', power: '会话', restart: '重启桌面外壳',
        titles: ['文件资源管理器', '任务管理器', 'PowerShell 7', '控制面板', 'SV09 架构', '桌面实录', '画图']
      },
      en: {
        frequent: 'Frequently used', all: 'All programs', back: 'Back to frequently used', search: 'Search programs and settings…', results: 'Search results',
        account: 'SV09 web session', mem: 'Memory', disk: 'Disk', net: 'Network', offline: 'Offline', pin: 'Pin to taskbar',
        unpin: 'Unpin from taskbar', thispc: 'This PC', desktop: 'Desktop', recycle: 'Recycle Bin', network: 'Network and devices',
        settings: 'Settings', run: 'Run command…', power: 'Session', restart: 'Restart desktop shell',
        titles: ['File Explorer', 'Task Manager', 'PowerShell 7', 'Control Panel', 'SV09 architecture', 'Desktop recordings', 'Paint']
      },
      ko: {
        frequent: '자주 쓰는 프로그램', all: '모든 프로그램', back: '자주 쓰는 프로그램으로', search: '프로그램 및 설정 검색…', results: '검색 결과',
        account: 'SV09 웹 세션', mem: '메모리', disk: '디스크', net: '네트워크', offline: '오프라인', pin: '작업 표시줄에 고정',
        unpin: '작업 표시줄에서 고정 해제', thispc: '내 PC', desktop: '바탕 화면', recycle: '휴지통', network: '네트워크 및 장치',
        settings: '설정', run: '명령 실행…', power: '세션', restart: '바탕 화면 셸 다시 시작',
        titles: ['파일 탐색기', '작업 관리자', 'PowerShell 7', '제어판', 'SV09 구조', '바탕 화면 녹화', '그림판']
      }
    };
    const START_APPS = ['arke', 'argus', 'terminal', 'settings', 'arch', 'footage', 'paint'];
    let preferredArchApp = 'arch';
    const taskbarPins = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(TASKBAR_PINS_KEY) || 'null');
      if (Array.isArray(saved?.pins)) {
        saved.pins.filter((id) => id !== 'arke' && id !== 'paint' && START_APPS.includes(id)).forEach((id) => taskbarPins.add(id));
      }
      if (saved?.arch === 'paint') preferredArchApp = 'paint';
    } catch {
      // The browser can disable storage. The toolbar still remembers pins in this session.
    }

    function startArtwork(id) {
      if (id === 'argus') return '<img class="rw-sv-arke-mark" src="assets/argus.svg" width="22" height="22" alt="" draggable="false">';
      return id === 'arke'
        ? '<img class="rw-sv-arke-mark" src="assets/arke.png" width="24" height="24" alt="" draggable="false">'
        : ICONS[id];
    }

    function getStartCatalog() {
      const items = t().startMenu.items;
      const titles = START_COPY[locale].titles;
      const aliases = [
        'wenjian ziyuanguanliqi wj explorer arke explorer.exe',
        'renwuguanliqi rwglq argus taskmgr taskmgr.exe',
        'mingling minglingtishifu zhongduan powershell pwsh pwsh.exe cmd',
        'shezhi kongzhimianban kzmb settings control',
        'jiagou arch architecture',
        'shilu sl footage video',
        'huatu ht mspaint paint mspaint.exe'
      ];
      return START_APPS.map((id, index) => ({
        ...items[id], id, title: titles[index], aliases: aliases[index], frequent: !['arch', 'footage'].includes(id)
      }));
    }

    function getStartMatches(q) {
      const catalog = getStartCatalog();
      const normalize = (value) => value.toLowerCase().normalize('NFKC').trim().replace(/\s+/g, ' ');
      const norm = normalize(q);
      if (!norm) {
        return startAllApps
          ? catalog.sort((a, b) => a.title.localeCompare(b.title, locale, { numeric: true }))
          : catalog.filter((item) => item.frequent);
      }
      const tokens = norm.split(' ');
      const matched = [];
      for (const item of catalog) {
        const title = normalize(item.title);
        const names = normalize(`${item.name} ${item.id} ${item.aliases}`);
        const haystack = normalize(`${title} ${names} ${item.keywords} ${item.desc}`);
        const compact = norm.replace(/\s+/g, '');
        const exactAlias = names.split(' ').includes(compact);
        if (title === norm || exactAlias) matched.push({ item, rank: 0 });
        else if (title.startsWith(norm)) matched.push({ item, rank: 1 });
        else if (tokens.every((token) => haystack.includes(token))) matched.push({ item, rank: 2 });
      }
      return matched.sort((a, b) => a.rank - b.rank).map(({ item }) => item);
    }

    function renderStartResults(pop) {
      const host = pop.querySelector('.rw-start-results-host');
      if (!host) return;
      const sm = t().startMenu;
      const copy = START_COPY[locale];
      const q = startQuery.trim();
      const matches = getStartMatches(startQuery);
      const allPrograms = pop.querySelector('[data-start-programs]');
      allPrograms.setAttribute('aria-expanded', String(startAllApps));
      allPrograms.innerHTML = startAllApps
        ? `${START_ICONS.back}<span>${esc(copy.back)}</span>`
        : `${START_ICONS.all}<span>${esc(copy.all)} (${START_APPS.length})</span>${START_ICONS.next}`;
      host.innerHTML = `
        <div class="rw-start-section-title">${esc(q ? copy.results : startAllApps ? copy.all : copy.frequent)}</div>
        ${matches.length ? `
          <div class="rw-start-results" role="list">
            ${matches.map((item, idx) => {
              const arch = item.id === 'arch' || item.id === 'paint';
              const pinned = taskbarPins.has(arch ? 'arch' : item.id) && (!arch || item.id === preferredArchApp);
              const pinLabel = (pinned ? copy.unpin : copy.pin) + ' · ' + item.title;
              return `
                <div class="rw-start-program" role="listitem">
                  <button type="button" class="rw-start-item${q && idx === 0 ? ' is-top-hit' : ''}" data-start-launch="${item.id}">
                    <span class="rw-start-glyph" data-glyph="${item.id}">${startArtwork(item.id)}</span>
                    <span class="rw-start-meta"><b>${esc(item.title)}</b>${q ? `<small>${esc(item.desc)}</small>` : ''}</span>
                  </button>
                  ${item.id === 'arke' ? '' : `
                    <button type="button" class="rw-start-pin" data-start-pin="${item.id}" aria-pressed="${pinned}"
                      title="${esc(pinLabel)}" aria-label="${esc(pinLabel)}">${START_ICONS.pin}</button>`}
                </div>
              `;
            }).join('')}
          </div>
        ` : `<div class="rw-start-empty">${esc(sm.noResults)}</div>`}
      `;
    }

    function renderStartMenu() {
      const pop = root.querySelector('.rw-start-popover');
      const opening = startOpen && pop.hidden;
      pop.hidden = !startOpen;
      pop.id = 'rw-sv-start-menu';
      pop.setAttribute('role', 'region');
      pop.setAttribute('aria-label', t().taskbar.start);
      if (!startOpen) return;
      if (opening) {
        startQuery = '';
        startAllApps = false;
      }

      const sm = t().startMenu;
      const copy = START_COPY[locale];
      const hist = state.argus.history;
      const last = (values) => Math.round(values.at(-1) ?? 0);
      const disk = state.arke.fs?.thispc?.find((item) => item.typeKey === 'drive')?.size || '48.2 GB';
      const meters = [
        { key: 'cpu', label: 'CPU', value: `${last(hist.cpu)}%`, samples: hist.cpu },
        { key: 'mem', label: copy.mem, value: `${(6 * last(hist.mem) / 100).toFixed(1)}/6 G`, samples: hist.mem },
        { key: 'disk', label: copy.disk, value: disk.split('/')[0].trim(), samples: [] },
        { key: 'net', label: copy.net, value: state.quick.wifi ? 'WLAN' : copy.offline, samples: [] }
      ];
      const places = [
        ['thispc', ICONS.thispc, copy.thispc], ['desktop', ICONS.layout, copy.desktop],
        ['recycle', ICONS.recycle, copy.recycle], ['network', START_ICONS.network, copy.network],
        ['settings', ICONS.settings, copy.settings], ['terminal', ICONS.terminal, copy.run]
      ];
      pop.innerHTML = `
        <div class="rw-start-apps">
          <div class="rw-start-results-host" id="rw-sv-start-results"></div>
          <div class="rw-start-bottom">
            <button type="button" class="rw-start-all" data-start-programs aria-controls="rw-sv-start-results"></button>
            <label class="rw-start-searchbox">
              ${START_ICONS.search}
              <input type="search" class="rw-input rw-start-search" value="${esc(startQuery)}"
                aria-label="${esc(sm.searchPlaceholder)}" placeholder="${esc(copy.search)}" autocomplete="off" spellcheck="false">
            </label>
          </div>
        </div>
        <div class="rw-start-system">
          <div class="rw-start-account">
            <span>${START_ICONS.user}</span>
            <div><b>Administrator</b><small>${esc(copy.account)}</small></div>
          </div>
          <button class="rw-start-meters" type="button" data-start-place="argus" aria-label="${esc(t().apps.argus.title)}">
            ${meters.map(({ key, label, value, samples }) => {
              const series = samples.slice(-18);
              const points = series.map((v, i) => `${Math.round(i * 100 / Math.max(1, series.length - 1))},${(23 - Math.min(100, Math.max(0, v)) * .21).toFixed(1)}`).join(' ');
              return `<span class="rw-start-meter" data-meter="${key}"><small>${esc(label)}</small><b>${esc(value)}</b>
                ${points ? `<svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}" vector-effect="non-scaling-stroke"/></svg>` : ''}
              </span>`;
            }).join('')}
          </button>
          <div class="rw-start-places">
            ${places.map(([id, glyph, label]) => `<button type="button" data-start-place="${id}" title="${esc(label)}">${glyph}<span>${esc(label)}</span></button>`).join('')}
          </div>
          <details class="rw-start-power">
            <summary>${START_ICONS.power}<span>${esc(copy.power)}</span>${START_ICONS.next}</summary>
            <div>
              <button type="button" data-start-place="restart">${esc(copy.restart)}</button>
              <button type="button" data-start-place="show-desktop">${esc(LAYOUT_COPY[locale].desktop)}</button>
            </div>
          </details>
        </div>
      `;

      renderStartResults(pop);
      const searchInp = pop.querySelector('.rw-start-search');
      const launch = (id) => {
        startQuery = '';
        openApp(id, id === 'arch' ? { subtab: 'arch' } : {});
      };
      searchInp.oninput = () => {
        startQuery = searchInp.value;
        renderStartResults(pop);
      };
      pop.onclick = (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        if (btn.dataset.startLaunch) {
          launch(btn.dataset.startLaunch);
        } else if (btn.dataset.startPin) {
          const id = btn.dataset.startPin;
          const appId = id === 'paint' ? 'arch' : id;
          if (taskbarPins.has(appId) && (appId !== 'arch' || preferredArchApp === id)) {
            taskbarPins.delete(appId);
          } else {
            taskbarPins.add(appId);
            if (appId === 'arch') preferredArchApp = id;
          }
          try {
            localStorage.setItem(TASKBAR_PINS_KEY, JSON.stringify({ pins: [...taskbarPins], arch: preferredArchApp }));
          } catch { /* Pins still apply in memory. */ }
          renderTaskbar();
          renderStartResults(pop);
          pop.querySelector(`[data-start-pin="${id}"]`)?.focus({ preventScroll: true });
        } else if (btn.hasAttribute('data-start-programs')) {
          startAllApps = !startAllApps;
          searchInp.value = startQuery = '';
          renderStartResults(pop);
          if (startAllApps) pop.querySelector('[data-start-launch]')?.focus({ preventScroll: true });
          else searchInp.focus({ preventScroll: true });
        } else {
          const place = btn.dataset.startPlace;
          if (['thispc', 'desktop', 'recycle'].includes(place)) {
            openApp('arke', { path: place });
          } else if (place === 'settings' || place === 'terminal' || place === 'argus') {
            launch(place);
          } else if (place === 'network') {
            startOpen = false;
            quickOpen = true;
            renderPopovers();
            renderTaskbar();
            renderMobileDock();
            root.querySelector('[data-qs="wifi"]')?.focus({ preventScroll: true });
          } else if (place === 'show-desktop') {
            if (currentDesktop.showingDesktop || !windows.some(windowIsVisible)) {
              startOpen = false;
              renderPopovers();
              renderTaskbar();
              renderMobileDock();
              root.focus({ preventScroll: true });
            } else {
              toggleDesktop();
            }
          } else if (place === 'restart') {
            triggerRecovery();
          }
        }
      };

      pop.onkeydown = (e) => {
        if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          const power = pop.querySelector('.rw-start-power[open]');
          if (power) {
            power.open = false;
            power.querySelector('summary').focus({ preventScroll: true });
          } else {
            startOpen = false;
            if (isMobileWidth(root)) {
              renderPopovers();
              renderTaskbar();
              renderMobileDock();
              root.querySelector('[data-dock="start"]')?.focus({ preventScroll: true });
            } else {
              renderPopovers();
              renderTaskbar();
              root.querySelector('[data-tb="start"]')?.focus({ preventScroll: true });
            }
          }
          return;
        }
        const selection = [...pop.querySelectorAll('[data-start-launch]')];
        if (!selection.length) return;
        const fromField = e.target === searchInp;
        const fromIndex = selection.indexOf(e.target.closest('[data-start-launch]'));
        if (fromField && e.key === 'Enter') {
          e.preventDefault();
          launch(selection[0].dataset.startLaunch);
        } else if ((fromField || fromIndex >= 0) && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
          e.preventDefault();
          const toIndex = fromField
            ? (e.key === 'ArrowDown' ? 0 : selection.length - 1)
            : fromIndex + (e.key === 'ArrowDown' ? 1 : -1);
          const next = selection[toIndex] || searchInp;
          next.focus({ preventScroll: true });
          if (next !== searchInp) next.scrollIntoView({ block: 'nearest' });
        }
      };
      if (opening) {
        requestAnimationFrame(() => {
          if (searchInp.isConnected && !pop.hidden) searchInp.focus({ preventScroll: true });
        });
      }
    }

    function renderQuickSettings() {
      const pop = root.querySelector('.rw-quick-popover');
      pop.hidden = !quickOpen;
      if (!quickOpen) return;
      const qs = t().quickSettings;
      const fwOn = state.security.firewallOn;

      pop.innerHTML = `
        <div class="rw-quick-hd">
          <b>${esc(qs.title)}</b>
          <span class="rw-mono rw-muted">${esc(t().langLabel)}</span>
        </div>
        <div class="rw-quick-toggles">
          <button type="button" class="rw-qtile ${state.quick.wifi ? 'is-on' : ''}" data-qs="wifi">
            <span>📶</span><b>${esc(qs.wifi)}</b>
          </button>
          <button type="button" class="rw-qtile ${state.quick.bluetooth ? 'is-on' : ''}" data-qs="bt">
            <span>ᛒ</span><b>${esc(qs.bluetooth)}</b>
          </button>
          <button type="button" class="rw-qtile is-full ${fwOn ? 'is-safe' : 'is-risk'}" data-qs="fw">
            ${ICONS.shield}
            <div>
              <b>${esc(qs.firewall)}</b>
              <small>${esc(fwOn ? qs.firewallOn : qs.firewallOff)}</small>
            </div>
          </button>
        </div>
        <label class="rw-quick-vol">
          <span>🔊 ${esc(qs.volume)} (${state.quick.volume}%)</span>
          <input type="range" min="0" max="100" value="${state.quick.volume}" data-qs-vol />
        </label>
        <button type="button" class="rw-btn-sm is-accent rw-wfull" data-qs="open-settings">${esc(qs.openSettings)}</button>
      `;

      pop.querySelectorAll('[data-qs]').forEach((btn) => {
        btn.onclick = () => {
          const act = btn.dataset.qs;
          if (act === 'wifi') { state.quick.wifi = !state.quick.wifi; renderQuickSettings(); renderTaskbar(); }
          else if (act === 'bt') { state.quick.bluetooth = !state.quick.bluetooth; renderQuickSettings(); renderTaskbar(); }
          else if (act === 'fw') { setFirewall(!state.security.firewallOn); }
          else if (act === 'open-settings') { openApp('settings'); }
        };
      });

      const volInp = pop.querySelector('[data-qs-vol]');
      if (volInp) {
        volInp.onchange = () => renderTaskbar();
        volInp.oninput = (e) => {
          state.quick.volume = Number(e.target.value);
          const lbl = pop.querySelector('.rw-quick-vol span');
          if (lbl) lbl.textContent = `🔊 ${qs.volume} (${state.quick.volume}%)`;
        };
      }
    }

    function renderSwitcher() {
      const ov = root.querySelector('.rw-switcher-overlay');
      ov.hidden = !switcherOpen;
      if (!switcherOpen) return;
      const sw = t().switcher;
      const sorted = desktopWindows().sort((a, b) => b.z - a.z);

      ov.innerHTML = `
        <div class="rw-switcher-card">
          <div class="rw-switcher-hd">
            <b>${esc(sw.title)}</b>
            <span>${esc(sw.closeHint)}</span>
          </div>
          ${sorted.length ? `
            <div class="rw-switcher-grid">
              ${sorted.map((win) => `
                <button type="button" class="rw-switcher-item ${currentDesktop.activeWinId === win.id && windowIsVisible(win) ? 'is-active' : ''}" data-sw-win="${esc(win.id)}">
                  <span class="rw-switcher-glyph">${ICONS[win.appId === 'arch' && state.arch.tab === 'paint' ? 'paint' : win.appId]}</span>
                  <b>${esc(getAppTitle(win))}</b>
                  <small>${esc(win.minimized ? sw.minimized : currentDesktop.activeWinId === win.id && windowIsVisible(win) ? sw.active : '')}</small>
                </button>
              `).join('')}
            </div>
          ` : `<p class="rw-muted rw-pad-sm">${esc(sw.empty)}</p>`}
        </div>
      `;

      ov.querySelectorAll('[data-sw-win]').forEach((btn) => {
        btn.onclick = () => focusWindowContent(btn.dataset.swWin);
      });
    }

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

    function showDesktopContextMenu(point, returnTo = root, item = null) {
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
      root.querySelector('.rw-context-menu button:enabled')?.focus({ preventScroll: true });
    }

    function renderContextMenu() {
      const element = root.querySelector('.rw-context-menu');
      element.hidden = !contextMenu;
      if (!contextMenu) return;
      const menu = contextMenu;
      const ctx = t().desktop.context;
      const copy = desktopCopy();
      const item = menu.item;
      const selected = selectedDesktopFiles();
      const clipReady = state.arke.clipboard?.ids.some((id) => files.get(id));
      const canRename = selected.length === 1 && currentDesktop.selectedIcons.size === 1;
      const divider = '<div class="rw-context-separator" role="separator"></div>';
      function row(action, label, { hint = '', child = false, disabled = false, checked, danger = false } = {}) {
        const role = typeof checked === 'boolean' ? 'menuitemradio' : 'menuitem';
        const mark = checked ? '✓' : '';
        return `<button type="button" role="${role}" data-ctx="${action}" class="${danger ? 'is-danger' : ''}" tabindex="-1"
          ${role === 'menuitemradio' ? `aria-checked="${checked}"` : ''} ${disabled ? 'disabled' : ''}>
          <span class="rw-context-check" aria-hidden="true">${mark}</span><span>${esc(label)}</span>
          <small aria-hidden="true">${child ? '›' : esc(hint)}</small>
        </button>`;
      }

      element.setAttribute('aria-label', item?.title || copy.menu);
      if (menu.panel) {
        const panel = menu.panel;
        element.innerHTML = row('back', '‹ ' + copy[panel]) + divider;
        if (panel === 'view') {
          element.innerHTML += ['large', 'medium', 'small'].map((size) =>
            row('size-' + size, copy[size], { checked: currentDesktop.iconSize === size })).join('');
        } else if (panel === 'sort') {
          element.innerHTML += [
            row('sort-name', copy.name, { checked: currentDesktop.sortIcons === 'name' }),
            row('sort-type', copy.type, { checked: currentDesktop.sortIcons === 'type' }),
            row('restore-icons', workspaceCopy().defaultOrder)
          ].join('');
        } else {
          element.innerHTML += row('folder', ctx.newFolder);
        }
      } else if (item) {
        element.innerHTML = row('open', copy.open);
        if (selected.length) {
          element.innerHTML += divider + [
            row('cut', copy.cut, { hint: 'Ctrl+X' }),
            row('copy', copy.copy, { hint: 'Ctrl+C' }),
            ...(item.dataset.fileDest && item.dataset.fileDest !== 'recycle'
              ? [row('paste', copy.paste, { hint: 'Ctrl+V', disabled: !clipReady })] : []),
            row('rename', copy.rename, { hint: 'F2', disabled: !canRename }),
            row('delete', copy.delete, { hint: 'Del', danger: true })
          ].join('');
        } else if (item.dataset.fileDest && item.dataset.fileDest !== 'recycle') {
          element.innerHTML += divider + row('paste', copy.paste, { hint: 'Ctrl+V', disabled: !clipReady });
        }
      } else {
        element.innerHTML = [
          row('view', copy.view, { child: true }),
          row('sort', copy.sort, { child: true }),
          row('refresh', ctx.refresh, { hint: 'F5' }),
          divider,
          row('select-all', copy.selectAll, { hint: 'Ctrl+A' }),
          row('paste', copy.paste, { hint: 'Ctrl+V', disabled: !clipReady }),
          row('new', copy.new, { child: true }),
          divider,
          row('term', ctx.openTerminal),
          row('argus', ctx.openTaskmgr),
          divider,
          row('wallpaper', ctx.toggleWallpaper),
          row('personalize', copy.personalize)
        ].join('');
      }

      element.style.left = clamp(menu.x, 4, Math.max(4, stageEl.clientWidth - element.offsetWidth - 4)) + 'px';
      element.style.top = clamp(menu.y, 4, Math.max(4, stageEl.clientHeight - element.offsetHeight - 4)) + 'px';

      element.onclick = (event) => {
        const action = event.target.closest('[data-ctx]')?.dataset.ctx;
        if (!action) return;
        if (['view', 'sort', 'new', 'back'].includes(action)) {
          menu.panel = action === 'back' ? '' : action;
          renderContextMenu();
          element.querySelector('button:enabled')?.focus({ preventScroll: true });
          return;
        }

        contextMenu = null;
        renderContextMenu();
        if (item) focusDesktopIcon(item.dataset.iconId);
        else root.focus({ preventScroll: true });
        if (action === 'refresh') {
          renderDesktopIcons();
          drawWallpaper();
        } else if (action.startsWith('size-')) {
          currentDesktop.iconSize = action.slice(5);
          layoutDesktopIcons();
        } else if (action.startsWith('sort-') || action === 'restore-icons') {
          currentDesktop.sortIcons = action === 'restore-icons' ? '' : action.slice(5);
          currentDesktop.iconSlots.clear();
          renderDesktopIcons();
        } else if (action === 'folder') {
          const folder = files.mkdir('desktop');
          if (folder) {
            currentDesktop.selectedIcons = new Set([folder.id]);
            currentDesktop.iconAnchor = folder.id;
            if (iconGrid) {
              const { width, height, gapX, gapY, insetX, insetY } = iconGrid.metrics;
              const column = clamp(Math.floor((menu.x - insetX) / (width + gapX)), 0, iconGrid.columns - 1);
              const row = clamp(Math.floor((menu.y + desktopIconsLayer.scrollTop - insetY) / (height + gapY)), 0, iconGrid.rows - 1);
            const start = iconGrid.slots.get(folder.id);
            if (start) applyTranslatedSlots(iconGrid, translatedIconSlots(iconGrid, [folder.id], column - start.column, row - start.row));
            }
            syncDesktopSelection();
            renameDesktopFile(folder.id);
          }
        } else if (action === 'open') {
          openDesktopIcon(item);
        } else if (action === 'select-all') {
          selectAllDesktopIcons();
        } else if (action === 'copy' || action === 'cut') {
          copyDesktopSelection(action === 'cut');
        } else if (action === 'paste') {
          pasteDesktopSelection(item?.dataset.fileDest || 'desktop');
        } else if (action === 'rename' && canRename) {
          renameDesktopFile(selected[0]);
        } else if (action === 'delete') {
          files.remove(selected);
        } else if (action === 'term') {
          openApp('terminal');
        } else if (action === 'argus') {
          openApp('argus');
        } else if (action === 'wallpaper') {
          currentDesktop.wallpaper = currentDesktop.wallpaper === 'venom' ? 'classic' : 'venom';
          stageEl.dataset.wallpaper = currentDesktop.wallpaper;
          drawWallpaper();
          showToast(currentDesktop.wallpaper === 'venom' ? t().desktop.wallpaperVenom : t().desktop.wallpaperClassic);
        } else if (action === 'personalize') {
          openApp('settings');
        }
      };

      element.onkeydown = (event) => {
        const keys = ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape', 'Tab'];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        event.stopPropagation();
        const buttons = [...element.querySelectorAll('button:enabled')];
        const index = buttons.indexOf(document.activeElement);
        if (event.key === 'Escape' || event.key === 'Tab' || event.key === 'ArrowLeft') {
          if (menu.panel && event.key !== 'Tab') {
            element.querySelector('[data-ctx="back"]')?.click();
          } else {
            contextMenu = null;
            renderContextMenu();
            menu.returnTo.focus({ preventScroll: true });
          }
          return;
        }
        if (event.key === 'ArrowRight') {
          if (['view', 'sort', 'new'].includes(buttons[index]?.dataset.ctx)) buttons[index].click();
          return;
        }
        let next = index + (event.key === 'ArrowUp' ? -1 : 1);
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = buttons.length - 1;
        buttons[(next + buttons.length) % buttons.length]?.focus({ preventScroll: true });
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
      if (act === 'crash') {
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
      if (!e.target.closest('.rw-start-popover') && !e.target.closest('.rw-tb-start') && !e.target.closest('.rw-tb-search')) {
        if (startOpen) { startOpen = false; renderStartMenu(); renderTaskbar(); renderMobileDock(); }
      }
      if (!e.target.closest('.rw-quick-popover') && !e.target.closest('[data-tb="quick"]')) {
        if (quickOpen) { quickOpen = false; renderQuickSettings(); renderTaskbar(); renderMobileDock(); }
      }
      if (!e.target.closest('.rw-switcher-card')) {
        if (switcherOpen) { switcherOpen = false; renderSwitcher(); }
      }
      if (!e.target.closest('.rw-context-menu')) {
        if (contextMenu) { contextMenu = null; renderContextMenu(); }
      }
      if (!e.target.closest('.rw-mobile-winpicker') && !e.target.closest('[data-dock="windows"]')) {
        if (mobileWinPickerOpen) { mobileWinPickerOpen = false; renderMobileWinPicker(); renderMobileDock(); }
      }
      if (e.target === stageEl || e.target === desktopIconsLayer) trackDesktopSelection(e);
    };

    stageEl.oncontextmenu = (e) => {
      const item = e.target.closest('.rw-desk-icon');
      if (!item && e.target !== stageEl && e.target !== desktopIconsLayer) return;
      e.preventDefault();
      if (shellStatus !== 'running') return;
      cancelGesture?.();
      const bounds = item?.getBoundingClientRect();
      const point = e.clientX || e.clientY ? stagePoint(e)
        : bounds ? stagePoint({ clientX: bounds.left + 12, clientY: bounds.bottom }) : { x: 12, y: 12 };
      showDesktopContextMenu(point, item || root, item);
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
        root.focus({ preventScroll: true });
      }
    });

    // Focus-scoped keyboard shortcuts on #desktop-os / rw-os-root (never hijacks global page scroll)
    const onRootKeydown = (e) => {
      const hasFocus = root.contains(document.activeElement) || document.activeElement === root || cssFullscreen;
      if (!hasFocus || e.defaultPrevented || e.isComposing) return;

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
            else root.focus({ preventScroll: true });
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
        switcherOpen = false;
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

      if (altOnly && e.code === 'KeyQ') {
        e.preventDefault();
        hideOverview();
        hideTaskPreview();
        switcherOpen = !switcherOpen;
        startOpen = false;
        quickOpen = false;
        layoutsOpen = false;
        renderPopovers();
        renderTaskbar();
        renderMobileDock();
        if (switcherOpen) (root.querySelector('[data-sw-win]') || root).focus({ preventScroll: true });
        return;
      }

      if (e.key === 'Escape') {
        if (overviewOpen || preview) {
          e.preventDefault();
          e.stopPropagation();
          if (overviewOpen) hideOverview(true);
          else hideTaskPreview(previewPanel.contains(document.activeElement));
        } else if (switcherOpen || startOpen || quickOpen || contextMenu || mobileWinPickerOpen || layoutsOpen) {
          e.preventDefault();
          e.stopPropagation();
          const hadLayouts = layoutsOpen;
          const hadPicker = mobileWinPickerOpen;
          switcherOpen = false;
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
      cancelGesture?.();
      cancelArkeDrag();
      layoutDesktopIcons();
      renderWindows();
      if (changed) {
        hideTaskPreview();
        if (!compact) mobileWinPickerOpen = false;
        renderTaskbar();
        renderPopovers();
        renderMobileDock();
      } else if (preview) {
        positionTaskPreview();
        buildPreviewThumbnail();
      }
    }
    if ('ResizeObserver' in window) {
      workspaceObserver = new ResizeObserver(syncWorkspaceSize);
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
      surfaceObserver.disconnect();
      alloy.dispose();
      window.removeEventListener('resize', syncWorkspaceSize);
      document.removeEventListener('visibilitychange', scheduleWallpaper);
      document.removeEventListener('metal-pause', onMotionChange);
      root.removeEventListener('keydown', onRootKeydown);
      document.removeEventListener('keydown', onArkeEscape, true);
      document.removeEventListener('keydown', onDocEscapeForCssFs);
      document.removeEventListener('fullscreenchange', onFsChange);
      if (hostContainer.rwInstance === instance) delete hostContainer.rwInstance;
      root.remove();
    }

    const instance = {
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
