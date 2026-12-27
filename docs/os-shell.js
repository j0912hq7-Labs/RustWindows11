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
  const DESKTOP_GRID = { width: 116, height: 56, gapX: 6, gapY: 3, insetX: 12, insetY: 8 };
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
      number, activeWinId: null, showingDesktop: false, selectedIcon: null,
      sortIcons: false, iconSlots: new Map(), wallpaper: 'venom'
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

    // Pinned desktop icons (base 8 + user pinned items from Arke)
    const baseDesktopIcons = [
      { id: 'thispc', appId: 'arke', openPath: 'thispc', icon: 'thispc', labelKey: 'thispc' },
      { id: 'arke', appId: 'arke', openPath: 'windows', icon: 'arke', labelKey: 'arke' },
      { id: 'argus', appId: 'argus', icon: 'argus', labelKey: 'argus' },
      { id: 'terminal', appId: 'terminal', icon: 'terminal', labelKey: 'terminal' },
      { id: 'settings', appId: 'settings', icon: 'settings', labelKey: 'settings' },
      { id: 'arch', appId: 'arch', icon: 'arch', labelKey: 'arch' },
      { id: 'footage', appId: 'footage', icon: 'footage', labelKey: 'footage' },
      { id: 'recycle', appId: 'arke', openPath: 'recycle', icon: 'recycle', labelKey: 'recycle' }
    ];
    const pinnedDesktopItems = [];

    // Open windows registry
    const windows = [];
    let nextDesktopNumber = 2;
    let currentDesktop = createDesktop(1);
    const desktops = [currentDesktop];
    const desktopWindows = (desk = currentDesktop) => windows.filter((win) => win.desktop === desk);
    const workspaceCopy = () => WORKSPACE_COPY[locale];
    const desktopName = (desk) => workspaceCopy().desktop.replace('{n}', desk.number);
    const windowIcon = (win) => ICONS[win.appId === 'arch' && state.arch.tab === 'paint' ? 'paint' : win.appId];

    // Default staggered bounds cleanly separated from the left icon column (Column 1 <= 136px)
    const DEFAULT_GEOM = {
      arke: { x: 146, y: 20, w: 780, h: 430 },
      argus: { x: 196, y: 42, w: 740, h: 420 },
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

    function getAppTitle(win) {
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

    function pinDesktopItem(item) {
      if (pinnedDesktopItems.some((x) => x.id === item.id)) return false;
      pinnedDesktopItems.push(item);
      renderDesktopIcons();
      return true;
    }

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

    const appApi = {
      t,
      state,
      toast: (msg) => showToast(msg),
      setFirewall,
      pinDesktopItem,
      triggerRecovery,
      getShellStatus: () => shellStatus,
      onMaterialChange: () => {
        wpDrawDirty = true;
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

      if (appId === 'arke' && opts.path) {
        const activeTab = state.arke.tabs.find((tb) => tb.id === state.arke.activeTabId) || state.arke.tabs[0];
        if (activeTab) {
          activeTab.path = opts.path;
          activeTab.selectedId = state.arke.fs[opts.path]?.[0]?.id || null;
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
          <div class="rw-desktop-stage" data-wallpaper="venom">
            <canvas class="rw-wallpaper-canvas" aria-hidden="true"></canvas>
            <div class="rw-desktop-icons" role="group"></div>
            <div class="rw-windows-layer"></div>
            <div class="rw-wm-snap-preview" hidden aria-hidden="true"></div>
            <canvas class="rw-shatter-canvas" aria-hidden="true"></canvas>
            <div class="rw-recovery-banner" hidden role="status" aria-live="assertive"></div>
            <div class="rw-toast" role="status" aria-live="polite"></div>
            <div class="rw-start-popover" hidden></div>
            <div class="rw-quick-popover" hidden></div>
            <div class="rw-switcher-overlay" hidden></div>
            <div class="rw-context-menu" hidden></div>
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
    for (const [property, value] of Object.entries(DESKTOP_GRID)) {
      desktopIconsLayer.style.setProperty(`--rw-icon-${property}`, `${value}px`);
    }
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
      const wide = !isMobileWidth(root);
      layer.classList.toggle('rw-icons-grid', wide);
      if (!wide) {
        layer.classList.remove('rw-icons-scroll');
        iconGrid = null;
        return;
      }

      const { width, height, gapX, gapY, insetX, insetY } = DESKTOP_GRID;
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
      iconGrid = { columns, rows, slots, occupied };
    }

    function applyIconSlot(el, { column, row }) {
      el.style.setProperty('--rw-icon-column', String(column + 1));
      el.style.setProperty('--rw-icon-row', String(row + 1));
    }

    function trackDesktopIcon(e, button, didDrag) {
      if (e.button !== 0 || e.pointerType !== 'mouse' || !iconGrid || cancelGesture || shellStatus !== 'running') return;
      const id = button.dataset.iconId;
      const grid = iconGrid;
      const from = grid.slots.get(id);
      const origin = stagePoint(e);
      const layer = desktopIconsLayer;
      const dropMarker = layer.querySelector('.rw-desk-drop');
      const scrollAtStart = layer.scrollTop;
      const stepX = DESKTOP_GRID.width + DESKTOP_GRID.gapX;
      const stepY = DESKTOP_GRID.height + DESKTOP_GRID.gapY;
      let dragging = false;
      let target = from;

      function move(event) {
        const point = stagePoint(event);
        const dx = point.x - origin.x;
        const dy = point.y - origin.y + layer.scrollTop - scrollAtStart;
        if (!dragging && Math.hypot(dx, dy) < 5) return;
        if (!dragging) {
          dragging = true;
          currentDesktop.selectedIcon = id;
          layer.querySelectorAll('.rw-desk-icon').forEach((icon) => icon.classList.toggle('is-selected', icon === button));
          button.classList.add('is-icon-dragging');
          button.focus({ preventScroll: true });
        }
        event.preventDefault();
        button.style.setProperty('--rw-icon-drag-x', `${dx}px`);
        button.style.setProperty('--rw-icon-drag-y', `${dy}px`);
        target = {
          column: clamp(from.column + Math.round(dx / stepX), 0, grid.columns - 1),
          row: clamp(from.row + Math.round(dy / stepY), 0, grid.rows - 1)
        };
        dropMarker.hidden = point.x < 0 || point.y < 0 || point.x >= point.w || point.y >= point.h
          || (target.column === from.column && target.row === from.row);
        applyIconSlot(dropMarker, target);
      }

      desktopIconGesture = true;
      trackPointer(e, button, move, (drop) => {
        desktopIconGesture = false;
        if (drop) move(drop);
        button.classList.remove('is-icon-dragging');
        const canPlace = dragging && drop && !dropMarker.hidden;
        dropMarker.hidden = true;
        if (dragging) didDrag();
        if (!canPlace) return;

        const swap = grid.occupied.get(target.column * grid.rows + target.row);
        // Retain cells temporarily outside the grid when the viewport shrinks.
        const slots = new Map([...grid.slots, ...currentDesktop.iconSlots]);
        slots.set(id, target);
        if (swap) slots.set(swap, from);
        currentDesktop.iconSlots = slots;
        layoutDesktopIcons();
      });
    }

    function renderDesktopIcons() {
      if (desktopIconGesture) cancelGesture?.();
      const tt = t().desktop.icons;
      const layer = desktopIconsLayer;
      const allIcons = [
        ...baseDesktopIcons.map((ic) => ({ ...ic, label: tt[ic.labelKey] })),
        ...pinnedDesktopItems.map((p) => ({
          id: p.id,
          appId: p.openApp || 'arke',
          openPath: p.openPath,
          icon: p.kind === 'pulse' ? 'argus' : p.kind === 'folder' ? 'arke' : 'file',
          label: p.label,
          pinned: true
        }))
      ];
      if (currentDesktop.sortIcons) allIcons.sort((a, b) => a.label.localeCompare(b.label, locale, { numeric: true }));

      layer.innerHTML = allIcons.map((ic) => `
        <button type="button" class="rw-desk-icon ${currentDesktop.selectedIcon === ic.id ? 'is-selected' : ''}" data-icon-id="${esc(ic.id)}" data-app-id="${esc(ic.appId)}" data-open-path="${esc(ic.openPath || '')}">
          <span class="rw-desk-glyph">${ICONS[ic.icon] || ICONS.file}</span>
          <span class="rw-desk-label">${esc(ic.label)}</span>
        </button>
      `).join('') + '<span class="rw-desk-drop" aria-hidden="true" hidden></span>';

      layer.querySelectorAll('.rw-desk-icon').forEach((btn) => {
        let suppressClick = false;
        let lastDragEnd = -Infinity;
        btn.onpointerdown = (e) => {
          suppressClick = false;
          trackDesktopIcon(e, btn, () => {
            suppressClick = true;
            lastDragEnd = performance.now();
          });
        };
        btn.onclick = (e) => {
          e.stopPropagation();
          if (e.detail && suppressClick) return;
          currentDesktop.selectedIcon = btn.dataset.iconId;
          layer.querySelectorAll('.rw-desk-icon').forEach((b) => b.classList.toggle('is-selected', b.dataset.iconId === currentDesktop.selectedIcon));
          // Single-tap opens immediately on mobile / touch
          if (isMobileWidth(root) || e.pointerType === 'touch') {
            openApp(btn.dataset.appId, { path: btn.dataset.openPath || undefined });
          }
        };
        btn.ondblclick = (e) => {
          e.stopPropagation();
          if (performance.now() - lastDragEnd < 280) return;
          openApp(btn.dataset.appId, { path: btn.dataset.openPath || undefined });
        };
        btn.onkeydown = (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            openApp(btn.dataset.appId, { path: btn.dataset.openPath || undefined });
          }
        };
      });
      layoutDesktopIcons();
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
        if (!windows.some((w) => w.id === id)) el.remove();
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
          pushWake(point.x / Math.max(1, point.w), point.y / Math.max(1, point.h), 0.72);
        };
        trackPointer(e, bar, move, (drop) => {
          if (drop) move(drop);
          snapPreview.hidden = true;
          el.classList.remove('rw-wm-dragging');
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
      const pinnedIds = ['arke', 'argus', 'terminal', 'settings', 'arch', 'footage'];
      const fwOn = state.security.firewallOn;
      const focused = tb.contains(document.activeElement) ? document.activeElement : null;
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;

      tb.innerHTML = `
        <div class="rw-tb-left">
          <button type="button" class="rw-tb-start ${startOpen ? 'is-open' : ''}" data-tb="start" aria-label="${esc(tt.taskbar.start)}" aria-expanded="${startOpen}">
            ${ICONS.win}<span>${esc(tt.taskbar.start)}</span>
          </button>
          <button type="button" class="rw-tb-search" data-tb="search">
            <span>⌕</span><span>${esc(tt.taskbar.searchPlaceholder)}</span>
          </button>
        </div>

        <div class="rw-tb-apps">
          ${pinnedIds.map((appId) => {
            const win = windows.find((w) => w.appId === appId);
            const isActive = win && currentDesktop.activeWinId === win.id && windowIsVisible(win);
            const isOpen = Boolean(win);
            const elsewhere = win && win.desktop !== currentDesktop;
            const label = appId === 'arch' && state.arch.tab === 'paint' ? tt.startMenu.items.paint.name : tt.apps[appId].title;
            const shortLabel = appId === 'footage'
              ? (locale === 'zh-CN' ? '实录' : locale === 'ko' ? '녹화' : 'Footage')
              : label.split(' ')[0];
            return `
              <button type="button" class="rw-tb-app ${isOpen ? 'is-open' : ''} ${isActive ? 'is-active' : ''}${elsewhere ? ' rw-ws-elsewhere' : ''}" data-tb-app="${appId}" title="${esc(elsewhere ? `${label} · ${desktopName(win.desktop)}` : label)}" aria-label="${esc(elsewhere ? `${label} · ${desktopName(win.desktop)}` : label)}"${isOpen ? ' aria-haspopup="dialog" aria-controls="rw-ws-preview" aria-keyshortcuts="ArrowUp" aria-expanded="false"' : ''}>
                ${ICONS[appId === 'arch' && state.arch.tab === 'paint' ? 'paint' : appId]}
                <span class="rw-tb-app-txt">${esc(shortLabel)}</span>
                <i class="rw-tb-pill"></i>
              </button>
            `;
          }).join('')}
        </div>

        <div class="rw-tb-tray">
          <button type="button" class="rw-tray-btn rw-ws-trigger${overviewOpen ? ' is-open' : ''}" data-tb="desktops" title="${esc(workspaceCopy().title)} (${WORKSPACE_SHORTCUT})" aria-label="${esc(workspaceCopy().title + ' · ' + desktopName(currentDesktop))}" aria-expanded="${overviewOpen}" aria-controls="rw-ws-overview" aria-haspopup="dialog" aria-keyshortcuts="${WORKSPACE_SHORTCUT}"${shellStatus === 'recovering' ? ' disabled' : ''}>
            ${ICONS.desktops}<span aria-hidden="true">${currentDesktop.number}</span>
          </button>
          <button type="button" class="rw-tray-btn rw-fw-badge ${fwOn ? 'is-safe' : 'is-risk'}" data-tb="firewall" title="${esc(fwOn ? tt.taskbar.trayFirewallOn : tt.taskbar.trayFirewallOff)}">
            ${ICONS.shield}
          </button>
          <button type="button" class="rw-tray-btn rw-ime-btn" data-tb="ime" title="${esc(tt.taskbar.trayIme)}">${esc(tt.langLabel)}</button>
          <button type="button" class="rw-tray-btn ${quickOpen ? 'is-open' : ''}" data-tb="quick" title="${esc(tt.taskbar.trayQuick)}" aria-expanded="${quickOpen}">⚙</button>
          <div class="rw-tray-clock" title="${esc(tt.taskbar.trayClockTitle)}">
            <b>${esc(timeStr)}</b>
            <span>${esc(dateStr)}</span>
          </div>
        </div>
      `;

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
          toggleTaskbarApp(appBtn.dataset.tbApp);
          return;
        }
        const actBtn = e.target.closest('[data-tb]');
        if (!actBtn) return;
        const act = actBtn.dataset.tb;
        if (act === 'desktops') {
          toggleOverview();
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
        } else if (act === 'search') {
          startOpen = true;
          quickOpen = false;
          switcherOpen = false;
          renderPopovers();
          renderTaskbar();
          const inp = root.querySelector('.rw-start-search');
          if (inp) setTimeout(() => inp.focus(), 10);
        } else if (act === 'firewall') {
          openApp('settings');
        } else if (act === 'ime') {
          const order = ['zh-CN', 'en', 'ko'];
          const next = order[(order.indexOf(locale) + 1) % order.length];
          setLocale(next);
        } else if (act === 'quick') {
          quickOpen = !quickOpen;
          startOpen = false;
          switcherOpen = false;
          renderPopovers();
          renderTaskbar();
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

    function getStartCatalog() {
      const items = t().startMenu.items;
      return [
        { id: 'arke', icon: 'arke', ...items.arke },
        { id: 'argus', icon: 'argus', ...items.argus },
        { id: 'terminal', icon: 'terminal', ...items.terminal },
        { id: 'settings', icon: 'settings', ...items.settings },
        { id: 'arch', icon: 'arch', ...items.arch },
        { id: 'footage', icon: 'footage', ...items.footage },
        { id: 'paint', icon: 'paint', ...items.paint }
      ];
    }

    function getStartMatches(q) {
      const catalog = getStartCatalog();
      const norm = q.trim().toLowerCase();
      return norm
        ? catalog.filter((item) =>
            item.name.toLowerCase().includes(norm) ||
            item.desc.toLowerCase().includes(norm) ||
            item.keywords.toLowerCase().includes(norm) ||
            item.id.includes(norm)
          )
        : catalog;
    }

    function renderStartResults(pop) {
      const host = pop.querySelector('.rw-start-results-host');
      if (!host) return;
      const sm = t().startMenu;
      const q = startQuery.trim();
      const matches = getStartMatches(startQuery);
      host.innerHTML = `
        <div class="rw-start-section-title">${esc(q ? sm.resultsTitle : sm.pinnedTitle)}</div>
        ${matches.length ? `
          <div class="${q ? 'rw-start-results' : 'rw-start-grid'}">
            ${matches.map((item, idx) => `
              <button type="button" class="rw-start-item ${q && idx === 0 ? 'is-top-hit' : ''}" data-start-launch="${item.id}">
                <span class="rw-start-glyph">${ICONS[item.icon]}</span>
                <span class="rw-start-meta">
                  <b>${esc(item.name)}</b>
                  ${q ? `<small>${esc(item.desc)}</small>` : ''}
                </span>
                ${q ? `<span class="rw-start-open-hint">${esc(sm.launchHint)}</span>` : ''}
              </button>
            `).join('')}
          </div>
        ` : `<div class="rw-start-empty">${esc(sm.noResults)}</div>`}
      `;
      host.querySelectorAll('[data-start-launch]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.startLaunch;
          startQuery = '';
          openApp(id, id === 'arch' ? { subtab: 'arch' } : {});
        };
      });
    }

    function renderStartMenu() {
      const pop = root.querySelector('.rw-start-popover');
      pop.hidden = !startOpen;
      if (!startOpen) return;

      const sm = t().startMenu;
      pop.innerHTML = `
        <div class="rw-start-head">
          <input type="search" class="rw-input rw-start-search" value="${esc(startQuery)}" placeholder="${esc(sm.searchPlaceholder)}" />
        </div>
        <div class="rw-start-results-host"></div>
        <div class="rw-start-foot">
          <span>${esc(sm.footerBadge)}</span>
        </div>
      `;

      renderStartResults(pop);

      const searchInp = pop.querySelector('.rw-start-search');
      if (searchInp) {
        searchInp.oninput = (e) => {
          startQuery = e.target.value;
          renderStartResults(pop);
        };
        searchInp.onkeydown = (e) => {
          if (e.key === 'Enter') {
            const matches = getStartMatches(startQuery);
            if (matches.length) {
              e.preventDefault();
              const topId = matches[0].id;
              startQuery = '';
              openApp(topId, topId === 'arch' ? { subtab: 'arch' } : {});
            }
          }
        };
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
          if (act === 'wifi') { state.quick.wifi = !state.quick.wifi; renderQuickSettings(); }
          else if (act === 'bt') { state.quick.bluetooth = !state.quick.bluetooth; renderQuickSettings(); }
          else if (act === 'fw') { setFirewall(!state.security.firewallOn); }
          else if (act === 'open-settings') { openApp('settings'); }
        };
      });

      const volInp = pop.querySelector('[data-qs-vol]');
      if (volInp) {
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

    function renderContextMenu() {
      const el = root.querySelector('.rw-context-menu');
      el.hidden = !contextMenu;
      if (!contextMenu) return;
      const ctx = t().desktop.context;
      el.style.left = `${contextMenu.x}px`;
      el.style.top = `${contextMenu.y}px`;
      el.innerHTML = `
        <button type="button" data-ctx="refresh">${esc(ctx.refresh)}</button>
        ${!currentDesktop.sortIcons || currentDesktop.iconSlots.size ? `<button type="button" data-ctx="arrange">${esc(workspaceCopy().arrange)}</button>` : ''}
        ${currentDesktop.sortIcons || currentDesktop.iconSlots.size ? `<button type="button" data-ctx="restore-icons">${esc(workspaceCopy().defaultOrder)}</button>` : ''}
        <button type="button" data-ctx="folder">${esc(ctx.newFolder)}</button>
        <button type="button" data-ctx="term">${esc(ctx.openTerminal)}</button>
        <button type="button" data-ctx="argus">${esc(ctx.openTaskmgr)}</button>
        <button type="button" data-ctx="wallpaper">${esc(ctx.toggleWallpaper)}</button>
        <button type="button" class="is-danger" data-ctx="crash">${esc(ctx.crashShell)}</button>
      `;

      el.onclick = (e) => {
        const btn = e.target.closest('[data-ctx]');
        if (!btn) return;
        const act = btn.dataset.ctx;
        contextMenu = null;
        renderContextMenu();
        if (act === 'refresh') {
          renderDesktopIcons();
          drawWallpaper();
        } else if (act === 'arrange' || act === 'restore-icons') {
          currentDesktop.sortIcons = act === 'arrange';
          currentDesktop.iconSlots.clear();
          renderDesktopIcons();
        } else if (act === 'folder') {
          const seq = state.arke.nextFolderSeq++;
          const name = `${t().desktop.newFolderName} (${seq})`;
          state.arke.fs.desktop.unshift({
            id: 'desk_dir_' + seq,
            name,
            typeKey: 'folder',
            size: '0 KB',
            meta: 'Desktop Folder',
            icon: 'folder'
          });
          pinDesktopItem({ id: 'pin_desk_' + seq, label: name, kind: 'folder', openApp: 'arke', openPath: 'desktop' });
          const arkeWin = windows.find((w) => w.appId === 'arke');
          const activeArkeTab = state.arke.tabs.find((tb) => tb.id === state.arke.activeTabId);
          if (arkeWin && activeArkeTab && activeArkeTab.path === 'desktop') {
            arkeWin.needsRender = true;
            renderWindows();
          }
        } else if (act === 'term') {
          openApp('terminal');
        } else if (act === 'argus') {
          openApp('argus');
        } else if (act === 'wallpaper') {
          currentDesktop.wallpaper = currentDesktop.wallpaper === 'venom' ? 'classic' : 'venom';
          root.querySelector('.rw-desktop-stage').dataset.wallpaper = currentDesktop.wallpaper;
          drawWallpaper();
          showToast(currentDesktop.wallpaper === 'venom' ? t().desktop.wallpaperVenom : t().desktop.wallpaperClassic);
        } else if (act === 'crash') {
          triggerRecovery();
        }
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
      if (e.target === stageEl || e.target.classList.contains('rw-wallpaper-canvas') || e.target.classList.contains('rw-desktop-icons')) {
        currentDesktop.selectedIcon = null;
        root.querySelectorAll('.rw-desk-icon').forEach((b) => b.classList.remove('is-selected'));
      }
    };

    stageEl.oncontextmenu = (e) => {
      if (e.target.closest('.rw-win, .rw-start-popover, .rw-quick-popover, .rw-wm-panel, .rw-ws-panel, .rw-mobile-winpicker, .rw-switcher-card')) return;
      e.preventDefault();
      hideOverview();
      hideTaskPreview();
      closeShellPopovers();
      const { x, y, w, h } = stagePoint(e);
      contextMenu = { x: 8, y: 8 };
      renderPopovers();
      renderTaskbar();
      renderMobileDock();
      const menu = root.querySelector('.rw-context-menu');
      const anchor = e.clientX || e.clientY ? { x, y } : { x: 8, y: 8 };
      menu.style.left = `${clamp(anchor.x, 8, w - menu.offsetWidth - 8)}px`;
      menu.style.top = `${clamp(anchor.y, 8, h - menu.offsetHeight - 8)}px`;
      if (!e.clientX && !e.clientY) menu.querySelector('button')?.focus({ preventScroll: true });
    };

    root.addEventListener('pointerdown', (e) => {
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

    const onDocEscapeForCssFs = (e) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape' && cssFullscreen) {
        cssFullscreen = false;
        renderBezel();
      }
    };
    document.addEventListener('keydown', onDocEscapeForCssFs);

    const onFsChange = () => renderBezel();
    document.addEventListener('fullscreenchange', onFsChange);

    function syncWorkspaceSize() {
      const compact = isMobileWidth(root);
      const changed = compact !== root.classList.contains('rw-wm-compact');
      root.classList.toggle('rw-wm-compact', compact);
      cancelGesture?.();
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
      if (reducedMotion) root.querySelectorAll('.rw-footage-video').forEach(v => v.pause());
      scheduleWallpaper();
    }
    document.addEventListener('metal-pause', onMotionChange);
    const WP_W = 480;
    const WP_H = 270;
    let wpTime = 0;
    let lastWpFrameTs = 0;
    let wpDrawDirty = true;
    let lastPtrX = 0.62;
    let lastPtrY = 0.44;
    let ptrVel = 0;
    const wakes = [];

    function pushWake(nx, ny, strength) {
      if (reducedMotion) return;
      wakes.push({ x: nx, y: ny, r: 0.02, alpha: Math.min(1, strength), speed: 0.28 + strength * 0.22 });
      if (wakes.length > 8) wakes.shift();
      wpDrawDirty = true;
    }

    function updatePointerWake(nx, ny) {
      const dx = nx - lastPtrX;
      const dy = ny - lastPtrY;
      const dist = Math.hypot(dx, dy);
      lastPtrX = nx;
      lastPtrY = ny;
      ptrVel = Math.min(1.5, ptrVel * 0.6 + dist * 14);
      if (dist > 0.028) {
        pushWake(nx, ny, Math.min(0.65, dist * 9));
      }
    }

    function paletteForPreset(preset) {
      if (preset === 'liquid-titanium') {
        return { bg0: '#04060a', bg1: '#11101c', metal: [221, 228, 250], rim: [177, 164, 255], ember: [255, 198, 132] };
      }
      if (preset === 'palladium-ember') {
        return { bg0: '#060507', bg1: '#141118', metal: [232, 222, 215], rim: [206, 190, 173], ember: [244, 182, 109] };
      }
      if (preset === 'iridium-obsidian') {
        return { bg0: '#030408', bg1: '#100e1c', metal: [171, 183, 235], rim: [150, 132, 224], ember: [230, 170, 104] };
      }
      return { bg0: '#040507', bg1: '#110e18', metal: [203, 210, 240], rim: [177, 164, 255], ember: [242, 182, 116] };
    }

    function drawWallpaper() {
      if (!wpCanvas || !wpCanvas.isConnected) return;
      if (wpCanvas.width !== WP_W || wpCanvas.height !== WP_H) {
        wpCanvas.width = WP_W;
        wpCanvas.height = WP_H;
      }
      const ctx = wpCanvas.getContext('2d');
      if (!ctx) return;

      const mat = state.material;
      const phys = mat.physics;
      const pal = paletteForPreset(currentDesktop.wallpaper === 'classic' ? 'iridium-obsidian' : mat.preset);
      const isClassic = currentDesktop.wallpaper === 'classic';
      const visc = phys.viscosity ?? 0.56;
      const shear = phys.shearThreshold ?? 0.36;
      const tension = phys.tension ?? 0.64;
      const ember = isClassic ? 0.08 : (phys.emberGlow ?? 0.52);

      // Deep obsidian base
      const bg = ctx.createLinearGradient(0, 0, WP_W, WP_H);
      bg.addColorStop(0, pal.bg0);
      bg.addColorStop(0.52, pal.bg1);
      bg.addColorStop(1, '#030406');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, WP_W, WP_H);

      const flowSpeed = 1.25 - visc * 0.72;
      const t = wpTime * flowSpeed;
      const [mr, mg, mb] = pal.metal;
      const [rr, rg, rb] = pal.rim;
      const [er, eg, eb] = pal.ember;

      // Primary meniscus-draped liquid metal glow
      const cx = WP_W * (0.64 + (lastPtrX - 0.5) * 0.08 + Math.sin(t * 0.55) * 0.05);
      const cy = WP_H * (0.42 + (lastPtrY - 0.5) * 0.08 + Math.cos(t * 0.45) * 0.05);
      const rad = WP_W * (0.38 + (1.0 - tension) * 0.14);
      const g1 = ctx.createRadialGradient(cx, cy, WP_W * 0.03, cx, cy, rad);
      g1.addColorStop(0, `rgba(${mr}, ${mg}, ${mb}, ${(0.16 + ptrVel * 0.06).toFixed(3)})`);
      g1.addColorStop(0.45, `rgba(${rr}, ${rg}, ${rb}, 0.10)`);
      g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, WP_W, WP_H);

      // Razor metallic shear ribbons
      const ribbonCount = 5;
      const ridgeAmp = 14 + (1.0 - shear) * 18 + ptrVel * 12;
      for (let i = 0; i < ribbonCount; i++) {
        const frac = i / (ribbonCount - 1);
        const yBase = WP_H * (0.24 + frac * 0.56);
        const phase = t * (0.65 + i * 0.14) + i * 1.15;
        ctx.beginPath();
        ctx.moveTo(-20, yBase);
        for (let sx = 0; sx <= WP_W + 24; sx += 32) {
          const nx = sx / WP_W;
          const wave = Math.sin(nx * (4.2 + tension * 2.5) + phase) * ridgeAmp * (0.6 + 0.4 * Math.cos(nx * 3.0 - t * 0.4));
          const ptrPull = Math.exp(-Math.pow(nx - lastPtrX, 2) * 12) * (lastPtrY * WP_H - yBase) * (0.18 + (1 - visc) * 0.14);
          ctx.lineTo(sx, yBase + wave + ptrPull);
        }
        ctx.strokeStyle = i % 2 === 0
          ? `rgba(${mr}, ${mg}, ${mb}, ${(0.11 + tension * 0.08).toFixed(3)})`
          : `rgba(${rr}, ${rg}, ${rb}, 0.075)`;
        ctx.lineWidth = 1.1 + tension * 1.2;
        ctx.stroke();
      }

      // Subtle Rust-ember crevice highlight
      if (ember > 0.03) {
        const ex = WP_W * (0.28 + Math.cos(t * 0.35) * 0.05);
        const ey = WP_H * (0.74 + Math.sin(t * 0.3) * 0.04);
        const g2 = ctx.createRadialGradient(ex, ey, 4, ex, ey, WP_W * 0.38);
        g2.addColorStop(0, `rgba(${er}, ${eg}, ${eb}, ${(ember * 0.22).toFixed(3)})`);
        g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, WP_W, WP_H);
      }

      // Non-Newtonian wake ripples from pointer velocity & window drags
      for (let i = wakes.length - 1; i >= 0; i--) {
        const w = wakes[i];
        if (w.alpha <= 0.015) {
          wakes.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.ellipse(w.x * WP_W, w.y * WP_H, w.r * WP_W, w.r * WP_W * 0.72, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${mr}, ${mg}, ${mb}, ${(w.alpha * 0.26).toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
      wpDrawDirty = false;
    }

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
      if (now - lastWpFrameTs < 33.3) return; // Cap at 30 fps
      const dt = lastWpFrameTs ? Math.min(0.08, (now - lastWpFrameTs) / 1000) : 0.033;
      lastWpFrameTs = now;
      wpTime += dt;
      ptrVel *= 0.88;
      for (let i = 0; i < wakes.length; i++) {
        wakes[i].r += wakes[i].speed * dt;
        wakes[i].alpha *= 0.91;
      }
      drawWallpaper();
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
        wpDrawDirty = true;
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
    }, 850);

    clockTimer = setInterval(() => {
      const clk = root.querySelector('.rw-tray-clock b');
      if (clk) {
        clk.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      }
    }, 15000);

    // Initial render + pre-open Arke Files on desktop so the showcase feels immediately alive
    renderBezel();
    renderDesktopIcons();
    renderTaskbar();
    renderMobileDock();
    syncWorkspaceSize();
    if (!isMobileWidth(root)) {
      openApp('arke', { path: 'windows' });
    }

    function destroy() {
      cancelGesture?.();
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
      window.removeEventListener('resize', syncWorkspaceSize);
      document.removeEventListener('visibilitychange', scheduleWallpaper);
      document.removeEventListener('metal-pause', onMotionChange);
      root.removeEventListener('keydown', onRootKeydown);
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
