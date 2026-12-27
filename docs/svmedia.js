(() => {
  'use strict';

  const BUILD = '29716.1001';
  const CLIP_IDS = ['start', 'switch', 'arke', 'argus', 'recover', 'firewall', 'boot', 'setup'];
  const renderers = { store, wmp: player, wmplegacy: player, xbox, xboxce: xbox, xps };
  const startupCopy = {
    gamebar: [
      'Game Bar 未显示游戏栏浮层。',
      'Game Bar did not display an overlay.',
      'Game Bar 오버레이가 표시되지 않았습니다.'
    ],
    odr: [
      'Odr.exe 未显示独立窗口。',
      'Odr.exe did not open a separate window.',
      'Odr.exe의 별도 창이 표시되지 않았습니다.'
    ]
  };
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

  function menu(parent, text, items) {
    const group = node(parent, 'div', 'svm-menu');
    const trigger = button(group, text + ' ▾', () => expand(panel.hidden), 'svm-menu-trigger');
    trigger.setAttribute('aria-expanded', 'false');
    const panel = node(group, 'div', 'svm-menu-panel');
    panel.hidden = true;
    function expand(open) {
      if (open) {
        for (const other of parent.querySelectorAll('.svm-menu-trigger')) {
          if (other !== trigger && other.getAttribute('aria-expanded') === 'true') other.click();
        }
      }
      panel.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
    }
    for (const [label, action] of items) {
      button(panel, label, () => {
        expand(false);
        trigger.focus({ preventScroll: true });
        action();
      });
    }
    group.addEventListener('focusout', event => {
      if (!group.contains(event.relatedTarget)) expand(false);
    });
    group.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || panel.hidden) return;
      event.stopPropagation();
      expand(false);
      trigger.focus({ preventScroll: true });
    });
    return { trigger, panel };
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

  function startupFeedback(id, lang) {
    if (Object.hasOwn(startupCopy, id)) return localize(String(lang).slice(0, 2))(...startupCopy[id]);
  }

  function mount(id, body, api) {
    if (!Object.hasOwn(renderers, id)) return undefined;
    const model = api.state.svMedia || (api.state.svMedia = { players: {} });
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
    api.setTitle?.(L('旧版 Windows Media Player', 'Windows Media Player Legacy', 'Windows Media Player 레거시'));
    const recordings = clipsFor(api);
    const saved = model.players[id] || (model.players[id] = {
      imported: false, playlist: null, playlistClips: [], source: 'library', clip: '', positions: {}, repeat: false, shuffle: false, volume: 50
    });
    saved.source ??= 'library';
    const labels = {
      library: L('媒体库', 'Library', '라이브러리'),
      playlists: L('播放列表', 'Playlists', '재생 목록'),
      music: L('音乐', 'Music', '음악'),
      artists: L('艺术家', 'Artists', '아티스트'),
      albums: L('唱片集', 'Albums', '앨범'),
      genres: L('流派', 'Genres', '장르'),
      videos: L('视频', 'Videos', '비디오'),
      pictures: L('图片', 'Pictures', '사진'),
      other: L('其他媒体库', 'Other libraries', '다른 라이브러리'),
      title: L('标题', 'Title', '제목'),
      length: L('时长', 'Length', '길이'),
      play: L('播放', 'Play', '재생'),
      pause: L('暂停', 'Pause', '일시 정지'),
      burn: L('刻录', 'Burn', '굽기'),
      now: L('正在播放', 'Now playing', '재생 중'),
      open: L('添加 SV09 无声实录', 'Add silent SV09 recordings', 'SV09 무음 녹화 추가'),
      search: L('搜索媒体库', 'Search library', '라이브러리 검색')
    };
    let category = 'music';
    let sideMode = '';
    let history = [category];
    let historyIndex = 0;
    let selected = '';
    let ready = false;
    let loadToken = 0;
    let disposed = false;

    const header = node(root, 'header', 'svm-player-header');
    const back = symbol(header, '‹', L('后退', 'Back', '뒤로'), () => goHistory(-1));
    const forward = symbol(header, '›', L('前进', 'Forward', '앞으로'), () => goHistory(1));
    const breadcrumb = node(header, 'strong', 'svm-player-brand');
    const updateSide = nav(header, { play: labels.play, burn: labels.burn }, '', key => {
      sideMode = sideMode === key ? '' : key;
      renderSide();
    }, L('列表窗格', 'List pane', '목록 창'), 'svm-player-tabs');
    const toolbar = node(root, 'div', 'svm-player-toolbar');
    const menuGroup = node(toolbar, 'div', 'svm-player-menus');
    const organize = menu(menuGroup, L('组织', 'Organize', '구성'), [
      [L('管理视频库', 'Manage video library', '비디오 라이브러리 관리'), openImport],
      [L('清除添加的实录', 'Remove added recordings', '추가한 녹화 제거'), removeRecordings]
    ]);
    const clearRecordings = organize.panel.querySelectorAll('button')[1];
    menu(menuGroup, L('媒体流', 'Stream', '스트림'), [[
      L('查看流式播放状态', 'View streaming status', '스트리밍 상태 보기'),
      () => showLibraryDialog('stream')
    ]]);
    button(menuGroup, L('创建播放列表', 'Create playlist', '재생 목록 만들기'), () => {
      chooseCategory('playlists');
      playlistForm.hidden = false;
      playlistName.value = saved.playlist || '';
      playlistName.focus();
    }, 'svm-menu-trigger');
    const filter = searchInput(toolbar, labels.search);
    filter.placeholder = L('搜索', 'Search', '검색');
    filter.addEventListener('input', () => {
      if (!stage.hidden) setNowPlaying(false);
      renderLibrary();
    });

    const layout = node(root, 'div', 'svm-player-content');
    const tree = node(layout, 'nav', 'svm-queue');
    tree.setAttribute('aria-label', labels.library);
    const entries = new Map();
    for (const [key, glyph] of Object.entries({
      library: '▤', playlists: '▣', music: '♫', artists: '♙', albums: '◉', genres: '◌',
      videos: '▸', pictures: '▧', other: '▱'
    })) {
      const control = button(tree, '', () => chooseCategory(key));
      control.title = labels[key];
      node(control, 'span', '', glyph).setAttribute('aria-hidden', 'true');
      node(control, 'span', '', labels[key]);
      control.classList.toggle('svm-player-child', ['artists', 'albums', 'genres'].includes(key));
      entries.set(key, control);
    }
    const main = node(layout, 'section', 'svm-player-main');
    const library = node(main, 'div', 'svm-player-library');
    const playlistForm = node(library, 'form', 'svm-player-playlist-form');
    playlistForm.hidden = true;
    const playlistLabel = node(playlistForm, 'label', '', L('播放列表名称', 'Playlist name', '재생 목록 이름'));
    const playlistName = node(playlistLabel, 'input');
    playlistName.required = true;
    playlistName.maxLength = 64;
    node(playlistForm, 'button', '', L('保存', 'Save', '저장')).type = 'submit';
    button(playlistForm, L('取消', 'Cancel', '취소'), () => { playlistForm.hidden = true; });
    playlistForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!playlistName.value.trim()) return;
      saved.playlist = playlistName.value.trim();
      playlistForm.hidden = true;
      renderLibrary();
    });
    const tables = node(library, 'div', 'svm-player-tables');
    const stage = node(main, 'section', 'svm-player-stage');
    stage.hidden = true;
    const media = node(stage, 'video', 'svm-video');
    media.muted = true;
    media.defaultMuted = true;
    media.preload = 'metadata';
    media.playsInline = true;
    media.setAttribute('disablepictureinpicture', '');
    const caption = node(stage, 'div', 'svm-player-caption');
    const clipName = node(caption, 'strong');
    node(caption, 'span', '', L('无声实录', 'Silent recording', '무음 녹화'));
    const playbackFeedback = status(stage, 'svm-player-feedback');
    const side = node(layout, 'aside', 'svm-player-side');

    const dialog = node(root, 'section', 'svm-player-dialog');
    dialog.hidden = true;
    dialog.setAttribute('role', 'dialog');
    const transport = node(root, 'footer', 'svm-transport');
    const timeRow = node(transport, 'div', 'svm-time-row');
    const elapsed = node(timeRow, 'output', '', '0:00');
    const seek = node(timeRow, 'input', 'svm-progress');
    seek.type = 'range';
    seek.step = '.05';
    seek.min = '0';
    seek.setAttribute('aria-label', L('播放进度', 'Playback position', '재생 위치'));
    const duration = node(timeRow, 'output', '', '0:00');
    const bar = node(transport, 'div', 'svm-player-buttons');
    const shuffle = symbol(bar, '⇄', L('随机播放', 'Shuffle', '셔플'), () => {
      saved.shuffle = !saved.shuffle;
      updateControls();
    });
    const repeat = symbol(bar, '↻', L('重复播放', 'Repeat', '반복'), () => {
      saved.repeat = !saved.repeat;
      media.loop = saved.repeat;
      setPressed(repeat, saved.repeat);
    });
    const stop = symbol(bar, '■', L('停止', 'Stop', '정지'), () => {
      media.pause();
      if (media.readyState >= 1) media.currentTime = 0;
    });
    const previous = symbol(bar, '⏮', L('上一个', 'Previous', '이전'), () => step(-1));
    const play = symbol(bar, '▶', labels.play, togglePlayback, 'svm-play');
    const next = symbol(bar, '⏭', L('下一个', 'Next', '다음'), () => step(1));
    const volume = node(bar, 'input', 'svm-player-volume');
    volume.type = 'range';
    volume.min = '0';
    volume.max = '100';
    volume.value = String(saved.volume);
    volume.setAttribute('aria-label', L('音量', 'Volume', '볼륨'));
    media.volume = saved.volume / 100;
    volume.addEventListener('input', () => { saved.volume = Number(volume.value); media.volume = saved.volume / 100; });
    const switchView = symbol(transport, '▦', labels.now, () => setNowPlaying(stage.hidden), 'svm-player-switch');

    function openImport() { showLibraryDialog('import'); }
    function showLibraryDialog(kind) {
      dialog.replaceChildren();
      const importing = kind === 'import';
      dialog.hidden = false;
      const title = importing ? L('视频库位置', 'Video Library Locations', '비디오 라이브러리 위치') : L('媒体流', 'Media streaming', '미디어 스트리밍');
      dialog.setAttribute('aria-label', title);
      node(dialog, 'h3', '', title);
      node(dialog, 'p', 'svm-note', importing
        ? L('可添加本演示中的本地无声实录。', 'You can add the silent recordings included in this demo.', '이 데모의 무음 녹화를 추가할 수 있습니다.')
        : L('此会话中没有可用的媒体流设备。', 'There are no streaming devices in this session.', '이 세션에 스트리밍 장치가 없습니다.'));
      if (importing) {
        const add = button(dialog, labels.open, () => {
          saved.imported = true;
          dialog.hidden = true;
          chooseCategory('videos');
          renderSide();
          updateControls();
          entries.get('videos').focus({ preventScroll: true });
        }, 'svm-primary');
        add.disabled = !recordings.length || saved.imported;
      }
      const returnFocus = root.ownerDocument.activeElement;
      const close = button(dialog, L('关闭', 'Close', '닫기'), () => {
        dialog.hidden = true;
        returnFocus?.focus({ preventScroll: true });
      });
      const first = dialog.querySelector('button');
      (first.disabled ? close : first).focus({ preventScroll: true });
    }

    function removeRecordings() {
      saved.imported = false;
      saved.source = 'library';
      saved.positions = {};
      saved.playlistClips = [];
      clearSelection();
      setNowPlaying(false);
      renderLibrary();
      renderSide();
      updateControls();
    }

    function setNowPlaying(active) {
      stage.hidden = !active;
      library.hidden = active;
      switchView.setAttribute('aria-label', active ? labels.library : labels.now);
      switchView.title = active ? labels.library : labels.now;
      if (!active) media.pause();
      if (active && !selected) clipName.textContent = L('没有待播放的项目', 'No item queued', '대기 중인 항목 없음');
    }

    function chooseCategory(key) {
      if (category !== key) {
        history = history.slice(0, historyIndex + 1);
        history.push(key);
        historyIndex += 1;
      }
      updateCategory(key);
    }

    function goHistory(direction) {
      historyIndex += direction;
      updateCategory(history[historyIndex]);
    }

    function updateCategory(key) {
      category = key;
      filter.value = '';
      playlistForm.hidden = true;
      setNowPlaying(false);
      renderLibrary();
    }

    function emptyMessage() {
      if (filter.value.trim()) return L('找不到匹配的项目。', 'No items match your search.', '일치하는 항목이 없습니다.');
      if (category === 'music') return L('音乐库中没有项目。', 'Your music library is empty.', '음악 라이브러리가 비어 있습니다.');
      if (category === 'videos') return L('视频库中没有项目。', 'Your video library is empty.', '비디오 라이브러리가 비어 있습니다.');
      return L('没有项目。', 'There are no items.', '항목이 없습니다.');
    }

    function renderLibrary() {
      tables.replaceChildren();
      const isMusic = category === 'music';
      tables.classList.toggle('svm-player-music', isMusic);
      breadcrumb.textContent = labels.library + ' › ' + labels[category] +
        (isMusic ? ' › ' + L('所有音乐', 'All music', '모든 음악') : '');
      back.disabled = historyIndex === 0;
      forward.disabled = historyIndex === history.length - 1;
      entries.forEach((control, key) => setPressed(control, key === category));
      const table = node(tables, 'table');
      const columns = node(node(table, 'thead'), 'tr');
      const headings = isMusic
        ? [
            labels.albums, '#', labels.title, labels.length, L('分级', 'Rating', '등급'),
            L('参与创作的艺术家', 'Contributing artist', '참여 아티스트'), L('作曲者', 'Composer', '작곡가'),
            L('大小', 'Size', '크기'), L('家长分级', 'Parental rating', '보호자 등급')
          ]
        : category === 'videos' ? [labels.title, L('格式', 'Type', '형식'), ...(saved.playlist ? [''] : [])] : [labels.title];
      for (const label of headings) node(columns, 'th', '', label).scope = 'col';
      if (isMusic) {
        const dividers = node(tables, 'div', 'svm-music-dividers');
        dividers.setAttribute('aria-hidden', 'true');
        headings.forEach(() => node(dividers, 'span'));
      }
      const rows = node(table, 'tbody');
      const search = normalize(filter.value).trim();
      if (category === 'videos' && saved.imported) {
        for (const clip of recordings) {
          if (!normalize(clipTitle(api, clip) + ' ' + clip).includes(search)) continue;
          const row = node(rows, 'tr');
          button(node(row, 'td'), clipTitle(api, clip), () => selectClip(clip, true, 'library'));
          node(row, 'td', '', 'MP4');
          if (saved.playlist) {
            const add = symbol(node(row, 'td'), '+', L('加入播放列表', 'Add to playlist', '재생 목록에 추가') + ' · ' + clipTitle(api, clip), () => {
              saved.playlistClips.push(clip);
              add.disabled = true;
              renderSide();
              updateControls();
            });
            add.disabled = saved.playlistClips.includes(clip);
          }
        }
      }
      if (category === 'playlists' && saved.playlist && normalize(saved.playlist).includes(search)) {
        const row = node(rows, 'tr');
        button(node(row, 'td'), saved.playlist, () => {
          sideMode = 'play';
          renderSide();
        });
      }
      if (!rows.children.length) {
        const empty = node(tables, 'div', 'svm-player-empty');
        node(empty, 'p', '', emptyMessage());
        if (isMusic && !search) {
          node(empty, 'p', '', L(
            '通过“组织”菜单可以管理本演示的视频库。',
            'Use Organize to manage the video library in this demo.',
            '구성 메뉴에서 데모의 비디오 라이브러리를 관리할 수 있습니다.'
          ));
        }
        if (!filter.value.trim() && category === 'videos' && !saved.imported) {
          button(empty, L('管理视频库', 'Manage video library', '비디오 라이브러리 관리'), openImport);
        }
      }
    }

    function renderSide() {
      updateSide(sideMode);
      side.hidden = !sideMode;
      layout.classList.toggle('svm-player-has-side', Boolean(sideMode));
      side.replaceChildren();
      if (!sideMode) return;
      node(side, 'h3', '', sideMode === 'burn' ? labels.burn : (saved.playlist || labels.playlists));
      if (sideMode === 'burn') {
        node(side, 'p', 'svm-note', L('没有可用的光盘刻录机。', 'No disc burner is available.', '사용할 수 있는 디스크 버너가 없습니다.'));
      } else if (!saved.imported || (saved.playlist && !saved.playlistClips.length)) {
        node(side, 'p', 'svm-note', L('列表为空。', 'The list is empty.', '목록이 비어 있습니다.'));
      } else {
        const source = saved.playlist ? 'playlist' : 'library';
        for (const clip of playbackQueue(source)) {
          const row = node(side, 'div', 'svm-player-side-row');
          const control = button(row, clipTitle(api, clip), () => selectClip(clip, true, source), 'svm-queue-entry');
            setPressed(control, source === saved.source && clip === selected);
          if (source === 'playlist') {
            symbol(row, '×', L('从列表移除', 'Remove from playlist', '재생 목록에서 제거') + ' · ' + clipTitle(api, clip), () => {
              removePlaylistClip(clip);
            });
          }
        }
      }
    }

    function playbackQueue(source = saved.source) {
      if (!saved.imported) return [];
      return source === 'playlist' ? saved.playlistClips : recordings;
    }

    function removePlaylistClip(clip) {
      const index = saved.playlistClips.indexOf(clip);
      if (index < 0) return;
      saved.playlistClips.splice(index, 1);
      const removingSelection = saved.source === 'playlist' && selected === clip;
      const replacementIndex = Math.min(index, saved.playlistClips.length - 1);
      const replacement = removingSelection && saved.playlistClips[replacementIndex];
      if (replacement) {
        selectClip(replacement, !media.paused && !media.ended);
      } else {
        if (removingSelection) clearSelection();
        renderSide();
        updateControls();
      }
      renderLibrary();
      (side.querySelector('button') || entries.get('videos')).focus({ preventScroll: true });
    }

    function updateControls() {
      const queue = playbackQueue();
      const index = queue.indexOf(selected);
      const timing = ready && Number.isFinite(media.duration) && media.duration > 0;
      seek.disabled = !timing;
      seek.max = timing ? String(media.duration) : '0';
      seek.value = timing ? String(media.currentTime) : '0';
      elapsed.value = timing ? positionTime(media.currentTime) : '0:00';
      duration.value = timing ? positionTime(media.duration) : '0:00';
      if (timing && selected && !media.ended) saved.positions[selected] = media.currentTime;
      const available = queue.length > 0;
      const canShuffle = saved.shuffle && queue.length > 1;
      clearRecordings.disabled = !saved.imported;
      play.disabled = !available;
      stop.disabled = index < 0;
      previous.disabled = index < 0 || (index === 0 && !canShuffle);
      next.disabled = !available || (index === queue.length - 1 && !canShuffle);
      shuffle.disabled = !available;
      repeat.disabled = !available;
      setPressed(shuffle, saved.shuffle);
      setPressed(repeat, saved.repeat);
      const paused = media.paused || media.ended;
      play.textContent = paused ? '▶' : 'Ⅱ';
      play.setAttribute('aria-label', paused ? labels.play : labels.pause);
      play.title = paused ? labels.play : labels.pause;
    }

    function unload() {
      loadToken += 1;
      ready = false;
      media.pause();
      media.removeAttribute('src');
      media.removeAttribute('poster');
      media.load();
    }

    function clearSelection() {
      saved.clip = selected = '';
      unload();
      media.removeAttribute('aria-label');
      playbackFeedback.textContent = '';
      if (!stage.hidden) setNowPlaying(true);
    }

    function startPlayback(moveFocus = library.contains(root.ownerDocument.activeElement)) {
      setNowPlaying(true);
      if (moveFocus) play.focus({ preventScroll: true });
      playbackFeedback.textContent = '';
      const token = loadToken;
      media.play().catch(error => {
        if (!disposed && token === loadToken && error.name !== 'AbortError') {
          playbackFeedback.textContent = L('无法播放此实录。', 'This recording could not be played.', '이 녹화를 재생할 수 없습니다.');
        }
      });
    }

    function selectClip(clip, autoPlay, source = saved.source) {
      if (!playbackQueue(source).includes(clip)) return;
      saved.source = source;
      if (clip !== selected || !media.getAttribute('src')) {
        loadToken += 1;
        ready = false;
        media.pause();
        selected = saved.clip = clip;
        media.poster = 'media/' + clip + '.webp';
        media.src = 'media/' + clip + '.mp4';
        media.setAttribute('aria-label', clipTitle(api, clip));
        clipName.textContent = clipTitle(api, clip);
        playbackFeedback.textContent = '';
      }
      updateControls();
      const moveFocus = main.contains(root.ownerDocument.activeElement) || side.contains(root.ownerDocument.activeElement);
      renderSide();
      if (autoPlay) startPlayback(moveFocus);
    }

    function togglePlayback() {
      if (!selected) selectClip(playbackQueue()[0], true);
      else if (media.paused || media.ended) startPlayback();
      else media.pause();
    }

    function step(direction) {
      const queue = playbackQueue();
      const position = queue.indexOf(selected);
      let nextPosition = position + direction;
      if (position >= 0 && saved.shuffle && queue.length > 1) {
        nextPosition = (position + 1 + Math.floor(Math.random() * (queue.length - 1))) % queue.length;
      }
      selectClip(queue[nextPosition], !media.paused || media.ended || !selected);
    }

    media.loop = saved.repeat;
    media.addEventListener('loadedmetadata', () => {
      if (!selected || disposed) return;
      const position = saved.positions[selected];
      if (position > 0 && position < media.duration) media.currentTime = position;
      ready = true;
      updateControls();
    });
    for (const event of ['timeupdate', 'durationchange', 'pause', 'play']) media.addEventListener(event, updateControls);
    media.addEventListener('ended', () => {
      if (!selected) return;
      saved.positions[selected] = 0;
      if (!media.loop) step(1);
      updateControls();
    });
    media.addEventListener('click', togglePlayback);
    seek.addEventListener('input', () => { if (!seek.disabled) media.currentTime = Number(seek.value); });
    selectClip(saved.clip, false);
    renderLibrary();
    renderSide();
    updateControls();

    return () => {
      disposed = true;
      if (ready && selected && !media.ended) saved.positions[selected] = media.currentTime;
      unload();
    };
  }

  function store(root, api, L) {
    const header = node(root, 'header', 'svm-store-header');
    const search = searchInput(header, L('搜索应用、游戏等', 'Search apps, games, and more', '앱, 게임 등 검색'));
    search.disabled = true;
    const content = node(root, 'section', 'svm-store-content');
    const pane = node(content, 'section', 'svm-store-connection');
    const art = node(pane, 'div', 'svm-store-illustration');
    art.setAttribute('aria-hidden', 'true');
    node(art, 'span', 'svm-store-art-shadow');
    node(art, 'span', 'svm-store-art-puddle');
    const pop = node(art, 'span', 'svm-store-art-pop');
    node(pop, 'span', 'svm-store-art-stick');
    node(pop, 'span', 'svm-store-art-ice');
    node(art, 'span', 'svm-store-art-sun');
    node(pane, 'h2', '', L('检查你的连接', 'Check your connection', '연결을 확인하세요'));
    node(pane, 'p', '', L(
      'Microsoft Store 需要联网。你似乎没有联网。',
      'Microsoft Store needs a connection. You appear to be offline.',
      'Microsoft Store에 연결이 필요합니다. 오프라인 상태인 것 같습니다.'
    ));
    const actions = node(pane, 'div', 'svm-actions');
    const retry = button(actions, L('刷新页面', 'Refresh page', '페이지 새로 고침'), refreshPage, 'svm-store-link');
    button(actions, L('检查连接', 'Check connection', '연결 확인'), () => {
      api.open('settings', { section: 'network' });
    }, 'svm-primary');
    const feedback = status(pane);
    let timer;

    function refreshPage() {
      retry.disabled = true;
      content.setAttribute('aria-busy', 'true');
      feedback.textContent = L('正在检查连接…', 'Checking connection…', '연결을 확인하는 중…');
      timer = setTimeout(() => {
        retry.disabled = false;
        content.setAttribute('aria-busy', 'false');
        feedback.textContent = api.state.quick?.wifi === false
          ? L('网页桌面的网络开关已关闭。', 'The web desktop network switch is off.', '웹 바탕 화면의 네트워크 스위치가 꺼져 있습니다.')
          : L('本地演示中无法连接到 Microsoft Store。', 'Microsoft Store is unavailable in the local demo.', '로컬 데모에서 Microsoft Store에 연결할 수 없습니다.');
      }, 280);
    }

    return () => clearTimeout(timer);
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
          [L('打开实录', 'Open recordings', '녹화 열기'),
            L('从桌面顶部的“SV09 实录”打开全部片段。', 'Open SV09 Recordings from the top of the desktop for all clips.', '바탕 화면 위의 SV09 녹화에서 모든 영상을 열 수 있습니다.')]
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
    api.setTitle?.(L('XPS 查看器', 'XPS Viewer', 'XPS 뷰어'));
    const pages = guidePages(L);
    const labels = {
      previous: L('上一页', 'Previous page', '이전 페이지'),
      next: L('下一页', 'Next page', '다음 페이지'),
      page: L('页码', 'Page number', '페이지 번호'),
      find: L('查找文本', 'Find text', '텍스트 찾기'),
      fit: L('适合宽度', 'Fit width', '너비에 맞추기')
    };
    const zoomLevels = [50, 75, 100, 125, 150, 200];
    let hasDocument = false;
    let pageIndex = 0;
    let fixedZoom = 0;
    let matches = [];
    let matchIndex = -1;

    const title = node(root, 'header', 'svm-xps-title');
    const openLabel = L('打开', 'Open', '열기');
    const quickGuide = pages[0].title;
    const file = menu(title, L('文件', 'File', '파일'), [
      [openLabel + '…', showOpenDialog],
      [L('关闭文档', 'Close document', '문서 닫기'), () => setDocument(false)]
    ]);
    const permissions = button(title, L('权限', 'Permissions', '권한'), showPermissions, 'svm-menu-trigger');
    const titleText = node(title, 'strong', 'svm-xps-document-name');
    const toolbar = node(root, 'div', 'svm-xps-toolbar');
    const pager = node(toolbar, 'form', 'svm-xps-pager');
    node(pager, 'span', '', L('页面', 'Page', '페이지'));
    const previous = symbol(pager, '‹', labels.previous, () => changePage(pageIndex - 1));
    const pageNumber = node(pager, 'input');
    pageNumber.type = 'number';
    pageNumber.min = '1';
    pageNumber.max = String(pages.length);
    pageNumber.required = true;
    pageNumber.inputMode = 'numeric';
    pageNumber.setAttribute('aria-label', labels.page);
    const pageTotal = node(pager, 'span');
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

    const searchForm = node(title, 'form', 'svm-xps-search');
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
    root.append(toolbar);
    const result = status(root, 'svm-xps-status');
    const openDialog = node(root, 'section', 'svm-xps-open');
    openDialog.hidden = true;
    const openTitle = L('打开本地示例', 'Open a local sample', '로컬 예제 열기');
    openDialog.setAttribute('role', 'dialog');
    openDialog.setAttribute('aria-label', openTitle);
    node(openDialog, 'h3', '', openTitle);
    const docChoices = node(openDialog, 'div', 'svm-actions');
    const sample = button(docChoices, quickGuide, () => {
      openDialog.hidden = true;
      setDocument(true);
      pageNumber.focus({ preventScroll: true });
    }, 'svm-xps-sample');
    button(docChoices, L('取消', 'Cancel', '취소'), () => {
      openDialog.hidden = true;
      file.trigger.focus({ preventScroll: true });
    });
    const permissionsDialog = node(root, 'section', 'svm-xps-open');
    permissionsDialog.hidden = true;
    const permissionsTitle = L('文档权限', 'Document permissions', '문서 권한');
    permissionsDialog.setAttribute('role', 'dialog');
    permissionsDialog.setAttribute('aria-label', permissionsTitle);
    node(permissionsDialog, 'h3', '', permissionsTitle);
    node(permissionsDialog, 'p', 'svm-note', L(
      '此本地示例允许查看和搜索。',
      'This local sample is available to view and search.',
      '이 로컬 예제를 보고 검색할 수 있습니다.'
    ));
    const closePermissions = button(permissionsDialog, L('关闭', 'Close', '닫기'), () => {
      permissionsDialog.hidden = true;
      permissions.focus({ preventScroll: true });
    });

    function showOpenDialog() {
      permissionsDialog.hidden = true;
      openDialog.hidden = false;
      sample.focus({ preventScroll: true });
    }

    function showPermissions() {
      openDialog.hidden = true;
      permissionsDialog.hidden = false;
      closePermissions.focus({ preventScroll: true });
    }

    function setDocument(open) {
      hasDocument = open;
      pageIndex = 0;
      fixedZoom = 0;
      matches = [];
      matchIndex = -1;
      query.value = '';
      pageNumber.disabled = query.disabled = zoomLevel.disabled = permissions.disabled = !open;
      pageTotal.textContent = '/ ' + (open ? pages.length : '0');
      rail.hidden = page.hidden = !open;
      workspace.classList.toggle('svm-xps-no-document', !open);
      file.panel.querySelectorAll('button')[1].disabled = !open;
      permissionsDialog.hidden = true;
      titleText.textContent = open ? quickGuide : '';
      if (open) changePage(0);
      else {
        pageNumber.value = '';
        previous.disabled = next.disabled = backResult.disabled = nextResult.disabled = true;
        zoomLevel.value = '0';
        updateZoom();
        result.textContent = '';
      }
    }

    function effectiveZoom() {
      return fixedZoom || Math.max(30, Math.min(100, (viewport.clientWidth - 32) / 5.2));
    }

    function updateZoom() {
      const effective = effectiveZoom();
      page.style.setProperty('--svm-page-width', (520 * effective / 100) + 'px');
      page.style.setProperty('--svm-page-scale', String(effective / 100));
      zoomLevel.value = String(fixedZoom);
      zoomOut.disabled = !hasDocument || effective <= zoomLevels[0];
      zoomIn.disabled = !hasDocument || effective >= zoomLevels.at(-1);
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

    setDocument(false);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(updateZoom) : null;
    observer?.observe(viewport);
    return () => observer?.disconnect();
  }

  function xbox(root, api, L, model, id) {
    api.setTitle?.('Xbox');
    root.classList.add('svm-xbox-launch');
    const demoLabel = L('本地启动演示', 'Local startup preview', '로컬 시작 미리 보기');
    const badge = node(root, 'p', 'svm-xbox-demo', demoLabel);
    const splash = node(root, 'section', 'svm-xbox-splash');
    icon(splash, api, 'xbox', 'svm-app-icon svm-xbox-mark');
    const update = node(splash, 'div', 'svm-xbox-progress');
    const progressLabel = L('更新进度演示', 'Update progress preview', '업데이트 진행 미리 보기');
    const message = status(update, 'svm-xbox-progress-status');
    const progress = node(update, 'progress');
    progress.max = 100;
    progress.setAttribute('aria-label', progressLabel);

    const failure = node(root, 'section', 'svm-xbox-error');
    failure.hidden = true;
    node(failure, 'h2', '', L('重试更新', 'Retry update', '업데이트 다시 시도'));
    status(failure, 'svm-xbox-error-summary').textContent = L(
      '实机启动时更新遇到问题。',
      'The update failed during the SV09 startup.',
      'SV09 시작 중 업데이트에 실패했습니다.'
    );
    const code = L('错误代码', 'Error code', '오류 코드') + ' 0x80070057';
    const info = node(failure, 'details');
    node(info, 'summary', '', code);
    node(info, 'p', 'svm-note', L(
      '此处重现 SV09 启动时出现的错误。重试会重新播放本地进度演示。',
      'This was the startup error on SV09. Retry replays the local progress preview.',
      'SV09에서 시작 시 표시된 오류입니다. 다시 시도하면 로컬 진행 미리 보기를 재생합니다.'
    ));
    const retry = button(failure, L('再试下', 'Try again', '다시 시도'), () => start(true), 'svm-xbox-retry');
    let timer;

    function start(fromRetry = false) {
      const stages = [22, 99];
      let index = 0;
      info.open = false;
      failure.hidden = true;
      splash.hidden = false;
      if (fromRetry) badge.focus({ preventScroll: true });
      function frame() {
        if (index >= stages.length) {
          splash.hidden = true;
          failure.hidden = false;
          if (fromRetry && root.ownerDocument.activeElement === badge) retry.focus({ preventScroll: true });
          return;
        }
        progress.value = stages[index];
        message.textContent = L('正在安装更新…', 'Installing update…', '업데이트 설치 중…') + ' ' + stages[index] + '%';
        index += 1;
        timer = setTimeout(frame, index === 1 && id === 'xboxce' ? 1050 : 700);
      }
      frame();
    }

    badge.tabIndex = -1;
    start();
    return () => clearTimeout(timer);
  }

  window.SV09Media = { mount, startupFeedback };
})();
