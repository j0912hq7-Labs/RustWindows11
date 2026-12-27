// Shared command palette for the static site and its embedded Web OS.
(() => {
  'use strict';

  const launcher = document.querySelector('header button#launcher');
  if (!launcher || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const language = document.documentElement.lang.toLowerCase().split('-')[0];
  const locale = {
    zh: { title: '指令面板', search: '搜索应用或页面区块', apps: 'Web OS 应用', sections: '页面导航', empty: '没有匹配的指令。', close: '关闭', move: '选择', run: '打开' },
    en: { title: 'Command palette', search: 'Search apps or page sections', apps: 'Web OS apps', sections: 'On this page', empty: 'No matching commands.', close: 'Close', move: 'Select', run: 'Open' },
    ko: { title: '명령 팔레트', search: '앱 또는 페이지 섹션 검색', apps: '웹 OS 앱', sections: '페이지 탐색', empty: '일치하는 명령이 없습니다.', close: '닫기', move: '선택', run: '열기' }
  };
  const lang = Object.hasOwn(locale, language) ? language : 'en';
  const labels = locale[lang];

  const appCommands = [
    {
      id: 'arke', icon: 'folder', keywords: 'file explorer wenjian ziyuan',
      zh: ['Arke', '文件管理器'], en: ['Arke', 'File manager'], ko: ['Arke', '파일 관리자']
    },
    {
      id: 'argus', icon: 'pulse', keywords: 'task manager process performance renwu',
      zh: ['Argus', '任务管理器'], en: ['Argus', 'Task Manager'], ko: ['Argus', '작업 관리자']
    },
    {
      id: 'terminal', icon: 'terminal', keywords: 'terminal cli shell ps cmd zhongduan',
      zh: ['PowerShell 7', '终端'], en: ['PowerShell 7', 'Terminal'], ko: ['PowerShell 7', '터미널']
    },
    {
      id: 'paint', icon: 'paint', keywords: 'huatu sketch drawing',
      zh: ['画图', '在画布上绘制'], en: ['Paint', 'Draw on a canvas'], ko: ['그림판', '캔버스에 그리기']
    },
    {
      id: 'settings', icon: 'sliders', keywords: 'settings control lab material shezhi caizhi 设置 控制面板 설정',
      zh: ['材质控制', '调节液态金属'], en: ['Material controls', 'Adjust liquid metal'], ko: ['재질 제어', '액체 금속 조정']
    },
    {
      id: 'footage', icon: 'play', keywords: 'footage video clip recording shilu 视频 录屏 영상',
      zh: ['SV09 实录', '在 Web OS 内播放'], en: ['SV09 footage', 'Play inside Web OS'], ko: ['SV09 실제 녹화', '웹 OS에서 재생']
    }
  ];

  const sectionCommands = [
    { id: 'desktop-os', zh: ['交互系统'], en: ['Web OS desktop'], ko: ['웹 OS 데스크톱'] },
    { id: 'gallery', zh: ['桌面实录'], en: ['Desktop recordings'], ko: ['데스크톱 실제 영상'] },
    { id: 'build', zh: ['源码与编译'], en: ['Source and build'], ko: ['소스와 빌드'] },
    { id: 'how', zh: ['Rust 接管了什么'], en: ['What Rust takes over'], ko: ['Rust가 담당하는 부분'] },
    { id: 'better', zh: ['日常操作'], en: ['Everyday use'], ko: ['일상적인 작업'] },
    { id: 'download', keywords: 'ISO', zh: ['下载与安装'], en: ['Download and install'], ko: ['다운로드와 설치'] },
    { id: 'safe', zh: ['联网前设置'], en: ['Before going online'], ko: ['인터넷 연결 전 설정'] },
    { id: 'getlogs', keywords: 'logs WSL Wi-Fi', zh: ['诊断与日志'], en: ['Diagnostics and logs'], ko: ['진단과 로그'] },
    { id: 'report', zh: ['使用反馈'], en: ['Report a problem'], ko: ['문제 제보'] },
    { id: 'contact', zh: ['联系方式'], en: ['Contact'], ko: ['연락처'] }
  ];

  const icons = {
    search: '<circle cx="10.7" cy="10.7" r="5.7"/><path d="m15 15 4.5 4.5"/>',
    close: '<path d="m7 7 10 10M17 7 7 17"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18"/>',
    pulse: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 13h3l2-5 3 8 2-3h2"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/>',
    paint: '<path d="m9.3 14.7 8.4-9a1.8 1.8 0 1 1 2.6 2.5l-9 8.5m-2-2a2.4 2.4 0 0 0-3.3 1.6c-.3 1.6-.9 2.6-2 3.3 2.2.6 5.8.2 6.9-1.7a2.2 2.2 0 0 0-1.6-3.2Z"/>',
    sliders: '<path d="M4 6h7m4 0h5M4 12h3m4 0h9M4 18h10m4 0h2"/><circle cx="13" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
    play: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3Z"/>',
    section: '<path d="M9 4h6l4 4v11a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm5 0v5h5M8 12h8m-8 4h6"/>',
    open: '<path d="m9 7 5 5-5 5"/>',
    jump: '<path d="M7 17 17 7M8 7h9v9"/>'
  };
  const svg = name => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[name]}</svg>`;

  const dialog = document.createElement('dialog');
  dialog.id = 'site-launch';
  dialog.className = 'launch-dialog';
  dialog.setAttribute('aria-labelledby', 'launch-title');
  dialog.innerHTML = `
    <div class="launch-head">
      <div class="launch-title-row">
        <h2 id="launch-title">${labels.title}</h2>
        <button class="launch-close" type="button" aria-label="${labels.close}" title="${labels.close}">${svg('close')}</button>
      </div>
      <div class="launch-search">
        ${svg('search')}
        <input type="text" role="combobox" aria-autocomplete="list" aria-controls="launch-results" aria-expanded="false" aria-label="${labels.search}" placeholder="${labels.search}" autocomplete="off" enterkeyhint="go" spellcheck="false" autofocus>
      </div>
    </div>
    <div class="launch-scroll">
      <div id="launch-results" role="listbox" aria-label="${labels.title}"></div>
      <p class="launch-empty" role="status"></p>
    </div>
    <div class="launch-keys" aria-hidden="true">
      <span><kbd>↑</kbd><kbd>↓</kbd>${labels.move}</span>
      <span><kbd>Enter</kbd>${labels.run}</span>
      <span><kbd>Esc</kbd>${labels.close}</span>
    </div>`;
  document.body.append(dialog);

  const input = dialog.querySelector('input');
  const results = dialog.querySelector('#launch-results');
  const scroller = dialog.querySelector('.launch-scroll');
  const empty = dialog.querySelector('.launch-empty');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const normalize = value => value.normalize('NFKC').toLowerCase().trim();
  const haystacks = new Map([...appCommands, ...sectionCommands].map(command => [
    command,
    normalize([command.id, command.keywords, ...command.zh, ...command.en, ...command.ko].join(' '))
  ]));

  let origin;
  let composing = false;
  let options = [];
  let active = -1;
  let pressedBackdrop = false;

  function select(index, reveal = false) {
    if (!options.length) return;
    options[active]?.row.setAttribute('aria-selected', 'false');
    active = (index + options.length) % options.length;
    const { row } = options[active];
    row.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', row.id);
    if (reveal) row.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  const inFullscreen = () => document.fullscreenElement || document.querySelector('.rw-os-root.os-fullscreen');

  function render() {
    const terms = normalize(input.value).split(/\s+/).filter(Boolean);
    const os = document.querySelector('#os-mount')?.rwInstance;
    const groups = [
      { label: labels.apps, commands: typeof os?.openApp === 'function' ? appCommands : [], app: true },
      { label: labels.sections, commands: inFullscreen() ? [] : sectionCommands.filter(({ id }) => document.getElementById(id)), app: false }
    ];
    results.replaceChildren();
    options = [];
    active = -1;
    input.removeAttribute('aria-activedescendant');

    for (const { label, commands, app } of groups) {
      const matches = commands.filter(command => terms.every(term => haystacks.get(command).includes(term)));
      if (!matches.length) continue;

      const group = document.createElement('div');
      group.className = 'launch-group';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', label);
      group.innerHTML = `<p class="launch-group-label" aria-hidden="true">${label}</p>`;
      for (const command of matches) {
        const [title, detail] = command[lang];
        const row = document.createElement('div');
        row.id = `launch-option-${command.id}`;
        row.className = 'launch-option';
        row.dataset.option = options.length;
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', 'false');
        row.innerHTML = `
          <span class="launch-icon">${svg(command.icon || 'section')}</span>
          <span class="launch-copy"><strong>${title}</strong>${detail ? `<small>${detail}</small>` : ''}</span>
          <span class="launch-action">${svg(app ? 'open' : 'jump')}</span>`;
        group.append(row);
        options.push({ row, command, app });
      }
      results.append(group);
    }

    const hasOptions = options.length > 0;
    input.setAttribute('aria-expanded', String(hasOptions));
    results.hidden = !hasOptions;
    empty.textContent = hasOptions ? '' : labels.empty;
    scroller.scrollTop = 0;
    if (hasOptions) select(0);
  }

  function open(from) {
    if (dialog.open || document.querySelector('dialog[open]')) return false;
    origin = from;
    composing = false;
    pressedBackdrop = false;
    input.value = '';
    render();
    dialog.showModal();
    input.focus({ preventScroll: true });
    return true;
  }

  function close() {
    if (!dialog.open) return;
    dialog.close();
    (origin?.isConnected ? origin : launcher).focus({ preventScroll: true });
    origin = null;
  }

  function run(option) {
    if (!option) return;
    const { command: { id }, app } = option;
    close();
    const behavior = reducedMotion.matches ? 'instant' : 'smooth';
    if (app) {
      const mount = document.querySelector('#os-mount');
      mount?.rwInstance?.openApp?.(id);
      mount?.querySelector('.rw-win.is-active')?.focus({ preventScroll: true });
      if (!inFullscreen()) mount?.scrollIntoView({ block: 'center', behavior });
      return;
    }

    const target = document.getElementById(id);
    if (!target) return;
    if (document.body.classList.contains('sv-standalone') && location.hash !== `#${id}`) {
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      window.addEventListener('hashchange', () => target.focus({ preventScroll: true }), { once: true });
      location.hash = id;
      return;
    }
    if (location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start', behavior });
  }

  const composingKey = event => event.isComposing || event.keyCode === 229;
  const protectedTarget = target => target instanceof Element && (
    target.isContentEditable || target.closest('input, textarea, select, [role="textbox"], [role="combobox"], [role="searchbox"], [role="spinbutton"]')
  );

  launcher.setAttribute('aria-haspopup', 'dialog');
  launcher.setAttribute('aria-controls', dialog.id);
  launcher.setAttribute('aria-keyshortcuts', '/');
  if (!launcher.getAttribute('aria-label')) launcher.setAttribute('aria-label', labels.title);
  launcher.addEventListener('click', () => open(launcher));
  document.addEventListener('keydown', event => {
    if (event.key !== '/' || event.defaultPrevented || event.repeat || composingKey(event) || event.ctrlKey || event.altKey || event.metaKey) return;
    if (document.designMode === 'on' || protectedTarget(document.activeElement) || event.composedPath().some(protectedTarget)) return;
    if (open(document.activeElement)) event.preventDefault();
  });

  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; });
  input.addEventListener('input', render);
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      if (composing || composingKey(event)) return;
      event.preventDefault();
      close();
    } else if (event.target === input && !composing && !composingKey(event)) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        select(active + (event.key === 'ArrowDown' ? 1 : -1), true);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        run(options[active]);
      }
    }
  });
  dialog.querySelector('.launch-close').addEventListener('click', close);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (!composing) close();
  });

  results.addEventListener('click', event => {
    const row = event.target.closest('[data-option]');
    if (row) run(options[Number(row.dataset.option)]);
  });
  results.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const row = event.target.closest('[data-option]');
    if (row && Number(row.dataset.option) !== active) select(Number(row.dataset.option));
  });

  function onBackdrop(event) {
    if (event.target !== dialog) return false;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
  }

  dialog.addEventListener('pointerdown', event => { pressedBackdrop = onBackdrop(event); });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && onBackdrop(event)) close();
    pressedBackdrop = false;
  });
})();
