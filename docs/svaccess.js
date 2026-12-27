(() => {
  'use strict';

  const sessions = new WeakMap();
  const tr = (lang, pairs) => pairs[lang === 'ko' ? 2 : lang === 'en' ? 1 : 0];
  const pick = api => (...pairs) => tr(api.lang, pairs);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button = (action, label, title = label, extra = '') => `<button type="button" data-action="${escape(action)}" title="${escape(title)}" ${extra}>${escape(label)}</button>`;
  const option = (value, label) => `<option value="${escape(value)}">${escape(label)}</option>`;
  const local = api => {
    if (!sessions.has(api.root)) sessions.set(api.root, {});
    return sessions.get(api.root);
  };
  const onClick = (host, action) => host.addEventListener('click', event => {
    const control = event.target.closest('button[data-action]');
    if (control && host.contains(control)) action(control.dataset.action, control, event);
  });
  const editable = element => element?.matches('textarea, input:not([type]), input:is([type="text"],[type="search"],[type="url"],[type="tel"]), [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]') && !element.disabled && !element.readOnly;

  function trackEditor(api, host, update = () => {}) {
    const session = local(api);
    const knownEditor = element => editable(element) && api.root.contains(element) && !element.closest('.sv-access');
    const outside = element => knownEditor(element) && !element.closest('[inert], [aria-hidden="true"]');
    const own = element => editable(element) && host.contains(element) && element.hasAttribute('data-pad');
    if (outside(document.activeElement)) session.editor = document.activeElement;
    const focus = ({target}) => {
      if (outside(target)) session.editor = target;
      if (outside(target) || own(target)) update(target);
    };
    api.root.addEventListener('focusin', focus);
    return {
      external: () => outside(session.editor) ? session.editor : null,
      remembered: () => knownEditor(session.editor) ? session.editor : null,
      dispose: () => api.root.removeEventListener('focusin', focus)
    };
  }

  function editorName(target, fallback) {
    if (!target) return fallback;
    return [target.closest('.rw-win')?.getAttribute('aria-label'), target.getAttribute('aria-label') || target.labels?.[0]?.textContent]
      .filter(Boolean).join(' · ') || fallback;
  }

  function nextIndex(value, index, direction) {
    if (direction < 0) return index - ([...value.slice(0, index)].at(-1)?.length || 0);
    return index + ([...value.slice(index)][0]?.length || 0);
  }

  function edit(target, key, modifiers = {}) {
    if (!editable(target)) return false;
    const {shift = false, ctrl = false, alt = false, text = false} = modifiers;
    const typed = text || [...key].length === 1;
    if (!text) {
      const event = new KeyboardEvent('keydown', {key, shiftKey:shift, ctrlKey:ctrl, altKey:alt, bubbles:true, cancelable:true});
      if (!target.dispatchEvent(event)) return true;
    }
    if (target.isContentEditable) {
      if (ctrl || alt) return false;
      const selection = document.getSelection();
      if (!selection) return false;
      if (!target.contains(selection.anchorNode)) {
        const range = document.createRange();
        range.selectNodeContents(target);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      const command = typed ? 'insertText' : {Enter:'insertLineBreak', Backspace:'delete', Delete:'forwardDelete'}[key];
      if (!command) return false;
      const previous = document.activeElement;
      target.focus({preventScroll:true});
      const result = document.execCommand(command, false, typed ? key : null);
      if (previous !== target) previous?.focus({preventScroll:true});
      return result;
    }
    const value = target.value;
    const supportsRange = target.selectionStart !== null;
    let start = target.selectionStart ?? value.length;
    let end = target.selectionEnd ?? start;
    if (ctrl && !alt && key.toLowerCase() === 'a') { target.select(); return true; }
    if (ctrl || alt) return false;
    if (!text && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(key)) {
      const left = key === 'ArrowLeft' || key === 'ArrowUp';
      const backward = target.selectionDirection === 'backward';
      const cursor = shift && backward ? start : end;
      let next = left ? nextIndex(value, start, -1) : nextIndex(value, end, 1);
      if (!shift && start !== end) next = left ? start : end;
      if (shift) next = nextIndex(value, cursor, left ? -1 : 1);
      if (key === 'Home') next = value.lastIndexOf('\n', cursor - 1) + 1;
      if (key === 'End') next = value.indexOf('\n', cursor) < 0 ? value.length : value.indexOf('\n', cursor);
      if (supportsRange) {
        const anchor = backward ? end : start;
        if (shift) target.setSelectionRange(Math.min(anchor,next), Math.max(anchor,next), next < anchor ? 'backward' : 'forward');
        else target.setSelectionRange(next, next);
      }
      return true;
    }
    let insertion = typed ? key : '';
    let inputType = 'insertText';
    if (!text && key === 'Backspace') {
      if (start === end) start = nextIndex(value, start, -1);
      inputType = 'deleteContentBackward';
    } else if (!text && key === 'Delete') {
      if (start === end) end = nextIndex(value, end, 1);
      inputType = 'deleteContentForward';
    } else if (!text && key === 'Enter') {
      if (target.tagName !== 'TEXTAREA') {
        if (target.form?.requestSubmit) { target.form.requestSubmit(); return true; }
        return false;
      }
      insertion = '\n';
      inputType = 'insertLineBreak';
    } else if (!text && key === 'Tab' && target.tagName === 'TEXTAREA') insertion = '\t';
    else if (!typed) return false;

    const limit = target.maxLength;
    if (limit >= 0 && value.length - (end - start) + insertion.length > limit) return false;
    if (start === end && !insertion) return true;
    const options = {inputType, data:inputType.startsWith('delete') ? null : insertion, bubbles:true};
    if (!target.dispatchEvent(new InputEvent('beforeinput', {...options,cancelable:true}))) return true;
    if (supportsRange) target.setRangeText(insertion, start, end, 'end');
    else target.value = value.slice(0, start) + insertion + value.slice(end);
    target.dispatchEvent(new InputEvent('input', options));
    return true;
  }

  async function copy(text, source) {
    if (!text) return false;
    try {
      if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; }
    } catch { /* The selected text remains available when the system clipboard is restricted. */ }
    source.focus({preventScroll:true});
    source.select?.();
    try { return document.execCommand('copy'); } catch { return false; }
  }

  const mainRows = {
    en: ['qwertyuiop','asdfghjkl','zxcvbnm'],
    ko: ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ','ㅁㄴㅇㄹㅎㅗㅓㅏㅣ','ㅋㅌㅊㅍㅠㅜㅡ'],
    zh: ['天地人年月日山水火木','你好中国我们大小左右','上下来去有无是了的'],
    sym:['1234567890','@#$%&*()-','!?/+:;"🌐☺']
  };
  const punctuation = {'`':'~','1':'!','2':'@','3':'#','4':'$','5':'%','6':'^','7':'&','8':'*','9':'(','0':')','-':'_','=':'+','[':'{',']':'}','\\':'|',';':':',"'":'"',',':'<','.':'>','/':'?'};
  const koreanShift = {'ㅂ':'ㅃ','ㅈ':'ㅉ','ㄷ':'ㄸ','ㄱ':'ㄲ','ㅅ':'ㅆ','ㅐ':'ㅒ','ㅔ':'ㅖ'};
  const padCopy = (t, touch) => {
    const title = touch ? t('触摸键盘','Touch keyboard','터치 키보드') : t('屏幕键盘','On-Screen Keyboard','화상 키보드');
    return {title, area:t('键盘试用区','Keyboard test area','키보드 테스트 영역'), placeholder:t('在此试用，或先聚焦另一个桌面输入框','Try keys here or focus another desktop text field','여기서 입력하거나 다른 데스크톱 입력 필드를 선택하세요'), target:t('输入到','Typing into','입력 위치'), layout:t('键盘布局','Keyboard layout','키보드 레이아웃'), numeric:t('数字键盘','Numeric keypad','숫자 키패드'), settings:t('选项','Options','옵션'), sound:t('按键声音','Key sounds','키 소리'), close:t('关闭选项','Close options','옵션 닫기'), unsupported:t('此输入框无法使用该键','This key is unavailable in the current field','현재 입력 필드에서 이 키를 사용할 수 없습니다')};
  };

  function keyboard(id, host, api) {
    const t = pick(api);
    const touch = id === 'tabtip';
    const labels = padCopy(t, touch);
    const session = local(api);
    const state = session[id] ||= {draft:'', layout:'en', shift:false, caps:false, ctrl:false, alt:false, numeric:false, sound:false};
    const transfer = t('插入试用区文字','Insert test text','테스트 텍스트 삽입');
    host.innerHTML = `<div class="sva-key-header"><div><span aria-hidden="true">⌨</span><strong>${labels.title}</strong></div><label>${labels.layout}<select data-layout>${option('en','ENG · QWERTY')}${option('zh','中 · 简体常用字')}${option('ko','한 · 두벌식')}${option('sym',t('符号','Symbols','기호'))}</select></label>${button('options','⚙',labels.settings,'aria-expanded="false"')}</div>
      <div class="sva-key-options" hidden><label><input data-num type="checkbox">${labels.numeric}</label><label><input data-sound type="checkbox">${labels.sound}</label>${button('transfer',transfer)}${button('options',labels.close)}</div>
      <div class="sva-key-work"><textarea data-pad rows="1" aria-label="${labels.area}" placeholder="${labels.placeholder}" spellcheck="false"></textarea><div class="sva-key-status" role="status"></div></div>
      <div class="sva-keys" aria-label="${labels.title}"></div>`;
    const keys = host.querySelector('.sva-keys');
    const area = host.querySelector('[data-pad]');
    const status = host.querySelector('.sva-key-status');
    const layout = host.querySelector('[data-layout]');
    const options = host.querySelector('.sva-key-options');
    const insert = host.querySelector('[data-action="transfer"]');
    const audio = {context:null};
    const trackers = trackEditor(api, host, target => updateTarget(target));
    let testMode = false;
    const target = () => testMode ? area : trackers.external() || area;
    function updateTarget(element = target()) {
      status.textContent = `${labels.target} · ${element === area ? labels.area : editorName(element, labels.area)}`;
      const remembered = trackers.remembered();
      insert.disabled = !remembered || !area.value;
      insert.title = remembered ? `${transfer} · ${editorName(remembered,labels.area)}` : transfer;
    }
    area.value = state.draft;
    area.oninput = () => { state.draft = area.value; updateTarget(area); };
    area.onfocus = () => { testMode = true; updateTarget(area); };
    const chooseExternal = ({target:element}) => {
      if (editable(element) && !element.closest('.sv-access')) { testMode = false; updateTarget(element); }
    };
    api.root.addEventListener('focusin', chooseExternal);
    layout.value = state.layout;
    host.querySelector('[data-num]').checked = state.numeric;
    host.querySelector('[data-sound]').checked = state.sound;

    const named = {
      Backspace:['⌫',t('退格','Backspace','백스페이스'),1.6], Enter:[touch?'↵':'Enter',t('回车','Enter','Enter'),1.7],
      Shift:['⇧',t('上档','Shift','Shift'),1.55], CapsLock:['Caps',t('大写锁定','Caps Lock','Caps Lock'),1.5],
      Tab:['Tab',t('制表','Tab','Tab'),1.4], Control:['Ctrl',t('控制键','Control','Ctrl'),1.4],
      Alt:['Alt','Alt',1.3], ' ':[touch?t('空格','Space','스페이스'):' ',t('空格','Space','스페이스'),4.8],
      ArrowLeft:['←',t('向左','Left','왼쪽'),1], ArrowRight:['→',t('向右','Right','오른쪽'),1],
      ArrowUp:['↑',t('向上','Up','위'),1], ArrowDown:['↓',t('向下','Down','아래'),1],
      Delete:['Del',t('删除','Delete','삭제'),1], Escape:['Esc',t('退出','Escape','Esc'),1],
      Home:['Home',t('行首','Home','Home'),1], End:['End',t('行尾','End','End'),1],
      symbols:[state.layout==='sym'?'ABC':'&123',t('符号布局','Symbol layout','기호 레이아웃'),1.5]
    };
    const mod = {Shift:'shift',CapsLock:'caps',Control:'ctrl',Alt:'alt'};
    const transform = char => {
      if (named[char]) return char;
      if (state.layout === 'ko' && state.shift) return koreanShift[char] || punctuation[char] || char;
      if (/^[a-z]$/.test(char) && state.shift !== state.caps) return char.toUpperCase();
      return state.shift && state.layout !== 'sym' ? punctuation[char] || char : char;
    };
    function key(char, numeric = false) {
      const current = numeric ? char : transform(char);
      const [label,title,width] = named[char] || [current,current,1];
      const name = char === 'symbols' ? (state.layout === 'sym' ? 'ABC' : '&123') : label;
      const pressed = mod[char] ? `aria-pressed="${state[mod[char]]}"` : '';
      const hint = touch && state.layout === 'en' && !numeric ? 'qwertyuiop'.indexOf(char) : -1;
      return `<button type="button" data-key="${escape(current)}" style="--key-width:${width}" title="${escape(title)}" aria-label="${escape(title)}" ${pressed}>${hint < 0 ? '' : `<small aria-hidden="true">${(hint+1)%10}</small>`}${escape(name)}</button>`;
    }
    function draw() {
      const [a,b,c] = mainRows[state.layout].map(row => [...row]);
      const rows = touch
        ? [['Escape',...a,'Backspace'], ['Tab',...b,';','Enter'], ['Shift',...c,',','.','?','Shift'],
          ['symbols','Control','Alt',' ','ArrowLeft','ArrowRight']]
        : [['Escape',...Array.from({length:12},(_,i) => 'F'+(i+1)), 'Delete'], ['`',...'1234567890','-','=','Backspace'],
          ['Tab',...a,'[',']','\\'], ['CapsLock',...b,';',"'",'Enter'], ['Shift',...c,',','.','/','Shift'],
          ['Control','Alt',' ','Alt','Control','Home','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','End']];
      const render = (lines, numeric = false) => lines.map(row => `<div class="sva-key-row">${row.map(char => key(char, numeric)).join('')}</div>`).join('');
      keys.innerHTML = `<div class="sva-key-main">${render(rows)}</div>${state.numeric ? `<div class="sva-key-number">${render([['7','8','9','/'],['4','5','6','*'],['1','2','3','-'],['0','.','Enter','+']], true)}</div>` : ''}`;
    }
    const beep = () => {
      if (!state.sound || !window.AudioContext) return;
      try {
        const context = audio.context ||= new AudioContext();
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.frequency.value = 460;
        gain.gain.setValueAtTime(0.045, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.042);
        oscillator.connect(gain).connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.045);
        context.resume().catch(() => {});
      } catch { /* The visual key press works without audio output. */ }
    };
    keys.addEventListener('pointerdown', event => {
      if (event.target.closest('[data-key]')) { event.preventDefault(); event.stopPropagation(); }
    });
    keys.addEventListener('mousedown', event => {
      if (event.target.closest('[data-key]')) event.preventDefault();
    });
    keys.addEventListener('click', event => {
      const control = event.target.closest('[data-key]');
      if (!control) return;
      const char = control.dataset.key;
      const focused = document.activeElement === control;
      const restoresKey = () => {
        draw();
        if (focused) [...keys.querySelectorAll('button')].find(el => el.dataset.key === char)?.focus({preventScroll:true});
      };
      beep();
      if (char === 'symbols') {
        state.layout = state.layout === 'sym' ? (state.previousLayout || 'en') : (state.previousLayout = state.layout, 'sym');
        layout.value = state.layout;
        restoresKey();
      } else if (mod[char]) {
        state[mod[char]] = !state[mod[char]];
        restoresKey();
      } else {
        const field = target();
        updateTarget(field);
        if (!edit(field, char, state)) status.textContent = labels.unsupported;
        if (state.shift || state.ctrl || state.alt) {
          state.shift = state.ctrl = state.alt = false;
          restoresKey();
        }
      }
    });
    layout.onchange = () => { state.layout = layout.value; draw(); };
    host.querySelector('[data-num]').onchange = event => { state.numeric = event.target.checked; draw(); };
    host.querySelector('[data-sound]').onchange = event => { state.sound = event.target.checked; };
    onClick(host, (action, control) => {
      if (action === 'transfer') {
        const field = trackers.remembered();
        if (field && area.value && edit(field,area.value,{text:true})) updateTarget(field);
        return;
      }
      if (action !== 'options') return;
      options.hidden = !options.hidden;
      const opener = host.querySelector('.sva-key-header [data-action="options"]');
      opener.setAttribute('aria-expanded', String(!options.hidden));
      if (options.hidden && control !== opener) opener.focus();
    });
    draw();
    updateTarget();
    return () => {
      trackers.dispose();
      api.root.removeEventListener('focusin', chooseExternal);
      audio.context?.close().catch(() => {});
    };
  }

  const code = number => 'U+' + number.toString(16).toUpperCase().padStart(4,'0');
  function characters(from, to) {
    return Array.from({length:to-from+1}, (_,i) => from + i);
  }

  function charmap(host, api) {
    const t = pick(api);
    const fonts = ['Arial','Segoe UI','Segoe UI Symbol','Consolas','Times New Roman','Microsoft YaHei','Malgun Gothic'];
    const blocks = {
      latin:[t('拉丁字符','Latin characters','라틴 문자'),[[33,126],[161,383]]],
      greek:[t('希腊文','Greek','그리스어'),[[913,929],[931,937],[945,969]]],
      currency:[t('货币符号','Currency symbols','통화 기호'),[[162,165],[8352,8384]]],
      marks:[t('箭头和符号','Arrows and symbols','화살표와 기호'),[[8592,8703],[9728,9839]]],
      east:[t('汉字和韩文','Han and Hangul','한자와 한글'),[[19968,20094],[44032,44150]]],
      all:[t('表情与图形','Emoji and pictographs','이모지와 그림 기호'),[[128512,128591],[128640,128703]]]
    };
    const labels = {
      font:t('字体(F):','Font (F):','글꼴(F):'), help:t('帮助(H)','Help (H)','도움말(H)'),
      select:t('选择(S)','Select (S)','선택(S)'), copy:t('复制(C)','Copy (C)','복사(C)'),
      output:t('复制字符(A):','Characters to copy (A):','복사할 문자(A):'),
      advanced:t('高级查看(V)','Advanced view (V)','고급 보기(V)'),
      set:t('字符集:','Character set:','문자 집합:'), chars:t('字符:','Characters:','문자:'),
      search:t('转到 Unicode:','Go to Unicode:','유니코드로 이동:'), find:t('查找','Find','찾기'),
      prompt:t('例如 U+2605','e.g. U+2605','예: U+2605'), title:t('字符映射表','Character Map','문자표'),
      invalid:t('请输入有效的 Unicode 码位或单个字符。','Enter a valid Unicode code point or a single character.','올바른 유니코드 코드 포인트 또는 문자 한 개를 입력하세요.'),
      copied:t('已复制','Copied','복사됨'), manual:t('请按 Ctrl+C 复制已选字符','Press Ctrl+C to copy the selected text','선택한 문자를 복사하려면 Ctrl+C를 누르세요'),
      hint:t('单击以预览，再点“选择”收集字符。双击可直接加入。','Click to preview, then select to collect. Double-click to add directly.','클릭하여 미리 보고 선택을 누르면 문자를 모을 수 있습니다. 두 번 클릭하면 바로 추가됩니다.')
    };
    const state = local(api).charmap ||= {font:fonts[0], block:'latin', selected:33, draft:'', advanced:false, query:''};
    host.innerHTML = `<div class="sva-char-font"><label>${labels.font}<select data-font>${fonts.map(font => option(font,font)).join('')}</select></label>${button('help',labels.help,labels.help,'aria-expanded="false"')}</div>
      <p class="sva-legacy-note" data-help hidden>${labels.hint}</p>
      <div class="sva-char-grid" role="group" aria-label="${labels.title}"></div>
      <div class="sva-char-copy"><label>${labels.output}<input data-copy type="text" autocomplete="off"></label>${button('select',labels.select)}${button('copy',labels.copy)}</div>
      <div class="sva-char-preview"><span data-glyph aria-hidden="true"></span><output data-code></output><span data-status role="status"></span></div>
      <label class="sva-char-switch"><input data-advanced type="checkbox">${labels.advanced}</label>
      <form class="sva-char-advanced" hidden><p>${labels.set} <strong>Unicode</strong></p><label>${labels.chars}<select data-block>${Object.entries(blocks).map(([id,[label]]) => option(id,label)).join('')}</select></label><label>${labels.search}<input data-unicode placeholder="${labels.prompt}" spellcheck="false" maxlength="10"></label><button type="submit">${labels.find}</button></form>`;
    const font = host.querySelector('[data-font]');
    const block = host.querySelector('[data-block]');
    const grid = host.querySelector('.sva-char-grid');
    const output = host.querySelector('[data-copy]');
    const advanced = host.querySelector('[data-advanced]');
    const form = host.querySelector('form');
    const search = host.querySelector('[data-unicode]');
    const status = host.querySelector('[data-status]');
    const codeLabel = host.querySelector('[data-code]');
    const glyph = host.querySelector('[data-glyph]');
    const copyButton = host.querySelector('[data-action="copy"]');
    font.value = state.font;
    block.value = state.block;
    output.value = state.draft;
    advanced.checked = state.advanced;
    form.hidden = !state.advanced;
    search.value = state.query;
    function select(number, focus = false) {
      state.selected = number;
      codeLabel.textContent = code(number);
      glyph.textContent = String.fromCodePoint(number);
      status.textContent = '';
      for (const el of grid.children) {
        const matches = +el.dataset.char === number;
        el.setAttribute('aria-pressed', String(matches));
        el.tabIndex = matches ? 0 : -1;
        if (matches && focus) el.focus({preventScroll:true});
        if (matches && focus) el.scrollIntoView({block:'nearest'});
      }
    }
    const updateDraft = () => { state.draft = output.value; copyButton.disabled = !output.value; };
    const add = () => {
      output.value += String.fromCodePoint(state.selected);
      updateDraft();
      output.scrollLeft = output.scrollWidth;
    };
    function redraw() {
      const points = blocks[state.block][1].flatMap(([from,to]) => characters(from,to));
      if (!points.includes(state.selected)) points.unshift(state.selected);
      grid.innerHTML = points.map(number => `<button type="button" data-char="${number}" title="${code(number)}" aria-label="${escape(String.fromCodePoint(number))} ${code(number)}">${escape(String.fromCodePoint(number))}</button>`).join('');
      select(state.selected);
    }
    function applyFont() {
      state.font = font.value;
      grid.style.fontFamily = glyph.style.fontFamily = output.style.fontFamily = state.font;
    }
    font.onchange = applyFont;
    block.onchange = () => { state.block = block.value; state.selected = blocks[state.block][1][0][0]; redraw(); grid.scrollTop = 0; };
    advanced.onchange = () => { state.advanced = advanced.checked; form.hidden = !state.advanced; };
    output.oninput = updateDraft;
    search.oninput = () => { state.query = search.value; };
    form.onsubmit = event => {
      event.preventDefault();
      const value = search.value.trim();
      const hex = /^(?:U\+|0x)?([0-9a-f]{2,6})$/i.exec(value);
      const number = hex ? Number.parseInt(hex[1],16) : [...value].length === 1 ? value.codePointAt(0) : NaN;
      if (!Number.isInteger(number) || number > 0x10FFFF || (number >= 0xD800 && number <= 0xDFFF)) { status.textContent = labels.invalid; return; }
      state.selected = number;
      redraw();
      select(number,true);
    };
    grid.onclick = event => { if (event.target.dataset.char) select(+event.target.dataset.char); };
    grid.ondblclick = event => { if (event.target.dataset.char) add(); };
    grid.onkeydown = event => {
      const selected = event.target.closest('[data-char]');
      if (!selected) return;
      const count = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const offset = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-count,ArrowDown:count,PageUp:-count*8,PageDown:count*8}[event.key];
      if (offset === undefined && !['Home','End','Enter'].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Enter') { add(); return; }
      const index = Array.prototype.indexOf.call(grid.children, selected);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? grid.children.length-1 : Math.max(0,Math.min(grid.children.length-1,index+offset));
      select(+grid.children[next].dataset.char,true);
    };
    onClick(host, async (name, control) => {
      if (name === 'select') add();
      if (name === 'copy') status.textContent = (await copy(output.value,output)) ? labels.copied : labels.manual;
      if (name === 'help') {
        const help = host.querySelector('[data-help]');
        help.hidden = !help.hidden;
        control.setAttribute('aria-expanded',String(!help.hidden));
      }
    });
    applyFont();
    redraw();
    updateDraft();
  }

  const freshCalc = () => ({entry:'0', left:null, operator:null, previous:null, waiting:false, expression:'', error:'', memory:null, history:[], scientific:false});
  const signs = {'+':'+','-':'−','*':'×','/':'÷','pow':'^'};
  function precise(number) {
    return Object.is(number,-0) ? '0' : String(Number(number.toPrecision(15)));
  }

  function calculate(left, operator, right) {
    if (operator === '+') return left + right;
    if (operator === '-') return left - right;
    if (operator === '*') return left * right;
    if (operator === '/') return left / right;
    return left ** right;
  }

  function calcPress(state, key) {
    const value = Number(state.entry);
    const clear = () => Object.assign(state, {entry:'0',left:null,operator:null,previous:null,waiting:false,expression:'',error:''});
    const store = result => {
      state.error = !Number.isFinite(result) ? 'arithmetic' : '';
      state.entry = state.error ? '0' : precise(result);
      return !state.error;
    };
    if (key === 'C') { clear(); return; }
    if (key === 'CE') { state.entry = '0'; state.error = ''; return; }
    if (key === 'MC') { state.memory = null; return; }
    if (state.error) {
      if (!/^\d$|^\.$|^MR$/.test(key)) return;
      clear();
    }
    if (/^\d$|^\.$/.test(key)) {
      if (state.waiting) {
        state.entry = '0'; state.waiting = false;
        if (state.operator === null) { state.expression = ''; state.previous = null; }
      }
      if (key === '.' && !/[.e]/.test(state.entry)) state.entry += '.';
      if (/^\d$/.test(key) && state.entry.length < 16 && !state.entry.includes('e')) {
        state.entry = state.entry === '0' ? key : state.entry === '-0' ? '-'+key : state.entry + key;
      }
      return;
    }
    if (Object.hasOwn(signs,key)) {
      if (state.operator && !state.waiting && !store(calculate(state.left,state.operator,value))) return;
      state.left = Number(state.entry);
      state.operator = key;
      state.previous = null;
      state.expression = `${state.entry} ${signs[key]}`;
      state.waiting = true;
      return;
    }
    if (key === '=') {
      const operator = state.operator || state.previous?.operator;
      if (!operator) return;
      const left = state.operator ? state.left : value;
      const right = state.operator ? value : state.previous.right;
      state.operator = state.left = null;
      state.previous = {operator,right};
      state.expression = `${precise(left)} ${signs[operator]} ${precise(right)} =`;
      state.waiting = true;
      if (store(calculate(left,operator,right))) {
        state.history.unshift([state.expression,state.entry]);
        state.history = state.history.slice(0,40);
      }
      return;
    }
    const unary = {
      sqrt:() => Math.sqrt(value), inv:() => 1/value, sign:() => -value,
      '%':() => (['+','-'].includes(state.operator) ? state.left : 1) * value / 100,
      square:() => value**2, pi:() => Math.PI, log:() => Math.log10(value),
      sin:() => Math.sin(value*Math.PI/180), cos:() => Math.cos(value*Math.PI/180), tan:() => Math.tan(value*Math.PI/180)
    };
    if (key === 'sign' && (!value || (state.waiting && state.operator))) {
      state.entry = state.entry === '-0' ? '0' : '-0';
      state.waiting = false;
    } else if (Object.hasOwn(unary,key)) { store(unary[key]()); state.waiting = false; }
    if (key === 'back' && !state.waiting) {
      const shortened = state.entry.slice(0,-1);
      state.entry = !shortened || shortened === '-' || state.entry.includes('e') ? '0' : shortened;
    }
    if (key === 'MR' && state.memory !== null) { store(state.memory); state.waiting = false; }
    if (key === 'MS') state.memory = value;
    if (key === 'M+' || key === 'M-') {
      const next = (state.memory ?? 0) + value * (key === 'M+' ? 1 : -1);
      if (Number.isFinite(next)) state.memory = next;
    }
  }

  function calculator(host, api) {
    const t = pick(api);
    const labels = {
      view:t('查看(V)','View (V)','보기(V)'), edit:t('编辑(E)','Edit (E)','편집(E)'), help:t('帮助(H)','Help (H)','도움말(H)'),
      standard:t('标准型','Standard','표준'), scientific:t('科学型','Scientific','공학용'), history:t('历史记录','History','기록'),
      clearHistory:t('清除历史记录','Clear history','기록 지우기'), copy:t('复制','Copy','복사'), paste:t('粘贴数字','Paste number','숫자 붙여넣기'),
      apply:t('应用','Apply','적용'), close:t('关闭','Close','닫기'), result:t('计算结果','Result','결과'),
      error:t('无法计算','Invalid input','계산할 수 없음'), invalid:t('请输入一个有限数字','Enter a finite number','유한한 숫자를 입력하세요'),
      copied:t('已复制','Copied','복사됨'), manual:t('请按 Ctrl+C 复制所选结果','Press Ctrl+C to copy the selected result','선택한 결과를 복사하려면 Ctrl+C를 누르세요'),
      empty:t('暂无记录','No calculations yet','계산 기록이 없습니다'),
      tip:t('可使用数字键和运算符。Enter 等于，Esc 清除。三角函数使用角度。','Use number and operator keys. Enter evaluates and Esc clears. Trigonometry uses degrees.','숫자 키와 연산자 키를 사용할 수 있습니다. Enter로 계산하고 Esc로 지웁니다. 삼각 함수는 도 단위를 사용합니다.')
    };
    const state = local(api).calculator ||= freshCalc();
    const keyName = {
      back:['⟵',t('退格','Backspace','백스페이스')], C:['C',t('清除','Clear','지우기')], CE:['CE',t('清除当前输入','Clear entry','현재 입력 지우기')],
      sign:['±',t('改变符号','Change sign','부호 변경')], sqrt:['√',t('平方根','Square root','제곱근')], inv:['1/x',t('倒数','Reciprocal','역수')],
      MC:['MC',t('清除存储','Clear memory','메모리 지우기')], MR:['MR',t('读出存储','Recall memory','메모리 불러오기')],
      MS:['MS',t('存储当前值','Store in memory','메모리에 저장')], 'M+':['M+',t('加到存储值','Add to memory','메모리에 더하기')], 'M-':['M−',t('从存储值减去','Subtract from memory','메모리에서 빼기')],
      square:['x²',t('平方','Square','제곱')], pow:['xʸ',t('乘方','Power','거듭제곱')], pi:['π',t('圆周率','Pi','원주율')]
    };
    const key = value => {
      const [label,title] = keyName[value] || [signs[value] || value,value];
      const extra = value === '=' ? 'class="sva-equals"' : value === '0' ? 'class="sva-zero"' : '';
      return button('key:'+value,label,title,`${extra} aria-label="${escape(title)}"`);
    };
    host.innerHTML = `<div class="sva-calc-menu" aria-label="${labels.view}">${button('menu:view',labels.view,labels.view,'aria-expanded="false"')}${button('menu:edit',labels.edit,labels.edit,'aria-expanded="false"')}${button('menu:help',labels.help,labels.help,'aria-expanded="false"')}</div>
      <div class="sva-calc-dropdown" hidden></div><div class="sva-calc-inner">
      <div class="sva-calc-screen"><div class="sva-calc-equation"></div><span class="sva-calc-memory" hidden>M</span><output aria-live="polite" aria-label="${labels.result}"></output></div>
      <div class="sva-calc-science" hidden>${['sin','cos','tan','log','pi','square','pow'].map(key).join('')}</div>
      <div class="sva-calc-keys">${['MC','MR','MS','M+','M-','back','CE','C','sign','sqrt','7','8','9','/','%','4','5','6','*','inv','1','2','3','-','=','0','.','+'].map(key).join('')}</div>
      <section class="sva-calc-panel" hidden></section><span class="sva-calc-status" role="status"></span></div>`;
    const windowElement = host.closest('.rw-win') || host;
    const display = host.querySelector('output');
    const equation = host.querySelector('.sva-calc-equation');
    const memory = host.querySelector('.sva-calc-memory');
    const science = host.querySelector('.sva-calc-science');
    const dropdown = host.querySelector('.sva-calc-dropdown');
    const panel = host.querySelector('.sva-calc-panel');
    const status = host.querySelector('.sva-calc-status');
    let openMenu = '';
    let openPanel = '';
    function render() {
      display.textContent = state.error ? labels.error : state.entry;
      display.classList.toggle('sva-calc-small',display.textContent.length > 12);
      equation.textContent = state.expression;
      memory.hidden = state.memory === null;
      science.hidden = !state.scientific;
      host.querySelector('[data-action="key:MR"]').disabled = state.memory === null;
      host.querySelector('[data-action="key:MC"]').disabled = state.memory === null;
    }
    function menu(name = '') {
      openMenu = name === openMenu ? '' : name;
      dropdown.hidden = !openMenu;
      host.querySelectorAll('.sva-calc-menu button').forEach(el => el.setAttribute('aria-expanded',String(el.dataset.action === 'menu:'+openMenu)));
      dropdown.innerHTML = {
        view:button('mode:standard',`${state.scientific?'○':'●'}  ${labels.standard}`)+button('mode:science',`${state.scientific?'●':'○'}  ${labels.scientific}`)+button('history',labels.history),
        edit:button('copy',labels.copy)+button('paste',labels.paste), help:button('help',labels.help)
      }[openMenu] || '';
    }
    function showPanel(name = '') {
      openPanel = name;
      panel.hidden = !name;
      const close = button('close','×',labels.close,'class="sva-panel-close"');
      panel.innerHTML = name === 'history' ? `<header><strong>${labels.history}</strong>${close}</header>${state.history.length ? '<ul>'+state.history.map(([formula,result],i) => '<li>'+button('history:'+i,formula+' '+result)+'</li>').join('')+'</ul>'+button('clear-history',labels.clearHistory) : `<p>${labels.empty}</p>`}`
        : name === 'paste' ? `<header><strong>${labels.paste}</strong>${close}</header><form><input aria-label="${labels.paste}" type="text" autocomplete="off" inputmode="decimal"><button type="submit">${labels.apply}</button></form>`
        : name === 'help' ? `<header><strong>${labels.help}</strong>${close}</header><p>${labels.tip}</p>` : '';
      if (name === 'paste') {
        const form = panel.querySelector('form');
        const input = form.querySelector('input');
        form.onsubmit = event => {
          event.preventDefault();
          const number = Number(input.value.trim().replace(',','.'));
          if (!input.value.trim() || !Number.isFinite(number)) { status.textContent = labels.invalid; return; }
          state.entry = precise(number); state.error = ''; state.waiting = false;
          showPanel(); render(); focusKey();
        };
        input.focus();
      } else if (name) panel.querySelector('button').focus({preventScroll:true});
    }
    const focusKey = () => host.querySelector('[data-action="key:0"]').focus({preventScroll:true});
    function press(value) {
      calcPress(state,value);
      if (openPanel === 'history') showPanel('history');
      status.textContent = '';
      render();
    }
    onClick(host, async (name, control) => {
      if (name.startsWith('menu:')) { menu(name.slice(5)); return; }
      const dropdownAction = dropdown.contains(control);
      const opener = openMenu && host.querySelector(`[data-action="menu:${openMenu}"]`);
      menu();
      if (name.startsWith('key:')) press(name.slice(4));
      if (name.startsWith('mode:')) { state.scientific = name === 'mode:science'; render(); opener?.focus(); }
      if (name === 'help' || name === 'history' || name === 'paste') showPanel(name);
      if (name === 'close') { showPanel(); focusKey(); }
      if (name === 'clear-history') { state.history = []; showPanel('history'); }
      if (name.startsWith('history:')) {
        const result = state.history[Number(name.slice(8))];
        if (!result) return;
        calcPress(state,'C');
        state.entry = result[1]; state.waiting = true;
        showPanel(); render(); focusKey();
      }
      if (name === 'copy') {
        const input = document.createElement('input');
        input.value = state.entry;
        input.readOnly = true;
        input.className = 'sva-calc-copy';
        input.setAttribute('aria-label',labels.result);
        host.append(input);
        if (await copy(state.entry,input)) { input.remove(); status.textContent = labels.copied; if (dropdownAction) opener?.focus(); }
        else { input.onblur = () => input.remove(); status.textContent = labels.manual; }
      }
    });
    const typing = event => {
      if (event.target.closest('input,textarea,select,[contenteditable]') || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Enter' && event.target.closest('button')) return;
      if (event.key === 'Escape' && (openMenu || openPanel)) {
        menu(); showPanel(); focusKey(); event.preventDefault(); event.stopPropagation(); return;
      }
      const value = {Enter:'=',Escape:'C',Delete:'CE',Backspace:'back',',':'.'}[event.key] || event.key;
      if (!/^[\d.+*/%=-]$/.test(value) && !['C','CE','back'].includes(value)) return;
      event.preventDefault();
      event.stopPropagation();
      press(value);
    };
    windowElement.addEventListener('keydown',typing);
    render();
    return () => windowElement.removeEventListener('keydown',typing);
  }

  function visible(windowElement) {
    return !windowElement || (windowElement.isConnected && !windowElement.inert && !windowElement.hidden && !windowElement.closest('[inert], [hidden]'));
  }

  function captions(host, api) {
    const t = pick(api);
    const labels = {
      title:t('实时字幕','Live captions','실시간 자막'), setup:t('字幕设置','Caption settings','자막 설정'),
      source:t('字幕来源','Caption source','자막 원본'), events:t('桌面操作','Desktop activity','데스크톱 활동'),
      manual:t('手动输入','Manual input','직접 입력'), large:t('大号字幕','Large text','큰 글자'),
      contrast:t('高对比度','High contrast','고대비'), start:t('继续','Resume','계속'), pause:t('暂停','Pause','일시 중지'),
      clear:t('清空','Clear','지우기'), description:t('将当前网页桌面的操作显示为字幕。也可以添加自己的文字。','Caption activity in this web desktop or add your own lines.','이 웹 데스크톱의 작업을 자막으로 표시하거나 문장을 직접 추가할 수 있습니다.'),
      input:t('输入一行字幕','Enter a caption line','자막 한 줄 입력'), add:t('添加','Add','추가'),
      waiting:t('等待桌面操作…','Waiting for desktop activity…','데스크톱 작업 대기 중…'),
      waitingManual:t('等待输入字幕…','Waiting for a caption…','자막 입력 대기 중…'),
      paused:t('字幕已暂停','Captions paused','자막 일시 중지됨')
    };
    const state = local(api).captions ||= {mode:'events', paused:false, large:false, contrast:false, lines:[], draft:''};
    host.innerHTML = `<header class="sva-caption-toolbar"><strong>${labels.title}</strong>${button('pause',state.paused?labels.start:labels.pause)}${button('settings','⚙',labels.setup,'aria-expanded="false"')}</header>
      <p class="sva-caption-description">${labels.description}</p><div class="sva-caption-display" aria-live="polite" aria-atomic="true"></div>
      <div class="sva-caption-options" hidden><label>${labels.source}<select data-source>${option('events',labels.events)}${option('manual',labels.manual)}</select></label><label><input data-large type="checkbox">${labels.large}</label><label><input data-contrast type="checkbox">${labels.contrast}</label>${button('clear',labels.clear)}</div>
      <form class="sva-caption-input"><input aria-label="${labels.input}" placeholder="${labels.input}" maxlength="180" autocomplete="off"><button type="submit">${labels.add}</button></form>`;
    const display = host.querySelector('.sva-caption-display');
    const pane = host.querySelector('.sva-caption-options');
    const form = host.querySelector('form');
    const draft = form.querySelector('input');
    const source = host.querySelector('[data-source]');
    const events = Array.isArray(api.events) ? api.events : [];
    let lastEvent = events.at(-1);
    const windowElement = host.closest('.rw-win');
    source.value = state.mode;
    draft.value = state.draft;
    host.querySelector('[data-large]').checked = state.large;
    host.querySelector('[data-contrast]').checked = state.contrast;
    let rendered = '';
    function draw() {
      const lines = state.lines.filter(line => line.source === state.mode).slice(-2);
      const current = state.paused ? labels.paused : !lines.length ? (state.mode === 'events' ? labels.waiting : labels.waitingManual) : '';
      const next = current ? `<p class="sva-caption-empty">${escape(current)}</p>` : lines.map(line => `<p>${escape(line.text)}</p>`).join('');
      if (next !== rendered) { display.innerHTML = next; rendered = next; }
      display.classList.toggle('sva-caption-large',state.large);
      display.classList.toggle('sva-caption-contrast',state.contrast);
    }
    function push(items, sourceId) {
      state.lines.push(...items.map(text => ({source:sourceId,text})));
      state.lines = state.lines.slice(-30);
      if (visible(windowElement)) draw();
    }
    function poll() {
      const latest = events.at(-1);
      if (latest === lastEvent) { if (visible(windowElement)) draw(); return; }
      const previous = events.lastIndexOf(lastEvent);
      const pending = events.slice(previous < 0 ? -3 : previous + 1);
      lastEvent = latest;
      if (state.paused || state.mode !== 'events') return;
      push(pending.map(event => String(event?.text || '').trim()).filter(Boolean), 'events');
    }
    draft.oninput = () => { state.draft = draft.value; };
    form.onsubmit = event => {
      event.preventDefault();
      const value = draft.value.trim();
      if (!value) return;
      state.mode = source.value = 'manual';
      state.paused = false;
      host.querySelector('[data-action="pause"]').textContent = labels.pause;
      push([value],'manual');
      state.draft = draft.value = '';
    };
    source.onchange = () => { state.mode = source.value; lastEvent = events.at(-1); draw(); };
    host.querySelector('[data-large]').onchange = event => { state.large = event.target.checked; draw(); };
    host.querySelector('[data-contrast]').onchange = event => { state.contrast = event.target.checked; draw(); };
    onClick(host,(action,control) => {
      if (action === 'pause') {
        state.paused = !state.paused;
        lastEvent = events.at(-1);
        control.textContent = state.paused ? labels.start : labels.pause;
      }
      if (action === 'settings') { pane.hidden = !pane.hidden; control.setAttribute('aria-expanded',String(!pane.hidden)); }
      if (action === 'clear') state.lines = state.lines.filter(line => line.source !== state.mode);
      draw();
    });
    draw();
    const timer = setInterval(poll,450);
    return () => clearInterval(timer);
  }

  const focusSelector = 'button, [role="button"], a[href], input, textarea, select, [contenteditable], [role="menuitem"], [role="tab"]';
  const readable = target => target?.closest(focusSelector);
  const words = element => {
    const byId = element.getAttribute('aria-labelledby')?.split(/\s+/).map(id => document.getElementById(id)?.textContent || '').join(' ');
    const label = element.getAttribute('aria-label') || byId || element.labels?.[0]?.textContent || element.title;
    const text = !element.matches('input,textarea,[contenteditable]') && element.tagName !== 'SELECT' ? element.textContent : element.getAttribute('placeholder');
    return (label || text || '').replace(/\s+/g,' ').trim().slice(0,110);
  };
  function desktopControls(api, matches = focusSelector) {
    return [...api.root.querySelectorAll(matches)].filter(el => {
      return !el.disabled && !el.closest('.sv-access, [aria-hidden="true"], [inert], [hidden]') && el.getClientRects().length > 0 && words(el);
    });
  }

  function narrator(host, api) {
    const t = pick(api);
    const labels = {
      title:t('讲述人主页','Narrator Home','내레이터 홈'), overview:t('讲述人可读出当前网页桌面的控件和窗口。','Narrator reads controls and windows in this web desktop.','내레이터가 이 웹 데스크톱의 컨트롤과 창을 읽습니다.'),
      track:t('跟随键盘焦点','Follow keyboard focus','키보드 포커스 따르기'), prev:t('上一个项目','Previous item','이전 항목'), next:t('下一个项目','Next item','다음 항목'),
      read:t('朗读当前项目','Read current item','현재 항목 읽기'), stop:t('停止语音','Stop speaking','음성 중지'),
      visual:t('正在阅读','Reading','읽는 중'), empty:t('聚焦一个桌面控件，或选择“下一个项目”。','Focus a desktop control or choose Next item.','데스크톱 컨트롤에 포커스를 두거나 다음 항목을 선택하세요.'),
      voices:t('语音','Voice','음성'), useVoice:t('使用本机语音','Use on-device voice','기기 내 음성 사용'), noVoice:t('当前没有可用的本机语音。','No on-device voice is available.','사용할 수 있는 기기 내 음성이 없습니다.'),
      language:t('当前语音','Current voice','현재 음성'), speed:t('语速','Speaking rate','읽는 속도'),
      roleButton:t('按钮','button','단추'), roleBox:t('输入框','text field','입력란'), roleLink:t('链接','link','링크'),
      roleCheck:t('复选框','checkbox','확인란'), roleSelect:t('下拉列表','list','목록'), roleTab:t('选项卡','tab','탭'),
      on:t('已选中','checked','선택됨'), off:t('未选中','not checked','선택 안 됨'),
      readText:t('朗读指定文字','Read entered text','입력한 텍스트 읽기'), enter:t('输入指定文字','Enter text to read','읽을 텍스트 입력')
    };
    const state = local(api).narrator ||= {follow:true, speech:false, rate:1, draft:''};
    host.innerHTML = `<header class="sva-utility-header"><span class="sva-utility-icon" aria-hidden="true">${api.icon?.('narrator') || '◉'}</span><div><h2>${labels.title}</h2><p>${labels.overview}</p></div></header>
      <div class="sva-narrator-card"><label class="sva-switch-label"><input type="checkbox" role="switch" data-follow>${labels.track}</label>
      <div class="sva-narrator-region"><small>${labels.visual}</small><p data-reading aria-live="polite"></p></div>
      <div class="sva-action-row">${button('previous','‹ '+labels.prev,labels.prev)}${button('next',labels.next+' ›',labels.next)}${button('read',labels.read)}</div></div>
      <div class="sva-utility-card"><strong>${labels.voices}</strong><label class="sva-switch-label"><input type="checkbox" role="switch" data-voice>${labels.useVoice}</label><output data-voice-status></output><label class="sva-rate">${labels.speed}<input type="range" min="0.6" max="1.6" step="0.1" data-rate><output data-rate-label></output></label>${button('stop',labels.stop)}</div>
      <form class="sva-narrator-form"><input maxlength="300" aria-label="${labels.enter}" placeholder="${labels.enter}"><button type="submit">${labels.readText}</button></form>`;
    const reading = host.querySelector('[data-reading]');
    const voiceStatus = host.querySelector('[data-voice-status]');
    const voiceToggle = host.querySelector('[data-voice]');
    const follow = host.querySelector('[data-follow]');
    const rate = host.querySelector('[data-rate]');
    const rateLabel = host.querySelector('[data-rate-label]');
    const form = host.querySelector('form');
    const entry = form.querySelector('input');
    const speech = window.speechSynthesis;
    const language = {zh:'zh',en:'en',ko:'ko'}[api.lang] || 'zh';
    let active = null;
    let spoken = null;
    let phrase = '';
    let voice;
    function updateVoice() {
      voice = speech?.getVoices().find(item => item.localService === true && item.lang.toLowerCase().startsWith(language));
      voiceToggle.disabled = !voice;
      voiceToggle.checked = Boolean(voice && state.speech);
      voiceStatus.textContent = voice ? `${labels.language} · ${voice.name}` : labels.noVoice;
    }
    function stop() {
      if (spoken) { speech.cancel(); spoken = null; }
    }
    function say(line) {
      phrase = line;
      reading.textContent = phrase || labels.empty;
      if (!voice || !state.speech || voice.localService !== true || !window.SpeechSynthesisUtterance || !line) return;
      stop();
      const utterance = new SpeechSynthesisUtterance(line);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = state.rate;
      utterance.onend = utterance.onerror = () => { if (spoken === utterance) spoken = null; };
      spoken = utterance;
      speech.speak(utterance);
    }
    function describe(element) {
      const text = words(element);
      if (!text) return;
      let role = labels.roleButton;
      if (element.matches('a')) role = labels.roleLink;
      if (element.matches('input[type="checkbox"], [role="checkbox"]')) role = `${labels.roleCheck}, ${element.checked || element.getAttribute('aria-checked') === 'true' ? labels.on : labels.off}`;
      else if (element.matches('input, textarea, [contenteditable]')) role = labels.roleBox;
      else if (element.matches('select')) role = labels.roleSelect;
      else if (element.getAttribute('role') === 'tab') role = labels.roleTab;
      active = element;
      say(`${text}, ${role}`);
    }
    const track = ({target}) => {
      const element = readable(target);
      if (state.follow && element && !element.closest('.sv-access,[aria-hidden="true"],[inert]') && visible(host.closest('.rw-win'))) describe(element);
    };
    api.root.addEventListener('focusin',track);
    speech?.addEventListener('voiceschanged',updateVoice);
    follow.checked = state.follow;
    follow.onchange = () => { state.follow = follow.checked; };
    voiceToggle.onchange = () => { state.speech = voiceToggle.checked && voice?.localService === true; if (!state.speech) stop(); };
    rate.value = state.rate;
    rateLabel.value = `${state.rate.toFixed(1)}×`;
    rate.oninput = () => { state.rate = Number(rate.value); rateLabel.value = `${state.rate.toFixed(1)}×`; };
    entry.value = state.draft;
    entry.oninput = () => { state.draft = entry.value; };
    form.onsubmit = event => { event.preventDefault(); say(entry.value.trim()); };
    onClick(host,action => {
      if (action === 'stop') { stop(); return; }
      if (action === 'read') { say(phrase); return; }
      const controls = desktopControls(api);
      if (!controls.length) { say(''); return; }
      const index = controls.indexOf(active);
      const next = action === 'previous' ? (index > 0 ? index - 1 : controls.length - 1) : (index + 1) % controls.length;
      describe(controls[next]);
    });
    updateVoice();
    say('');
    return () => {
      stop();
      api.root.removeEventListener('focusin',track);
      speech?.removeEventListener('voiceschanged',updateVoice);
    };
  }

  const zoomStyles = /(?:^|\/)(?:os|wm|arke|svshell|svtools|svpanel|svicons|svstart|svtray|svbar|svsnap|svcontext|svpaint|svargus|svaccess)\.css$/i;
  const unsafeStyle = /url\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)/gi;

  function magnifiedStyles() {
    const css = [];
    for (const sheet of document.styleSheets) {
      const path = sheet.href?.split(/[?#]/)[0];
      if (!path || !zoomStyles.test(path)) continue;
      try {
        for (const rule of sheet.cssRules) {
          if (rule.type === 1 || rule.type === 4 || rule.type === 12) css.push(rule.cssText.replace(unsafeStyle,'none'));
        }
      } catch { /* A stylesheet that cannot be read has no effect inside the isolated lens. */ }
    }
    return css.join('\n');
  }

  function magnifiedCopy(source, owner) {
    const detached = document.createElement('template').content.ownerDocument;
    const clone = detached.importNode(source,true);
    const originals = source.querySelectorAll('*');
    const copies = clone.querySelectorAll('*');
    for (const [index, element] of copies.entries()) {
      const original = originals[index];
      if (element.classList.contains('rw-win') && (original === owner || original.inert)) { element.remove(); continue; }
      if (!clone.contains(element)) continue;
      if (element.matches('script,style,link,meta,iframe,frame,object,embed,base,video,audio,source,picture,portal,svg foreignObject,svg animate,svg set')) { element.remove(); continue; }
      if (element.matches('img')) {
        if (!original.complete || !original.naturalWidth) { element.remove(); continue; }
        const poster = document.createElement('canvas');
        poster.className = element.className;
        poster.width = Math.max(1,original.offsetWidth);
        poster.height = Math.max(1,original.offsetHeight);
        poster.style.cssText = element.style.cssText.replace(unsafeStyle,'none');
        try { poster.getContext('2d')?.drawImage(original,0,0,poster.width,poster.height); } catch { /* Image became unavailable. */ }
        element.replaceWith(poster);
        continue;
      }
      if (element.matches('canvas')) {
        try { element.getContext('2d')?.drawImage(original,0,0); } catch { /* A canvas context is unavailable. */ }
      }
      if (element.matches('input,textarea,select')) {
        if (element.type === 'password') { element.value = ''; element.removeAttribute('value'); }
        else element.value = original.value;
        if ('checked' in original) element.checked = original.checked;
      }
      for (const attr of [...element.attributes]) {
        const {name,value} = attr;
        if (name === 'style') { element.setAttribute(name,value.replace(unsafeStyle,'none')); continue; }
        if (/^(?:href|xlink:href)$/.test(name) && value.startsWith('#') && !element.matches('a')) continue;
        if (/^on/i.test(name) || /^(?:href|xlink:href|src|srcset|poster|ping|action|formaction|background|data|autofocus|autoplay|popover|popovertarget)$/i.test(name)) element.removeAttribute(name);
      }
    }
    clone.setAttribute('aria-hidden','true');
    clone.inert = true;
    return clone;
  }

  function magnifier(host, api) {
    const t = pick(api);
    const labels = {
      title:t('放大镜','Magnifier','돋보기'), in:t('放大','Zoom in','확대'), out:t('缩小','Zoom out','축소'), reset:t('重置','Reset','초기화'),
      follow:t('跟随指针','Follow pointer','포인터 따라가기'), fixed:t('固定位置','Lock position','위치 고정'),
      move:t('移动查看区域','Pan the viewing area','확대 영역 이동'), view:t('视图','View','보기'), lens:t('镜头','Lens','렌즈'), dock:t('停靠','Docked','고정'),
      hint:t('移动指针或用方向键查看网页桌面。','Move the pointer or use the arrow keys to explore the web desktop.','포인터나 화살표 키로 웹 데스크톱을 살펴보세요.'),
      area:t('桌面放大预览','Magnified desktop preview','데스크톱 확대 미리 보기'),
      missing:t('当前没有可放大的网页桌面。','No web desktop is available to magnify.','확대할 웹 데스크톱을 찾을 수 없습니다.')
    };
    const state = local(api).magnifier ||= {zoom:2, follow:true, mode:'lens', x:0.5, y:0.42};
    host.innerHTML = `<div class="sva-magnifier-bar"><div class="sva-zoom-controls">${button('out','−',labels.out)}<output aria-label="${labels.title}"></output>${button('in','+',labels.in)}${button('reset','↺',labels.reset)}</div><label>${labels.view}<select data-mode>${option('lens',labels.lens)}${option('dock',labels.dock)}</select></label>${button('follow',state.follow?labels.follow:labels.fixed,labels.follow,'aria-pressed="true"')}</div>
      <div class="sva-lens" tabindex="0" role="img" aria-label="${labels.area}"><div class="sva-lens-shadow"></div><span class="sva-lens-cross" aria-hidden="true"></span><span class="sva-lens-missing" hidden>${labels.missing}</span></div>
      <div class="sva-magnifier-footer"><span>${labels.hint}</span><div aria-label="${labels.move}">${button('left','←',labels.move)}${button('up','↑',labels.move)}${button('down','↓',labels.move)}${button('right','→',labels.move)}</div></div>`;
    const lens = host.querySelector('.sva-lens');
    const owner = host.closest('.rw-win');
    const viewport = api.root.querySelector('.rw-os-viewport');
    if (!viewport) { host.querySelector('.sva-lens-missing').hidden = false; return; }
    const control = host.querySelector('[data-mode]');
    const follow = host.querySelector('[data-action="follow"]');
    const level = host.querySelector('output');
    const shadow = host.querySelector('.sva-lens-shadow').attachShadow({mode:'open'});
    const sheet = document.createElement('style');
    sheet.textContent = magnifiedStyles() + '\n.sva-lens-scene{position:absolute!important;inset:auto!important;left:0!important;top:0!important;margin:0!important;padding:0!important;transform-origin:left top!important;overflow:visible!important;min-width:0!important;min-height:0!important;max-width:none!important;pointer-events:none!important}.sva-lens-scene>.rw-os-viewport{position:relative!important;inset:auto!important;margin:0!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;border:0!important}.sva-lens-scene *, .sva-lens-scene *::before, .sva-lens-scene *::after {animation:none!important;transition:none!important}';
    const scene = document.createElement('div');
    scene.className = `sva-lens-scene ${api.root.className}`;
    scene.setAttribute('aria-hidden','true');
    scene.inert = true;
    const frameRoot = document.createElement('div');
    frameRoot.id = 'os-mount';
    frameRoot.append(scene);
    shadow.append(sheet,frameRoot);
    const clamp = (n,min,max) => Math.min(max,Math.max(min,n));
    let frame = 0;
    function position() {
      frame = 0;
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      const zoom = state.zoom;
      if (!width || !height || !lens.clientWidth || !lens.clientHeight) return;
      const left = clamp(state.x*width*zoom-lens.clientWidth/2,0,Math.max(0,width*zoom-lens.clientWidth));
      const top = clamp(state.y*height*zoom-lens.clientHeight/2,0,Math.max(0,height*zoom-lens.clientHeight));
      scene.style.width = `${width}px`;
      scene.style.height = `${height}px`;
      scene.style.transform = `translate(${-left}px,${-top}px) scale(${zoom})`;
    }
    const queue = () => { if (!frame) frame = requestAnimationFrame(position); };
    function refresh() {
      if (!visible(owner) || !lens.clientWidth) return;
      scene.className = `sva-lens-scene ${api.root.className}`;
      scene.replaceChildren(magnifiedCopy(viewport,owner));
      queue();
    }
    function sync() {
      level.value = `${Math.round(state.zoom * 100)}%`;
      follow.setAttribute('aria-pressed',String(state.follow));
      follow.textContent = state.follow ? labels.follow : labels.fixed;
      lens.classList.toggle('sva-lens-docked',state.mode === 'dock');
      control.value = state.mode;
      host.querySelector('[data-action="out"]').disabled = state.zoom <= 1;
      host.querySelector('[data-action="in"]').disabled = state.zoom >= 6;
      queue();
    }
    function pan(x,y) {
      state.follow = false;
      state.x = clamp(state.x+x/Math.max(1,viewport.clientWidth),0,1);
      state.y = clamp(state.y+y/Math.max(1,viewport.clientHeight),0,1);
      sync();
    }
    function pointer(event) {
      if (!state.follow || host.contains(event.target) || !visible(owner)) return;
      const bounds = viewport.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      state.x = clamp((event.clientX-bounds.left)/bounds.width,0,1);
      state.y = clamp((event.clientY-bounds.top)/bounds.height,0,1);
      queue();
    }
    control.onchange = () => { state.mode = control.value; sync(); };
    onClick(host, action => {
      const direction = {left:[-42,0],right:[42,0],up:[0,-42],down:[0,42]}[action];
      if (direction) { pan(...direction); return; }
      if (action === 'in') state.zoom = clamp(state.zoom+0.25,1,6);
      if (action === 'out') state.zoom = clamp(state.zoom-0.25,1,6);
      if (action === 'reset') { state.zoom = 2; state.x = 0.5; state.y = 0.42; }
      if (action === 'follow') state.follow = !state.follow;
      sync();
    });
    lens.onkeydown = event => {
      const direction = {ArrowLeft:[-42,0],ArrowRight:[42,0],ArrowUp:[0,-42],ArrowDown:[0,42]}[event.key];
      if (!direction && !['+','=','-'].includes(event.key)) return;
      event.stopPropagation();
      event.preventDefault();
      if (direction) pan(...direction);
      else { state.zoom = clamp(state.zoom+(event.key === '-' ? -0.25 : 0.25),1,6); sync(); }
    };
    api.root.addEventListener('pointermove',pointer,{passive:true});
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(queue) : null;
    resize?.observe(lens);
    resize?.observe(viewport);
    sync();
    refresh();
    const cycle = setInterval(refresh,600);
    return () => {
      api.root.removeEventListener('pointermove',pointer);
      resize?.disconnect();
      clearInterval(cycle);
      cancelAnimationFrame(frame);
    };
  }

  const voiceApps = {
    notepad3:['notepad','记事本','메모장'], arke:['explorer','file explorer','文件资源管理器','파일 탐색기'],
    settings:['settings','设置','설정'], calculator:['calculator','calc','计算器','계산기'],
    paint:['paint','画图','그림판'], osk:['keyboard','on-screen keyboard','屏幕键盘','화상 키보드'],
    tabtip:['touch keyboard','tabtip','触摸键盘','터치 키보드'], captions:['live captions','实时字幕','실시간 자막','실시간 캡션'],
    magnifier:['magnifier','放大镜','돋보기'], narrator:['narrator','讲述人','내레이터'],
    charmap:['character map','charmap','字符映射表','문자표'], control:['control panel','控制面板','제어판']
  };
  const normalize = value => value.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
  function voiceCommand(input) {
    const value = input.trim();
    if (/^(show numbers|显示编号|번호 표시)$/i.test(value)) return ['numbers'];
    if (/^(hide numbers|隐藏编号|번호 숨기기)$/i.test(value)) return ['hide'];
    if (/^(help|帮助|도움말)$/i.test(value)) return ['help'];
    const patterns = {
      open:/^(?:open\s+|打开\s*|열기\s+)(.+)$/i,
      click:/^(?:click\s+|点击\s*|클릭\s+)(.+)$/i,
      type:/^(?:type\s+|键入\s*|입력\s+)(.+)$/i
    };
    for (const [action,pattern] of Object.entries(patterns)) {
      const match = value.match(pattern);
      if (match) return [action,match[1]];
    }
    if (/^(scroll up|向上滚动|위로 스크롤)$/i.test(value)) return ['scroll',-1];
    if (/^(scroll down|向下滚动|아래로 스크롤)$/i.test(value)) return ['scroll',1];
    return ['unknown'];
  }

  function voiceAccess(host, api) {
    const t = pick(api);
    const labels = {
      title:t('语音访问','Voice access','음성 액세스'), local:t('本地指令','Local commands','로컬 명령'),
      description:t('在这里键入指令来控制网页桌面。','Type a command to control this web desktop.','명령을 입력하여 이 웹 데스크톱을 제어합니다.'),
      guide:t('命令指南','Command guide','명령 가이드'), run:t('执行','Run','실행'),
      command:t('输入指令','Enter a command','명령 입력'), ready:t('准备就绪','Ready','준비됨'),
      opened:t('已打开','Opened','열림'), clicked:t('已点击','Clicked','클릭함'), typed:t('已输入到','Entered into','입력 위치'),
      scrolled:t('已滚动窗口','Scrolled the window','창을 스크롤함'), shown:t('已显示可用编号','Available numbers shown','사용할 수 있는 번호를 표시함'),
      hidden:t('已隐藏编号','Numbers hidden','번호 숨김'), ambiguous:t('有多个匹配项，请使用编号。','More than one match. Use a number.','일치하는 항목이 여러 개입니다. 번호를 사용하세요.'),
      unknown:t('未识别此命令，请查看命令指南。','Command not recognized. See the command guide.','명령을 인식하지 못했습니다. 명령 가이드를 확인하세요.'),
      noApp:t('找不到该应用。','Application not found.','앱을 찾을 수 없습니다.'),
      noButton:t('找不到该控件。','Control not found.','컨트롤을 찾을 수 없습니다.'),
      noField:t('请先在另一个窗口聚焦可编辑字段。','Focus an editable field in another window first.','먼저 다른 창의 편집 필드에 포커스를 두세요.'),
      noScroll:t('找不到可以滚动的窗口。','No scrollable window found.','스크롤 가능한 창을 찾을 수 없습니다.'),
      noTargets:t('暂时没有可用控件。','No controls are available here.','여기에는 사용할 수 있는 컨트롤이 없습니다.'),
      samples:[t('打开 记事本','Open Notepad','열기 메모장'),t('显示编号','Show numbers','번호 표시'),t('点击 1','Click 1','클릭 1'),
        t('键入 你好','Type hello','입력 안녕하세요'),t('向下滚动','Scroll down','아래로 스크롤')]
    };
    const state = local(api).voiceaccess ||= {draft:'', guide:false};
    host.innerHTML = `<header class="sva-voice-bar"><span class="sva-voice-symbol" aria-hidden="true">◉</span><div><strong>${labels.title}</strong><small>${labels.local}</small></div>${button('guide','?',labels.guide,'aria-expanded="false"')}</header>
      <div class="sva-voice-content"><p>${labels.description}</p><form><input aria-label="${labels.command}" placeholder="${labels.samples[0]}" autocomplete="off" maxlength="300" spellcheck="false"><button type="submit">${labels.run}</button></form>
      <div class="sva-voice-status" role="status"></div><div class="sva-voice-guide" hidden><strong>${labels.guide}</strong><div>${labels.samples.map((sample,i) => button('sample:'+i,sample)).join('')}</div></div>
      <ol class="sva-voice-targets" hidden></ol></div>`;
    const editor = trackEditor(api,host);
    const input = host.querySelector('input');
    const status = host.querySelector('[role="status"]');
    const guide = host.querySelector('.sva-voice-guide');
    const guideButton = host.querySelector('[data-action="guide"]');
    const targets = host.querySelector('.sva-voice-targets');
    const owner = host.closest('.rw-win');
    let numbered = [];
    const tell = message => { status.textContent = message; };
    const controls = () => desktopControls(api,'.rw-desktop-icons button, .rw-windows-layer .rw-win button').filter(el => {
      const winId = el.closest('.rw-win')?.dataset.appId;
      return (!winId || ['notepad','notepad3','arke','settings','arch','info','control','features','devices','devmgr','registry'].includes(winId)) && !el.matches('[data-wc], [data-href], [data-url], [formtarget]');
    });
    function showGuide() {
      guide.hidden = !state.guide;
      guideButton.setAttribute('aria-expanded',String(state.guide));
    }
    function numbers(list = controls()) {
      numbered = list.slice(0,28);
      targets.hidden = !numbered.length;
      targets.innerHTML = numbered.map((el,i) => `<li>${button('control:'+i,words(el))}</li>`).join('');
    }
    function clickControl(el) {
      if (!el || !controls().includes(el)) { tell(labels.noButton); return; }
      const label = words(el);
      el.click();
      tell(`${labels.clicked} · ${label}`);
    }
    function scroll(direction) {
      const windows = [...api.root.querySelectorAll('.rw-windows-layer > .rw-win')]
        .filter(win => win !== owner && visible(win)).sort((a,b) => Number(b.style.zIndex)-Number(a.style.zIndex));
      for (const win of windows) {
        const panes = [...win.querySelectorAll('.rw-win-body, .rw-win-body div, .rw-win-body section, .rw-win-body textarea')];
        const pane = panes.find(el => el.scrollHeight > el.clientHeight + 3 && el.clientHeight > 30 && /auto|scroll/.test(getComputedStyle(el).overflowY));
        if (pane) { pane.scrollBy({top:direction*190,behavior:'auto'}); tell(labels.scrolled); return; }
      }
      tell(labels.noScroll);
    }
    function run() {
      const [action,value] = voiceCommand(input.value);
      if (action === 'open') {
        const key = normalize(value);
        const app = Object.keys(voiceApps).find(id => [id,api.name?.(id),...voiceApps[id]].filter(Boolean).some(name => normalize(name) === key));
        if (!app || !api.open(app)) tell(labels.noApp);
        else tell(`${labels.opened} · ${api.name?.(app) || app}`);
      } else if (action === 'click') {
        if (/^\d{1,2}$/.test(value)) { clickControl(numbered[Number(value)-1]); return; }
        const name = normalize(value);
        const matches = controls().filter(el => normalize(words(el)) === name);
        if (matches.length > 1) { numbers(matches); tell(labels.ambiguous); }
        else clickControl(matches[0]);
      } else if (action === 'numbers') { numbers(); tell(numbered.length ? labels.shown : labels.noTargets); }
      else if (action === 'hide') { numbers([]); tell(labels.hidden); }
      else if (action === 'help') { state.guide = true; showGuide(); tell(labels.guide); }
      else if (action === 'scroll') scroll(value);
      else if (action === 'type') {
        const target = editor.external();
        if (target && edit(target,value,{text:true})) tell(`${labels.typed} · ${editorName(target,'')}`);
        else tell(labels.noField);
      } else tell(labels.unknown);
    }
    input.value = state.draft;
    input.oninput = () => { state.draft = input.value; };
    host.querySelector('form').onsubmit = event => { event.preventDefault(); run(); };
    onClick(host,(action) => {
      if (action === 'guide') { state.guide = !state.guide; showGuide(); }
      else if (action.startsWith('sample:')) { input.value = state.draft = labels.samples[Number(action.slice(7))]; input.focus(); }
      else if (action.startsWith('control:')) clickControl(numbered[Number(action.slice(8))]);
    });
    showGuide();
    tell(labels.ready);
    return editor.dispose;
  }

  const apps = {
    tabtip:(host,api) => keyboard('tabtip',host,api), osk:(host,api) => keyboard('osk',host,api),
    charmap, calculator, captions, magnifier, narrator, voiceaccess:voiceAccess
  };

  window.SV09Access = {
    mount(id, body, api) {
      if (!Object.hasOwn(apps,id)) return;
      const host = document.createElement('section');
      host.className = `sv-access sv-access-${id}`;
      host.lang = api.lang || 'zh';
      body.replaceChildren(host);
      const dispose = apps[id](host,api);
      return () => { dispose?.(); host.remove(); };
    }
  };
})();
