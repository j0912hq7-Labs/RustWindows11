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
    if (!text && ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(key)) {
      const left = ['ArrowLeft','ArrowUp','PageUp'].includes(key);
      const backward = target.selectionDirection === 'backward';
      const cursor = shift && backward ? start : end;
      let next = left ? nextIndex(value, start, -1) : nextIndex(value, end, 1);
      if (!shift && start !== end) next = left ? start : end;
      if (shift) next = nextIndex(value, cursor, left ? -1 : 1);
      const lineStart = index => index > 0 ? value.lastIndexOf('\n', index - 1) + 1 : 0;
      const lineEnd = index => { const end = value.indexOf('\n',index); return end < 0 ? value.length : end; };
      const from = lineStart(cursor);
      const to = lineEnd(cursor);
      if (key === 'Home') next = from;
      if (key === 'End') next = to;
      if (key === 'ArrowUp') next = from ? Math.min(lineStart(from-1)+cursor-from,from-1) : 0;
      if (key === 'ArrowDown') next = to < value.length ? Math.min(to+1+cursor-from,lineEnd(to+1)) : value.length;
      if (key === 'PageUp' || key === 'PageDown') {
        const column = cursor - from;
        let row = from;
        for (let i=0; i<8; i++) row = left ? lineStart(row-1) : Math.min(value.length,lineEnd(row)+1);
        next = Math.min(row+column,lineEnd(row));
      }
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
        if (target.form) return !target.form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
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

  function copy(api, text, source) {
    if (!text) return false;
    local(api).clipboard = text;
    source?.focus({preventScroll:true});
    source?.select();
    return true;
  }

  function shortcut(api, target, key) {
    if (!target || !['c','x','v'].includes(key.toLowerCase())) return false;
    if (key.toLowerCase() === 'v') {
      const text = local(api).clipboard;
      return Boolean(text) && edit(target,text,{text:true});
    }
    const text = target.isContentEditable ? document.getSelection()?.toString() : target.value.slice(target.selectionStart,target.selectionEnd);
    if (!copy(api,text)) return false;
    return key.toLowerCase() === 'c' || edit(target,'Delete');
  }

  const mainRows = {
    en: ['qwertyuiop','asdfghjkl','zxcvbnm'],
    ko: ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ','ㅁㄴㅇㄹㅎㅗㅓㅏㅣ','ㅋㅌㅊㅍㅠㅜㅡ'],
    zh: ['天地人年月日山水火木','你好中国我们大小左右','上下来去有无是了的'],
    sym:['1234567890','@#$%&*()-','!?/+:;"=~'],
    emoji:['😀😃😄😁😆😅😂🙂🙃😉','😊😇🥰🤩🥳😎🤔😴😮','👍👋👏🙏⭐❤✅🎉']
  };
  const punctuation = {'`':'~','1':'!','2':'@','3':'#','4':'$','5':'%','6':'^','7':'&','8':'*','9':'(','0':')','-':'_','=':'+','[':'{',']':'}','\\':'|',';':':',"'":'"',',':'<','.':'>','/':'?'};
  const koreanShift = {'ㅂ':'ㅃ','ㅈ':'ㅉ','ㄷ':'ㄸ','ㄱ':'ㄲ','ㅅ':'ㅆ','ㅐ':'ㅒ','ㅔ':'ㅖ'};
  const hangulInitial = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
  const hangulVowel = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
  const hangulFinal = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  const pairedFinal = {'ㄱㅅ':'ㄳ','ㄴㅈ':'ㄵ','ㄴㅎ':'ㄶ','ㄹㄱ':'ㄺ','ㄹㅁ':'ㄻ','ㄹㅂ':'ㄼ','ㄹㅅ':'ㄽ','ㄹㅌ':'ㄾ','ㄹㅍ':'ㄿ','ㄹㅎ':'ㅀ','ㅂㅅ':'ㅄ'};
  const pairedVowel = {'ㅗㅏ':'ㅘ','ㅗㅐ':'ㅙ','ㅗㅣ':'ㅚ','ㅜㅓ':'ㅝ','ㅜㅔ':'ㅞ','ㅜㅣ':'ㅟ','ㅡㅣ':'ㅢ'};

  function joinHangul(previous, next) {
    const vowel = hangulVowel.indexOf(next);
    const initial = hangulInitial.indexOf(previous);
    const syllable = (l,v,f = 0) => String.fromCodePoint(0xAC00 + (l*21 + v) * 28 + f);
    if (initial >= 0 && vowel >= 0) return syllable(initial,vowel);
    const composed = previous.codePointAt(0) - 0xAC00;
    if (composed < 0 || composed > 11171) return '';
    const l = Math.floor(composed / 588);
    const v = Math.floor(composed / 28) % 21;
    const f = composed % 28;
    if (vowel >= 0 && f > 0) {
      const final = hangulFinal[f];
      const pair = Object.keys(pairedFinal).find(chars => pairedFinal[chars] === final);
      const nextInitial = hangulInitial.indexOf(pair?.[1] || final);
      if (nextInitial >= 0) return syllable(l,v,pair ? hangulFinal.indexOf(pair[0]) : 0) + syllable(nextInitial,vowel);
    }
    if (vowel >= 0) {
      const nextVowel = hangulVowel.indexOf(pairedVowel[hangulVowel[v]+next]);
      return nextVowel >= 0 ? syllable(l,nextVowel) : '';
    }
    const nextFinal = hangulFinal.indexOf(f ? pairedFinal[hangulFinal[f]+next] : next);
    return nextFinal > 0 ? syllable(l,v,nextFinal) : '';
  }
  const padCopy = (t, touch) => {
    const title = touch ? t('触摸键盘','Touch keyboard','터치 키보드') : t('屏幕键盘','On-Screen Keyboard','화상 키보드');
    return {title, area:t('键盘试用区','Keyboard test area','키보드 테스트 영역'), placeholder:t('在此试用，或先聚焦另一个桌面输入框','Try keys here or focus another desktop text field','여기서 입력하거나 다른 데스크톱 입력 필드를 선택하세요'), target:t('输入到','Typing into','입력 위치'), layout:t('键盘布局','Keyboard layout','키보드 레이아웃'), numeric:t('数字键盘','Numeric keypad','숫자 키패드'), settings:t('选项','Options','옵션'), sound:t('按键声音','Key sounds','키 소리'), close:t('关闭选项','Close options','옵션 닫기'), unsupported:t('此输入框无法使用该键','This key is unavailable in the current field','현재 입력 필드에서 이 키를 사용할 수 없습니다')};
  };

  function keyboard(id, host, api) {
    const t = pick(api);
    const touch = id === 'tabtip';
    const labels = padCopy(t, touch);
    const session = local(api);
    const state = session[id] ||= {draft:'', layout:'en', shift:false, caps:false, ctrl:false, alt:false, numeric:false, sound:false, hover:false, nav:false, fn:false, fade:false};
    const transfer = t('插入试用区文字','Insert test text','테스트 텍스트 삽입');
    const navLabel = t('导航','Navigation','탐색');
    const helpLabel = t('帮助','Help','도움말');
    const fadeLabel = t('淡化','Fade','흐리게');
    const helpText = t('先在网页桌面选择一个文本框，再点键盘按键。选项中可打开数字键盘或悬停输入。','Select a text field on this desktop and use the keys. Options can show a numeric keypad or enable hover typing.','이 데스크톱의 텍스트 필드를 선택한 뒤 키를 누르세요. 옵션에서 숫자 키패드나 포인터로 입력을 켤 수 있습니다.');
    const modes = {en:'ENG · QWERTY',zh:'中 · 简体常用字',ko:'한 · 두벌식',sym:t('符号','Symbols','기호'),emoji:t('表情符号','Emoji','이모지')};
    if (touch) api.setTitle?.(labels.title);
    host.innerHTML = `<div class="sva-key-tools"><div class="sva-key-header" role="group" aria-label="${labels.title}">${button('options','⚙',labels.settings,'aria-expanded="false" aria-haspopup="dialog" aria-label="'+labels.settings+'"')}${touch ? button('emoji','☺',modes.emoji,'aria-pressed="false" aria-label="'+modes.emoji+'"') : ''}<select aria-label="${labels.layout}" data-layout>${Object.entries(modes).map(([value,label]) => option(value,label)).join('')}</select></div>
      <div class="sva-key-work"><textarea data-pad rows="1" aria-label="${labels.area}" placeholder="${labels.placeholder}" spellcheck="false"></textarea><div class="sva-key-status" role="status"></div></div></div>
      <section class="sva-key-options" role="dialog" aria-label="${labels.settings}" hidden><label><input data-num type="checkbox">${labels.numeric}</label><label><input data-sound type="checkbox">${labels.sound}</label>${touch ? '' : `<label><input data-hover type="checkbox">${t('将鼠标悬停在按键上输入','Hover over keys to type','키 위에 포인터를 올려 입력')}</label>`}${button('transfer',transfer)}${button('options',labels.close)}</section>
      <section class="sva-key-help" role="dialog" aria-label="${helpLabel}" hidden><p>${helpText}</p>${button('close-key-help',t('关闭','Close','닫기'))}</section>
      <div class="sva-keys" aria-label="${labels.title}"></div>`;
    const keys = host.querySelector('.sva-keys');
    const area = host.querySelector('[data-pad]');
    const status = host.querySelector('.sva-key-status');
    const layout = host.querySelector('[data-layout]');
    const options = host.querySelector('.sva-key-options');
    const help = host.querySelector('.sva-key-help');
    const insert = host.querySelector('[data-action="transfer"]');
    const audio = {context:null};
    const trackers = trackEditor(api, host, target => updateTarget(target));
    let hoverTimer = 0;
    let hovered = null;
    let composing = null;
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
    const hover = host.querySelector('[data-hover]');
    if (hover) hover.checked = Boolean(state.hover);

    const named = {
      Backspace:['⌫',t('退格','Backspace','백스페이스'),1.6], Enter:[touch?'↵':'Enter',t('回车','Enter','Enter'),1.7],
      Shift:['⇧',t('上档','Shift','Shift'),1.55], CapsLock:['Caps',t('大写锁定','Caps Lock','Caps Lock'),1.5],
      Tab:['Tab',t('制表','Tab','Tab'),1.4], Control:['Ctrl',t('控制键','Control','Ctrl'),1.4],
      Alt:['Alt','Alt',1.3], ' ':[' ',t('空格','Space','스페이스'),4.8],
      ArrowLeft:['←',t('向左','Left','왼쪽'),1], ArrowRight:['→',t('向右','Right','오른쪽'),1],
      ArrowUp:['↑',t('向上','Up','위'),1], ArrowDown:['↓',t('向下','Down','아래'),1],
      Delete:['Del',t('删除','Delete','삭제'),1], Escape:['Esc',t('退出','Escape','Esc'),1],
      Home:['Home',t('行首','Home','Home'),1], End:['End',t('行尾','End','End'),1],
      PageUp:['PgUp',t('向上翻页','Page up','위로 한 페이지'),1], PageDown:['PgDn',t('向下翻页','Page down','아래로 한 페이지'),1],
      Fn:['Fn',t('功能键','Function keys','기능 키'),1], Meta:['⊞',t('开始','Start','시작'),1],
      language:['ENG',labels.layout,1.5],
      symbols:[state.layout==='sym'?'ABC':'&123',t('符号布局','Symbol layout','기호 레이아웃'),1.5]
    };
    const mod = {Shift:'shift',CapsLock:'caps',Control:'ctrl',Alt:'alt'};
    const transform = char => {
      if (named[char] || state.layout === 'emoji') return char;
      if (state.layout === 'ko' && state.shift) return koreanShift[char] || punctuation[char] || char;
      if (/^[a-z]$/.test(char) && state.shift !== state.caps) return char.toUpperCase();
      return state.shift && state.layout !== 'sym' ? punctuation[char] || char : char;
    };
    function key(char, numeric = false) {
      const current = numeric ? char : transform(char);
      const [label,title,width] = named[char] || [current,current,1];
      const name = char === 'symbols' ? (state.layout === 'sym' ? 'ABC' : '&123') : char === 'language' ? modes[state.layout].split(' ')[0] : label;
      const pressed = mod[char] ? `aria-pressed="${state[mod[char]]}"` : char === 'Fn' ? `aria-pressed="${state.fn}"` : '';
      const index = touch && state.layout === 'en' && !numeric ? 'qwertyuiop'.indexOf(char) : -1;
      const alternate = numeric || state.shift ? '' : index >= 0 ? String((index+1)%10) : !touch ? punctuation[char] : '';
      return `<button type="button" data-key="${escape(current)}" data-key-id="${escape(char)}" style="--key-width:${width}" title="${escape(title)}" aria-label="${escape(title)}" ${pressed}>${alternate ? `<small aria-hidden="true">${escape(alternate)}</small>` : ''}${escape(name)}</button>`;
    }
    function draw() {
      const [a,b,c] = mainRows[state.layout].map(row => [...row]);
      const rows = touch
        ? [['Escape',...a,'Backspace'], ['Tab',...b,"'",'Enter'], ['Shift',...c,',','.','?','Shift'],
          ['symbols','Control','Meta','Alt','language',' ','ArrowLeft','ArrowRight']]
        : state.nav ? [['Escape','Home','ArrowUp','End','PageUp'], ['Tab','ArrowLeft','ArrowDown','ArrowRight','PageDown'], ['Backspace','Delete','Enter']]
          : [['Escape',...(state.fn ? Array.from({length:12},(_,i) => 'F'+(i+1)) : ['`',...'1234567890','-','=']),'Backspace'],
            ['Tab',...a,'[',']','\\','Delete'], ['CapsLock',...b,';',"'",'Enter'], ['Shift',...c,',','.','/','ArrowUp','Shift'],
            ['Fn','Control','Meta','Alt',' ','Alt','Control','ArrowLeft','ArrowDown','ArrowRight']];
      const render = (lines, numeric = false) => lines.map(row => `<div class="sva-key-row">${row.map(char => key(char, numeric)).join('')}</div>`).join('');
      const commands = touch ? '' : `<div class="sva-key-commands" aria-label="${navLabel}">${key('Home')}${key('PageUp')}${button('navigation',navLabel,navLabel,`aria-pressed="${state.nav}"`)}${key('End')}${key('PageDown')}${key('ArrowUp')}${key('ArrowLeft')}${key('ArrowRight')}${key('ArrowDown')}${key('Delete')}${key('Backspace')}${button('pad-focus',t('试用','Try keys','키 테스트'),labels.area)}${button('options',labels.settings)}${button('key-help',helpLabel,helpLabel,'aria-haspopup="dialog"')}${button('fade',fadeLabel,fadeLabel,`aria-pressed="${state.fade}"`)}</div>`;
      keys.innerHTML = `<div class="sva-key-main">${render(rows)}</div>${commands}${state.numeric ? `<div class="sva-key-number">${render([['7','8','9','/'],['4','5','6','*'],['1','2','3','-'],['0','.','Enter','+']], true)}</div>` : ''}`;
      host.classList.toggle('sva-keys-faded',Boolean(state.fade));
      host.querySelector('[data-action="emoji"]')?.setAttribute('aria-pressed',String(state.layout === 'emoji'));
    }
    function changeLayout(next) {
      composing = null;
      state.layout = layout.value = next;
      draw();
    }
    function virtualEdit(field, char) {
      if (state.ctrl && !state.alt && shortcut(api,field,char)) { composing = null; return true; }
      const korean = state.layout === 'ko' && !state.ctrl && !state.alt && /^[ㄱ-ㅣ]$/.test(char) && typeof field.selectionStart === 'number';
      const cursor = field.selectionStart;
      const previous = korean && composing?.field === field && composing.cursor === cursor && composing.text === field.value && field.selectionEnd === cursor;
      const joined = previous ? joinHangul(field.value[cursor-1],char) : '';
      const original = field.value;
      if (joined) field.setSelectionRange(cursor-1,cursor);
      const handled = edit(field,joined || char,joined ? {text:true} : state);
      if (joined && field.value === original) field.setSelectionRange(cursor,cursor);
      composing = korean && original !== field.value ? {field,cursor:field.selectionStart,text:field.value} : null;
      return handled;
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
    keys.addEventListener('pointerover', event => {
      const control = event.target.closest('[data-key]');
      if (!state.hover || event.pointerType === 'touch' || !control || hovered === control) return;
      clearTimeout(hoverTimer);
      hovered = control;
      hoverTimer = setTimeout(() => { if (visible(host.closest('.rw-win'))) control.click(); },600);
    });
    keys.addEventListener('pointerout', event => {
      if (!hovered || hovered.contains(event.relatedTarget)) return;
      clearTimeout(hoverTimer);
      hovered = null;
    });
    keys.addEventListener('click', event => {
      const control = event.target.closest('[data-key]');
      if (!control) return;
      clearTimeout(hoverTimer);
      const char = control.dataset.key;
      const focused = document.activeElement === control;
      const restoresKey = () => {
        draw();
        if (focused) [...keys.querySelectorAll('button')].find(el => el.dataset.keyId === control.dataset.keyId)?.focus({preventScroll:true});
      };
      beep();
      if (char === 'Meta') {
        const start = [...api.root.querySelectorAll('[data-tb="start"],[data-dock="start"]')].find(element => element.getClientRects().length);
        if (start) start.click();
        else status.textContent = labels.unsupported;
        return;
      }
      if (char === 'Fn') { state.fn = !state.fn; restoresKey(); return; }
      if (char === 'language' || char === 'symbols') {
        composing = null;
        const languages = ['en','zh','ko'];
        state.layout = char === 'language' ? languages[(languages.indexOf(state.layout)+1)%languages.length]
          : state.layout === 'sym' ? (state.previousLayout || 'en') : (state.previousLayout = state.layout, 'sym');
        layout.value = state.layout;
        restoresKey();
      } else if (mod[char]) {
        state[mod[char]] = !state[mod[char]];
        restoresKey();
      } else {
        const field = target();
        updateTarget(field);
        if (!virtualEdit(field,char)) status.textContent = labels.unsupported;
        if (state.shift || state.ctrl || state.alt) {
          state.shift = state.ctrl = state.alt = false;
          restoresKey();
        }
      }
    });
    layout.onchange = () => changeLayout(layout.value);
    host.querySelector('[data-num]').onchange = event => { state.numeric = event.target.checked; draw(); };
    host.querySelector('[data-sound]').onchange = event => { state.sound = event.target.checked; };
    if (hover) hover.onchange = () => { state.hover = hover.checked; clearTimeout(hoverTimer); };
    onClick(host, (action, control) => {
      if (action === 'pad-focus') { area.focus({preventScroll:true}); return; }
      if (action === 'navigation' || action === 'fade') {
        const property = action === 'navigation' ? 'nav' : 'fade';
        state[property] = !state[property];
        draw();
        keys.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true});
        return;
      }
      if (action === 'key-help' || action === 'close-key-help') {
        help.hidden = action === 'close-key-help';
        (help.hidden ? keys.querySelector('[data-action="key-help"]') : help.querySelector('button'))?.focus({preventScroll:true});
        return;
      }
      if (action === 'emoji') {
        const next = state.layout === 'emoji' ? state.previousLayout || 'en' : 'emoji';
        if (next === 'emoji') state.previousLayout = state.layout;
        changeLayout(next);
      }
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
      if (!options.hidden) options.querySelector('input').focus({preventScroll:true});
    });
    options.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      options.querySelector('[data-action="options"]').click();
    });
    help.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      help.querySelector('button').click();
    });
    draw();
    updateTarget();
    return () => {
      trackers.dispose();
      api.root.removeEventListener('focusin', chooseExternal);
      clearTimeout(hoverTimer);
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
      set:t('字符集:','Character set:','문자 집합:'), chars:t('分组依据:','Group by:','그룹화 기준:'),
      search:t('转到 Unicode:','Go to Unicode:','유니코드로 이동:'), find:t('查找','Find','찾기'),
      prompt:t('例如 U+2605','e.g. U+2605','예: U+2605'), title:t('字符映射表','Character Map','문자표'),
      invalid:t('请输入有效的 Unicode 码位或单个字符。','Enter a valid Unicode code point or a single character.','올바른 유니코드 코드 포인트 또는 문자 한 개를 입력하세요.'),
      copied:t('已复制到网页剪贴板','Copied to the web desktop clipboard','웹 데스크톱 클립보드에 복사됨'),
      close:t('关闭','Close','닫기'),
      insert:t('插入到当前文本框','Insert into text field','텍스트 필드에 삽입'),
      hint:t('单击以预览字符，用“选择”或双击收集字符。复制的文字可以用网页键盘 Ctrl+V 粘贴。','Click a character to preview it. Choose Select or double-click to collect it. Paste copied text with Ctrl+V on the web keyboard.','문자를 클릭해 미리 보세요. 선택하거나 두 번 클릭해 모으세요. 복사된 텍스트는 웹 키보드의 Ctrl+V로 붙여넣을 수 있습니다.')
    };
    const state = local(api).charmap ||= {font:fonts[0], block:'latin', selected:33, draft:'', advanced:false, query:''};
    host.innerHTML = `<div class="sva-char-font"><label>${labels.font}<select data-font>${fonts.map(font => option(font,font)).join('')}</select></label>${button('help',labels.help,labels.help,'aria-expanded="false" aria-haspopup="dialog"')}</div>
      <section class="sva-legacy-note" role="dialog" aria-label="${labels.help}" data-help hidden><p>${labels.hint}</p>${button('close-help',labels.close)}</section>
      <div class="sva-char-grid" role="group" aria-label="${labels.title}"></div>
      <div class="sva-char-copy"><label>${labels.output}<input data-copy type="text" autocomplete="off"></label>${button('select',labels.select)}${button('copy',labels.copy)}</div>
      <div class="sva-char-preview"><span data-glyph aria-hidden="true"></span><output data-code></output><span data-status role="status"></span></div>
      <label class="sva-char-switch"><input data-advanced type="checkbox">${labels.advanced}</label>
      <form class="sva-char-advanced" hidden><p>${labels.set} <strong>Unicode</strong></p><label>${labels.chars}<select data-block>${Object.entries(blocks).map(([id,[label]]) => option(id,label)).join('')}</select></label><label>${labels.search}<input data-unicode placeholder="${labels.prompt}" spellcheck="false" maxlength="10"></label><button type="submit">${labels.find}</button>${button('insert',labels.insert)}</form>`;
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
    const insertButton = host.querySelector('[data-action="insert"]');
    const help = host.querySelector('[data-help]');
    const helpButton = host.querySelector('[data-action="help"]');
    const tracker = trackEditor(api,host,() => updateDraft());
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
    function updateDraft() {
      state.draft = output.value;
      copyButton.disabled = !output.value;
      insertButton.disabled = !output.value || !tracker.external();
    }
    const add = (number = state.selected) => {
      output.value += String.fromCodePoint(number);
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
    grid.ondblclick = event => { if (event.target.dataset.char) add(Number(event.target.dataset.char)); };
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
    function showHelp(shown) {
      help.hidden = !shown;
      helpButton.setAttribute('aria-expanded',String(shown));
      if (shown) help.querySelector('button').focus({preventScroll:true});
      else helpButton.focus({preventScroll:true});
    }
    help.onkeydown = event => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      showHelp(false);
    };
    onClick(host, name => {
      if (name === 'select') add();
      if (name === 'copy' && copy(api,output.value,output)) status.textContent = labels.copied;
      if (name === 'insert') edit(tracker.external(),output.value,{text:true});
      if (name === 'help' || name === 'close-help') showHelp(name === 'help' && help.hidden);
    });
    applyFont();
    redraw();
    updateDraft();
    return tracker.dispose;
  }

  const freshCalc = () => ({entry:'0', left:null, operator:null, previous:null, waiting:false, expression:'', error:'', memory:null, history:[], scientific:false, angle:'deg', grouping:false});
  const signs = {'+':'+','-':'−','*':'×','/':'÷','pow':'^','mod':'Mod'};
  function precise(number) {
    return Object.is(number,-0) ? '0' : String(Number(number.toPrecision(15)));
  }

  function calculate(left, operator, right) {
    if (operator === '+') return left + right;
    if (operator === '-') return left - right;
    if (operator === '*') return left * right;
    if (operator === '/') return left / right;
    if (operator === 'mod') return left % right;
    return left ** right;
  }

  function calcPress(state, key) {
    const value = Number(state.entry);
    const radians = value * (state.angle === 'rad' ? 1 : state.angle === 'grad' ? Math.PI / 200 : Math.PI / 180);
    const clear = () => Object.assign(state, {entry:'0',left:null,operator:null,previous:null,waiting:false,expression:'',error:''});
    const store = result => {
      state.error = !Number.isFinite(result) ? 'arithmetic' : '';
      state.entry = state.error ? '0' : precise(result);
      return !state.error;
    };
    if (key === 'C') { clear(); return; }
    if (key === 'CE') {
      if (state.error) clear();
      else { state.entry = '0'; state.waiting = false; }
      return;
    }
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
      square:() => value**2, cube:() => value**3, pi:() => Math.PI,
      log:() => Math.log10(value), ln:() => Math.log(value), exp:() => Math.exp(value), pow10:() => 10**value,
      factorial:() => !Number.isInteger(value) || value < 0 || value > 170 ? NaN : Array.from({length:value},(_,i) => i+1).reduce((acc,n) => acc*n,1),
      sin:() => Math.sin(radians), cos:() => Math.cos(radians), tan:() => Math.abs(Math.cos(radians)) < 1e-15 ? NaN : Math.tan(radians)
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

  function parseDecimal(input) {
    const value = input.trim().replace(',','.');
    return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value) && Number.isFinite(Number(value)) ? Number(value) : NaN;
  }

  function displayDecimal(entry, grouping) {
    return grouping && !/e/i.test(entry) ? entry.replace(/^-?\d+/,whole => whole.replace(/\B(?=(\d{3})+(?!\d))/g,',')) : entry;
  }

  const numberBases = [[10,'DEC'],[16,'HEX'],[8,'OCT'],[2,'BIN']];
  function parseInteger(input, radix) {
    const number = input.trim();
    const format = {2:/^[01]+$/,8:/^[0-7]+$/,10:/^\d+$/,16:/^[0-9a-f]+$/i}[radix];
    const magnitude = number.replace(/^[-+]/,'');
    if (!format?.test(magnitude) || magnitude.length > 64) return null;
    const result = BigInt(({2:'0b',8:'0o',16:'0x'}[radix] || '')+magnitude);
    const signed = number.startsWith('-') ? -result : result;
    return signed >= -(2n**63n) && signed < 2n**64n ? signed : null;
  }

  const calcUnits = {
    length:[['mm',.001],['cm',.01],['m',1],['km',1000],['in',.0254],['ft',.3048],['yd',.9144],['mi',1609.344]],
    mass:[['g',.001],['kg',1],['oz',.028349523125],['lb',.45359237]],
    temperature:[['°C',1,0],['°F',5/9,-32],['K',1,-273.15]]
  };

  function calculatorTool(type, panel, state, t, labels) {
    const number = t('数值','Value','값');
    const from = t('起始','From','시작');
    const to = t('目标','To','대상');
    const result = '<output class="sva-calc-tool-result" aria-live="polite"></output>';
    const valueField = (label, key = 'value', limit = 24) => `<label>${label}<input data-field="${key}" type="text" inputmode="decimal" maxlength="${limit}" required></label>`;
    const selectField = (label, key, options) => `<label>${label}<select data-field="${key}">${options}</select></label>`;
    const submit = (label = labels.apply) => `<button type="submit">${label}</button>`;
    let update;
    if (type === 'programmer') {
      const base = selectField(t('进制','Base','진법'),'base',numberBases.map(([id,name]) => option(id,name)).join(''));
      const operator = selectField(t('运算','Operation','연산'),'operator',['Convert','AND','OR','XOR','NOT'].map((name,i) => option(name,i ? name : t('转换','Convert','변환'))).join(''));
      panel.insertAdjacentHTML('beforeend',`<form data-calc-tool="programmer">${base}${operator}${valueField(number,'value',65)}${valueField(t('第二个数值','Second value','두 번째 값'),'rhs',65)}${submit()}${result}</form>`);
      const form = panel.querySelector('form');
      const rhs = form.querySelector('[data-field="rhs"]');
      const op = form.querySelector('[data-field="operator"]');
      const configure = () => { rhs.required = !['Convert','NOT'].includes(op.value); rhs.closest('label').hidden = !rhs.required; };
      op.onchange = configure;
      configure();
      update = get => {
        const left = parseInteger(get('value'),Number(get('base')));
        const right = parseInteger(get('rhs'),Number(get('base')));
        if (left === null || (rhs.required && right === null)) return labels.invalid;
        const operation = {AND:() => left & right, OR:() => left | right, XOR:() => left ^ right, NOT:() => ~left}[get('operator')];
        const value = operation ? BigInt.asIntN(64,operation()) : left;
        return numberBases.map(([id,name]) => `${name} ${value.toString(id).toUpperCase()}`).join('\n');
      };
    } else if (type === 'statistics') {
      const samples = state.samples ||= [];
      panel.insertAdjacentHTML('beforeend',`<form data-calc-tool="statistics">${valueField(number)}${submit(t('添加','Add','추가'))}${button('clear-samples',labels.clear)}${result}</form>`);
      const form = panel.querySelector('form');
      const output = form.querySelector('output');
      const show = () => {
        const n = samples.length;
        if (!n) return labels.empty;
        const sum = samples.reduce((acc,value) => acc + value,0);
        const mean = sum/n;
        if (!Number.isFinite(sum)) return labels.error;
        return `${t('个数','Count','개수')} ${n} · Σ ${precise(sum)} · x̄ ${precise(mean)}`;
      };
      output.textContent = show();
      form.querySelector('[data-action="clear-samples"]').onclick = () => { samples.length = 0; output.textContent = show(); };
      update = get => {
        const value = parseDecimal(get('value'));
        if (!Number.isFinite(value)) return labels.invalid;
        samples.push(value);
        if (samples.length > 500) samples.shift();
        form.querySelector('input').value = '';
        return show();
      };
    } else if (type === 'convert') {
      const groups = [['length',t('长度','Length','길이')],['mass',t('质量','Mass','질량')],['temperature',t('温度','Temperature','온도')]];
      panel.insertAdjacentHTML('beforeend',`<form data-calc-tool="convert">${selectField(t('类型','Category','범주'),'group',groups.map(([id,name]) => option(id,name)).join(''))}${valueField(number)}${selectField(from,'from','')}${selectField(to,'to','')}${submit()}${result}</form>`);
      const form = panel.querySelector('form');
      const group = form.querySelector('[data-field="group"]');
      const populate = () => {
        form.querySelectorAll('[data-field="from"],[data-field="to"]').forEach((select,index) => {
          select.innerHTML = calcUnits[group.value].map(([unit],i) => option(i,unit)).join('');
          select.selectedIndex = index;
        });
      };
      group.onchange = populate;
      populate();
      update = get => {
        const value = parseDecimal(get('value'));
        if (!Number.isFinite(value)) return labels.invalid;
        const entries = calcUnits[get('group')];
        const [,factor,offset = 0] = entries[get('from')];
        const [unit,newFactor,newOffset = 0] = entries[get('to')];
        const converted = (value + offset) * factor / newFactor - newOffset;
        return Number.isFinite(converted) ? `${precise(converted)} ${unit}` : labels.error;
      };
    } else if (type === 'date') {
      panel.insertAdjacentHTML('beforeend',`<form data-calc-tool="date"><label>${from}<input data-field="from" type="date" required></label><label>${to}<input data-field="to" type="date" required></label>${submit()}${result}</form>`);
      update = get => {
        const first = Date.parse(get('from'));
        const last = Date.parse(get('to'));
        if (!Number.isFinite(first) || !Number.isFinite(last)) return labels.invalid;
        return `${(last-first)/86400000} ${t('天','days','일')}`;
      };
    }
    if (!update) return;
    const form = panel.querySelector('form');
    form.onsubmit = event => {
      event.preventDefault();
      const get = name => form.querySelector(`[data-field="${name}"]`).value;
      form.querySelector('output').textContent = update(get);
    };
  }

  function calculator(host, api) {
    const t = pick(api);
    const labels = {
      view:t('查看(V)','View (V)','보기(V)'), edit:t('编辑(E)','Edit (E)','편집(E)'), help:t('帮助(H)','Help (H)','도움말(H)'),
      standard:t('标准型','Standard','표준'), scientific:t('科学型','Scientific','공학용'), history:t('历史记录','History','기록'),
      programmer:t('程序员','Programmer','프로그래머'), statistics:t('统计信息','Statistics','통계'),
      convert:t('单位转换','Unit conversion','단위 변환'), date:t('日期计算','Date calculation','날짜 계산'),
      grouping:t('数字分组','Digit grouping','자릿수 구분'), angles:t('角度单位','Angle unit','각도 단위'),
      clear:t('清空','Clear','지우기'), clearHistory:t('清除历史记录','Clear history','기록 지우기'), copy:t('复制','Copy','복사'), paste:t('粘贴数字','Paste number','숫자 붙여넣기'),
      apply:t('应用','Apply','적용'), close:t('关闭','Close','닫기'), result:t('计算结果','Result','결과'),
      error:t('无法计算','Invalid input','계산할 수 없음'), invalid:t('请输入一个有限数字','Enter a finite number','유한한 숫자를 입력하세요'),
      copied:t('已复制到网页剪贴板','Copied to the web desktop clipboard','웹 데스크톱 클립보드에 복사됨'),
      about:t('关于计算器','About Calculator','계산기 정보'),
      empty:t('暂无记录','No calculations yet','계산 기록이 없습니다'),
      tip:t('可使用数字键和运算符。Enter 等于，Esc 清除。科学型可切换角度单位。','Use number and operator keys. Enter evaluates and Esc clears. Scientific mode lets you change the angle unit.','숫자 키와 연산자 키를 사용할 수 있습니다. Enter로 계산하고 Esc로 지웁니다. 공학용 모드에서 각도 단위를 바꿀 수 있습니다.')
    };
    const state = local(api).calculator ||= freshCalc();
    const keyName = {
      back:['⟵',t('退格','Backspace','백스페이스')], C:['C',t('清除','Clear','지우기')], CE:['CE',t('清除当前输入','Clear entry','현재 입력 지우기')],
      sign:['±',t('改变符号','Change sign','부호 변경')], sqrt:['√',t('平方根','Square root','제곱근')], inv:['1/x',t('倒数','Reciprocal','역수')],
      MC:['MC',t('清除存储','Clear memory','메모리 지우기')], MR:['MR',t('读出存储','Recall memory','메모리 불러오기')],
      MS:['MS',t('存储当前值','Store in memory','메모리에 저장')], 'M+':['M+',t('加到存储值','Add to memory','메모리에 더하기')], 'M-':['M−',t('从存储值减去','Subtract from memory','메모리에서 빼기')],
      square:['x²',t('平方','Square','제곱')], cube:['x³',t('立方','Cube','세제곱')], pow:['xʸ',t('乘方','Power','거듭제곱')], pi:['π',t('圆周率','Pi','원주율')],
      pow10:['10ˣ',t('10 的幂','Power of ten','10의 거듭제곱')], exp:['eˣ',t('e 的幂','Exponential','지수')], factorial:['n!',t('阶乘','Factorial','팩토리얼')]
    };
    const key = value => {
      const [label,title] = keyName[value] || [signs[value] || value,value];
      const extra = value === '=' ? 'class="sva-equals"' : value === '0' ? 'class="sva-zero"' : '';
      return button('key:'+value,label,title,`${extra} aria-label="${escape(title)}"`);
    };
    const menus = Object.fromEntries(['view','edit','help'].map(id => [id,button('menu:'+id,labels[id],labels[id],'aria-expanded="false" aria-haspopup="true"')]));
    host.innerHTML = `<div class="sva-calc-menu" role="group" aria-label="${labels.view}">${Object.values(menus).join('')}</div>
      <div class="sva-calc-dropdown" role="menu" hidden></div><div class="sva-calc-inner">
      <div class="sva-calc-screen"><div class="sva-calc-equation"></div><span class="sva-calc-memory" hidden>M</span><output aria-live="polite" aria-label="${labels.result}"></output></div>
      <div class="sva-calc-science" hidden><label>${labels.angles}<select data-angle>${option('deg',t('度','Degrees','도'))}${option('rad',t('弧度','Radians','라디안'))}${option('grad',t('百分度','Gradians','그라디안'))}</select></label>${['sin','cos','tan','log','pi','square','pow','ln','exp','factorial','cube','pow10','mod'].map(key).join('')}</div>
      <div class="sva-calc-keys">${['MC','MR','MS','M+','M-','back','CE','C','sign','sqrt','7','8','9','/','%','4','5','6','*','inv','1','2','3','-','=','0','.','+'].map(key).join('')}</div>
      <section class="sva-calc-panel" role="dialog" hidden></section><span class="sva-calc-status" role="status"></span></div>`;
    const windowElement = host.closest('.rw-win') || host;
    const display = host.querySelector('output');
    const equation = host.querySelector('.sva-calc-equation');
    const memory = host.querySelector('.sva-calc-memory');
    const science = host.querySelector('.sva-calc-science');
    const dropdown = host.querySelector('.sva-calc-dropdown');
    const panel = host.querySelector('.sva-calc-panel');
    const status = host.querySelector('.sva-calc-status');
    const angles = host.querySelector('[data-angle]');
    angles.value = state.angle;
    angles.onchange = () => { state.angle = angles.value; };
    let openMenu = '';
    let openPanel = '';
    function render() {
      display.textContent = state.error ? labels.error : displayDecimal(state.entry,state.grouping);
      display.classList.toggle('sva-calc-small',display.textContent.length > 12);
      equation.textContent = state.expression;
      memory.hidden = state.memory === null;
      science.hidden = !state.scientific;
      host.querySelector('[data-action="key:MR"]').disabled = state.memory === null;
      host.querySelector('[data-action="key:MC"]').disabled = state.memory === null;
    }
    function menu(name = '', focus = false) {
      openMenu = name === openMenu ? '' : name;
      dropdown.hidden = !openMenu;
      dropdown.dataset.menu = openMenu;
      host.querySelectorAll('.sva-calc-menu button').forEach(el => el.setAttribute('aria-expanded',String(el.dataset.action === 'menu:'+openMenu)));
      const item = (id,label,role = 'menuitem',state = '') => button(id,label,label,`role="${role}" tabindex="-1" ${state}`);
      const check = (id,label,checked,role='menuitemradio') => item(id,`${checked ? '●' : '○'}  ${label}`,role,`aria-checked="${checked}"`);
      dropdown.innerHTML = {
        view:check('mode:standard',labels.standard,!state.scientific)+check('mode:science',labels.scientific,state.scientific)
          + ['programmer','statistics','history','convert','date'].map(id => item(id,labels[id])).join('')
          + check('grouping',labels.grouping,state.grouping,'menuitemcheckbox'),
        edit:item('copy',labels.copy)+item('paste',labels.paste), help:item('help',labels.help)+item('about',labels.about)
      }[openMenu] || '';
      if (focus) dropdown.querySelector('button')?.focus({preventScroll:true});
    }
    function showPanel(name = '') {
      openPanel = name;
      panel.hidden = !name;
      const close = button('close','×',labels.close,'class="sva-panel-close"');
      panel.setAttribute('aria-label',labels[name] || '');
      panel.innerHTML = name === 'history' ? `<header><strong>${labels.history}</strong>${close}</header>${state.history.length ? '<ul>'+state.history.map(([formula,result],i) => '<li>'+button('history:'+i,formula+' '+result)+'</li>').join('')+'</ul>'+button('clear-history',labels.clearHistory) : `<p>${labels.empty}</p>`}`
        : name ? `<header><strong>${labels[name]}</strong>${close}</header>` : '';
      if (['programmer','statistics','convert','date'].includes(name)) calculatorTool(name,panel,state,t,labels);
      if (name === 'help') panel.insertAdjacentHTML('beforeend',`<p>${labels.tip}</p>`);
      if (name === 'about') panel.insertAdjacentHTML('beforeend',`<p class="sva-calc-about"><span class="sva-app-glyph" aria-hidden="true">${api.icon?.('calculator') || '▦'}</span>${escape(api.name?.('calculator') || labels.about)} · SV09</p>`);
      if (name === 'paste') {
        panel.insertAdjacentHTML('beforeend',`<form><input aria-label="${labels.paste}" type="text" autocomplete="off" inputmode="decimal"><button type="submit">${labels.apply}</button></form>`);
        const form = panel.querySelector('form');
        const input = form.querySelector('input');
        input.value = local(api).clipboard || '';
        form.onsubmit = event => {
          event.preventDefault();
          const number = parseDecimal(input.value);
          if (!Number.isFinite(number)) { status.textContent = labels.invalid; return; }
          state.entry = precise(number); state.error = ''; state.waiting = false;
          status.textContent = '';
          showPanel(); render(); focusKey();
        };
        input.focus({preventScroll:true});
        input.select();
      } else if (name) (panel.querySelector('form input') || panel.querySelector('button')).focus({preventScroll:true});
      if (name) panel.scrollIntoView?.({block:'nearest'});
    }
    const focusKey = () => host.querySelector('[data-action="key:0"]').focus({preventScroll:true});
    function press(value) {
      calcPress(state,value);
      if (openPanel === 'history') showPanel('history');
      status.textContent = '';
      render();
    }
    onClick(host, (name, control, event) => {
      if (name.startsWith('menu:')) { menu(name.slice(5),event.detail === 0); return; }
      const dropdownAction = dropdown.contains(control);
      const opener = openMenu && host.querySelector(`[data-action="menu:${openMenu}"]`);
      menu();
      if (name.startsWith('key:')) press(name.slice(4));
      if (name.startsWith('mode:')) { state.scientific = name === 'mode:science'; showPanel(); render(); opener?.focus(); }
      if (name === 'grouping') { state.grouping = !state.grouping; render(); opener?.focus(); }
      if (['help','about','history','paste','programmer','statistics','convert','date'].includes(name)) showPanel(name);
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
        if (!state.error && copy(api,state.entry)) status.textContent = labels.copied;
        if (dropdownAction) opener?.focus();
      }
    });
    const typing = event => {
      if (event.key === 'Escape' && (openMenu || openPanel)) {
        const opener = openMenu && host.querySelector(`[data-action="menu:${openMenu}"]`);
        menu();
        if (opener) opener.focus({preventScroll:true});
        else { showPanel(); focusKey(); }
        event.preventDefault(); event.stopPropagation(); return;
      }
      if (event.target.closest('input,textarea,select,[contenteditable]') || event.metaKey) return;
      const key = event.key.toLowerCase();
      if (event.altKey && ['v','e','h'].includes(key)) {
        menu({v:'view',e:'edit',h:'help'}[key],true); event.preventDefault(); event.stopPropagation(); return;
      }
      if (event.ctrlKey && (key === 'c' || key === 'v' || key === 'h')) {
        if (key === 'c' && !state.error && copy(api,state.entry)) status.textContent = labels.copied;
        if (key === 'v') showPanel('paste');
        if (key === 'h') showPanel(openPanel === 'history' ? '' : 'history');
        event.preventDefault(); event.stopPropagation(); return;
      }
      if (openMenu && ['ArrowUp','ArrowDown','Home','End'].includes(event.key)) {
        const items = [...dropdown.querySelectorAll('button')];
        const index = items.indexOf(document.activeElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length-1 : (index + (event.key === 'ArrowUp' ? -1 : 1) + items.length)%items.length;
        items[index < 0 && event.key === 'ArrowUp' ? items.length-1 : next]?.focus({preventScroll:true});
        event.preventDefault(); event.stopPropagation(); return;
      }
      if (event.ctrlKey || event.altKey || (event.key === 'Enter' && event.target.closest('button'))) return;
      const value = {Enter:'=',Escape:'C',Delete:'CE',Backspace:'back',',':'.'}[event.key] || event.key;
      if (!/^[\d.+*/%=-]$/.test(value) && !['C','CE','back'].includes(value)) return;
      event.preventDefault();
      event.stopPropagation();
      press(value);
    };
    const dismissMenu = event => {
      if (openMenu && !event.target.closest('.sva-calc-menu,.sva-calc-dropdown')) menu();
    };
    api.root.addEventListener('pointerdown',dismissMenu,true);
    windowElement.addEventListener('keydown',typing);
    render();
    return () => {
      api.root.removeEventListener('pointerdown',dismissMenu,true);
      windowElement.removeEventListener('keydown',typing);
    };
  }

  function visible(windowElement) {
    return !windowElement || (windowElement.isConnected && !windowElement.inert && !windowElement.hidden && !windowElement.closest('[inert], [hidden]'));
  }

  function captions(host, api) {
    const t = pick(api);
    const labels = {
      title:t('实时辅助字幕','Live captions','실시간 캡션'), setup:t('字幕设置','Caption settings','캡션 설정'),
      welcome:t('欢迎使用实时辅助字幕','Welcome to Live captions','실시간 캡션 시작'),
      prompt:t('是否继续设置实时字幕？','Continue setting up Live captions?','실시간 캡션 설정을 계속할까요?'),
      begin:t('继续设置','Continue setup','설정 계속'), cancel:t('暂不使用','Not now','나중에'),
      welcomeBody:t('将网页桌面的操作或你输入的文字显示为字幕。','Show web desktop activity or your own text as captions.','웹 데스크톱의 작업이나 직접 입력한 텍스트를 캡션으로 표시합니다.'),
      welcomePosition:t('设置好后，可把字幕放在窗口、桌面顶部或底部。','After setup, captions can appear in the window or at the top or bottom of the desktop.','설정한 뒤에는 창 안이나 데스크톱의 위쪽 또는 아래쪽에 캡션을 표시할 수 있습니다.'),
      closeIntro:t('关闭介绍','Close introduction','소개 닫기'),
      source:t('字幕来源','Caption source','자막 원본'), events:t('桌面操作','Desktop activity','데스크톱 활동'),
      manual:t('手动输入','Manual input','직접 입력'), large:t('大号字幕','Large text','큰 글자'),
      position:t('位置','Position','위치'), floating:t('窗口内','In window','창 안'), top:t('桌面顶部','Top of desktop','데스크톱 맨 위'), bottom:t('桌面底部','Bottom of desktop','데스크톱 맨 아래'),
      close:t('关闭设置','Close settings','설정 닫기'),
      contrast:t('高对比度','High contrast','고대비'), start:t('继续','Resume','계속'), pause:t('暂停','Pause','일시 중지'),
      clear:t('清空','Clear','지우기'), description:t('将当前网页桌面的操作显示为字幕。也可以添加自己的文字。','Caption activity in this web desktop or add your own lines.','이 웹 데스크톱의 작업을 자막으로 표시하거나 문장을 직접 추가할 수 있습니다.'),
      input:t('输入一行字幕','Enter a caption line','자막 한 줄 입력'), add:t('添加','Add','추가'),
      waiting:t('等待桌面操作…','Waiting for desktop activity…','데스크톱 작업 대기 중…'),
      waitingManual:t('等待输入字幕…','Waiting for a caption…','자막 입력 대기 중…'),
      paused:t('字幕已暂停','Captions paused','자막 일시 중지됨')
    };
    const state = local(api).captions ||= {mode:'events', paused:false, large:false, contrast:false, lines:[], draft:'', position:'floating', ready:false, introDismissed:false};
    api.setTitle?.(labels.title);
    host.innerHTML = `<section class="sva-caption-welcome" role="dialog" aria-label="${labels.welcome}" data-caption-welcome hidden><div class="sva-caption-prompt">${button('caption-intro','ⓘ',labels.welcome,'aria-label="'+labels.welcome+'"')}<strong>${labels.prompt}</strong></div><div class="sva-action-row">${button('caption-continue',labels.begin)}${button('caption-cancel',labels.cancel)}</div></section>
      <div class="sva-caption-program" role="group" aria-label="${labels.description}" data-caption-program hidden><div class="sva-caption-toolbar"><strong>${labels.title}</strong>${button('pause',state.paused?labels.start:labels.pause)}${button('settings','⚙',labels.setup,'aria-expanded="false"')}</div>
      <div class="sva-caption-display" aria-live="polite" aria-atomic="true"></div>
      <form class="sva-caption-input"><input aria-label="${labels.input}" placeholder="${labels.input}" maxlength="180" autocomplete="off"><button type="submit">${labels.add}</button></form>
      <section class="sva-caption-options" role="dialog" aria-label="${labels.setup}" hidden><label>${labels.source}<select data-source>${option('events',labels.events)}${option('manual',labels.manual)}</select></label><label>${labels.position}<select data-position>${option('floating',labels.floating)}${option('top',labels.top)}${option('bottom',labels.bottom)}</select></label><label><input data-large type="checkbox">${labels.large}</label><label><input data-contrast type="checkbox">${labels.contrast}</label>${button('clear',labels.clear)}${button('close-settings',labels.close)}</section></div>`;
    const display = host.querySelector('.sva-caption-display');
    const pane = host.querySelector('.sva-caption-options');
    const form = host.querySelector('form');
    const draft = form.querySelector('input');
    const source = host.querySelector('[data-source]');
    const placement = host.querySelector('[data-position]');
    const events = Array.isArray(api.events) ? api.events : [];
    const welcome = host.querySelector('[data-caption-welcome]');
    const program = host.querySelector('[data-caption-program]');
    welcome.hidden = state.ready;
    program.hidden = !state.ready;
    let lastEvent = events.at(-1);
    const windowElement = host.closest('.rw-win');
    const layer = api.root.querySelector('.rw-desktop-stage');
    const strip = document.createElement('div');
    strip.className = 'sva-caption-strip';
    strip.setAttribute('aria-hidden','true');
    strip.hidden = true;
    layer?.append(strip);
    const intro = document.createElement('aside');
    intro.className = 'sva-caption-intro';
    intro.lang = host.lang;
    intro.setAttribute('aria-label',labels.welcome);
    intro.innerHTML = `<div><strong>${labels.welcome}</strong>${button('caption-intro-close','×',labels.closeIntro,'aria-label="'+labels.closeIntro+'"')}</div><p>${labels.welcomeBody}</p><p>${labels.welcomePosition}</p>`;
    intro.hidden = true;
    layer?.append(intro);
    const introToggle = host.querySelector('[data-action="caption-intro"]');
    intro.querySelector('button').onclick = () => {
      state.introDismissed = true;
      positionIntro();
      introToggle.focus({preventScroll:true});
    };
    function positionIntro() {
      const shown = !state.ready && !state.introDismissed && visible(windowElement) && Boolean(layer);
      intro.hidden = !shown;
      introToggle.setAttribute('aria-expanded',String(shown));
      if (!shown) return;
      const stage = layer.getBoundingClientRect();
      if (!stage.width || !stage.height) return;
      const bar = welcome.getBoundingClientRect();
      const center = ((bar.left + bar.width / 2) - stage.left) * layer.clientWidth / stage.width;
      const below = (bar.bottom - stage.top) * layer.clientHeight / stage.height + 8;
      const left = Math.max(8,Math.min(layer.clientWidth-intro.offsetWidth-8,center-intro.offsetWidth / 2));
      intro.style.left = `${left}px`;
      intro.style.top = `${Math.max(8,Math.min(below,layer.clientHeight-intro.offsetHeight-8))}px`;
    }
    const stripVisible = () => state.ready && layer && windowElement?.isConnected && visible(layer) && state.position !== 'floating';
    function positionStrip() {
      strip.style.removeProperty('--sva-caption-strip-top');
      if (strip.hidden || state.position !== 'top' || !visible(windowElement)) return;
      const stageBounds = layer.getBoundingClientRect();
      const controls = windowElement.getBoundingClientRect();
      if (stageBounds.height && controls.top < stageBounds.top + 64) {
        const below = Math.max(8,(controls.bottom-stageBounds.top) * layer.clientHeight / stageBounds.height + 6);
        if (below + strip.offsetHeight + 8 < layer.clientHeight) strip.style.setProperty('--sva-caption-strip-top',`${below}px`);
      }
    }
    source.value = state.mode;
    placement.value = state.position;
    placement.disabled = !layer;
    draft.value = state.draft;
    host.querySelector('[data-large]').checked = state.large;
    host.querySelector('[data-contrast]').checked = state.contrast;
    let rendered = '';
    function draw() {
      const lines = state.lines.filter(line => line.source === state.mode).slice(-2);
      const current = state.paused ? labels.paused : !lines.length ? (state.mode === 'events' ? labels.waiting : labels.waitingManual) : '';
      const next = current ? `<p class="sva-caption-empty">${escape(current)}</p>` : lines.map(line => `<p>${escape(line.text)}</p>`).join('');
      if (next !== rendered) { display.innerHTML = strip.innerHTML = next; rendered = next; }
      display.classList.toggle('sva-caption-large',state.large);
      display.classList.toggle('sva-caption-contrast',state.contrast);
      strip.dataset.position = state.position;
      strip.classList.toggle('sva-caption-large',state.large);
      strip.classList.toggle('sva-caption-contrast',state.contrast);
      strip.hidden = !stripVisible();
      positionStrip();
    }
    function push(items, sourceId) {
      state.lines.push(...items.map(text => ({source:sourceId,text})));
      state.lines = state.lines.slice(-30);
      if (visible(windowElement) || stripVisible()) draw();
    }
    function poll() {
      if (!state.ready) { positionIntro(); return; }
      if (!stripVisible()) strip.hidden = true;
      const latest = events.at(-1);
      if (latest === lastEvent) { if (visible(windowElement) || stripVisible()) draw(); return; }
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
    placement.onchange = () => { state.position = placement.value; draw(); };
    host.querySelector('[data-large]').onchange = event => { state.large = event.target.checked; draw(); };
    host.querySelector('[data-contrast]').onchange = event => { state.contrast = event.target.checked; draw(); };
    const settings = host.querySelector('[data-action="settings"]');
    function showSettings(show) {
      pane.hidden = !show;
      settings.setAttribute('aria-expanded',String(show));
      (show ? source : settings).focus({preventScroll:!show});
    }
    pane.onkeydown = event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      showSettings(false);
    };
    onClick(host,(action,control) => {
      if (action === 'caption-intro') { state.introDismissed = !state.introDismissed; positionIntro(); return; }
      if (action === 'caption-continue') {
        state.ready = true;
        lastEvent = events.at(-1);
        welcome.hidden = true;
        program.hidden = false;
        positionIntro();
        settings.focus({preventScroll:true});
      }
      if (action === 'caption-cancel') { api.close?.(); return; }
      if (action === 'pause') {
        state.paused = !state.paused;
        lastEvent = events.at(-1);
        control.textContent = state.paused ? labels.start : labels.pause;
      }
      if (action === 'settings' || action === 'close-settings') showSettings(action === 'settings' && pane.hidden);
      if (action === 'clear') state.lines = state.lines.filter(line => line.source !== state.mode);
      draw();
    });
    draw();
    positionIntro();
    const timer = setInterval(poll,240);
    return () => { clearInterval(timer); strip.remove(); intro.remove(); };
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
      title:t('欢迎使用讲述人','Welcome to Narrator','내레이터 시작'), overview:t('使用讲述人浏览网页桌面的窗口和控件。可从快速入门开始，或在设置中选择可用的本机语音。','Use Narrator to explore windows and controls on this web desktop. Begin with Quick start or choose an available on-device voice in Settings.','내레이터로 웹 데스크톱의 창과 컨트롤을 탐색하세요. 빠른 시작을 이용하거나 설정에서 기기 내 음성을 선택할 수 있습니다.'),
      quick:t('快速入门','Quick start','빠른 시작'), guide:t('讲述人指南','Narrator guide','내레이터 가이드'),
      changes:t('新增功能','What’s new','새로운 기능'), setup:t('设置','Settings','설정'), close:t('关闭','Close','닫기'),
      quickCard:t('使用键盘浏览桌面。','Explore the desktop with your keyboard.','키보드로 데스크톱을 탐색합니다.'),
      guideCard:t('了解朗读和项目导航。','Learn to read and navigate items.','읽기와 항목 탐색을 알아봅니다.'),
      changesCard:t('查看网页版本的功能。','Explore what is available in this web version.','웹 버전의 기능을 살펴봅니다.'),
      setupCard:t('选择语音和朗读速度。','Choose a voice and speaking rate.','음성과 읽는 속도를 선택합니다.'),
      exit:t('退出讲述人','Exit Narrator','내레이터 종료'), minimize:t('最小化','Minimize','최소화'),
      homeOnStart:t('启动时显示主页','Show Home when Narrator starts','내레이터 시작 시 홈 표시'),
      showHome:t('显示主页','Show Home','홈 표시'),
      quickText:t('用 Tab 聚焦网页桌面的控件，或用“上一个项目”和“下一个项目”逐项导航。','Use Tab to focus web desktop controls or browse them with Previous item and Next item.','Tab으로 웹 데스크톱의 컨트롤에 포커스를 두거나 이전 항목과 다음 항목으로 둘러보세요.'),
      guideText:t('选择本机语音后，可调整语速和朗读当前项目。朗读结束后可继续浏览。','Select an on-device voice to set the rate and read the current item aloud.','기기 내 음성을 선택하여 읽는 속도를 조정하고 현재 항목을 소리 내어 읽을 수 있습니다.'),
      changesText:t('本页可在多个可用的本机语音之间切换，并在网页上标示正在阅读的控件。','Switch between available on-device voices and see which web desktop control Narrator is reading.','사용할 수 있는 기기 내 음성을 바꾸고 내레이터가 웹 데스크톱에서 읽고 있는 컨트롤을 확인하세요.'),
      track:t('跟随键盘焦点','Follow keyboard focus','키보드 포커스 따르기'), prev:t('上一个项目','Previous item','이전 항목'), next:t('下一个项目','Next item','다음 항목'),
      read:t('朗读当前项目','Read current item','현재 항목 읽기'), stop:t('停止语音','Stop speaking','음성 중지'),
      visual:t('正在阅读','Reading','읽는 중'), empty:t('聚焦一个桌面控件，或选择“下一个项目”。','Focus a desktop control or choose Next item.','데스크톱 컨트롤에 포커스를 두거나 다음 항목을 선택하세요.'),
      voices:t('语音','Voice','음성'), useVoice:t('使用本机语音','Use on-device voice','기기 내 음성 사용'), noVoice:t('当前语言没有可用的本机语音。','No on-device voice is available in this language.','이 언어에 사용할 수 있는 기기 내 음성이 없습니다.'),
      language:t('当前语音','Current voice','현재 음성'), speed:t('语速','Speaking rate','읽는 속도'),
      roleButton:t('按钮','button','단추'), roleBox:t('输入框','text field','입력란'), roleLink:t('链接','link','링크'),
      roleCheck:t('复选框','checkbox','확인란'), roleSelect:t('下拉列表','list','목록'), roleTab:t('选项卡','tab','탭'),
      on:t('已选中','checked','선택됨'), off:t('未选中','not checked','선택 안 됨'),
      readText:t('朗读指定文字','Read entered text','입력한 텍스트 읽기'), enter:t('输入指定文字','Enter text to read','읽을 텍스트 입력')
    };
    const state = local(api).narrator ||= {follow:true, speech:false, rate:1, draft:'', homeOnStart:true};
    const pictograms={
      quick:'<circle cx="16" cy="16" r="13"/><path d="M11.7 12a4.4 4.4 0 1 1 6.8 3.8c-1.8 1.2-2.5 1.9-2.5 4m0 3v.6"/>',
      guide:'<path d="M3 5q7-2 13 1 6-3 13-1v22q-6-2-13 1-7-3-13-1zM16 6v22M6 6v18m20-18v18"/>',
      changes:'<path d="M3 13 29 6v19L3 18zM10 20l2 6h5l-2-5"/>',
      setup:'<path d="M14 3h4l1 4 3 1 4-2 2 4-3 3 1 3 3 2-1 4-4 0-2 3 1 4-4 1-2-3-4 0-3 3-3-3 1-4-2-2-4-1v-4l4-2 1-3-2-4 3-2 4 2z"/><circle cx="16" cy="16" r="5"/>',
      feedback:'<path d="M14 11V3h15v14h-4l-4 4v-4h-3M3 29v-2a7 7 0 0 1 14 0v2"/><circle cx="10" cy="15" r="5"/>'
    };
    labels.feedback=t('反馈','Feedback','피드백');
    labels.feedbackCard=t('记录网页朗读或导航时遇到的问题。','Note an issue with reading or navigation.','읽기 또는 탐색 문제를 기록하세요.');
    labels.feedbackText=t('填写复现步骤。草稿只在本页保留，不会自动发送。','Describe how to reproduce the issue. This draft stays in this tab and is never sent automatically.','문제 재현 단계를 작성하세요. 초안은 이 탭에만 보관되며 자동 전송되지 않습니다.');
    const tiles = Object.entries(pictograms).map(([id,glyph]) => `<button type="button" data-action="narrator:${id}" ${id==='setup'?'aria-expanded="false"':'aria-haspopup="dialog"'}><span class="sva-narrator-glyph" aria-hidden="true"><svg viewBox="0 0 32 32">${glyph}</svg></span><strong>${labels[id]}</strong><small>${labels[id+'Card']}</small></button>`).join('');
    host.innerHTML = `<div class="sva-narrator-lead"><h2>${labels.title}</h2><p>${labels.overview}</p></div>
      <div class="sva-narrator-home" role="group" aria-label="${labels.title}">${tiles}</div>
      <section class="sva-narrator-help" role="dialog" data-narrator-help hidden><div class="sva-dialog-heading"><strong></strong>${button('narrator-close',labels.close)}</div><p></p></section>
      <div class="sva-narrator-practice" hidden>
      <div class="sva-narrator-card"><label class="sva-switch-label"><input type="checkbox" role="switch" data-follow>${labels.track}</label>
      <div class="sva-narrator-region"><small>${labels.visual}</small><p data-reading aria-live="polite"></p></div>
      <div class="sva-action-row">${button('previous','‹ '+labels.prev,labels.prev)}${button('next',labels.next+' ›',labels.next)}${button('read',labels.read)}</div></div>
      <section class="sva-utility-card" aria-label="${labels.voices}" data-narrator-voices hidden><strong>${labels.voices}</strong><label class="sva-switch-label"><input type="checkbox" role="switch" data-voice>${labels.useVoice}</label><label class="sva-voice-choice">${labels.language}<select data-voice-choice></select></label><output data-voice-status role="status"></output><label class="sva-rate">${labels.speed}<input type="range" min="0.6" max="1.6" step="0.1" data-rate><output data-rate-label></output></label>${button('stop',labels.stop)}</section>
      <form class="sva-narrator-form"><input maxlength="300" aria-label="${labels.enter}" placeholder="${labels.enter}"><button type="submit">${labels.readText}</button></form></div>
      <footer class="sva-narrator-actions"><div class="sva-narrator-footer-home"><label><input type="checkbox" data-narrator-home-on-start>${labels.homeOnStart}</label><div><button type="button" data-action="narrator-practice" aria-expanded="false">${t('试用讲述人','Try Narrator','내레이터 사용해 보기')}</button>${button('narrator-home',labels.showHome,labels.showHome,'hidden')}</div></div><div class="sva-narrator-footer-controls">${button('narrator-exit',labels.exit)}${button('narrator-minimize',labels.minimize)}</div></footer>`;
    const reading = host.querySelector('[data-reading]');
    const voiceStatus = host.querySelector('[data-voice-status]');
    const voiceToggle = host.querySelector('[data-voice]');
    const voiceChoice = host.querySelector('[data-voice-choice]');
    const follow = host.querySelector('[data-follow]');
    const rate = host.querySelector('[data-rate]');
    const rateLabel = host.querySelector('[data-rate-label]');
    const form = host.querySelector('form');
    const entry = form.querySelector('input');
    const help = host.querySelector('[data-narrator-help]');
    const voicePanel = host.querySelector('[data-narrator-voices]');
    const practice=host.querySelector('.sva-narrator-practice');
    const practiceToggle=host.querySelector('[data-action="narrator-practice"]');
    const homeLead = host.querySelector('.sva-narrator-lead');
    const homeTiles = host.querySelector('.sva-narrator-home');
    const homeToggle = host.querySelector('[data-action="narrator-home"]');
    const homeOnStart = host.querySelector('[data-narrator-home-on-start]');
    const feedback=host.ownerDocument.createElement('textarea');
    feedback.rows=3; feedback.maxLength=2000; feedback.hidden=true;
    feedback.setAttribute('aria-label',labels.feedbackCard);
    feedback.value=state.feedback||'';
    feedback.oninput=()=>{state.feedback=feedback.value;};
    help.append(feedback);
    function showHome(show) {
      homeLead.hidden = homeTiles.hidden = !show;
      homeToggle.hidden = show;
    }
    function showPractice(show) {
      practice.hidden=!show;
      practiceToggle.setAttribute('aria-expanded',String(show));
      if(!show){
        voicePanel.hidden=true;
        host.querySelector('[data-action="narrator:setup"]').setAttribute('aria-expanded','false');
      }
    }
    homeOnStart.checked = state.homeOnStart !== false;
    homeOnStart.onchange = () => { state.homeOnStart = homeOnStart.checked; };
    showHome(homeOnStart.checked);
    if (!homeOnStart.checked) showPractice(true);
    let helpOpener;
    const speech = window.speechSynthesis;
    const language = {zh:'zh',en:'en',ko:'ko'}[api.lang] || 'zh';
    let active = null;
    let spoken = null;
    let phrase = '';
    let voice;
    let voiceList = [];
    function updateVoice() {
      voiceList = (speech?.getVoices() || []).filter(item => item.localService === true && item.lang.toLowerCase().split(/[-_]/)[0] === language);
      voice = voiceList.find(item => item.voiceURI === state.voiceURI) || voiceList[0];
      voiceChoice.innerHTML = voiceList.length ? voiceList.map(item => option(item.voiceURI,item.name)).join('') : option('',labels.noVoice);
      voiceChoice.value = voice?.voiceURI || '';
      voiceChoice.disabled = voiceList.length < 2;
      voiceToggle.disabled = !voice;
      voiceToggle.checked = Boolean(voice && state.speech);
      voiceStatus.textContent = voice ? '' : labels.noVoice;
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
      if (active !== element) active?.classList.remove('sva-read-focus');
      active = element;
      active.classList.add('sva-read-focus');
      say(`${text}, ${role}`);
    }
    const track = ({target}) => {
      const element = readable(target);
      if (state.follow && element && !element.closest('.sv-access,[aria-hidden="true"],[inert]')) describe(element);
    };
    api.root.addEventListener('focusin',track);
    speech?.addEventListener('voiceschanged',updateVoice);
    follow.checked = state.follow;
    follow.onchange = () => { state.follow = follow.checked; if (!state.follow) active?.classList.remove('sva-read-focus'); };
    voiceChoice.onchange = () => {
      stop();
      state.voiceURI = voiceChoice.value;
      voice = voiceList.find(item => item.voiceURI === state.voiceURI);
    };
    voiceToggle.onchange = () => { state.speech = voiceToggle.checked && voice?.localService === true; if (!state.speech) stop(); };
    rate.value = state.rate;
    rateLabel.value = `${state.rate.toFixed(1)}×`;
    rate.oninput = () => { state.rate = Number(rate.value); rateLabel.value = `${state.rate.toFixed(1)}×`; };
    entry.value = state.draft;
    entry.oninput = () => { state.draft = entry.value; };
    form.onsubmit = event => { event.preventDefault(); say(entry.value.trim()); };
    const closeHelp = () => { help.hidden = true; helpOpener?.focus({preventScroll:true}); };
    help.onkeydown = event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      closeHelp();
    };
    onClick(host,(action,control) => {
      if (action === 'narrator-home') {
        showHome(true);
        showPractice(false);
        homeTiles.querySelector('button').focus({preventScroll:true});
        return;
      }
      if (action==='narrator-practice'){showPractice(practice.hidden);return;}
      if (action.startsWith('narrator:')) {
        const view = action.slice(9);
        feedback.hidden=view!=='feedback';
        if (view==='quick'||view==='guide'||view==='setup')showPractice(true);
        if (view === 'setup') {
          voicePanel.hidden = !voicePanel.hidden;
          control.setAttribute('aria-expanded',String(!voicePanel.hidden));
          if (!voicePanel.hidden) rate.focus();
          return;
        }
        helpOpener = control;
        help.setAttribute('aria-label',labels[view]);
        help.querySelector('strong').textContent = labels[view];
        help.querySelector('p').textContent = labels[view+'Text'];
        help.hidden = false;
        (view==='feedback'?feedback:help.querySelector('button')).focus({preventScroll:true});
        return;
      }
      if (action === 'narrator-close') { closeHelp(); return; }
      if (action === 'narrator-exit') { api.close?.(); return; }
      if (action === 'narrator-minimize') { host.closest('.rw-win')?.querySelector('[data-wc="min"]')?.click(); return; }
      if (action === 'stop') { stop(); active?.classList.remove('sva-read-focus'); return; }
      if (action === 'read') { say(phrase); return; }
      const controls = desktopControls(api);
      if (!controls.length) { say(''); return; }
      const index = controls.indexOf(active);
      const next = action === 'previous' ? (index > 0 ? index - 1 : controls.length - 1) : (index + 1) % controls.length;
      const element = controls[next];
      element.focus({preventScroll:true});
      if (!state.follow || active !== element) describe(element);
    });
    updateVoice();
    say('');
    return () => {
      stop();
      active?.classList.remove('sva-read-focus');
      api.root.removeEventListener('focusin',track);
      speech?.removeEventListener('voiceschanged',updateVoice);
    };
  }

  const zoomStyles = /(?:^|\/)(?:os|wm|arke|svshell|svtools|svpanel|svicons|svstart|svtray|svbar|svsnap|svcontext|svpaint|svargus|svaccess|svadmin|svconsole|svmedia|svcontacts|svutility)\.css$/i;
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

  function magnifiedCopy(source, owner, scroll) {
    const detached = document.createElement('template').content.ownerDocument;
    const clone = detached.importNode(source,true);
    const originals = source.querySelectorAll('*');
    const copies = clone.querySelectorAll('*');
    for (const [index, element] of copies.entries()) {
      const original = originals[index];
      if (element.classList.contains('rw-win') && (original === owner || original.inert)) { element.remove(); continue; }
      if (!clone.contains(element)) continue;
      if (element.matches('script,style,link,meta,iframe,frame,object,embed,base,video,audio,source,picture,portal,svg foreignObject,svg animate,svg set,.sva-magnifier-dock,.sva-voice-markers')) { element.remove(); continue; }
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
      if (original.scrollTop || original.scrollLeft) scroll.push([element,original.scrollLeft,original.scrollTop]);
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
      setup:t('放大镜设置','Magnifier settings','돋보기 설정'), close:t('关闭设置','Close settings','설정 닫기'),
      read:t('打开讲述人','Open Narrator','내레이터 열기'),
      focus:t('跟随键盘焦点','Follow keyboard focus','키보드 포커스 따르기'), invert:t('反转颜色','Invert colors','색 반전'), step:t('缩放增量','Zoom increment','확대/축소 간격'),
      hint:t('移动指针或用方向键查看网页桌面。','Move the pointer or use the arrow keys to explore the web desktop.','포인터나 화살표 키로 웹 데스크톱을 살펴보세요.'),
      area:t('桌面放大预览','Magnified desktop preview','데스크톱 확대 미리 보기'),
      missing:t('当前没有可放大的网页桌面。','No web desktop is available to magnify.','확대할 웹 데스크톱을 찾을 수 없습니다.')
    };
    const state = local(api).magnifier ||= {zoom:1, follow:true, mode:'lens', x:.055, y:.12, invert:false, focus:false, step:.25};
    host.innerHTML = `<div class="sva-magnifier-bar"><div class="sva-zoom-controls">${button('out','−',labels.out)}<output aria-label="${labels.title}"></output>${button('in','+',labels.in)}${button('reset','↺',labels.reset)}</div><label>${labels.view}<select data-mode>${option('lens',labels.lens)}${option('dock',labels.dock)}</select></label>${button('follow',state.follow?labels.follow:labels.fixed,labels.follow,'aria-pressed="true"')}${button('magnifier-settings','⚙',labels.setup,'aria-haspopup="dialog" aria-expanded="false"')}</div>
      <section class="sva-magnifier-settings" role="dialog" aria-label="${labels.setup}" hidden><label>${labels.step}<select data-step>${[25,50,100].map(step => option(step/100,`${step}%`)).join('')}</select></label><label><input type="checkbox" data-focus>${labels.focus}</label><label><input type="checkbox" data-invert>${labels.invert}</label>${button('magnifier-read',labels.read)}${button('close-magnifier-settings',labels.close)}</section>
      <div class="sva-lens-holder"><div class="sva-lens" tabindex="0" role="img" aria-label="${labels.area}"><div class="sva-lens-shadow"></div><span class="sva-lens-cross" aria-hidden="true"></span><span class="sva-lens-missing" hidden>${labels.missing}</span></div></div>
      <div class="sva-magnifier-footer"><span>${labels.hint}</span><div aria-label="${labels.move}">${button('left','←',labels.move)}${button('up','↑',labels.move)}${button('down','↓',labels.move)}${button('right','→',labels.move)}</div></div>`;
    const lens = host.querySelector('.sva-lens');
    const holder = host.querySelector('.sva-lens-holder');
    const owner = host.closest('.rw-win');
    const viewport = api.root.querySelector('.rw-os-viewport');
    if (!viewport) { host.querySelector('.sva-lens-missing').hidden = false; return; }
    const stage = viewport.querySelector('.rw-desktop-stage');
    const dock = document.createElement('div');
    dock.className = 'sva-magnifier-dock';
    dock.hidden = true;
    stage?.append(dock);
    const dockVisible = () => state.mode === 'dock' && stage && owner?.isConnected && visible(stage);
    const showing = () => visible(owner) || dockVisible();
    const control = host.querySelector('[data-mode]');
    control.querySelector('[value="dock"]').disabled = !stage;
    const follow = host.querySelector('[data-action="follow"]');
    const level = host.querySelector('output');
    const settings = host.querySelector('.sva-magnifier-settings');
    const settingsButton = host.querySelector('[data-action="magnifier-settings"]');
    const step = host.querySelector('[data-step]');
    step.value = state.step;
    step.onchange = () => { state.step = Number(step.value); };
    const focus = host.querySelector('[data-focus]');
    focus.checked = state.focus;
    focus.onchange = () => { state.focus = focus.checked; };
    const invert = host.querySelector('[data-invert]');
    invert.checked = state.invert;
    invert.onchange = () => { state.invert = invert.checked; sync(); };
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
      dock.hidden = !dockVisible();
      if (!showing() || !lens.clientWidth) return;
      scene.className = `sva-lens-scene ${api.root.className}`;
      const scroll = [];
      scene.replaceChildren(magnifiedCopy(viewport,owner,scroll));
      for (const [element,x,y] of scroll) { element.scrollLeft = x; element.scrollTop = y; }
      queue();
    }
    function sync() {
      level.value = `${Math.round(state.zoom * 100)}%`;
      follow.setAttribute('aria-pressed',String(state.follow));
      follow.textContent = state.follow ? labels.follow : labels.fixed;
      lens.classList.toggle('sva-lens-inverted',state.invert);
      const docked = state.mode === 'dock' && stage;
      const destination = docked ? dock : holder;
      if (!destination.contains(lens)) destination.append(lens);
      holder.hidden = Boolean(docked);
      dock.hidden = !dockVisible();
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
    function point(x,y) {
      const bounds = viewport.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      state.x = clamp((x-bounds.left)/bounds.width,0,1);
      state.y = clamp((y-bounds.top)/bounds.height,0,1);
      queue();
    }
    function pointer(event) {
      if (!state.follow || owner?.contains(event.target) || dock.contains(event.target) || !showing()) return;
      point(event.clientX,event.clientY);
    }
    function trackFocus({target}) {
      if (!state.focus || !showing() || !viewport.contains(target) || owner?.contains(target) || dock.contains(target)) return;
      const box = target.getBoundingClientRect();
      if (box.width && box.height) point(box.left+box.width/2,box.top+box.height/2);
    }
    control.onchange = () => { state.mode = control.value; sync(); };
    const configure = show => {
      settings.hidden = !show;
      settingsButton.setAttribute('aria-expanded',String(show));
      (show ? step : settingsButton).focus({preventScroll:true});
    };
    settings.onkeydown = event => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      configure(false);
    };
    onClick(host, action => {
      if (action === 'magnifier-settings' || action === 'close-magnifier-settings') { configure(action === 'magnifier-settings' && settings.hidden); return; }
      if (action === 'magnifier-read') { api.open?.('narrator'); return; }
      const direction = {left:[-42,0],right:[42,0],up:[0,-42],down:[0,42]}[action];
      if (direction) { pan(...direction); return; }
      if (action === 'in') state.zoom = clamp(state.zoom+state.step,1,6);
      if (action === 'out') state.zoom = clamp(state.zoom-state.step,1,6);
      if (action === 'reset') { state.zoom = 1; state.x = .055; state.y = .12; }
      if (action === 'follow') state.follow = !state.follow;
      sync();
    });
    lens.onkeydown = event => {
      const direction = {ArrowLeft:[-42,0],ArrowRight:[42,0],ArrowUp:[0,-42],ArrowDown:[0,42]}[event.key];
      if (!direction && !['+','=','-'].includes(event.key)) return;
      event.stopPropagation();
      event.preventDefault();
      if (direction) pan(...direction);
      else { state.zoom = clamp(state.zoom+(event.key === '-' ? -state.step : state.step),1,6); sync(); }
    };
    api.root.addEventListener('pointermove',pointer,{passive:true});
    api.root.addEventListener('focusin',trackFocus);
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(queue) : null;
    resize?.observe(lens);
    resize?.observe(viewport);
    sync();
    refresh();
    const cycle = setInterval(refresh,600);
    return () => {
      api.root.removeEventListener('pointermove',pointer);
      api.root.removeEventListener('focusin',trackFocus);
      resize?.disconnect();
      clearInterval(cycle);
      cancelAnimationFrame(frame);
      dock.remove();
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

  function voiceApp(value, api) {
    const catalog = window.SV09Catalog;
    const ids = api.catalog ?? catalog?.ids ?? [];
    const key = normalize(value);
    const matches = name => Boolean(name) && normalize(name) === key;
    const alias = ids.find(id => voiceApps[id]?.some(matches));
    if (alias) return alias;

    // Display names take precedence over executable aliases, such as PowerShell.
    const title = ids.find(id => {
      const names = catalog?.programs?.[id]?.slice(0,3) ?? [api.name?.(id)];
      return names.some(matches);
    });
    if (title) return title;

    const target = catalog?.resolve(key);
    return ids.includes(target) ? target : undefined;
  }

  function voiceCommand(input) {
    const value = input.trim();
    if (/^(show numbers|显示编号|번호 표시)$/i.test(value)) return ['numbers'];
    if (/^(hide numbers|隐藏编号|번호 숨기기)$/i.test(value)) return ['hide'];
    if (/^(help|what can i say|帮助|可以说什么|도움말)$/i.test(value)) return ['help'];
    if (/^(go to sleep|sleep|休眠|절전)$/i.test(value)) return ['sleep'];
    if (/^(wake up|wake|唤醒|깨우기)$/i.test(value)) return ['wake'];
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
    const examples = lang => {
      const message = (...pairs) => tr(lang,pairs);
      return [message('打开 记事本','Open Notepad','열기 메모장'),message('显示编号','Show numbers','번호 표시'),message('点击 1','Click 1','클릭 1'),
        message('键入 你好','Type hello','입력 안녕하세요'),message('向下滚动','Scroll down','아래로 스크롤')];
    };
    const labels = {
      title:t('语音访问','Voice access','음성 액세스'), local:t('文本指令','Text commands','텍스트 명령'),
      welcome:t('欢迎使用语音访问','Welcome to Voice access','음성 액세스 시작'),
      welcomeBody:t('用文字指令打开网页应用、标记控件和编辑文字。','Open web desktop apps, number controls and edit text with typed commands.','텍스트 명령으로 웹 데스크톱 앱을 열고 컨트롤에 번호를 표시하거나 텍스트를 편집하세요.'),
      welcomeApps:t('可使用应用目录里的中文、英文或韩文名称。','Use Chinese, English or Korean names from the app catalog.','앱 목록의 중국어, 영어, 한국어 이름을 사용할 수 있습니다.'),
      welcomeNumbers:t('为网页控件显示编号，再输入编号选择目标。','Show numbers on desktop controls to select a target by number.','데스크톱 컨트롤에 번호를 표시한 뒤 번호로 대상을 선택하세요.'),
      welcomeText:t('先选中一个网页文本框，再通过指令键入文字。','Select a web desktop text field before entering text with a command.','명령으로 텍스트를 입력하기 전에 웹 데스크톱의 입력란을 선택하세요.'),
      locale:t('示例指令语言','Example command language','예제 명령 언어'), start:t('继续使用文本指令','Continue with text commands','텍스트 명령 사용 계속'),
      cancel:t('关闭设置','Close setup','설정 닫기'), close:t('关闭语音访问设置？','Close Voice access setup?','음성 액세스 설정을 닫으시겠어요?'),
      closeBody:t('可以从开始菜单重新打开语音访问。','You can open Voice access again from Start.','시작 메뉴에서 음성 액세스를 다시 열 수 있습니다.'),
      yes:t('是，关闭','Yes, close','예, 닫기'), back:t('返回设置','Back to setup','설정으로 돌아가기'),
      description:t('键入指令，或从指南中选一条指令来控制网页桌面。','Type a command or choose one from the guide to control this web desktop.','명령을 입력하거나 가이드에서 골라 이 웹 데스크톱을 제어하세요.'),
      sleep:t('暂停命令','Pause commands','명령 일시 중지'), wake:t('继续命令','Resume commands','명령 재개'),
      sleeping:t('已暂停。选择继续或输入唤醒指令。','Paused. Select Resume commands or enter “wake up”.','일시 중지되었습니다. 명령 재개를 선택하거나 깨우기를 입력하세요.'),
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
      noTargets:t('暂时没有可用控件。','No controls are available here.','여기에는 사용할 수 있는 컨트롤이 없습니다.')
    };
    const state = local(api).voiceaccess ||= {draft:'', guide:false, sleeping:false, ready:false, language:api.lang || 'zh'};
    const appIcon = () => api.icon?.('voiceaccess') || '◉';
    host.innerHTML = `<section class="sva-access-welcome sva-voice-welcome" role="dialog" aria-label="${labels.welcome}" data-voice-welcome hidden>
      <div class="sva-voice-intro"><h2>${labels.welcome}</h2><p>${labels.welcomeBody}</p><ul><li>${labels.welcomeApps}</li><li>${labels.welcomeNumbers}</li><li>${labels.welcomeText}</li></ul><label>${labels.locale}<select data-command-language>${option('zh','简体中文')}${option('en','English')}${option('ko','한국어')}</select></label></div>
      <div class="sva-voice-illustration" aria-hidden="true"><div class="sva-voice-monitor"><div class="sva-voice-screen"><div class="sva-voice-wallpaper"><span></span><span></span><span></span></div><div class="sva-voice-taskbar"><i></i><i></i><i></i><i></i><i></i></div><div class="sva-voice-preview"><span class="sva-app-glyph">${appIcon()}</span><span>${labels.local}</span><strong>${escape(examples(state.language)[0])}</strong></div></div></div></div>
      <div class="sva-action-row sva-voice-welcome-actions">${button('voice-continue',labels.start)}${button('voice-cancel',labels.cancel)}</div></section>
      <div class="sva-voice-confirm" data-voice-confirm hidden><section class="sva-access-welcome sva-voice-confirm-card" role="alertdialog" aria-modal="true" aria-label="${labels.close}"><h2>${labels.close}</h2><p>${labels.closeBody}</p><div class="sva-action-row">${button('voice-close',labels.yes)}${button('voice-back',labels.back)}</div></section></div>
      <div data-voice-program hidden><header class="sva-voice-bar"><span class="sva-voice-symbol sva-app-glyph" aria-hidden="true">${appIcon()}</span><div><strong>${labels.title}</strong><small>${labels.local}</small></div>${button('listen',state.sleeping ? labels.wake : labels.sleep)}${button('guide','?',labels.guide,'aria-expanded="false"')}</header>
      <div class="sva-voice-content"><p>${labels.description}</p><form><input aria-label="${labels.command}" autocomplete="off" maxlength="300" spellcheck="false"><button type="submit">${labels.run}</button></form>
      <div class="sva-voice-status" role="status"></div><div class="sva-voice-guide" hidden><strong>${labels.guide}</strong><div></div></div>
      <ol class="sva-voice-targets" hidden></ol></div></div>`;
    const editor = trackEditor(api,host);
    const input = host.querySelector('input');
    const status = host.querySelector('[role="status"]');
    const guide = host.querySelector('.sva-voice-guide');
    const guideButton = host.querySelector('[data-action="guide"]');
    const listen = host.querySelector('[data-action="listen"]');
    const targets = host.querySelector('.sva-voice-targets');
    const welcome = host.querySelector('[data-voice-welcome]');
    const confirm = host.querySelector('[data-voice-confirm]');
    const program = host.querySelector('[data-voice-program]');
    const language = host.querySelector('[data-command-language]');
    const preview = host.querySelector('.sva-voice-preview strong');
    welcome.hidden = state.ready;
    program.hidden = !state.ready;
    language.value = state.language;
    language.onchange = () => { preview.textContent = examples(language.value)[0]; };
    let samples;
    const owner = host.closest('.rw-win');
    const stage = api.root.querySelector('.rw-desktop-stage');
    const markers = document.createElement('div');
    markers.className = 'sva-voice-markers';
    markers.setAttribute('aria-hidden','true');
    markers.hidden = true;
    stage?.append(markers);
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
    function setExamples() {
      samples = examples(state.language);
      input.placeholder = samples[0];
      guide.querySelector('div').innerHTML = samples.map((sample,i) => button('sample:'+i,sample)).join('');
    }
    function confirmSetup(shown) {
      confirm.hidden = !shown;
      welcome.inert = shown;
      (shown ? confirm.querySelector('button') : welcome.querySelector('[data-action="voice-cancel"]')).focus({preventScroll:true});
    }
    function checkTitleClose(event) {
      if (state.ready || !event.target.closest('[data-wc="close"]')) return;
      event.preventDefault();
      event.stopPropagation();
      confirmSetup(true);
    }
    owner?.addEventListener('click',checkTitleClose,true);
    function numbers(list = controls()) {
      numbered = list.slice(0,28);
      targets.hidden = !numbered.length;
      targets.innerHTML = numbered.map((el,i) => `<li>${button('control:'+i,words(el))}</li>`).join('');
      markers.innerHTML = numbered.map((_,i) => `<span>${i+1}</span>`).join('');
      placeMarkers();
    }
    function placeMarkers() {
      if (!stage || !visible(owner) || !numbered.length) { markers.hidden = true; return; }
      const bounds = stage.getBoundingClientRect();
      if (!bounds.width || !bounds.height) { markers.hidden = true; return; }
      const scaleX = stage.clientWidth/bounds.width;
      const scaleY = stage.clientHeight/bounds.height;
      markers.hidden = false;
      [...markers.children].forEach((marker,i) => {
        const target = numbered[i];
        const box = target.getBoundingClientRect();
        marker.hidden = !target.isConnected || !visible(target) || box.right <= bounds.left || box.bottom <= bounds.top || box.left >= bounds.right || box.top >= bounds.bottom || !box.width || !box.height;
        if (marker.hidden) return;
        marker.style.left = `${Math.max(0,(box.left-bounds.left)*scaleX)}px`;
        marker.style.top = `${Math.max(0,(box.top-bounds.top)*scaleY)}px`;
      });
    }
    function pauseCommands(sleeping) {
      state.sleeping = sleeping;
      listen.textContent = listen.title = sleeping ? labels.wake : labels.sleep;
      if (sleeping) numbers([]);
      tell(sleeping ? labels.sleeping : labels.ready);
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
      if (action === 'wake' || action === 'sleep') { pauseCommands(action === 'sleep'); return; }
      if (state.sleeping && action !== 'help') { tell(labels.sleeping); return; }
      if (action === 'open') {
        const app = voiceApp(value,api);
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
    host.querySelector('form').onsubmit = event => { event.preventDefault(); if (state.ready) run(); };
    onClick(host,(action) => {
      if (action === 'voice-continue') {
        state.ready = true;
        state.language = language.value;
        welcome.hidden = true;
        program.hidden = false;
        setExamples();
        input.focus({preventScroll:true});
      }
      else if (action === 'voice-cancel' || action === 'voice-back') confirmSetup(action === 'voice-cancel');
      else if (action === 'voice-close') api.close?.();
      else if (action === 'guide') { state.guide = !state.guide; showGuide(); }
      else if (action === 'listen') pauseCommands(!state.sleeping);
      else if (action.startsWith('sample:')) { input.value = state.draft = samples[Number(action.slice(7))]; input.focus(); }
      else if (action.startsWith('control:')) clickControl(numbered[Number(action.slice(8))]);
    });
    confirm.onkeydown = event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      confirmSetup(false);
    };
    setExamples();
    showGuide();
    pauseCommands(state.sleeping);
    const timer = setInterval(placeMarkers,200);
    return () => {
      owner?.removeEventListener('click',checkTitleClose,true);
      editor.dispose();
      clearInterval(timer);
      markers.remove();
    };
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
