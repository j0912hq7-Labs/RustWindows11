(() => {
  'use strict';

  const BUILD = '29716.1001';
  const CLIP_IDS = ['start', 'switch', 'arke', 'argus', 'recover', 'firewall', 'boot', 'setup'];
  const GAMING_IDS = ['gamebar', 'xbox', 'xboxce', 'wmp', 'wmplegacy', 'footage'];
  const renderers = { gamebar, store, odr, wmp: player, wmplegacy: player, xbox, xboxce: xbox, xps };
  const localize = lang => (zh, en, ko) => lang === 'ko' ? ko : lang === 'en' ? en : zh;
  const normalize = value => String(value ?? '').normalize('NFKC').toLocaleLowerCase();

  function node(parent, tag, className = '', content) {
    const element = parent.ownerDocument.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    parent.append(element);
    return element;
  }

  function button(parent, text, click, className = '') {
    const control = node(parent, 'button', className, text);
    control.type = 'button';
    control.addEventListener('click', click);
    return control;
  }

  function symbol(parent, text, label, click, className = '') {
    const control = button(parent, text, click, 'svm-symbol ' + className);
    control.setAttribute('aria-label', label);
    control.title = label;
    return control;
  }

  function searchInput(parent, label) {
    const input = node(parent, 'input', 'svm-search');
    input.type = 'search';
    input.placeholder = label;
    input.setAttribute('aria-label', label);
    input.autocomplete = 'off';
    return input;
  }

  function setPressed(control, selected) {
    control.setAttribute('aria-pressed', String(Boolean(selected)));
  }

  function nav(parent, labels, selected, choose, label, className = '') {
    const toolbar = node(parent, 'nav', className);
    toolbar.setAttribute('aria-label', label);
    const controls = new Map();
    for (const [key, text] of Object.entries(labels)) {
      const control = button(toolbar, text, () => choose(key));
      controls.set(key, control);
    }
    const update = key => controls.forEach((control, id) => setPressed(control, key === id));
    update(selected);
    return update;
  }

  function status(parent, className = 'svm-note') {
    const output = node(parent, 'p', className);
    output.setAttribute('role', 'status');
    return output;
  }

  function icon(parent, api, id, className = 'svm-app-icon') {
    const badge = node(parent, 'span', className);
    badge.dataset.svmIcon = id;
    badge.setAttribute('aria-hidden', 'true');
    if (typeof api.icon === 'function') badge.innerHTML = api.icon(id) || '';
    return badge;
  }

  function openClip(api, clip) {
    if (clip) api.open('footage', { clip });
    else api.open('footage');
  }

  function clipsFor(api) {
    const source = api.state.footage?.clips || CLIP_IDS;
    return CLIP_IDS.filter(id => source.includes(id));
  }

  function clipTitle(api, clip) {
    const translation = window.RustWinI18n?.get(api.lang);
    return translation?.apps?.footage?.clips?.[clip]?.title || clip;
  }

  function positionTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const whole = Math.floor(seconds);
    return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
  }

  function mount(id, body, api) {
    if (!Object.hasOwn(renderers, id)) return undefined;
    const model = api.state.svMedia || (api.state.svMedia = {
      players: {}, storeHistory: [], captures: [], profile: ''
    });
    const locale = String(api.lang || body.ownerDocument.documentElement.lang).slice(0, 2);
    const L = localize(locale);
    const root = node(body, 'div', 'svm-app svm-' + id);
    root.lang = locale || 'zh';
    body.replaceChildren(root);
    const cleanup = renderers[id](root, api, L, model, id);
    return () => {
      cleanup?.();
      root.remove();
    };
  }

  function player(root, api, L, model, id) {
    root.classList.add('svm-classic-player');
    const ids = clipsFor(api);
    const playerState = model.players[id] || (model.players[id] = {
      clip: ids[0], positions: {}, repeat: false, view: 'library'
    });
    const listLabel = L('播放列表', 'Play queue', '재생 목록');
    const videoLabel = L('视频库', 'Video library', '비디오 라이브러리');
    const nowLabel = L('正在播放', 'Now playing', '재생 중');
    const evidenceLabel = L('打开 SV09 实录', 'Open SV09 recordings', 'SV09 녹화 열기');
    const playLabel = L('播放', 'Play', '재생');
    const pauseLabel = L('暂停', 'Pause', '일시 정지');
    const timelineLabel = L('播放进度', 'Playback position', '재생 위치');

    const header = node(root, 'header', 'svm-player-header');
    const title = node(header, 'div', 'svm-player-brand');
    icon(title, api, id);
    node(title, 'strong', '', L('媒体库', 'Media library', '미디어 라이브러리') + ' › ' + videoLabel);
    const alternate = id === 'wmp' ? 'wmplegacy' : 'wmp';
    button(header, api.name(alternate), () => api.open(alternate));
    button(header, evidenceLabel, () => openClip(api, playerState.clip));
    const toolbar = node(root, 'div', 'svm-player-toolbar');
    const updateToolbar = nav(toolbar, { library: videoLabel, playing: nowLabel }, playerState.view, setView, api.name(id));
    const filter = searchInput(toolbar, L('搜索视频库', 'Search video library', '비디오 라이브러리 검색'));

    const layout = node(root, 'div', 'svm-player-content');
    const queue = node(layout, 'section', 'svm-queue');
    queue.setAttribute('aria-label', listLabel);
    node(queue, 'h3', '', L('媒体库', 'Media library', '미디어 라이브러리'));
    const updateTree = nav(queue, { library: '▸ ' + videoLabel, playing: '▸ ' + nowLabel }, playerState.view, setView, listLabel);
    node(queue, 'h3', '', listLabel);
    const entries = new Map();
    for (const [index, clip] of ids.entries()) {
      const select = button(queue, '', () => selectClip(index, true), 'svm-queue-entry');
      node(select, 'span', '', clipTitle(api, clip));
      entries.set(clip, select);
    }

    const stage = node(layout, 'section', 'svm-player-stage');
    const library = node(layout, 'section', 'svm-player-library');
    library.setAttribute('aria-label', videoLabel);
    const table = node(library, 'table');
    const columns = node(node(table, 'thead'), 'tr');
    for (const label of [L('标题', 'Title', '제목'), L('格式', 'Format', '형식')]) {
      node(columns, 'th', '', label).scope = 'col';
    }
    const rows = node(table, 'tbody');
    const libraryFeedback = status(library, 'svm-note');
    function renderLibrary() {
      rows.replaceChildren();
      const needle = normalize(filter.value).trim();
      let found = 0;
      for (const [index, clip] of ids.entries()) {
        if (!normalize(clipTitle(api, clip) + ' ' + clip).includes(needle)) continue;
        const row = node(rows, 'tr');
        button(node(row, 'td'), '▶  ' + clipTitle(api, clip), () => selectClip(index, true));
        node(row, 'td', '', 'MP4');
        found += 1;
      }
      libraryFeedback.textContent = found ? '' : L('没有匹配的视频。', 'No matching videos.', '일치하는 비디오가 없습니다.');
    }
    filter.addEventListener('input', () => {
      setView('library');
      renderLibrary();
    });
    const media = node(stage, 'video', 'svm-video');
    media.muted = true;
    media.defaultMuted = true;
    media.preload = 'metadata';
    media.playsInline = true;
    media.setAttribute('disablepictureinpicture', '');
    const caption = node(stage, 'div', 'svm-player-caption');
    const clipName = node(caption, 'strong');
    node(caption, 'span', '', L('无声实录', 'Silent recording', '무음 녹화'));
    const feedback = status(stage, 'svm-player-feedback');

    const controls = node(root, 'footer', 'svm-transport');
    const timeRow = node(controls, 'div', 'svm-time-row');
    const elapsed = node(timeRow, 'output', '', '0:00');
    const progress = node(timeRow, 'input', 'svm-progress');
    progress.type = 'range';
    progress.step = '0.05';
    progress.min = '0';
    progress.max = '0';
    progress.value = '0';
    progress.setAttribute('aria-label', timelineLabel);
    const duration = node(timeRow, 'output', '', '0:00');

    const bar = node(controls, 'div', 'svm-player-buttons');
    const repeat = symbol(bar, '↻', L('单片循环', 'Repeat clip', '현재 영상 반복'), () => {
      playerState.repeat = !playerState.repeat;
      media.loop = playerState.repeat;
      setPressed(repeat, playerState.repeat);
    });
    const previous = symbol(bar, '⏮', L('上一段', 'Previous clip', '이전 영상'), () => step(-1));
    const play = symbol(bar, '▶', playLabel, togglePlayback, 'svm-play');
    symbol(bar, '■', L('停止', 'Stop', '정지'), () => {
      media.pause();
      if (media.readyState >= 1) media.currentTime = 0;
    });
    const next = symbol(bar, '⏭', L('下一段', 'Next clip', '다음 영상'), () => step(1));
    let disposed = false;
    let selectedIndex = Math.max(0, ids.indexOf(playerState.clip));
    let loadToken = 0;
    let loaded = false;

    function setView(view) {
      playerState.view = view;
      stage.hidden = view !== 'playing';
      library.hidden = view !== 'library';
      if (stage.hidden) media.pause();
      updateToolbar(view);
      updateTree(view);
    }

    function updateTime() {
      const ready = loaded && Number.isFinite(media.duration) && media.duration > 0;
      progress.disabled = !ready;
      progress.max = ready ? String(media.duration) : '0';
      progress.value = ready ? String(media.currentTime) : '0';
      elapsed.value = positionTime(media.currentTime);
      duration.value = positionTime(media.duration);
      progress.setAttribute('aria-valuetext', elapsed.value + ' / ' + duration.value);
      if (loaded && ids[selectedIndex]) playerState.positions[ids[selectedIndex]] = media.currentTime;
    }

    function updatePlay() {
      const stopped = media.paused || media.ended;
      const label = stopped ? playLabel : pauseLabel;
      play.textContent = stopped ? '▶' : 'Ⅱ';
      play.setAttribute('aria-label', label);
      play.title = label;
    }

    function startPlayback() {
      const focusTransport = library.contains(root.ownerDocument.activeElement);
      setView('playing');
      if (focusTransport) play.focus({ preventScroll: true });
      const token = loadToken;
      feedback.textContent = '';
      media.play().catch(error => {
        if (!disposed && token === loadToken && error.name !== 'AbortError') {
          feedback.textContent = L('视频未能播放。请重试或选择另一段。', 'Playback could not start. Try again or choose another clip.', '영상을 재생할 수 없습니다. 다시 시도하거나 다른 영상을 선택하세요.');
        }
      });
    }

    function togglePlayback() {
      if (media.paused || media.ended) startPlayback();
      else media.pause();
    }

    function selectClip(index, autoPlay) {
      const clip = ids[index];
      if (!clip) return;
      if (loaded && index === selectedIndex && autoPlay) {
        startPlayback();
        return;
      }
      loadToken += 1;
      loaded = false;
      selectedIndex = index;
      playerState.clip = clip;
      media.pause();
      media.poster = 'media/' + clip + '.webp';
      media.src = 'media/' + clip + '.mp4';
      media.setAttribute('aria-label', clipTitle(api, clip));
      clipName.textContent = clipTitle(api, clip);
      feedback.textContent = '';
      entries.forEach((control, key) => setPressed(control, key === clip));
      previous.disabled = index === 0;
      next.disabled = index >= ids.length - 1;
      updateTime();
      updatePlay();
      if (autoPlay) startPlayback();
    }

    function step(direction) {
      selectClip(selectedIndex + direction, !media.paused || media.ended);
    }

    media.addEventListener('loadedmetadata', () => {
      const saved = playerState.positions[ids[selectedIndex]] || 0;
      if (saved > 0 && saved < media.duration) media.currentTime = saved;
      loaded = true;
      updateTime();
    });
    media.addEventListener('timeupdate', updateTime);
    media.addEventListener('durationchange', updateTime);
    media.addEventListener('play', updatePlay);
    media.addEventListener('pause', updatePlay);
    media.addEventListener('ended', () => {
      updatePlay();
      playerState.positions[ids[selectedIndex]] = 0;
      if (!media.loop) step(1);
    });
    media.addEventListener('error', () => {
      if (!disposed) feedback.textContent = L('找不到此实录。', 'This recording could not be loaded.', '이 녹화 영상을 불러올 수 없습니다.');
    });
    media.addEventListener('click', togglePlayback);
    progress.addEventListener('input', () => {
      if (!progress.disabled) media.currentTime = Number(progress.value);
    });

    renderLibrary();
    setView(playerState.view);
    setPressed(repeat, playerState.repeat);
    media.loop = playerState.repeat;
    selectClip(selectedIndex, false);
    if (!ids.length) {
      [play, previous, next, repeat, progress].forEach(control => { control.disabled = true; });
      feedback.textContent = L('没有可播放的实录。', 'No recordings are available.', '재생할 녹화가 없습니다.');
    }
    return () => {
      disposed = true;
      media.pause();
      if (loaded && ids[selectedIndex] && !media.ended) {
        playerState.positions[ids[selectedIndex]] = media.currentTime;
      }
      loaded = false;
      media.removeAttribute('src');
      media.load();
    };
  }

  function store(root, api, L, model) {
    const catalog = Array.isArray(api.catalog) ? [...new Set(api.catalog)] : [];
    const openText = L('打开', 'Open', '열기');
    const homeText = L('主页', 'Home', '홈');
    const appsText = L('应用', 'Apps', '앱');
    const libraryText = L('库', 'Library', '라이브러리');
    const searchLabel = L('搜索本地应用', 'Search local apps', '로컬 앱 검색');

    const header = node(root, 'header', 'svm-store-header');
    const title = node(header, 'div', 'svm-store-title');
    icon(title, api, 'store');
    node(title, 'h2', '', api.name('store'));
    const searchForm = node(header, 'form', 'svm-store-search');
    searchForm.setAttribute('role', 'search');
    const input = searchInput(searchForm, searchLabel);
    const layout = node(root, 'div', 'svm-store-layout');
    let page = 'home';
    let connection = api.state.quick?.wifi !== false;
    let connectionFeedback;
    let retried = false;

    const updateNav = nav(layout, { home: homeText, apps: appsText, library: libraryText }, page, navigate,
      api.name('store'), 'svm-store-nav');
    const content = node(layout, 'section', 'svm-store-content');
    content.setAttribute('aria-label', api.name('store'));

    function navigate(next) {
      input.value = '';
      page = next;
      render();
    }

    function launch(id) {
      model.storeHistory = [id, ...model.storeHistory.filter(other => other !== id)];
      if (id === 'store') {
        navigate('home');
        return;
      }
      if (page === 'library' && !input.value.trim()) render();
      api.open(id);
    }

    function tiles(parent, ids) {
      const grid = node(parent, 'div', 'svm-store-grid');
      for (const id of ids) {
        const control = button(grid, '', () => launch(id), 'svm-store-tile');
        icon(control, api, id);
        node(control, 'strong', '', api.name(id));
        node(control, 'span', 'svm-store-open', openText);
      }
    }

    function getMatches(query) {
      const tokens = normalize(query).trim().split(/\s+/);
      return catalog.filter(id => {
        const terms = window.SV09Catalog?.terms?.[id] || '';
        const name = normalize(api.name(id) + ' ' + id + ' ' + terms);
        return tokens.every(token => name.includes(token));
      });
    }

    function updateConnectionFeedback() {
      if (!connectionFeedback) return;
      if (!connection) {
        connectionFeedback.textContent = retried
          ? L('已重试，虚拟网络开关仍关闭。', 'Retried. The virtual network is still off.', '다시 확인했습니다. 가상 네트워크가 아직 꺼져 있습니다.')
          : L('虚拟网络开关已关闭。', 'The virtual network is off.', '가상 네트워크가 꺼져 있습니다.');
      } else {
        connectionFeedback.textContent = retried
          ? L('已重试，在线商店仍不可用。', 'Retried. The online store is still unavailable.', '다시 확인했습니다. 온라인 스토어를 아직 이용할 수 없습니다.')
          : '';
      }
    }

    function renderConnection() {
      const pane = node(content, 'section', 'svm-store-connection');
      const art = node(pane, 'div', 'svm-store-illustration');
      art.setAttribute('aria-hidden', 'true');
      node(art, 'span', 'svm-store-art-shadow');
      node(art, 'span', 'svm-store-art-card');
      node(art, 'span', 'svm-store-art-bag');
      node(art, 'span', 'svm-store-art-signal');
      node(pane, 'h3', '', L('检查你的连接', 'Check your connection', '연결을 확인하세요'));
      node(pane, 'p', '', L(
        '在线 Microsoft Store 在此网页桌面中不可用。',
        'The online Microsoft Store is unavailable in this web desktop.',
        '이 웹 바탕 화면에서는 온라인 Microsoft Store를 이용할 수 없습니다.'
      ));
      const actions = node(pane, 'div', 'svm-actions');
      button(actions, L('刷新页面', 'Refresh page', '페이지 새로 고침'), () => {
        connection = api.state.quick?.wifi !== false;
        retried = true;
        updateConnectionFeedback();
      }, 'svm-store-link');
      button(actions, L('检查连接', 'Check connection', '연결 확인'), () => api.open('settings', { section: 'network' }), 'svm-primary');
      button(pane, L('浏览本地应用', 'Browse local apps', '로컬 앱 찾아보기'), () => {
        navigate('apps');
        input.focus();
      }, 'svm-store-link svm-store-browse');
      connectionFeedback = status(pane);
      updateConnectionFeedback();
    }

    function render() {
      content.replaceChildren();
      connectionFeedback = undefined;
      const query = input.value.trim();
      const showConnection = !query && page === 'home';
      root.classList.toggle('svm-store-offline', showConnection);
      updateNav(query ? '' : page);
      if (query) {
        const matches = getMatches(query);
        node(content, 'h3', '', L('搜索结果', 'Search results', '검색 결과'));
        status(content).textContent = L('找到 ' + matches.length + ' 个应用', matches.length + ' apps found', '앱 ' + matches.length + '개 찾음');
        tiles(content, matches);
        return;
      }
      if (page === 'library') {
        node(content, 'h3', '', L('最近打开', 'Recently opened', '최근에 연 앱'));
        const recent = model.storeHistory.filter(id => catalog.includes(id));
        if (recent.length) tiles(content, recent);
        else node(content, 'p', 'svm-note', L('从应用目录打开的程序会出现在这里。', 'Apps opened from this catalog appear here.', '이 카탈로그에서 연 앱이 여기에 표시됩니다.'));
        return;
      }
      if (showConnection) {
        renderConnection();
        return;
      }
      node(content, 'h3', '', L('本地应用目录', 'Local app catalog', '로컬 앱 카탈로그'));
      tiles(content, catalog);
    }

    input.addEventListener('input', render);
    searchForm.addEventListener('submit', event => {
      event.preventDefault();
      const first = input.value.trim() && getMatches(input.value)[0];
      if (first) launch(first);
    });
    render();
    const timer = setInterval(() => {
      const nextConnection = api.state.quick?.wifi !== false;
      if (connection === nextConnection) return;
      connection = nextConnection;
      updateConnectionFeedback();
    }, 500);
    return () => clearInterval(timer);
  }

  function odr(root, api, L) {
    const title = node(root, 'header', 'svm-dialog-title');
    icon(title, api, 'odr');
    const heading = node(title, 'div');
    node(heading, 'h2', '', 'Odr');
    node(heading, 'code', '', 'Client.CBS / WMSS');
    node(root, 'p', '', L(
      'SV09 从 App Paths 收录了 Odr.exe。Windows 包清单将它登记为 WMSS，隐藏其应用列表入口。实机启动时未观察到独立窗口。',
      'SV09 lists Odr.exe from App Paths. The Windows package manifest registers it as WMSS and hides its app-list entry. No separate window appeared in the SV09 launch test.',
      'SV09는 App Paths의 Odr.exe를 표시합니다. Windows 패키지 매니페스트는 WMSS로 등록하고 앱 목록 항목을 숨깁니다. SV09 실행 시험에서는 별도 창이 나타나지 않았습니다.'
    ));
    const details = node(root, 'details', 'svm-odr-registration');
    node(details, 'summary', '', L('查看登记信息', 'View registration', '등록 정보 보기'));
    node(details, 'code', '', 'MicrosoftWindows.Client.CBS_cw5n1h2txyewy / Odr.exe');
    node(details, 'code', '', 'AppListEntry="none"');

    const section = node(root, 'section', 'svm-odr-related');
    node(section, 'h3', '', L('网页桌面工具', 'Web desktop tools', '웹 바탕 화면 도구'));
    node(section, 'p', '', L(
      'Odr 的原生用途尚未确认。可在下方打开网页桌面的设置或事件。',
      'Odr’s native purpose is unverified. You can open the web desktop settings or events below.',
      'Odr의 원래 용도는 확인되지 않았습니다. 아래에서 웹 바탕 화면의 설정이나 이벤트를 열 수 있습니다.'
    ));
    const actions = node(section, 'div', 'svm-actions');
    button(actions, L('打开设置', 'Open Settings', '설정 열기'), () => api.open('settings'), 'svm-primary');
    button(actions, L('查看会话事件', 'View session events', '세션 이벤트 보기'), () => api.open('events'));
  }

  function guidePages(L) {
    return [
      {
        title: L('SV09 桌面快速指南', 'SV09 Desktop Quick Guide', 'SV09 바탕 화면 빠른 안내서'),
        intro: L(
          '从开始菜单找到应用，在虚拟桌面中打开它。单按 Win 可打开开始菜单。按 Esc 可关闭菜单。',
          'Find apps in the Start menu and launch them in the virtual desktop. Press Win to open Start. Press Esc to close it.',
          '시작 메뉴에서 앱을 찾아 가상 바탕 화면에서 실행합니다. Win을 누르면 메뉴가 열리고 Esc를 누르면 닫힙니다.'
        ),
        sections: [
          [L('查找应用', 'Find an app', '앱 찾기'),
            L('开始菜单支持按名称搜索，也可通过应用目录浏览所有条目。', 'Search by name in Start or browse every entry in the app catalog.', '시작 메뉴에서 이름으로 검색하거나 앱 카탈로그에서 모든 항목을 찾아보세요.')],
          [L('切换窗口', 'Switch windows', '창 전환'),
            L('使用 Alt+Tab 在程序间切换。Win+Tab 可查看任务视图。', 'Use Alt+Tab to switch between apps. Win+Tab opens Task View.', 'Alt+Tab으로 앱을 전환합니다. Win+Tab을 누르면 작업 보기가 열립니다.')]
        ]
      },
      {
        title: L('浏览文件与工具', 'Files and tools', '파일과 도구'),
        intro: L(
          'Arke 文件资源管理器支持多标签和虚拟桌面文件浏览。',
          'Arke File Explorer supports tabbed browsing of virtual desktop files.',
          'Arke 파일 탐색기는 가상 바탕 화면 파일을 여러 탭에서 찾아볼 수 있습니다.'
        ),
        sections: [
          [L('任务管理器', 'Task Manager', '작업 관리자'),
            L('使用 Argus 查看网页会话中的进程列表和性能视图。', 'Use Argus to inspect the web session process list and performance view.', 'Argus에서 웹 세션의 프로세스 목록과 성능 보기를 확인합니다.')],
          [L('截图工具', 'Snipping Tool', '캡처 도구'),
            L('打开截图工具，从虚拟桌面选取截图区域。', 'Open Snipping Tool to select a capture area in the virtual desktop.', '캡처 도구를 열고 가상 바탕 화면에서 캡처할 영역을 선택합니다.')]
        ]
      },
      {
        title: L('观看实录', 'Watch recordings', '녹화 보기'),
        intro: L(
          'SV09 实录收录了在虚拟机中拍摄的 Windows 桌面操作。两个播放器都可播放这些无声短片。',
          'SV09 Recordings contains Windows desktop captures made in a virtual machine. Both media players can play these silent clips.',
          'SV09 녹화는 가상 머신의 Windows 바탕 화면 조작을 담고 있습니다. 두 플레이어에서 이 무음 영상을 재생할 수 있습니다.'
        ),
        sections: [
          [L('播放列表', 'Play queue', '재생 목록'),
            L('选择一个片段并拖动进度条，可跳到片段中的某一时刻。', 'Choose a clip and drag the progress control to jump to a moment in the recording.', '영상을 고르고 진행 막대를 움직여 원하는 위치로 이동합니다.')],
          [L('收藏片段', 'Bookmark a clip', '영상 북마크'),
            L('Game Bar 可把当前实录片段加入网页会话的收藏。', 'Game Bar can bookmark the current recording in the web session.', 'Game Bar에서 현재 녹화를 웹 세션에 북마크할 수 있습니다.')]
        ]
      },
      {
        title: L('在文档中查找', 'Find in the document', '문서에서 찾기'),
        intro: L(
          '这是 XPS 查看器中的固定版式示例文档。',
          'This is the fixed-layout sample document in the XPS Viewer.',
          '이 문서는 XPS 뷰어의 고정 레이아웃 예제입니다.'
        ),
        sections: [
          [L('跳到页面', 'Jump to a page', '페이지 이동'),
            L('输入页码并按 Enter，或使用两侧按钮翻页。', 'Enter a page number and press Enter, or use the arrow buttons to move between pages.', '페이지 번호를 입력하고 Enter를 누르거나 화살표 버튼으로 이동합니다.')],
          [L('查找文本', 'Find text', '텍스트 찾기'),
            L('用查找框在整个指南中搜索。按 Enter 可跳到下一处匹配。', 'Use the search field to search the entire guide. Press Enter to jump to the next match.', '검색란에서 안내서 전체를 검색합니다. Enter를 누르면 다음 결과로 이동합니다.')]
        ]
      }
    ];
  }

  function xps(root, api, L) {
    const pages = guidePages(L);
    const labels = {
      previous: L('上一页', 'Previous page', '이전 페이지'),
      next: L('下一页', 'Next page', '다음 페이지'),
      page: L('页码', 'Page number', '페이지 번호'),
      find: L('查找文本', 'Find text', '텍스트 찾기'),
      fit: L('适合宽度', 'Fit width', '너비에 맞추기')
    };
    const zoomLevels = [50, 75, 100, 125, 150, 200];
    let pageIndex = 0;
    let fixedZoom = 0;
    let matches = [];
    let matchIndex = -1;

    const title = node(root, 'header', 'svm-xps-title');
    icon(title, api, 'xps');
    node(title, 'h2', '', pages[0].title);
    node(title, 'span', '', L('内置示例', 'Built-in sample', '기본 예제'));
    const toolbar = node(root, 'div', 'svm-xps-toolbar');
    const pager = node(toolbar, 'form', 'svm-xps-pager');
    const previous = symbol(pager, '‹', labels.previous, () => changePage(pageIndex - 1));
    const pageNumber = node(pager, 'input');
    pageNumber.type = 'number';
    pageNumber.min = '1';
    pageNumber.max = String(pages.length);
    pageNumber.required = true;
    pageNumber.inputMode = 'numeric';
    pageNumber.setAttribute('aria-label', labels.page);
    node(pager, 'span', '', '/ ' + pages.length);
    const next = symbol(pager, '›', labels.next, () => changePage(pageIndex + 1));
    pager.addEventListener('submit', event => {
      event.preventDefault();
      const target = Number(pageNumber.value) - 1;
      if (Number.isInteger(target)) changePage(target);
    });

    const zoom = node(toolbar, 'div', 'svm-xps-zoom');
    const zoomOut = symbol(zoom, '−', L('缩小', 'Zoom out', '축소'), () => nudgeZoom(-1));
    const zoomLevel = node(zoom, 'select');
    zoomLevel.setAttribute('aria-label', L('缩放', 'Zoom', '확대/축소'));
    node(zoomLevel, 'option', '', labels.fit).value = '0';
    for (const level of zoomLevels) node(zoomLevel, 'option', '', level + '%').value = String(level);
    const zoomIn = symbol(zoom, '+', L('放大', 'Zoom in', '확대'), () => nudgeZoom(1));
    zoomLevel.addEventListener('change', () => {
      fixedZoom = Number(zoomLevel.value);
      updateZoom();
    });

    const searchForm = node(toolbar, 'form', 'svm-xps-search');
    searchForm.setAttribute('role', 'search');
    const query = searchInput(searchForm, labels.find);
    query.maxLength = 120;
    const backResult = symbol(searchForm, '↑', L('上一处匹配', 'Previous match', '이전 결과'), () => stepMatch(-1));
    const nextResult = symbol(searchForm, '↓', L('下一处匹配', 'Next match', '다음 결과'), () => stepMatch(1));
    searchForm.addEventListener('submit', event => {
      event.preventDefault();
      stepMatch(1);
    });
    query.addEventListener('input', scan);

    const workspace = node(root, 'div', 'svm-xps-workspace');
    const rail = node(workspace, 'nav', 'svm-xps-pages');
    rail.setAttribute('aria-label', L('页面', 'Pages', '페이지'));
    const pageButtons = pages.map(({ title: label }, index) => {
      const control = button(rail, String(index + 1), () => changePage(index));
      control.title = label;
      control.setAttribute('aria-label', (index + 1) + ' · ' + label);
      return control;
    });
    const viewport = node(workspace, 'div', 'svm-xps-viewport');
    const page = node(viewport, 'article', 'svm-sheet');
    const result = status(root, 'svm-xps-status');

    function effectiveZoom() {
      return fixedZoom || Math.max(30, Math.min(100, (viewport.clientWidth - 32) / 5.2));
    }

    function updateZoom() {
      const effective = effectiveZoom();
      page.style.setProperty('--svm-page-width', (520 * effective / 100) + 'px');
      page.style.setProperty('--svm-page-scale', String(effective / 100));
      zoomLevel.value = String(fixedZoom);
      zoomOut.disabled = effective <= zoomLevels[0];
      zoomIn.disabled = effective >= zoomLevels.at(-1);
    }

    function nudgeZoom(direction) {
      const current = effectiveZoom();
      const available = direction > 0 ? zoomLevels : [...zoomLevels].reverse();
      const target = available.find(level => direction > 0 ? level > current : level < current);
      if (target === undefined) return;
      fixedZoom = target;
      updateZoom();
    }

    function pageFields(record) {
      return [record.title, record.intro, ...record.sections.flat()];
    }

    function scan() {
      const needle = query.value.trim().toLocaleLowerCase();
      matches = [];
      matchIndex = -1;
      if (needle) {
        pages.forEach((record, pageId) => {
          pageFields(record).forEach((text, field) => {
            const value = text.toLocaleLowerCase();
            let start = value.indexOf(needle);
            while (start !== -1) {
              const end = start + needle.length;
              matches.push({ pageId, field, start, end });
              start = value.indexOf(needle, end);
            }
          });
        });
      }
      if (matches.length) {
        matchIndex = 0;
        pageIndex = matches[0].pageId;
      }
      renderPage(Boolean(matches.length));
    }

    function stepMatch(direction) {
      if (!matches.length) return;
      if (matchIndex < 0) matchIndex = direction > 0 ? 0 : matches.length - 1;
      else matchIndex = (matchIndex + direction + matches.length) % matches.length;
      pageIndex = matches[matchIndex].pageId;
      renderPage(true);
    }

    function changePage(target) {
      pageIndex = Math.max(0, Math.min(pages.length - 1, target));
      viewport.scrollTop = 0;
      viewport.scrollLeft = 0;
      matchIndex = matches.findIndex(match => match.pageId === pageIndex);
      renderPage(false);
    }

    function markText(target, text, field) {
      let offset = 0;
      matches.forEach((match, index) => {
        if (match.pageId !== pageIndex || match.field !== field) return;
        target.append(text.slice(offset, match.start));
        node(target, 'mark', index === matchIndex ? 'svm-current-match' : '', text.slice(match.start, match.end));
        offset = match.end;
      });
      target.append(text.slice(offset));
    }

    function renderPage(followMatch) {
      page.replaceChildren();
      node(page, 'header', 'svm-sheet-code', 'SV09  /  ' + BUILD);
      const [heading, intro, ...sections] = pageFields(pages[pageIndex]);
      markText(node(page, 'h3'), heading, 0);
      markText(node(page, 'p', 'svm-sheet-intro'), intro, 1);
      for (let index = 0; index < sections.length; index += 2) {
        markText(node(page, 'h4'), sections[index], index + 2);
        markText(node(page, 'p'), sections[index + 1], index + 3);
      }
      node(page, 'footer', 'svm-sheet-footer', String(pageIndex + 1).padStart(2, '0'));
      pageNumber.value = String(pageIndex + 1);
      previous.disabled = pageIndex === 0;
      next.disabled = pageIndex === pages.length - 1;
      pageButtons.forEach((control, index) => {
        setPressed(control, index === pageIndex);
        control.setAttribute('aria-current', index === pageIndex ? 'page' : 'false');
      });
      backResult.disabled = nextResult.disabled = !matches.length;
      if (query.value.trim()) {
        result.textContent = matches.length
          ? L('匹配 ' + matches.length + ' 处', matches.length + ' matches', '결과 ' + matches.length + '개')
          : L('未找到匹配。', 'No matches.', '검색 결과가 없습니다.');
        if (matchIndex >= 0) result.textContent += ' · ' + (matchIndex + 1) + ' / ' + matches.length;
      } else {
        result.textContent = L('第 ' + (pageIndex + 1) + ' 页，共 ' + pages.length + ' 页', 'Page ' + (pageIndex + 1) + ' of ' + pages.length, '페이지 ' + (pageIndex + 1) + ' / ' + pages.length);
      }
      updateZoom();
      if (followMatch) {
        const mark = page.querySelector('.svm-current-match');
        if (mark) viewport.scrollTop += mark.getBoundingClientRect().top - viewport.getBoundingClientRect().top - 30;
      }
    }

    renderPage(false);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(updateZoom) : null;
    observer?.observe(viewport);
    return () => observer?.disconnect();
  }

  function captureList(root, api, L, model, announce = () => {}) {
    if (!model.captures.length) {
      node(root, 'p', 'svm-note', L('从 Game Bar 收藏实录，便可在此打开。', 'Bookmark a recording in Game Bar to open it here.', 'Game Bar에서 녹화를 북마크하면 여기에 표시됩니다.'));
      return;
    }
    const list = node(root, 'ul', 'svm-captures');
    for (const clip of model.captures) {
      const row = node(list, 'li');
      const launch = button(row, '', () => openClip(api, clip), 'svm-capture');
      const thumb = node(launch, 'img');
      thumb.src = 'media/' + clip + '.webp';
      thumb.alt = '';
      node(launch, 'span', '', clipTitle(api, clip));
      symbol(row, '×', L('移除收藏', 'Remove bookmark', '북마크 삭제') + ' · ' + clipTitle(api, clip), () => {
        model.captures = model.captures.filter(item => item !== clip);
        root.replaceChildren();
        captureList(root, api, L, model, announce);
        root.querySelector('button')?.focus();
        announce(L('已移除收藏。', 'Bookmark removed.', '북마크가 삭제되었습니다.'));
      });
    }
  }

  function gamebar(root, api, L, model) {
    const tabs = {
      capture: L('捕获', 'Capture', '캡처'),
      audio: L('音频', 'Audio', '오디오'),
      performance: L('性能', 'Performance', '성능'),
      links: L('Xbox', 'Xbox', 'Xbox')
    };
    let active = 'capture';
    const header = node(root, 'header', 'svm-gamebar-dock');
    icon(header, api, 'gamebar');
    const updateNav = nav(header, tabs, active, choice => {
      active = choice;
      render();
    }, L('Game Bar 小组件', 'Game Bar widgets', 'Game Bar 위젯'), 'svm-gamebar-nav');
    const body = node(root, 'div', 'svm-gamebar-content');

    function render() {
      body.replaceChildren();
      updateNav(active);
      const widget = node(body, 'section', 'svm-gamebar-widget');
      node(widget, 'h2', '', tabs[active]);

      if (active === 'capture') {
        const actions = node(widget, 'div', 'svm-actions');
        button(actions, L('截取网页桌面', 'Snip web desktop', '웹 바탕 화면 캡처'), () => api.open('snip'));
        const feedback = status(widget);
        const gallery = node(widget, 'div');
        const current = api.state.footage?.activeClip;
        const save = button(actions, L('收藏当前实录', 'Bookmark current recording', '현재 녹화 북마크'), () => {
          const clip = api.state.footage?.activeClip;
          if (!clipsFor(api).includes(clip)) {
            feedback.textContent = L('请先选择实录片段。', 'Choose a recording first.', '먼저 녹화 영상을 선택하세요.');
            return;
          }
          if (model.captures.includes(clip)) {
            feedback.textContent = L('已收藏。', 'Already bookmarked.', '이미 북마크에 있습니다.');
            return;
          }
          model.captures.unshift(clip);
          gallery.replaceChildren();
          captureList(gallery, api, L, model, text => { feedback.textContent = text; });
          feedback.textContent = L('已收藏', 'Bookmarked', '북마크됨') + ' · ' + clipTitle(api, clip);
        }, 'svm-primary');
        save.disabled = !clipsFor(api).includes(current);
        const clips = node(body, 'section', 'svm-gamebar-widget');
        node(clips, 'h2', '', L('实录收藏', 'Recording bookmarks', '녹화 북마크'));
        clips.append(gallery);
        captureList(gallery, api, L, model, text => { feedback.textContent = text; });
        return;
      }

      if (active === 'audio') {
        const volumeText = L('虚拟桌面音量', 'Virtual desktop volume', '가상 바탕 화면 볼륨');
        const label = node(widget, 'label', 'svm-gamebar-volume');
        node(label, 'span', '', volumeText);
        const slider = node(label, 'input');
        slider.type = 'range';
        slider.min = '0';
        slider.max = '100';
        slider.setAttribute('aria-label', volumeText);
        const quick = api.state.quick;
        slider.value = String(quick?.volume ?? 0);
        slider.disabled = !quick;
        const value = node(label, 'output', '', slider.value + '%');
        slider.addEventListener('input', () => {
          if (!quick) return;
          quick.volume = Number(slider.value);
          value.value = slider.value + '%';
        });
        slider.addEventListener('change', () => api.refresh?.());
        node(widget, 'p', 'svm-note', L('音量值用于网页会话。SV09 实录为无声视频。', 'This volume belongs to the web session. SV09 recordings are silent.', '이 볼륨은 웹 세션에 적용됩니다. SV09 녹화는 무음입니다.'));
        return;
      }

      if (active === 'performance') {
        node(widget, 'p', 'svm-note', L('网页会话指标', 'Web session metrics', '웹 세션 지표'));
        const metrics = node(widget, 'dl', 'svm-gamebar-metrics');
        for (const [label, value] of [
          [L('进程列表条目', 'Process list entries', '프로세스 목록 항목'), api.state.argus?.processes?.length || 0],
          [L('已收藏片段', 'Bookmarked clips', '북마크한 영상'), model.captures.length],
          [L('应用目录条目', 'Catalog entries', '카탈로그 항목'), api.catalog?.length || 0]
        ]) {
          node(metrics, 'dt', '', label);
          node(metrics, 'dd', '', String(value));
        }
        button(widget, L('打开任务管理器', 'Open Task Manager', '작업 관리자 열기'), () => api.open('argus'));
        return;
      }

      const links = node(widget, 'div', 'svm-actions');
      button(links, api.name('xbox'), () => api.open('xbox'), 'svm-primary');
      button(links, api.name('xboxce'), () => api.open('xboxce'));
      button(links, L('打开 SV09 实录', 'Open SV09 recordings', 'SV09 녹화 열기'), () => openClip(api));
    }

    render();
  }

  function xbox(root, api, L, model, id) {
    const consoleLayout = id === 'xboxce';
    const tabs = {
      home: L('主页', 'Home', '홈'),
      library: L('媒体库', 'Library', '라이브러리'),
      captures: L('收藏', 'Bookmarks', '북마크'),
      controller: L('手柄', 'Controller', '컨트롤러'),
      profile: L('个人资料', 'Profile', '프로필')
    };
    let active = 'home';
    let stopController;
    const title = node(root, 'header', 'svm-xbox-title');
    icon(title, api, id);
    node(title, 'h2', '', api.name(id));
    const local = node(title, 'span', 'svm-xbox-local', L('本地会话', 'Local session', '로컬 세션'));
    const layout = node(root, 'div', 'svm-xbox-layout');
    const updateNav = nav(layout, tabs, active, choice => {
      active = choice;
      render();
    }, api.name(id), 'svm-xbox-nav');
    const content = node(layout, 'section', 'svm-xbox-content');
    content.setAttribute('aria-label', api.name(id));
    if (consoleLayout) {
      title.hidden = layout.hidden = true;
      const startup = node(root, 'section', 'svm-xbox-startup');
      icon(startup, api, 'xbox');
      node(startup, 'h2', '', 'Xbox');
      node(startup, 'p', 'svm-note', L('本地会话', 'Local session', '로컬 세션'));
      const actions = node(startup, 'div', 'svm-actions');
      button(actions, L('打开 Xbox', 'Open Xbox', 'Xbox 열기'), () => api.open('xbox'), 'svm-primary');
      button(actions, L('在此窗口继续', 'Continue here', '여기서 계속'), () => {
        startup.remove();
        title.hidden = layout.hidden = false;
        render();
        content.querySelector('button')?.focus();
      });
    }

    function render() {
      stopController?.();
      stopController = undefined;
      updateNav(active);
      content.replaceChildren();
      statusProfile();
      if (active === 'home') {
        const hero = node(content, 'section', 'svm-xbox-hero');
        const welcome = node(hero, 'div');
        node(welcome, 'h3', '', L('本地游戏会话', 'Local gaming session', '로컬 게임 세션'));
        const choices = node(welcome, 'div', 'svm-actions');
        button(choices, L('浏览媒体库', 'Browse library', '라이브러리 찾아보기'), () => {
          active = 'library';
          render();
          content.querySelector('button')?.focus();
        }, 'svm-primary');
        button(choices, api.name('gamebar'), () => api.open('gamebar'));
        if (consoleLayout) {
          const launchpad = node(content, 'div', 'svm-xbox-tiles');
          tiles(launchpad, ['xbox', 'wmp', 'footage']);
        }
        return;
      }
      node(content, 'h3', '', tabs[active]);
      if (active === 'library') {
        tiles(node(content, 'div', 'svm-xbox-tiles'), consoleLayout ? ['gamebar', 'footage', 'wmp', 'wmplegacy'] : GAMING_IDS.filter(app => app !== id));
        return;
      }
      if (active === 'captures') {
        const gallery = node(content, 'div');
        const feedback = status(content);
        captureList(gallery, api, L, model, text => { feedback.textContent = text; });
        return;
      }
      if (active === 'controller') {
        stopController = controllerMonitor(content, L);
        return;
      }
      const copy = L('昵称保存在当前网页会话中。', 'Your display name stays in this web session.', '표시 이름은 현재 웹 세션에 저장됩니다.');
      node(content, 'p', 'svm-note', copy);
      const form = node(content, 'form', 'svm-xbox-profile');
      const label = node(form, 'label', '', L('显示名称', 'Display name', '표시 이름'));
      const input = node(label, 'input');
      input.type = 'text';
      input.maxLength = 24;
      input.autocomplete = 'off';
      input.value = model.profile;
      const save = node(form, 'button', 'svm-primary', L('保存', 'Save', '저장'));
      save.type = 'submit';
      const feedback = status(content);
      form.addEventListener('submit', event => {
        event.preventDefault();
        model.profile = input.value.trim();
        input.value = model.profile;
        statusProfile();
        feedback.textContent = L('个人资料已保存。', 'Profile saved.', '프로필을 저장했습니다.');
      });
    }

    function statusProfile() {
      local.textContent = model.profile || L('本地会话', 'Local session', '로컬 세션');
      local.title = local.textContent;
    }

    function tiles(parent, ids) {
      for (const app of ids) {
        const action = button(parent, '', () => app === 'footage' ? openClip(api) : api.open(app), 'svm-xbox-tile');
        icon(action, api, app);
        node(action, 'strong', '', api.name(app));
      }
    }

    render();
    return () => stopController?.();
  }

  function controllerMonitor(parent, L) {
    const navigator = parent.ownerDocument.defaultView?.navigator;
    const availability = status(parent);
    const lead = L('连接手柄并按任意键，可查看按键和摇杆读数。', 'Connect a controller and press a button to see buttons and stick positions.', '컨트롤러를 연결하고 버튼을 눌러 버튼과 스틱 위치를 확인하세요.');
    node(parent, 'p', 'svm-note', lead);
    const state = node(parent, 'div', 'svm-controller-readout');
    let snapshot = '';
    let timer;

    function render() {
      if (parent.closest('[inert]')) return;
      try {
        const gamepads = Array.from(navigator?.getGamepads?.() || []).filter(pad => pad?.connected);
        const readings = gamepads.map(({ id, index, axes, buttons }) => ({
          id, index, axes: axes.map(value => Number(value).toFixed(2)), pressed: buttons.flatMap((button, slot) => button.pressed ? [slot + 1] : [])
        }));
        const nextSnapshot = JSON.stringify(readings);
        if (nextSnapshot === snapshot) return;
        snapshot = nextSnapshot;
        availability.textContent = gamepads.length
          ? L('已连接手柄', 'Controller connected', '컨트롤러 연결됨')
          : L('等待手柄输入', 'Waiting for controller input', '컨트롤러 입력 대기 중');
        state.replaceChildren();
        for (const reading of readings) {
          const pane = node(state, 'section');
          node(pane, 'h4', '', reading.id || L('手柄', 'Controller', '컨트롤러') + ' ' + (reading.index + 1));
          node(pane, 'p', '', L('摇杆', 'Axes', '축') + ' · ' + (reading.axes.join(' / ') || '—'));
          node(pane, 'p', '', L('已按下的按键', 'Buttons held', '누른 버튼') + ' · ' + (reading.pressed.join(', ') || '—'));
        }
      } catch {
        availability.textContent = L('此网页环境无法读取手柄。', 'Controller input is unavailable in this page.', '이 페이지에서 컨트롤러 입력을 읽을 수 없습니다.');
        clearInterval(timer);
      }
    }

    if (typeof navigator?.getGamepads === 'function') {
      timer = setInterval(render, 150);
      render();
    } else {
      availability.textContent = L('当前浏览器未提供手柄接口。', 'This browser does not provide a controller interface.', '현재 브라우저에서는 컨트롤러 인터페이스를 사용할 수 없습니다.');
    }
    return () => clearInterval(timer);
  }

  window.SV09Media = { mount };
})();
