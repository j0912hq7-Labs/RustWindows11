(() => {
  'use strict';

  const EN = {
    new: 'New', save: 'Save', saveAs: 'Save as', untitled: 'Untitled',
    filename: 'File name', saved: 'Saved to the virtual desktop', saveError: 'Enter a valid file name.',
    exists: 'A file with that name already exists.', newNote: 'Start a new note?', discard: 'Discard',
    restoreDraft: 'Restore untitled draft', readOnly: 'This location is read-only. Save a copy to the virtual desktop.',
    characters: 'characters', wordWrap: 'Word wrap', cancel: 'Cancel',
    terminalHelp: 'Web desktop session. Type help for available commands.', admin: 'Administrator',
    help: 'help — show commands\ndir — list files in this folder\ncls — clear screen\necho TEXT — print text\nexit — close this window\nstart APP — open a desktop app',
    apps: 'Apps', unknown: 'Unknown command. Type help for available commands.',
    empty: 'This folder has no files.', ok: 'OK', runLabel: 'Open:', runIntro: 'Type the name of an app to open it in the web desktop.',
    runError: 'This app is unavailable. Try one of the names shown below.',
    search: 'Filter events', refresh: 'Refresh', time: 'Date and time', event: 'Event', details: 'Event details',
    noEvents: 'No events match this view.', selectEvent: 'Select an event to see its details.',
    snipHint: 'Select New to capture an area of the web desktop.',
    selectArea: 'Drag to select an area. Press Esc to cancel.', full: 'Full desktop',
    captured: 'Screenshot', captureError: 'The web desktop could not be rendered.', savePng: 'Save PNG'
  };
  const ZH = {
    new: '新建', save: '保存', saveAs: '另存为', untitled: '无标题',
    filename: '文件名', saved: '已保存到虚拟桌面', saveError: '请输入有效的文件名。',
    exists: '同名文件已存在。', newNote: '新建记事本？', discard: '放弃更改',
    restoreDraft: '恢复无标题草稿', readOnly: '此位置为只读。请另存副本到虚拟桌面。',
    characters: '字符', wordWrap: '自动换行', cancel: '取消',
    terminalHelp: '网页桌面会话。输入 help 查看可用命令。', admin: '管理员',
    help: 'help — 查看命令\ndir — 列出当前文件夹的文件\ncls — 清屏\necho 文本 — 显示文本\nexit — 关闭窗口\nstart 应用名 — 打开桌面应用',
    apps: '应用', unknown: '未知命令。输入 help 查看可用命令。',
    empty: '当前文件夹中没有文件。', ok: '确定', runLabel: '打开：', runIntro: '输入应用名称，在网页桌面中打开它。',
    runError: '无法打开此应用。请使用下方列出的名称。',
    search: '筛选事件', refresh: '刷新', time: '日期和时间', event: '事件', details: '事件详细信息',
    noEvents: '当前视图中没有匹配的事件。', selectEvent: '选择一个事件以查看详细信息。',
    snipHint: '选择「新建」以截取网页桌面的选定区域。',
    selectArea: '拖动选择区域，按 Esc 取消。', full: '整个桌面',
    captured: '截图', captureError: '无法绘制网页桌面。', savePng: '保存 PNG'
  };
  const KO = {
    new: '새로 만들기', save: '저장', saveAs: '다른 이름으로 저장', untitled: '제목 없음',
    filename: '파일 이름', saved: '가상 바탕 화면에 저장됨', saveError: '올바른 파일 이름을 입력하세요.',
    exists: '같은 이름의 파일이 이미 있습니다.', newNote: '새 메모를 만들까요?', discard: '변경 내용 버리기',
    restoreDraft: '제목 없는 초안 복원', readOnly: '읽기 전용 위치입니다. 가상 바탕 화면에 복사본을 저장하세요.',
    characters: '문자', wordWrap: '자동 줄 바꿈', cancel: '취소',
    terminalHelp: '웹 데스크톱 세션입니다. help를 입력하여 명령을 확인하세요.', admin: '관리자',
    help: 'help — 명령 표시\ndir — 현재 폴더의 파일 목록\ncls — 화면 지우기\necho 텍스트 — 텍스트 표시\nexit — 창 닫기\nstart 앱 — 데스크톱 앱 열기',
    apps: '앱', unknown: '알 수 없는 명령입니다. help를 입력하여 명령을 확인하세요.',
    empty: '현재 폴더에 파일이 없습니다.', ok: '확인', runLabel: '열기:', runIntro: '앱 이름을 입력하여 웹 데스크톱에서 여세요.',
    runError: '이 앱을 열 수 없습니다. 아래에 나열된 이름을 사용하세요.',
    search: '이벤트 필터링', refresh: '새로 고침', time: '날짜 및 시간', event: '이벤트', details: '이벤트 세부 정보',
    noEvents: '현재 보기에 일치하는 이벤트가 없습니다.', selectEvent: '이벤트를 선택하여 세부 정보를 확인하세요.',
    snipHint: '새로 만들기를 선택하여 웹 데스크톱의 영역을 캡처하세요.',
    selectArea: '드래그하여 영역을 선택하세요. Esc 키로 취소합니다.', full: '전체 바탕 화면',
    captured: '스크린샷', captureError: '웹 데스크톱을 그릴 수 없습니다.', savePng: 'PNG 저장'
  };
  const copy = { en: EN, zh: ZH, ko: KO };
  const sessions = new WeakMap();
  const aliases = Object.freeze({
    notepad: 'notepad', notepad3: 'notepad', powershell: 'powershell', pwsh: 'powershell', cmd: 'cmd',
    eventvwr: 'events', events: 'events', snippingtool: 'snip', snip: 'snip',
    run: 'run', explorer: 'arke', arke: 'arke', taskmgr: 'argus', argus: 'argus',
    'ms-settings': 'settings', settings: 'settings', mspaint: 'paint', paint: 'paint',
    wt: 'terminal', terminal: 'terminal', control: 'control', optionalfeatures: 'features',
    devmgmt: 'devmgr', regedit: 'registry'
  });
  const examples = 'notepad · powershell · cmd · eventvwr · snippingtool · explorer · taskmgr · ms-settings · mspaint · wt';

  function appId(input) {
    const name = input.trim().toLowerCase().replace(/^(["'])(.*)\1$/, '$2').replace(/(?:\.(?:exe|msc)|:)$/, '');
    return Object.hasOwn(aliases, name) ? aliases[name] : null;
  }

  function element(parent, tag, className, content) {
    const node = parent.ownerDocument.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    parent.append(node);
    return node;
  }

  function button(parent, label, onClick, className = '') {
    const node = element(parent, 'button', className, label);
    node.type = 'button';
    if (onClick) node.addEventListener('click', onClick);
    return node;
  }

  function locateFile(fs, id) {
    for (const [path, files] of Object.entries(fs)) {
      const entry = files.find((file) => file.id === id);
      if (entry) return { path, entry };
    }
    return null;
  }
  const findFile = (fs, id) => locateFile(fs, id)?.entry;

  function noteFilename(value) {
    const name = value.trim().replace(/\.txt$/i, '');
    return name && name.length <= 120 && !/[<>:"/\\|?*\u0000-\u001f]/.test(name) && !/[. ]$/.test(name)
      ? name + '.txt' : '';
  }

  function saveNote(session, fs, note, value, keepName, writable) {
    const name = keepName ? value : noteFilename(value);
    if (!name) return { error: 'saveError' };
    const current = locateFile(fs, note.id);
    const path = current?.path ?? 'desktop';
    if (!writable(path) || current?.entry.fixed) return { error: 'readOnly' };
    const destination = fs[path];
    let entry = current?.entry;
    if (destination.some((file) => file !== entry && file.name.toLowerCase() === name.toLowerCase())) return { error: 'exists' };
    const size = new TextEncoder().encode(note.text).length + ' B';
    if (!entry) {
      let id;
      do { id = 'sv09_note_' + ++session.nextNote; } while (findFile(fs, id));
      entry = { id, typeKey: 'text', icon: 'doc' };
      destination.push(entry);
    }
    Object.assign(entry, { name, size, textContent: note.text });
    Object.assign(note, { id: entry.id, name, savedText: note.text });
    return { entry };
  }

  function notepad(host, api, session, t) {
    const fs = api.state.arke.fs;
    const notes = session.notes ??= new Map();
    const editor = session.editor ??= { id: null, name: '', text: '', savedText: '', wrap: true };
    const note = editor;
    const requested = api.options?.fileId;
    if (requested && note.lastOptions !== api.options) {
      note.lastOptions = api.options;
      const file = findFile(fs, requested);
      if (file?.typeKey === 'text' && note.id !== file.id) {
        const content = file.textContent ?? '';
        if (note.text !== note.savedText) notes.set(note.id, note.text);
        Object.assign(note, { id: file.id, name: file.name, text: notes.get(file.id) ?? content, savedText: content });
      }
    }

    const bar = element(host, 'div', 'sv-tool-bar');
    const nameLabel = element(host, 'div', 'sv-note-name');
    const area = element(host, 'textarea', 'sv-note-editor');
    const foot = element(host, 'div', 'sv-tool-status');
    const prompt = element(host, 'div', 'sv-note-prompt');
    prompt.hidden = true;
    area.spellcheck = false;
    area.setAttribute('aria-label', t.untitled);

    function repaint() {
      const dirty = note.text !== note.savedText;
      nameLabel.textContent = (note.name || t.untitled) + (dirty ? ' •' : '');
      restore.hidden = note.id === null || !notes.has(null);
      area.setAttribute('aria-label', note.name || t.untitled);
      foot.textContent = Array.from(note.text).length + ' ' + t.characters + '  |  UTF-8';
    }
    function fill() {
      area.value = note.text;
      area.wrap = note.wrap ? 'soft' : 'off';
      repaint();
    }
    area.addEventListener('input', () => {
      note.text = area.value;
      repaint();
    });
    function hidePrompt() {
      prompt.hidden = true;
      prompt.replaceChildren();
    }
    function save(value, target, asNew = false, keepName = false) {
      const oldId = note.id;
      if (asNew) note.id = null;
      const writable = (path) => api.files ? api.files.writable(path) : path === 'desktop';
      const result = saveNote(session, fs, note, value, keepName, writable);
      if (result.error) {
        note.id = oldId;
        if (target) target.textContent = t[result.error];
        else if (result.error === 'readOnly' && oldId) saveAs(true, t.readOnly);
        else api.notify(t[result.error]);
        return;
      }
      notes.delete(oldId);
      hidePrompt();
      repaint();
      api.refresh();
      api.notify(t.saved + ' · ' + result.entry.name);
      area.focus();
    }
    function saveAs(asNew = false, message = '') {
      prompt.replaceChildren();
      prompt.hidden = false;
      const form = element(prompt, 'form', 'sv-note-card');
      const label = element(form, 'label', '', t.filename);
      const input = element(label, 'input');
      input.value = note.name || (t.untitled + '.txt');
      const feedback = element(form, 'div', 'sv-tool-feedback', message);
      feedback.setAttribute('role', 'status');
      const actions = element(form, 'div', 'sv-tool-actions');
      const submit = button(actions, t.save, null, 'sv-tool-primary');
      submit.type = 'submit';
      button(actions, t.cancel, () => { hidePrompt(); area.focus(); });
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        save(input.value, feedback, asNew);
      });
      input.focus();
      input.select();
    }
    function saveCurrent() {
      const current = findFile(fs, note.id);
      if (current) save(current.name, null, false, true);
      else saveAs();
    }
    function resetNote() {
      notes.delete(note.id);
      Object.assign(note, { id: null, name: '', text: '', savedText: '' });
      hidePrompt();
      fill();
      area.focus();
    }
    function restoreDraft() {
      if (note.id === null || !notes.has(null)) return;
      if (note.text !== note.savedText) notes.set(note.id, note.text);
      const draft = notes.get(null);
      notes.delete(null);
      Object.assign(note, { id: null, name: '', text: draft, savedText: '' });
      hidePrompt();
      fill();
      area.focus();
    }
    button(bar, t.new, () => {
      if (note.id !== null && notes.has(null)) { restoreDraft(); return; }
      if (note.text === note.savedText) { resetNote(); return; }
      prompt.replaceChildren();
      prompt.hidden = false;
      const card = element(prompt, 'div', 'sv-note-card', t.newNote);
      const actions = element(card, 'div', 'sv-tool-actions');
      button(actions, t.discard, resetNote);
      button(actions, t.cancel, () => { hidePrompt(); area.focus(); }).focus();
    });
    button(bar, t.save, saveCurrent);
    button(bar, t.saveAs, () => saveAs(Boolean(note.id)));
    const restore = button(bar, t.restoreDraft, restoreDraft);
    const wrap = button(bar, t.wordWrap, () => {
      note.wrap = !note.wrap;
      area.wrap = note.wrap ? 'soft' : 'off';
      wrap.setAttribute('aria-pressed', String(note.wrap));
    });
    wrap.setAttribute('aria-pressed', String(note.wrap));
    host.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !prompt.hidden) {
        event.stopPropagation();
        hidePrompt();
        area.focus();
      }
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 's') return;
      event.preventDefault();
      event.stopPropagation();
      if (event.shiftKey) saveAs(Boolean(note.id));
      else saveCurrent();
    });
    fill();
  }

  function virtualLocation(fs, path) {
    const standard = {
      desktop: 'Desktop', downloads: 'Downloads', documents: 'Documents', pictures: 'Pictures',
      music: 'Music', videos: 'Videos', windows: 'Windows', source: 'source\\Arke', shelf: 'Shelf'
    };
    const requested = String(path ?? '').trim();
    const shortPath = requested.replace(/^C:\\(?:Users\\SV09\\)?/i, '');
    const key = Object.hasOwn(fs, requested) ? requested
      : Object.keys(standard).find((id) => standard[id].toLowerCase() === shortPath.toLowerCase()) ?? 'desktop';
    const owner = Object.values(fs).flat().find((file) => file.path === key);
    const directory = key === 'windows' || key === 'source' ? 'C:\\' : 'C:\\Users\\SV09\\';
    return { key, name: directory + (standard[key] ?? owner?.name ?? key) };
  }

  function terminal(id, host, api, session, t) {
    const state = session[id] ??= { lines: [], history: [], draft: '', welcome: true };
    if (state.options !== api.options) {
      state.options = api.options;
      state.directory = api.options?.directory ?? 'desktop';
      state.elevated = Boolean(api.options?.elevated);
    }
    const fs = api.state.arke.fs;
    const directory = virtualLocation(fs, state.directory);
    const location = (id === 'powershell' ? 'PS ' : '') + directory.name + '>';
    if (state.elevated) element(host, 'div', 'sv-console-admin', t.admin + ' · SV09');
    const screen = element(host, 'div', 'sv-console-screen');
    screen.setAttribute('aria-live', 'polite');
    const form = element(host, 'form', 'sv-console-form');
    const mark = element(form, 'label', 'sv-console-prompt', location);
    const input = element(mark, 'input', 'sv-console-input rw-term-input');
    input.setAttribute('aria-label', location);
    input.setAttribute('autocomplete', 'off');
    input.spellcheck = false;
    input.value = state.draft;
    let historyIndex = state.history.length;
    const draw = () => {
      screen.textContent = (state.welcome ? t.terminalHelp + '\n\n' : '') + state.lines.join('\n');
      screen.scrollTop = screen.scrollHeight;
    };
    input.addEventListener('input', () => { state.draft = input.value; });
    input.addEventListener('keydown', (event) => {
      if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      if (historyIndex === state.history.length) state.draft = input.value;
      historyIndex = Math.max(0, Math.min(state.history.length, historyIndex + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = historyIndex === state.history.length ? state.draft : state.history[historyIndex];
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!input.value.trim()) return;
      const raw = input.value.trim();
      const [, word, args = ''] = raw.match(/^(\S+)(?:\s+([\s\S]*))?$/);
      const command = word.toLowerCase();
      state.history = [...state.history, raw].slice(-100);
      historyIndex = state.history.length;
      input.value = state.draft = '';
      state.lines.push(location + ' ' + raw);
      if (!args && ['help', '?', 'get-help'].includes(command)) state.lines.push(t.help, t.apps + ': ' + examples);
      else if (!args && ['dir', 'ls', 'get-childitem'].includes(command)) {
        const files = fs[directory.key];
        state.lines.push(files.length ? files.map(({ name }) => name).join('\n') : t.empty);
      } else if (!args && ['cls', 'clear', 'clear-host'].includes(command)) {
        state.lines = [];
        state.welcome = false;
      } else if (command === 'echo') state.lines.push(args);
      else if (command === 'exit' && !args) { api.close(); return; }
      else {
        const target = ['start', 'start-process'].includes(command) ? appId(args) : appId(raw);
        if (target) api.open(target);
        else state.lines.push(t.unknown);
      }
      state.lines = state.lines.slice(-200);
      draw();
    });
    draw();
  }

  function run(host, api, session, t) {
    const state = session.run ??= { value: '' };
    element(host, 'p', 'sv-run-intro', t.runIntro);
    const form = element(host, 'form', 'sv-run-form');
    const label = element(form, 'label', 'sv-run-label', t.runLabel);
    const input = element(label, 'input', 'sv-run-input');
    input.setAttribute('autocomplete', 'off');
    input.value = state.value;
    const feedback = element(form, 'div', 'sv-tool-feedback');
    feedback.setAttribute('role', 'status');
    element(form, 'p', 'sv-run-examples', examples);
    const actions = element(form, 'div', 'sv-tool-actions');
    const ok = button(actions, t.ok, null, 'sv-tool-primary');
    ok.type = 'submit';
    ok.disabled = !input.value.trim();
    button(actions, t.cancel, api.close);
    input.addEventListener('input', () => {
      state.value = input.value;
      feedback.textContent = '';
      ok.disabled = !input.value.trim();
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const target = appId(input.value);
      if (!target || target === 'run') {
        feedback.textContent = t.runError;
        input.focus();
        return;
      }
      state.value = '';
      api.close();
      api.open(target);
    });
    host.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      api.close();
    });
  }

  function events(host, api, session, t) {
    const state = session.events ??= { filter: '', selected: null };
    const tools = element(host, 'div', 'sv-tool-bar');
    const input = element(tools, 'input', 'sv-events-filter');
    input.type = 'search';
    input.placeholder = t.search;
    input.setAttribute('aria-label', t.search);
    input.value = state.filter;
    button(tools, t.refresh, () => render());
    const list = element(host, 'div', 'sv-events-list');
    const table = element(list, 'table');
    const head = element(element(table, 'thead'), 'tr');
    element(head, 'th', '', t.time).scope = 'col';
    element(head, 'th', '', t.event).scope = 'col';
    const rows = element(table, 'tbody');
    const blank = element(list, 'p', 'sv-events-empty', t.noEvents);
    const detail = element(host, 'section', 'sv-events-detail');
    element(detail, 'strong', '', t.details);
    const date = element(detail, 'p');
    const message = element(detail, 'p');
    const time = (record) => new Date(record.time).toLocaleString(api.lang);
    let lastEvents = [];

    function render() {
      const timestamp = list.scrollTop;
      const focused = rows.ownerDocument.activeElement?.dataset.eventIndex;
      const query = state.filter.trim().toLocaleLowerCase();
      lastEvents = [...api.events];
      const filtered = lastEvents.filter((record) => (time(record) + ' ' + record.text).toLocaleLowerCase().includes(query)).reverse();
      if (!filtered.includes(state.selected)) state.selected = null;
      rows.replaceChildren();
      blank.hidden = Boolean(filtered.length);
      for (const record of filtered) {
        const row = element(rows, 'tr');
        element(row, 'td', '', time(record));
        const control = button(element(row, 'td'), record.text, () => {
          state.selected = record;
          render();
        });
        control.dataset.eventIndex = String(lastEvents.indexOf(record));
        control.setAttribute('aria-pressed', String(state.selected === record));
      }
      date.textContent = state.selected ? time(state.selected) : '';
      message.textContent = state.selected?.text ?? t.selectEvent;
      list.scrollTop = timestamp;
      if (focused !== undefined) rows.querySelector('[data-event-index="' + focused + '"]')?.focus();
    }
    input.addEventListener('input', () => { state.filter = input.value; render(); });
    render();
    const interval = setInterval(() => {
      if (lastEvents.length !== api.events.length || lastEvents.some((record, i) => record !== api.events[i])) render();
    }, 800);
    return () => clearInterval(interval);
  }

  function splitCssList(value) {
    const parts = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] === '(') depth++;
      if (value[i] === ')') depth--;
      if (value[i] === ',' && depth === 0) {
        parts.push(value.slice(start, i).trim());
        start = i + 1;
      }
    }
    parts.push(value.slice(start).trim());
    return parts;
  }

  function paintGradients(ctx, value, x, y, w, h) {
    for (const part of splitCssList(value).reverse()) {
      const gradient = part.match(/^(linear|radial)-gradient\((.*)\)$/);
      if (!gradient) continue;
      const [, kind, expression] = gradient;
      const stops = splitCssList(expression);
      const firstColor = /^(?:#[\da-f]+|rgba?\(|hsla?\(|transparent$)/i;
      const shape = firstColor.test(stops[0]) ? '' : stops.shift();
      const addStops = (brush) => stops.forEach((stop, index) => {
        const match = stop.match(/^(.*?)(?:\s+([\d.]+)%)?$/);
        const position = match[2] === undefined ? index / Math.max(1, stops.length - 1) : Number(match[2]) / 100;
        try { brush.addColorStop(Math.max(0, Math.min(1, position)), match[1]); } catch { /* Unsupported CSS color. */ }
      });
      if (kind === 'linear') {
        const angle = Number(shape.match(/([\d.-]+)deg/)?.[1] ?? 180) * Math.PI / 180;
        const dx = Math.sin(angle), dy = -Math.cos(angle);
        const radius = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
        const cx = x + w / 2, cy = y + h / 2;
        const brush = ctx.createLinearGradient(cx - dx * radius, cy - dy * radius, cx + dx * radius, cy + dy * radius);
        addStops(brush);
        ctx.fillStyle = brush;
        ctx.fillRect(x, y, w, h);
      } else {
        const [sizes, center] = shape.split(' at ');
        const percentages = (str) => Array.from((str ?? '').matchAll(/([\d.]+)%/g), (m) => Number(m[1]) / 100);
        const [rx = .65, ry = .65] = percentages(sizes);
        const [cx = .5, cy = .5] = percentages(center);
        if (!rx || !ry) continue;
        ctx.save();
        ctx.translate(x + cx * w, y + cy * h);
        ctx.scale(rx * w, ry * h);
        const brush = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        addStops(brush);
        ctx.fillStyle = brush;
        ctx.fillRect(-cx / rx, -cy / ry, 1 / rx, 1 / ry);
        ctx.restore();
      }
    }
  }

  function captureDesktop(surface, skip) {
    const doc = surface.ownerDocument;
    const view = doc.defaultView;
    const bounds = surface.getBoundingClientRect();
    if (!bounds.width || !bounds.height) throw new Error('Empty desktop');
    const canvas = doc.createElement('canvas');
    const scale = Math.min(2, view.devicePixelRatio || 1, 2000 / Math.max(bounds.width, bounds.height));
    canvas.width = Math.ceil(bounds.width * scale);
    canvas.height = Math.ceil(bounds.height * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.fillStyle = '#101217';
    ctx.fillRect(0, 0, bounds.width, bounds.height);
    const range = doc.createRange();
    const styleOf = (node) => view.getComputedStyle(node);
    const setText = (style) => {
      ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
      ctx.fontKerning = 'normal';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = style.color;
    };

    function paintText(node, style) {
      if (!node.data.trim()) return;
      range.selectNodeContents(node);
      const rects = range.getClientRects();
      setText(style);
      function write(text, rect) {
        if (!rect.width || !rect.height) return;
        ctx.fillText(text, rect.left - bounds.left, rect.top - bounds.top + 0.52 * rect.height);
      }
      if (rects.length === 1) { write(node.data, rects[0]); return; }
      let from = 0;
      for (let i = 0; i < rects.length && from < node.length; i++) {
        const target = rects[i];
        let low = from + 1, high = node.length;
        while (low < high) {
          const end = Math.ceil((low + high) / 2);
          range.setStart(node, from);
          range.setEnd(node, end);
          const last = Array.from(range.getClientRects()).at(-1);
          if (last && last.top <= target.top) low = end;
          else high = end - 1;
        }
        write(node.data.slice(from, low).trim(), target);
        from = low;
      }
    }

    function paintVector(svg) {
      for (const shape of svg.querySelectorAll('path, rect, circle, ellipse, line, polyline, polygon')) {
        if (shape.closest('defs, clipPath, mask, symbol')) continue;
        const style = styleOf(shape);
        const matrix = shape.getScreenCTM();
        if (!matrix || style.display === 'none' || style.visibility !== 'visible') continue;
        const n = (key) => Number(shape.getAttribute(key)) || 0;
        let path = new view.Path2D();
        switch (shape.localName) {
          case 'path': path = new view.Path2D(shape.getAttribute('d') || ''); break;
          case 'rect': path.roundRect(n('x'), n('y'), n('width'), n('height'), n('rx')); break;
          case 'circle': path.arc(n('cx'), n('cy'), n('r'), 0, 2 * Math.PI); break;
          case 'ellipse': path.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, 2 * Math.PI); break;
          case 'line': path.moveTo(n('x1'), n('y1')); path.lineTo(n('x2'), n('y2')); break;
          default:
            for (let i = 0; i < shape.points.numberOfItems; i++) {
              const { x, y } = shape.points.getItem(i);
              if (i === 0) path.moveTo(x, y);
              else path.lineTo(x, y);
            }
            if (shape.localName === 'polygon') path.closePath();
        }
        ctx.save();
        ctx.transform(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e - bounds.left, matrix.f - bounds.top);
        if (style.fill !== 'none' && !style.fill.startsWith('url(')) {
          ctx.fillStyle = style.fill;
          ctx.fill(path, style.fillRule);
        }
        if (style.stroke !== 'none' && !style.stroke.startsWith('url(')) {
          ctx.strokeStyle = style.stroke;
          ctx.lineWidth = parseFloat(style.strokeWidth) || 1;
          ctx.lineCap = style.strokeLinecap;
          ctx.lineJoin = style.strokeLinejoin;
          ctx.stroke(path);
        }
        ctx.restore();
      }
    }

    function paintControl(node, style, x, y) {
      if (node.type === 'password' || style.direction === 'rtl') return;
      const number = (value) => parseFloat(value) || 0;
      const padLeft = number(style.paddingLeft), padRight = number(style.paddingRight);
      const padTop = number(style.paddingTop), padBottom = number(style.paddingBottom);
      const left = x + node.clientLeft + padLeft;
      const top = y + node.clientTop + padTop;
      const width = node.clientWidth - padLeft - padRight;
      const height = node.clientHeight - padTop - padBottom;
      if (width <= 0 || height <= 0) return;
      const value = node.value || node.placeholder || '';
      if (!value || value.includes('\t')) return;
      const lines = value.split('\n');
      const multiline = node.localName === 'textarea';
      const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.3;
      if (!Number.isFinite(lineHeight)) return;
      setText(style);
      if (multiline) {
        // An editor's soft-wrapped glyph positions are not exposed to the canvas.
        // Omit the value if any line could wrap or the native scroll size disagrees.
        if (node.wrap !== 'off' && lines.some((line) => ctx.measureText(line).width > width - 1)) return;
        const expectedHeight = Math.max(node.clientHeight, lines.length * lineHeight + padTop + padBottom);
        if (Math.abs(node.scrollHeight - expectedHeight) > 2) return;
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, width, height);
      ctx.clip();
      const first = Math.floor(node.scrollTop / lineHeight);
      const last = Math.min(lines.length, Math.ceil((node.scrollTop + height) / lineHeight));
      for (let i = first; i < last; i++) {
        const baseline = top + (i + .5) * lineHeight - node.scrollTop;
        ctx.fillText(lines[i], left - node.scrollLeft, baseline);
      }
      ctx.restore();
    }

    function paint(node, style = styleOf(node)) {
      if (node === skip || node.hidden || style.display === 'none' || style.visibility !== 'visible' || Number(style.opacity) === 0) return;
      const rect = node.getBoundingClientRect();
      const x = rect.left - bounds.left, y = rect.top - bounds.top;
      const w = rect.width, h = rect.height;
      if (x + w < 0 || y + h < 0 || x > bounds.width || y > bounds.height) return;
      ctx.save();
      ctx.globalAlpha *= Number(style.opacity);
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, Math.min(parseFloat(style.borderTopLeftRadius) || 0, w / 2, h / 2));
      if (w && h && style.backgroundColor !== 'rgba(0, 0, 0, 0)') {
        ctx.fillStyle = style.backgroundColor;
        ctx.fill();
      }
      if (w && h && style.backgroundImage !== 'none') {
        ctx.save();
        ctx.clip();
        paintGradients(ctx, style.backgroundImage, x, y, w, h);
        ctx.restore();
      }
      if (node.localName !== 'svg' && parseFloat(style.borderTopWidth) > 0 && style.borderTopColor !== 'rgba(0, 0, 0, 0)') {
        ctx.strokeStyle = style.borderTopColor;
        ctx.lineWidth = parseFloat(style.borderTopWidth);
        if (style.borderTopWidth === style.borderBottomWidth && style.borderTopWidth === style.borderLeftWidth) ctx.stroke();
        else { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); }
      }
      if (/(?:hidden|clip|auto|scroll)/.test(style.overflow) || node.localName === 'textarea') {
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
      }
      if (node.localName === 'svg' && node.classList.contains('sv-photo')) {
        const image=node.querySelector('image');
        const frame=node.viewBox.baseVal;
        if(image && image.href.baseVal==='assets/pictures.webp'){
          const pixel=Math.min(w/frame.width,h/frame.height);
          const tw=frame.width*pixel,th=frame.height*pixel;
          try{ctx.drawImage(image,frame.x,frame.y,frame.width,frame.height,x+(w-tw)/2,y+(h-th)/2,tw,th);}catch{}
        }
      } else if (node.localName === 'svg') paintVector(node);
      else if (['canvas', 'img', 'video'].includes(node.localName)) {
        try {
          const source = node.currentSrc;
          const url = source && new URL(source, doc.baseURI);
          if (!url || url.origin === view.location.origin || ['data:', 'blob:'].includes(url.protocol)) ctx.drawImage(node, x, y, w, h);
        } catch { /* The media surface has no drawable frame yet. */ }
      } else if (node.localName === 'input' || node.localName === 'textarea') paintControl(node, style, x, y);
      else {
        const children = Array.from(node.childNodes).map((child) => ({ child, style: child.nodeType === 1 ? styleOf(child) : null }));
        children.sort((a, b) => (Number(a.style?.zIndex) || 0) - (Number(b.style?.zIndex) || 0));
        for (const entry of children) {
          if (entry.style) paint(entry.child, entry.style);
          else if (entry.child.nodeType === 3) paintText(entry.child, style);
        }
      }
      ctx.restore();
    }

    paint(surface);
    return canvas;
  }

  function snip(host, api, session, t) {
    const state = session.snip ??= { result: '', width: 0, height: 0 };
    const bar = element(host, 'div', 'sv-tool-bar');
    const preview = element(host, 'div', 'sv-snip-preview');
    const status = element(host, 'div', 'sv-tool-status');
    status.setAttribute('role', 'status');
    let overlay;
    function stopSelection() {
      overlay?.remove();
      overlay = null;
    }
    const start = button(bar, t.new, beginSelection, 'sv-tool-primary');
    const save = element(bar, 'a', 'sv-tool-link', t.savePng);
    save.download = 'SV09-screenshot.png';

    function renderPreview() {
      preview.replaceChildren();
      save.hidden = !state.result;
      if (state.result) {
        const picture = element(preview, 'img');
        picture.src = state.result;
        picture.alt = t.captured;
        save.href = state.result;
        status.textContent = state.width + ' × ' + state.height;
      } else element(preview, 'p', '', t.snipHint);
    }

    function beginSelection() {
      stopSelection();
      const surface = api.root.querySelector('.rw-os-viewport');
      if (!surface) {
        status.textContent = t.captureError;
        return;
      }
      let frame;
      try {
        api.captureFrame?.();
        frame = captureDesktop(surface, host.closest('.rw-win'));
      } catch {
        status.textContent = t.captureError;
        return;
      }
      overlay = element(surface, 'div', 'sv-snip-overlay');
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', t.selectArea);
      overlay.tabIndex = -1;
      const controls = element(overlay, 'div', 'sv-snip-controls');
      element(controls, 'span', '', t.selectArea);
      const selectAll = button(controls, t.full, () => crop({ x: 0, y: 0, w: 1, h: 1 }));
      function cancel() {
        stopSelection();
        start.focus();
      }
      const cancelButton = button(controls, t.cancel, cancel);
      const box = element(overlay, 'div', 'sv-snip-box');
      box.hidden = true;
      let origin;
      let pointerId;

      function point(event) {
        const rect = overlay.getBoundingClientRect();
        const clamp = (n) => Math.max(0, Math.min(1, n));
        return { x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) };
      }
      function area(event) {
        const end = point(event);
        return { x: Math.min(origin.x, end.x), y: Math.min(origin.y, end.y), w: Math.abs(origin.x - end.x), h: Math.abs(origin.y - end.y) };
      }
      function crop(rect) {
        const x = Math.floor(rect.x * frame.width), y = Math.floor(rect.y * frame.height);
        const width = Math.min(frame.width - x, Math.ceil(rect.w * frame.width));
        const height = Math.min(frame.height - y, Math.ceil(rect.h * frame.height));
        if (width < 2 || height < 2) return;
        const output = host.ownerDocument.createElement('canvas');
        output.width = width;
        output.height = height;
        try {
          output.getContext('2d').drawImage(frame, x, y, width, height, 0, 0, width, height);
          state.result = output.toDataURL('image/png');
          state.width = width;
          state.height = height;
          renderPreview();
        } catch { status.textContent = t.captureError; }
        cancel();
      }
      overlay.addEventListener('keydown', (event) => {
        event.stopPropagation();
        if (event.key === 'Escape') {
          event.preventDefault();
          cancel();
        } else if (event.key === 'Tab') {
          event.preventDefault();
          (overlay.ownerDocument.activeElement === selectAll ? cancelButton : selectAll).focus();
        }
      });
      overlay.addEventListener('pointerdown', (event) => {
        event.stopPropagation();
        if (event.target !== overlay || event.button !== 0 || pointerId !== undefined) return;
        event.preventDefault();
        origin = point(event);
        pointerId = event.pointerId;
        overlay.setPointerCapture(pointerId);
      });
      overlay.addEventListener('pointermove', (event) => {
        if (event.pointerId !== pointerId) return;
        const rect = area(event);
        const percent = (n) => n * 100 + '%';
        Object.assign(box.style, { left: percent(rect.x), top: percent(rect.y), width: percent(rect.w), height: percent(rect.h) });
        box.hidden = false;
      });
      overlay.addEventListener('pointerup', (event) => {
        if (event.pointerId !== pointerId) return;
        pointerId = undefined;
        box.hidden = true;
        crop(area(event));
      });
      overlay.addEventListener('pointercancel', () => { pointerId = undefined; box.hidden = true; });
      overlay.addEventListener('contextmenu', (event) => { event.preventDefault(); event.stopPropagation(); });
      selectAll.focus();
    }
    renderPreview();
    return stopSelection;
  }

  const mounts = { notepad, powershell: terminal.bind(null, 'powershell'), cmd: terminal.bind(null, 'cmd'), events, snip, run };
  function mount(id, body, api) {
    if (!Object.hasOwn(mounts, id)) return undefined;
    const session = sessions.get(api.state) ?? { nextNote: 0 };
    sessions.set(api.state, session);
    body.replaceChildren();
    const host = element(body, 'div', 'sv-tool sv-tool-' + id);
    return mounts[id](host, api, session, copy[api.lang] ?? EN);
  }

  window.SV09Tools = { mount };
})();
