(() => {
  'use strict';

  const sessions = new WeakMap();
  const WORD = {
    name: ['名称', 'Name', '이름'], status: ['状态', 'Status', '상태'],
    type: ['类型', 'Type', '유형'], version: ['版本', 'Version', '버전'],
    description: ['描述', 'Description', '설명'], size: ['大小', 'Size', '크기'],
    ok: ['确定', 'OK', '확인'], cancel: ['取消', 'Cancel', '취소'],
    close: ['关闭', 'Close', '닫기'], help: ['帮助', 'Help', '도움말'],
    apply: ['应用', 'Apply', '적용'], refresh: ['刷新', 'Refresh', '새로 고침'],
    add: ['添加…', 'Add…', '추가…'], remove: ['删除', 'Remove', '제거'],
    configure: ['配置…', 'Configure…', '구성…'], properties: ['属性', 'Properties', '속성'],
    enabled: ['已启用', 'Enabled', '사용'], disabled: ['已禁用', 'Disabled', '사용 안 함'],
    yes: ['是', 'Yes', '예'], no: ['否', 'No', '아니요'],
    none: ['没有项目', 'No entries', '항목 없음'], local: ['本地', 'Local', '로컬'],
    actions: ['操作', 'Actions', '작업'],
    preview: ['网页示例 · 仅在本次会话中生效', 'Web demo · Changes apply to this session', '웹 예시 · 변경 사항은 이 세션에만 적용됩니다'],
    about: ['此窗口使用 SV09 网页示例数据。关闭网页会结束本次会话。', 'This window uses SV09 web demo data. Closing the page ends the session.', '이 창은 SV09 웹 예시 데이터를 사용합니다. 페이지를 닫으면 세션이 종료됩니다.']
  };

  const names = {
    iscsi: ['iSCSI 发起程序属性', 'iSCSI Initiator Properties', 'iSCSI 초기자 속성'],
    odbc32: ['ODBC 数据源管理器 (32 位)', 'ODBC Data Source Administrator (32-bit)', 'ODBC 데이터 원본 관리자(32비트)'],
    odbc64: ['ODBC 数据源管理器 (64 位)', 'ODBC Data Source Administrator (64-bit)', 'ODBC 데이터 원본 관리자(64비트)'],
    memdiag: ['Windows 内存诊断', 'Windows Memory Diagnostic', 'Windows 메모리 진단'],
    printmgmt: ['打印管理', 'Print Management', '인쇄 관리'],
    defrag: ['优化驱动器', 'Optimize Drives', '드라이브 최적화'],
    cleanmgr: ['磁盘清理', 'Disk Cleanup', '디스크 정리'],
    systeminfo: ['系统信息', 'System Information', '시스템 정보'],
    msconfig: ['系统配置', 'System Configuration', '시스템 구성'],
    remote: ['远程桌面连接', 'Remote Desktop Connection', '원격 데스크톱 연결']
  };

  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  const tidy = value => String(value ?? '').trim();
  const match = (value, query) => String(value).toLocaleLowerCase().includes(query.toLocaleLowerCase());
  const group = (caption, content) => '<fieldset><legend>' + esc(caption) + '</legend>' + content + '</fieldset>';
  const p = (value, cls = '') => '<p class="' + cls + '">' + esc(value) + '</p>';
  const row = (...children) => '<div class="svu-row">' + children.join('') + '</div>';
  const boxes = (...children) => '<div class="svu-buttons">' + children.join('') + '</div>';
  const glyphs = {
    back: '<path d="M9 3 4 8l5 5M4 8h9"/>', next: '<path d="m7 3 5 5-5 5m5-5H3"/>',
    refresh: '<path d="M13 6a5 5 0 1 0 0 4M13 2v4H9"/>', pane: '<rect x="2" y="3" width="12" height="10" rx="1"/><path d="M10 3v10"/>',
    folder: '<path d="M2 5V3h5l1 2h6v8H2z"/>', file: '<path d="M4 2h5l3 3v9H4zM9 2v4h3M6 9h4m-4 2h4"/>',
    help: '<circle cx="8" cy="8" r="6"/><path d="M6 6a2 2 0 1 1 3 2c-1 .6-1 1-1 1.5M8 11.5h.01"/>',
    search: '<circle cx="7" cy="7" r="4"/><path d="m10 10 4 4"/>', close: '<path d="m4 4 8 8m0-8-8 8"/>',
    print: '<path d="M4 6V2h8v4M4 11H2V6h12v5h-2m-8-2h8v5H4zm7-1h1"/>',
    device: '<rect x="2" y="3" width="12" height="8" rx="1"/><path d="M5 14h6m-3-3v3"/>',
    audio: '<path d="M2 6h3l4-3v10l-4-3H2zm9 0c2 1 2 3 0 4m2-6c3 2 3 6 0 8"/>'
  };
  const glyph = name => '<svg class="svu-glyph" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">' + glyphs[name] + '</svg>';
  const portNumber = value => /^\d{1,5}$/.test(tidy(value)) && Number(value) > 0 && Number(value) <= 65535;

  function mount(id, body, api) {
    if (!Object.hasOwn(views, id)) return;
    let session = sessions.get(api.state);
    if (!session) {
      session = Object.create(null);
      sessions.set(api.state, session);
    }
    const lang = { zh: 0, en: 1, ko: 2 }[api.lang] ?? 1;
    const l = (zh, en, ko) => [zh, en, ko][lang];
    const tr = value => Array.isArray(value) ? l(...value) : value;
    const w = key => tr(WORD[key]);
    const root = body.ownerDocument.createElement('section');
    root.className = 'svu svu-' + id;
    root.lang = ['zh-CN', 'en', 'ko'][lang];
    root.setAttribute('aria-label', tr(names[id]));
    body.replaceChildren(root);
    const actions = new Map();
    const changes = new Map();
    const timers = new Set();
    let modal = null;
    let status = '';
    let renderView;
    let requestedField = '';
    let dead = false;

    function control(key, label, handler, options = {}) {
      const { disabled = false, kind = '', pressed, expanded, title, tab = false, icon, iconOnly = false, menu = false } = options;
      if (handler) actions.set(key, handler);
      return '<button type="button" class="svu-button' + (kind ? ' svu-' + kind : '') +
        (iconOnly ? ' svu-icon-button' : '') + '" data-svu-action="' + esc(key) + '"' +
        (disabled ? ' disabled' : '') + ((title || iconOnly) ? ' title="' + esc(title || label) + '"' : '') +
        (iconOnly ? ' aria-label="' + esc(label) + '"' : '') +
        (menu ? ' data-svu-menu-toggle=""' : '') +
        (typeof expanded === 'boolean' ? ' aria-expanded="' + expanded + '"' : '') +
        (tab ? ' role="tab" aria-selected="' + Boolean(pressed) + '" tabindex="' + (pressed ? '0' : '-1') + '"' :
          typeof pressed === 'boolean' ? ' aria-pressed="' + pressed + '"' : '') +
        '>' + (icon ? glyph(icon) : '') + (iconOnly ? '' : esc(label)) + '</button>';
    }

    function input(key, label, value, handler, options = {}) {
      const { type = 'text', max = 80, attrs = '', inline = false } = options;
      changes.set(key, handler);
      return '<label class="svu-field' + (inline ? ' svu-inline' : '') + '">' + esc(label) +
        '<input data-svu-field="' + esc(key) + '" type="' + type + '" value="' + esc(value) + '"' +
        (type === 'text' || type === 'search' ? ' maxlength="' + max + '" autocomplete="off" spellcheck="false"' : '') +
        ' ' + attrs + '></label>';
    }

    function select(key, label, entries, value, handler, { disabled = false } = {}) {
      changes.set(key, handler);
      return '<label class="svu-field">' + esc(label) + '<select data-svu-field="' + esc(key) + '"' + (disabled ? ' disabled' : '') + '>' +
        entries.map(([option, caption]) => '<option value="' + esc(option) + '"' +
          (option === value ? ' selected' : '') + '>' + esc(caption) + '</option>').join('') + '</select></label>';
    }

    function check(key, label, isChecked, handler, opts = {}) {
      changes.set(key, handler);
      return '<label class="svu-check"><input data-svu-field="' + esc(key) + '" type="' +
        (opts.group ? 'radio" name="svu-' + esc(id + '-' + opts.group) : 'checkbox') + '"' +
        (isChecked ? ' checked' : '') + (opts.disabled ? ' disabled' : '') +
        '><span>' + esc(label) + '</span></label>';
    }

    function tabs(entries, value, onTab) {
      return '<nav class="svu-tabs" role="tablist" aria-label="' + esc(l('选项卡', 'Tabs', '탭')) + '">' +
        entries.map(([key, caption]) => control('tab-' + key, caption, () => onTab(key), {
          tab: true, pressed: key === value
        })).join('') + '</nav>';
    }

    function table(headers, rows, options = {}) {
      const { empty = w('none'), cls = '', selected, onSelect, title } = options;
      return '<div class="svu-list ' + cls + '"><table' +
        (title ? ' aria-label="' + esc(title) + '"' : '') + '><thead><tr>' +
        headers.map(label => '<th scope="col">' + esc(label) + '</th>').join('') + '</tr></thead><tbody>' +
        (rows.length ? rows.map(([key, ...cells]) => '<tr' + (selected === key ? ' class="svu-selected"' : '') + '>' +
          cells.map((cell, index) => '<td>' + (index === 0 && onSelect ? control('item-' + key, cell, () => onSelect(key), {
            kind: 'cell', pressed: selected === key
          }) : esc(cell)) + '</td>').join('') + '</tr>').join('') :
          empty ? '<tr><td colspan="' + headers.length + '" class="svu-empty">' + esc(empty) + '</td></tr>' : '') +
        '</tbody></table></div>';
    }

    function art(key) {
      return '<span class="svu-icon" aria-hidden="true">' + (api.icon?.(key) || '') + '</span>';
    }

    function heading(text, sub = '', icon = id) {
      return '<header class="svu-heading">' + art(icon) + '<div><h2>' + esc(text) + '</h2>' +
        (sub ? p(sub) : '') + '</div></header>';
    }

    function toolbar(...children) {
      return '<nav class="svu-menu">' + children.join('') + '</nav>';
    }

    function main(content, className = '') {
      return '<div class="svu-main ' + className + '">' + content + '</div>';
    }

    function footer(...children) {
      return '<footer class="svu-footer">' + children.join('') + '</footer>';
    }

    function notify(message) {
      status = message;
      if (modal) modal.message = message;
    }

    function dialog(title, contents, { nested = false, icon = '' } = {}) {
      const activeAction = root.ownerDocument.activeElement?.dataset?.svuAction || '';
      const invokingAction = modal && !nested ? modal.invokingAction : activeAction;
      modal = { title, contents, icon, invokingAction, previous: nested ? modal : null, message: '' };
    }

    function dismiss() {
      modal = modal?.previous ?? null;
    }

    function help() {
      dialog(w('help'), () => p(w('about')) + boxes(control('dialog-ok', w('ok'), dismiss)));
    }

    function confirm(title, prompt, confirmLabel, onConfirm) {
      dialog(title, () => p(prompt) + boxes(control('dialog-confirm', confirmLabel, () => {
        dismiss();
        onConfirm();
      }, { kind: 'primary' }), control('dialog-cancel', w('cancel'), dismiss)));
    }

    function after(handler, delay) {
      const handle = setTimeout(() => {
        timers.delete(handle);
        if (!dead) {
          handler();
          repaint();
        }
      }, delay);
      timers.add(handle);
    }

    const indexed = (collection, key, make) => {
      if (!Object.hasOwn(collection, key)) collection[key] = make();
      return collection[key];
    };
    const state = make => indexed(session, id, make);
    const clearStatus = () => notify('');
    const focusField = key => { requestedField = key; };
    const close = (label = w('close')) => control('close', label, () => api.close?.());
    const helpButton = () => control('help', w('help'), help);
    const formatAmount = new Intl.NumberFormat(root.lang, { maximumFractionDigits: 1 });
    const round = number => formatAmount.format(number);
    const empty = text => p(text || w('none'), 'svu-empty');
    const appName = key => api.name?.(key) || tr(names[key] || key);
    const progress = (value, label) => '<label class="svu-progress"><span>' + esc(label) +
      '</span><progress max="100" value="' + value + '"></progress></label>';

    const c = {
      root, id, api, session, l, tr, w, control, input, select, check, tabs, table, heading, toolbar, main, footer, art,
      notify, clearStatus, focusField, dialog, dismiss, help, confirm, after, state, indexed, close, helpButton,
      round, empty, appName, progress
    };
    renderView = views[id](c);

    function repaint(focusKey = '', fieldKey = '', selection = null) {
      actions.clear();
      changes.clear();
      const focused = root.ownerDocument.activeElement;
      const priorAction = focusKey || (root.contains(focused) ? focused.dataset.svuAction : '');
      const priorField = requestedField || fieldKey || (root.contains(focused) ? focused.dataset.svuField : '');
      requestedField = '';
      const scrollTargets = '.svu-list, .svu-main, .svu-core, .svu-tree, .svu-modal';
      const scrolls = [...root.querySelectorAll(scrollTargets)].map(node => [node.scrollTop, node.scrollLeft]);
      const priorDialog = root.querySelector('.svu-modal');
      const priorTitle = priorDialog?.dataset.svuTitle;
      const priorInvokingAction = priorDialog?.dataset.svuOpener;
      const message = '<div class="svu-status" role="status">' + esc(status || w('preview')) + '</div>';
      let inner = '<div class="svu-core"' + (modal ? ' inert' : '') + '>' + renderView() + message + '</div>';
      if (modal) {
        inner += '<div class="svu-shade"><section class="svu-modal" role="dialog" aria-modal="true" aria-label="' +
          esc(modal.title) + '" data-svu-title="' + esc(modal.title) + '" data-svu-opener="' + esc(modal.invokingAction) +
          '" tabindex="-1"><header><span>' + (modal.icon ? glyph(modal.icon) : '') + esc(modal.title) + '</span>' +
          control('utility-dialog-close', w('close'), dismiss, { icon: 'close', iconOnly: true, kind: 'title-close' }) +
          '</header><div class="svu-modal-content">' + modal.contents() +
          (modal.message ? '<div class="svu-modal-status" role="status">' + esc(modal.message) + '</div>' : '') +
          '</div></section></div>';
      }
      root.innerHTML = inner;
      const newScrolls = root.querySelectorAll(scrollTargets);
      newScrolls.forEach((el, i) => { if (scrolls[i]) [el.scrollTop, el.scrollLeft] = scrolls[i]; });
      const getControl = key => [...root.querySelectorAll('[data-svu-action]')].find(node => node.dataset.svuAction === key);
      const field = [...root.querySelectorAll('[data-svu-field]')].find(node => node.dataset.svuField === priorField);
      const activePane = modal ? root.querySelector('.svu-modal') : root;
      const changedDialog = priorTitle !== modal?.title;
      const restored = changedDialog ? getControl(priorInvokingAction) : null;
      const target = changedDialog ? restored : field || getControl(priorAction);
      if (target && activePane.contains(target) && !target.disabled) {
        target.focus({ preventScroll: true });
        if (selection && typeof target.selectionStart === 'number') target.setSelectionRange(...selection);
      } else if (modal) {
        const fields = [...activePane.querySelectorAll('.svu-modal-content input, .svu-modal-content select, .svu-modal-content button')];
        (fields.find(el => !el.disabled) || activePane).focus({ preventScroll: true });
      }
    }

    root.onclick = event => {
      const button = event.target.closest('[data-svu-action]');
      if (!button || button.disabled) return;
      const key = button.dataset.svuAction;
      if (!actions.has(key)) return;
      actions.get(key)();
      if (!dead) repaint(key);
      if (key === 'find-info') exposeResult();
    };

    function exposeResult() {
      const selected = root.querySelector('.svu-selected');
      const list = selected?.closest('.svu-list');
      if (!list) return;
      const item = selected.getBoundingClientRect();
      const visible = list.getBoundingClientRect();
      if (item.bottom > visible.bottom || item.top < visible.top + 24) list.scrollTop += item.top - visible.top - 28;
    }

    function change(event, live) {
      const target = event.target;
      const field = changes.get(target.dataset.svuField);
      if (!field) return;
      const textual = ['text', 'search'].includes(target.type);
      if (textual !== live || (live && event.isComposing)) return;
      const result = field(['checkbox', 'radio'].includes(target.type) ? target.checked : target.value);
      if (result === true || !textual) {
        repaint('', target.dataset.svuField, textual ? [target.selectionStart, target.selectionEnd] : null);
      }
    }

    root.oninput = event => change(event, true);
    root.oncompositionend = event => change(event, true);
    root.onchange = event => change(event, false);
    root.onkeydown = event => {
      if (modal && event.key === 'Escape') {
        event.stopPropagation();
        event.preventDefault();
        dismiss();
        repaint();
        return;
      }
      if (modal && event.key === 'Tab') {
        const controls = [...root.querySelectorAll('.svu-modal input, .svu-modal select, .svu-modal button')].filter(item => !item.disabled);
        const first = controls[0];
        const last = controls.at(-1);
        if ((event.shiftKey && event.target === first) || (!event.shiftKey && event.target === last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }
      if (!modal && event.key === 'Escape') {
        const activeMenu = [...root.querySelectorAll('[data-svu-menu-toggle]')].find(el => el.getAttribute('aria-expanded') === 'true');
        if (activeMenu) {
          event.stopPropagation();
          event.preventDefault();
          activeMenu.click();
          return;
        }
      }
      const fieldAction = event.target.dataset.svuEnter;
      const enterButton = fieldAction && root.querySelector('[data-svu-action="' + fieldAction + '"]');
      if (event.key === 'Enter' && !event.isComposing && enterButton && !enterButton.disabled && actions.has(fieldAction)) {
        event.preventDefault();
        event.stopPropagation();
        actions.get(fieldAction)();
        if (!dead) repaint(fieldAction);
        if (fieldAction === 'find-info') exposeResult();
        return;
      }
      const tab = event.target.closest('[role="tab"]');
      if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
        const items = [...tab.parentElement.querySelectorAll('[role="tab"]')];
        const offset = event.key === 'ArrowLeft' ? -1 : 1;
        const index = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 :
          (items.indexOf(tab) + offset + items.length) % items.length;
        event.preventDefault();
        event.stopPropagation();
        items[index].click();
      }
    };

    const unwatch = ['defrag','systeminfo'].includes(id) ? api.drive?.watch?.(() => repaint()) : null;
    repaint();
    return () => {
      unwatch?.();
      dead = true;
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      root.remove();
    };
  }

  function iscsi(c) {
    const { l, w, control: b, table, tabs, main, footer, close, input, select, check, dialog, dismiss,
      notify, state, helpButton, confirm } = c;
    const portal = '192.0.2.40';
    const target = 'iqn.2026-12.example.sv09:storage';
    const s = state(() => ({ enabled: false, discovered: false, portal: '', port: '3260', connected: false,
      favorite: false, volume: false, isns: false, radius: false, multipath: false,
      initiator: 'iqn.2026-12.example.sv09:initiator' }));
    let consentResolved = s.enabled;
    let tab = 'targets';
    let host = '';
    let address = portal;
    let port = '3260';
    let initiator = s.initiator;
    let targetSelected = s.discovered || s.connected;
    let favorite = true;
    let multipath = false;
    let catalogChoice = 'sample';
    c.api.resize?.(...(consentResolved ? [482, 665] : [473, 172]));
    const knownPortal = value => value === portal || value.toLowerCase() === 'storage.example.test';
    const labels = [
      ['targets', l('目标', 'Targets', '대상')], ['discovery', l('发现', 'Discovery', '검색')],
      ['favorites', l('收藏的目标', 'Favorite Targets', '즐겨찾는 대상')], ['volumes', l('卷和设备', 'Volumes and Devices', '볼륨 및 장치')],
      ['radius', 'RADIUS'], ['configuration', l('配置', 'Configuration', '구성')]
    ];
    const targetStatus = () => s.connected ? l('已连接（示例）', 'Connected (demo)', '연결됨(예시)') :
      l('不活动', 'Inactive', '비활성');
    const connect = () => {
      s.connected = true;
      s.favorite ||= favorite;
      s.multipath = multipath;
      notify(l('示例目标已接入本页的模拟会话。', 'The demo target is attached to this simulated session.', '예시 대상이 이 모의 세션에 연결되었습니다.'));
    };
    const openConnection = (quick = false) => {
      favorite = true;
      multipath = false;
      dialog(quick ? l('快速连接', 'Quick Connect', '빠른 연결') : l('连接到目标', 'Connect To Target', '대상에 연결'), () =>
        (quick ? table([l('发现的目标', 'Discovered target', '검색된 대상'), w('status')], [['quick', target, targetStatus()]]) : p(target, 'svu-command')) +
        check('favorite-choice', l('将此连接添加到收藏的目标列表', 'Add this connection to the list of Favorite Targets', '이 연결을 즐겨찾는 대상 목록에 추가'), favorite, value => { favorite = value; }) +
        check('iscsi-multipath', l('启用多路径（示例）', 'Enable multi-path (demo)', '다중 경로 사용(예시)'), multipath, value => { multipath = value; }) +
        boxes(b('iscsi-session-info', l('高级…', 'Advanced…', '고급…'), () => {
          dialog(l('高级设置', 'Advanced Settings', '고급 설정'), () =>
            group(l('连接设置', 'Connection settings', '연결 설정'), p(s.portal + ':' + s.port, 'svu-command') +
              p(l('本地适配器：SV09 虚拟发起程序', 'Local adapter: SV09 virtual initiator', '로컬 어댑터: SV09 가상 초기자'))) +
            boxes(b('iscsi-advanced-ok', w('ok'), dismiss)), { nested: true, icon: 'device' });
        }), b('dialog-connect', quick ? l('连接', 'Connect', '연결') : w('ok'), () => { dismiss(); connect(); },
          { kind: 'primary', disabled: s.connected }), b('dialog-cancel', s.connected ? w('close') : w('cancel'), dismiss)), { icon: 'device' });
    };
    function discover(value, proposedPort = '3260') {
      const address = tidy(value);
      if (!knownPortal(address)) {
        notify(l('示例目录无此门户。请使用 192.0.2.40。', 'That portal is outside the demo catalog. Use 192.0.2.40.', '예시 카탈로그에 없는 포털입니다. 192.0.2.40을 사용하세요.'));
        return false;
      }
      if (!portNumber(proposedPort) || Number(proposedPort) !== 3260) {
        notify(l('此示例门户使用端口 3260。', 'This demo portal uses port 3260.', '이 예시 포털은 포트 3260을 사용합니다.'));
        return false;
      }
      s.portal = address;
      s.port = String(Number(proposedPort));
      s.discovered = true;
      targetSelected = true;
      notify(l('在示例目录中找到 1 个目标。', 'Found one target in the demo catalog.', '예시 카탈로그에서 대상 1개를 찾았습니다.'));
      return true;
    }
    function quickConnect() {
      if (discover(host)) openConnection(true);
    }
    function showProperties(enable) {
      s.enabled = enable;
      consentResolved = true;
      c.api.resize?.(482, 665);
      c.focusField('target-host');
    }
    function targetPanel() {
      return group(l('快速连接', 'Quick Connect', '빠른 연결'),
        p(l('输入示例目标门户 192.0.2.40 或 storage.example.test。', 'Enter the demo target portal 192.0.2.40 or storage.example.test.', '예시 대상 포털 192.0.2.40 또는 storage.example.test를 입력하세요.')) +
        row(input('target-host', l('目标', 'Target', '대상'), host, value => { host = value; return true; },
          { inline: true, attrs: 'placeholder="192.0.2.40" data-svu-enter="quick-connect"' }),
          b('quick-connect', l('快速连接…', 'Quick Connect…', '빠른 연결…'), quickConnect, { disabled: !tidy(host) }))) +
        group(l('发现的目标', 'Discovered targets', '검색된 대상'),
          table([w('name'), w('status')], s.discovered || s.connected ? [['target', target, targetStatus()]] : [], {
            onSelect: () => { targetSelected = true; }, selected: targetSelected ? 'target' : '', empty: ''
          }) + '<div class="svu-after-list">' + boxes(
            b('connect-target', l('连接', 'Connect', '연결'), () => openConnection(), { disabled: !targetSelected || s.connected }),
            b('disconnect-target', l('断开连接', 'Disconnect', '연결 끊기'), () =>
              confirm(l('断开连接', 'Disconnect', '연결 끊기'), target, w('ok'), () => {
                s.connected = false;
                s.volume = false;
                targetSelected = s.discovered;
                notify(l('示例目标已断开。', 'The demo target was detached.', '예시 대상의 연결이 해제되었습니다.'));
              }), { disabled: !s.connected }),
            b('target-properties', w('properties'), () => dialog(w('properties'), () => p(target) +
              table([w('name'), w('status')], [['session', l('示例会话', 'Demo session', '예시 세션'), targetStatus()],
                ['multipath', l('多路径', 'Multi-path', '다중 경로'), w(s.connected && s.multipath ? 'enabled' : 'disabled')]]) +
              boxes(b('dialog-ok', w('ok'), dismiss))), { disabled: !targetSelected }),
            b('refresh-targets', w('refresh'), () => { if (s.portal) discover(s.portal, s.port); else notify(l('尚未配置目标门户。', 'No target portals are configured.', '구성된 대상 포털이 없습니다.')); }, { icon: 'refresh' })
          ) + '</div>');
    }
    function discoveryPanel() {
      return group(l('目标门户', 'Target portals', '대상 포털'),
        table([l('地址', 'Address', '주소'), l('端口', 'Port', '포트')], s.portal ? [['portal', s.portal, s.port]] : [], { empty: '' }) +
        '<div class="svu-after-list">' + boxes(b('discover-portal', l('发现门户…', 'Discover Portal…', '포털 검색…'), () => {
          address = s.portal || portal;
          port = s.port;
          dialog(l('发现目标门户', 'Discover Target Portal', '대상 포털 검색'), () =>
            input('portal-address', l('示例 IP 地址或 DNS 名称', 'Demo IP address or DNS name', '예시 IP 주소 또는 DNS 이름'), address, value => { address = value; }, { attrs: 'data-svu-enter="dialog-portal"' }) +
            input('portal-port', l('端口', 'Port', '포트'), port, value => { port = value; }, { max: 5, attrs: 'inputmode="numeric" data-svu-enter="dialog-portal"' }) +
            p('192.0.2.40 · storage.example.test · 3260', 'svu-muted') +
            boxes(b('dialog-portal', w('ok'), () => { if (discover(address, port)) dismiss(); }, { kind: 'primary' }), b('dialog-cancel', w('cancel'), dismiss)), { icon: 'device' });
        }), b('remove-portal', w('remove'), () => {
          s.portal = '';
          s.discovered = false;
          targetSelected = s.connected;
          notify(l('已从示例列表移除门户。', 'Portal removed from the demo list.', '예시 목록에서 포털을 제거했습니다.'));
        }, { disabled: !s.portal })) + '</div>') +
        serverPanel('isns', l('iSNS 服务器', 'iSNS servers', 'iSNS 서버'), '192.0.2.41');
    }
    function serverPanel(key, label, ip) {
      return group(label, table([l('服务器地址', 'Server address', '서버 주소')], s[key] ? [[key, ip]] : [], { empty: '' }) +
        '<div class="svu-after-list">' + boxes(b('add-' + key, w('add'), () => {
          catalogChoice = 'sample';
          dialog(label, () => select('iscsi-catalog', l('示例地址', 'Demo address', '예시 주소'), [['sample', ip]], catalogChoice,
            value => { catalogChoice = value; }) + p(l('此条目仅登记在网页目录中。', 'This entry is recorded in the web catalog.', '이 항목은 웹 카탈로그에 등록됩니다.'), 'svu-muted') +
            boxes(b('save-' + key, w('ok'), () => { s[key] = catalogChoice === 'sample'; dismiss(); }), b('dialog-cancel', w('cancel'), dismiss)));
        }, { disabled: s[key] }), b('remove-' + key, w('remove'), () => { s[key] = false; }, { disabled: !s[key] })) + '</div>');
    }
    function preferences() {
      if (tab === 'favorites') {
        return group(l('收藏的目标', 'Favorite targets', '즐겨찾는 대상'),
          table([w('name'), l('目标门户', 'Target portal', '대상 포털')], s.favorite ? [['favorite', target, s.portal || portal]] : []) +
          '<div class="svu-after-list">' + boxes(b('remove-favorite', w('remove'), () => { s.favorite = false; notify(l('已移除示例收藏。', 'Demo favorite removed.', '예시 즐겨찾기를 제거했습니다.')); }, { disabled: !s.favorite })) + '</div>');
      }
      if (tab === 'volumes') {
        return group(l('卷和设备列表', 'Volume and device list', '볼륨 및 장치 목록'),
          table([w('name'), w('type')], s.volume ? [['sample-volume', 'SV09 iSCSI Volume', 'SCSI LUN 0']] : []) +
          '<div class="svu-after-list">' + boxes(
            b('auto-configure-volume', l('自动配置', 'Auto Configure', '자동 구성'), () => {
              s.volume = true;
              notify(l('示例会话绑定了 1 个虚拟卷。', 'One virtual volume was bound to the demo session.', '가상 볼륨 1개를 예시 세션에 연결했습니다.'));
            }, { disabled: !s.connected || s.volume }),
            b('remove-volume', w('remove'), () => { s.volume = false; }, { disabled: !s.volume })) + '</div>');
      }
      if (tab === 'radius') {
        return serverPanel('radius', l('RADIUS 服务器', 'RADIUS servers', 'RADIUS 서버'), '192.0.2.42');
      }
      return group(l('发起程序名称', 'Initiator name', '초기자 이름'),
        p(s.initiator, 'svu-command') + boxes(b('change-iqn', l('更改…', 'Change…', '변경…'), () => {
          initiator = s.initiator;
          dialog(l('更改发起程序名称', 'Change Initiator Name', '초기자 이름 변경'), () =>
            input('initiator-name', l('示例 IQN', 'Demo IQN', '예시 IQN'), initiator, value => { initiator = value; }, { max: 120, attrs: 'data-svu-enter="dialog-save-iqn"' }) +
            boxes(b('dialog-save-iqn', w('ok'), () => {
              if (!/^iqn\.\d{4}-\d{2}\.[a-z0-9.-]+:[a-z0-9.:-]+$/i.test(tidy(initiator))) {
                notify(l('请输入有效的示例 IQN。', 'Enter a valid demo IQN.', '올바른 예시 IQN을 입력하세요.'));
                return;
              }
              s.initiator = tidy(initiator);
              dismiss();
              notify(l('已保存示例发起程序名称。', 'Demo initiator name saved.', '예시 초기자 이름을 저장했습니다.'));
            }), b('dialog-cancel', w('cancel'), dismiss)));
        })));
    }
    return () => {
      c.api.setTitle?.(consentResolved ? c.tr(names.iscsi) : 'Microsoft iSCSI');
      if (!consentResolved) {
        return main('<div class="svu-prompt">' + c.art('iscsi') + '<div>' +
          p(l('启用 Microsoft iSCSI 发起程序？', 'Enable the Microsoft iSCSI Initiator?', 'Microsoft iSCSI 초기자를 사용하시겠습니까?'), 'svu-prompt-title') +
          p(l('选择「是」会启用模拟服务，两种选择都可打开网页示例属性。', 'Yes enables the simulated service. Either choice opens the demo properties.', '예를 선택하면 모의 서비스가 켜집니다. 두 선택 모두 예시 속성을 엽니다.')) +
          '</div></div>', 'svu-prompt-area') + footer(b('enable-demo', w('yes'), () => showProperties(true), { kind: 'primary' }),
          b('decline-demo', w('no'), () => showProperties(false)));
      }
      return tabs(labels, tab, value => { tab = value; c.clearStatus(); }) +
        main(tab === 'targets' ? targetPanel() : tab === 'discovery' ? discoveryPanel() : preferences()) +
        footer(close(w('ok')), b('close-iscsi-cancel', w('cancel'), () => c.api.close?.()), helpButton());
    };
  }

  const DRIVER_DATA = {
    sql: ['SQL Server', '10.00.29716.1001', 'SQLSRV32.DLL'],
    access: ['Microsoft Access Driver (*.mdb)', '10.00.29716.1001', 'ODBCJT32.DLL'],
    excel: ['Microsoft Excel Driver (*.xls)', '10.00.29716.1001', 'ODBCJT32.DLL'],
    text: ['Microsoft Text Driver (*.txt; *.csv)', '10.00.29716.1001', 'ODBCJT32.DLL']
  };

  function odbc(c) {
    const { id, l, w, control: b, table, tabs, main, footer, close, input, select, check, dialog,
      dismiss, confirm, notify, state, indexed, session, helpButton } = c;
    const bits = id === 'odbc32' ? '32' : '64';
    const architecture = bits + l(' 位', '-bit', '비트');
    c.api.setTitle?.(c.tr(names[id]));
    const entries = bits === '32' ? ['sql', 'access', 'excel', 'text'] : ['sql'];
    c.api.resize?.(686, 526);
    const user = indexed(session, 'odbcUser', () => []);
    const s = state(() => ({ system: [], file: [], next: 0, tracing: false, trace: [], pooling: new Set(['sql']) }));
    const labels = [
      ['user', l('用户 DSN', 'User DSN', '사용자 DSN')], ['system', l('系统 DSN', 'System DSN', '시스템 DSN')],
      ['file', l('文件 DSN', 'File DSN', '파일 DSN')], ['drivers', l('驱动程序', 'Drivers', '드라이버')],
      ['tracing', l('跟踪', 'Tracing', '추적')], ['pooling', l('连接池', 'Connection Pooling', '연결 풀링')],
      ['about', l('关于', 'About', '정보')]
    ];
    let tab = 'user';
    let selected = '';
    let draft;
    let poolDriver = 'sql';
    let inspectedDriver = '';
    const driverName = key => DRIVER_DATA[key][0];
    const data = () => tab === 'user' ? user : s[tab];
    const allowedName = value => value && value.length <= 32 && !/[\[\]{}(),;?*=!@\\/<>:"|]/.test(value);
    const record = (operation, item) => {
      if (!s.tracing) return;
      s.trace.unshift([operation, item.name, driverName(item.driver)]);
      s.trace.length = Math.min(s.trace.length, 16);
    };
    const driverSelect = () => select('dsn-driver', l('驱动程序', 'Driver', '드라이버'),
      entries.map(key => [key, driverName(key)]), draft.driver, value => { draft.driver = value; });
    function startDsn() {
      inspectedDriver = entries[0];
      dialog(l('创建新数据源', 'Create New Data Source', '새 데이터 원본 만들기'), () =>
        p(l('选择用于此示例数据源的驱动程序。', 'Select a driver for this demo data source.', '이 예시 데이터 원본에 사용할 드라이버를 선택하세요.')) +
        table([w('name'), w('version')], entries.map(key => [key, driverName(key), DRIVER_DATA[key][1]]), {
          selected: inspectedDriver, onSelect: key => { inspectedDriver = key; }
        }) + boxes(b('choose-dsn-driver', l('下一步', 'Next', '다음'), () => editDsn(null, inspectedDriver), { kind: 'primary' }),
          b('dialog-cancel', w('cancel'), dismiss)), { icon: 'file' });
    }
    function editDsn(item, driver = entries[0]) {
      draft = item ? { ...item } : { name: '', driver: entries[0], description: '', bits };
      if (!item) draft.driver = driver;
      const title = item ? l('配置示例数据源', 'Configure Demo Data Source', '예시 데이터 원본 구성') :
        l('设置示例数据源', 'Set Up Demo Data Source', '예시 데이터 원본 설정');
      function validate() {
        const name = tidy(draft.name);
          if (!allowedName(name)) {
            notify(l('请输入有效的 DSN 名称。', 'Enter a valid DSN name.', '올바른 DSN 이름을 입력하세요.'));
            return false;
          }
          if (data().some(other => other.name.toLowerCase() === name.toLowerCase() && other.key !== draft.key)) {
            notify(l('已有同名数据源。', 'A data source already uses that name.', '같은 이름의 데이터 원본이 있습니다.'));
            return false;
          }
        return true;
      }
      dialog(title, () => driverSelect() +
        input('dsn-name', l('示例数据源名称', 'Demo data source name', '예시 데이터 원본 이름'), draft.name, value => { draft.name = value; },
          { max: 32, attrs: 'placeholder="SV09 Reports" data-svu-enter="dialog-save-dsn"' }) +
        input('dsn-description', w('description'), draft.description, value => { draft.description = value; }, { max: 80 }) +
        p(l('示例目录：SV09 本地样本', 'Sample catalog: SV09 local fixtures', '예시 카탈로그: SV09 로컬 샘플'), 'svu-muted') +
        boxes(b('test-demo-dsn', l('测试定义', 'Test Definition', '정의 테스트'), () => {
          if (!validate()) return;
          record('TEST', { ...draft, name: tidy(draft.name) });
          dialog(l('示例测试结果', 'Demo Test Result', '예시 테스트 결과'), () =>
            table([l('检查', 'Check', '검사'), w('status')], [
              ['name', l('名称与位数', 'Name and architecture', '이름 및 아키텍처'), tidy(draft.name) + ' · ' + architecture],
              ['driver', l('已登记驱动程序', 'Registered driver', '등록된 드라이버'), driverName(draft.driver)],
              ['catalog', l('示例数据表', 'Sample data table', '예시 데이터 테이블'), 'SV09.SampleRows · 3']
            ]) + boxes(b('test-dsn-ok', w('ok'), dismiss)), { nested: true, icon: 'file' });
        }), b('dialog-save-dsn', w('ok'), () => {
          if (!validate()) return;
          const name = tidy(draft.name);
          draft.name = name;
          if (item && !data().includes(item)) {
            dismiss();
            notify(l('此示例数据源已被移除。', 'This demo data source has been removed.', '이 예시 데이터 원본은 제거되었습니다.'));
            return;
          }
          if (item) Object.assign(item, draft);
          else {
            draft.key = 'dsn-' + bits + '-' + ++s.next;
            data().push(draft);
          }
          selected = draft.key;
          record(item ? 'CONFIGURE' : 'ADD', draft);
          dismiss();
          notify(l('示例 DSN 已保存。', 'Demo DSN saved.', '예시 DSN을 저장했습니다.'));
        }, { kind: 'primary' }), b('dialog-cancel', w('cancel'), dismiss)), { icon: 'file' });
    }
    function dsnPanel() {
      const list = data();
      const current = list.find(item => item.key === selected);
      const editable = current?.bits === bits;
      const cols = tab === 'file' ? [l('文件名', 'File name', '파일 이름'), l('驱动程序', 'Driver', '드라이버')] :
        [w('name'), l('平台', 'Platform', '플랫폼'), l('驱动程序', 'Driver', '드라이버')];
      const rows = list.map(item => tab === 'file' ? [item.key, item.name + '.dsn', driverName(item.driver)] :
        [item.key, item.name, item.bits + l(' 位', '-bit', '비트'), driverName(item.driver)]);
      const remove = () => confirm(w('remove'), l('从本页数据源列表移除 ', 'Remove this demo data source? ', '이 예시 데이터 원본을 제거할까요? ') + current.name,
        w('remove'), () => {
          const index = list.findIndex(item => item.key === current.key);
          if (index !== -1) {
            list.splice(index, 1);
            record('REMOVE', current);
          }
          selected = '';
          notify(l('已移除示例数据源。', 'Demo data source removed.', '예시 데이터 원본을 제거했습니다.'));
        });
      return group(labels.find(([key]) => key === tab)[1], (tab === 'file' ? p('C:\\SV09\\DemoDSN', 'svu-command') : '') +
        '<div class="svu-list-actions">' + table(cols, rows, {
          selected, onSelect: value => { selected = value; c.clearStatus(); }, title: labels.find(([key]) => key === tab)[1], empty: ''
        }) + boxes(b('add-dsn', w('add'), startDsn), b('remove-dsn', w('remove'), remove, { disabled: !editable }),
          b('configure-dsn', w('configure'), () => editDsn(current), { disabled: !editable })) + '</div>' +
        '<div class="svu-after-list">' + p(current && !editable ?
          l('请使用与此数据源位数匹配的管理器进行配置。', 'Use the administrator that matches this data source architecture to configure it.', '이 데이터 원본의 아키텍처와 일치하는 관리자를 사용하여 구성하세요.') :
          l('选中数据源可查看驱动程序并管理示例定义。', 'Select a data source to view its driver and manage its demo definition.', '데이터 원본을 선택하여 드라이버를 보고 예시 정의를 관리하세요.'), 'svu-muted') +
        (current?.description ? p(current.description) : '') + '</div>') +
        (tab === 'user' && !list.length ? boxes(b('odbc-load-samples', l('加入示例数据源', 'Load Sample Data Sources', '예시 데이터 원본 불러오기'), () => {
          user.push({ key: 'user-sv09', name: 'SV09 Preview', driver: 'sql', bits: '64', description: 'SV09' },
            { key: 'user-legacy', name: 'Legacy Catalog', driver: 'access', bits: '32', description: 'SV09' });
        }, { icon: 'file' })) : '');
    }
    function otherPanel() {
      const driver = l('驱动程序', 'Driver', '드라이버');
      if (tab === 'drivers') {
        return group(l('已安装的示例 ODBC 驱动程序', 'Installed demo ODBC drivers', '설치된 예시 ODBC 드라이버'),
          table([w('name'), w('version'), l('文件', 'File', '파일')],
            entries.map(key => [key, ...DRIVER_DATA[key]]), { selected: inspectedDriver, onSelect: key => { inspectedDriver = key; } }) +
          (inspectedDriver ? p(DRIVER_DATA[inspectedDriver][2] + ' · ' + architecture, 'svu-vspace svu-muted') : ''));
      }
      if (tab === 'tracing') {
        return group(l('ODBC 调用跟踪', 'ODBC Call Tracing', 'ODBC 호출 추적'),
          p(s.tracing ? l('示例跟踪已开启。', 'Demo tracing is on.', '예시 추적이 켜져 있습니다.') :
            l('示例跟踪已停止。', 'Demo tracing is off.', '예시 추적이 꺼져 있습니다.'), 'svu-note') +
          p(l('跟踪记录示例定义的添加、配置、测试和移除。', 'Tracing records demo definitions as they are added, configured, tested, and removed.', '추적에는 예시 정의를 추가, 구성, 테스트, 제거한 내역이 기록됩니다.')) +
          table([l('操作', 'Operation', '작업'), w('name'), driver], s.trace.map((entry, index) => [index, ...entry]), { empty: '' }) +
          '<div class="svu-after-list">' +
          boxes(b('toggle-trace', s.tracing ? l('立即停止跟踪', 'Stop Tracing Now', '지금 추적 중지') :
            l('立即开始跟踪', 'Start Tracing Now', '지금 추적 시작'), () => { s.tracing = !s.tracing; }),
            b('clear-odbc-trace', l('清空记录', 'Clear log', '로그 지우기'), () => { s.trace.length = 0; }, { disabled: !s.trace.length })) + '</div>');
      }
      if (tab === 'pooling') {
        return group(l('驱动程序连接池', 'Driver Connection Pooling', '드라이버 연결 풀링'),
          table([driver, w('status')], entries.map(key => [key, driverName(key), w(s.pooling.has(key) ? 'enabled' : 'disabled')]),
            { selected: poolDriver, onSelect: key => { poolDriver = key; } }) +
          '<div class="svu-after-list">' + check('pool-enabled', l('为选定驱动程序启用模拟连接池', 'Enable demo pooling for selected driver', '선택한 드라이버의 예시 풀링 사용'),
            s.pooling.has(poolDriver), value => { if (value) s.pooling.add(poolDriver); else s.pooling.delete(poolDriver); }) + '</div>');
      }
      return group(l('ODBC 核心组件', 'ODBC Core Components', 'ODBC 핵심 구성 요소'),
        p(architecture + ' · 29716.1001') + table([w('name'), w('version')], [
          ['odbc32', 'ODBC32.DLL', '10.00.29716.1001'], ['odbcint', 'ODBCINT.DLL', '10.00.29716.1001']
        ]));
    }
    return () => tabs(labels, tab, value => { tab = value; selected = ''; inspectedDriver = ''; c.clearStatus(); }) +
      main(['user', 'system', 'file'].includes(tab) ? dsnPanel() : otherPanel(), 'svu-odbc-panel') +
      footer(close(w('ok')), b('odbc-cancel', w('cancel'), () => c.api.close?.()), helpButton());
  }

  function memory(c) {
    const { l, w, control: b, main, footer, close, select, confirm, state, notify, after,
      heading, progress, round } = c;
    const s = state(() => ({ plan: null, mode: 'standard', passes: '2', result: null }));
    c.api.resize?.(...(s.result ? [480, 405] : s.plan ? [480, 353] : [397, 281]));
    const modes = [
      ['basic', l('基本', 'Basic', '기본')], ['standard', l('标准', 'Standard', '표준')],
      ['extended', l('扩展', 'Extended', '확장')]
    ];
    let advanced = false;
    let running = false;
    let completed = 0;
    let generation = 0;
    const later = l('下次启动时', 'At next startup', '다음 시작 시');
    const now = l('立即运行示例', 'Run the demo now', '지금 예시 실행');
    const baseTitle = l('检查电脑是否存在内存问题', 'Check your computer for memory problems', '컴퓨터의 메모리 문제 확인');
    const planTitle = l('Windows 内存诊断', 'Windows Memory Diagnostic', 'Windows 메모리 진단');
    function run({ mode = s.mode, passes = s.passes } = {}) {
      const token = ++generation;
      running = true;
      completed = 0;
      s.plan = null;
      c.api.resize?.(480, 405);
      c.clearStatus();
      step();
      function step() {
        after(() => {
          if (generation !== token) return;
          completed = Math.min(100, completed + 20);
          if (completed === 100) {
            running = false;
            const count = { basic: 128, standard: 512, extended: 2048 }[mode];
            const words = new Uint32Array(count);
            let errors = 0;
            for (let pass = 0; pass < Number(passes); pass++) {
              const pattern = index => Math.imul(index + pass + 1, 2654435761) >>> 0;
              for (let index = 0; index < words.length; index++) words[index] = pattern(index);
              for (let index = 0; index < words.length; index++) if (words[index] !== pattern(index)) errors++;
            }
            s.result = { mode, passes, count, errors };
            notify(l('示例诊断已结束。', 'The demo diagnostic has finished.', '예시 진단이 끝났습니다.'));
          } else step();
        }, 160);
      }
    }
    return () => {
      const choices = '<div class="svu-choices">' +
        b('restart-demo', l('立即重新启动并检查问题（示例）', 'Restart now and check for problems (demo)', '지금 다시 시작하여 문제 확인(예시)'),
          () => confirm(planTitle, l('运行示例检查。此处不会重启电脑。', 'Run the sample test here. Your PC will not restart.', '여기에서 예시 검사를 실행합니다. PC가 다시 시작되지 않습니다.'), now, run),
          { disabled: running, icon: 'next' }) +
        b('schedule-test', l('下次启动计算机时检查问题', 'Check for problems the next time I start my computer', '다음에 컴퓨터를 시작할 때 문제 확인'),
          () => {
            s.plan = { mode: s.mode, passes: s.passes };
            c.api.resize?.(480, 353);
            notify(l('下次启动检查已加入本次网页示例计划。', 'A startup test was added to this web demo schedule.', '시작 시 검사를 이 웹 예시 일정에 추가했습니다.'));
          }, { disabled: running || Boolean(s.plan), icon: 'next' }) + '</div>';
      const options = advanced ? group(l('测试选项', 'Test options', '테스트 옵션'),
        row(select('memory-mode', l('测试组合', 'Test mix', '테스트 조합'), modes, s.mode, value => { s.mode = value; }),
          select('memory-passes', l('循环次数', 'Pass count', '반복 횟수'), [['1', '1'], ['2', '2'], ['4', '4']], s.passes, value => { s.passes = value; }))) : '';
      return heading(baseTitle) + main(
        p(l('Windows 内存诊断可演示启动前检查的流程。', 'Explore the startup test workflow with Windows Memory Diagnostic.', 'Windows 메모리 진단으로 시작 전 검사 흐름을 살펴볼 수 있습니다.')) +
        choices + '<div class="svu-vspace">' + boxes(b('memory-options', l('测试选项', 'Test options', '테스트 옵션'),
          () => {
            advanced = !advanced;
            c.api.resize?.(...(advanced || s.result ? [480, 413] : s.plan ? [480, 353] : [397, 281]));
          }, { pressed: advanced, disabled: running }),
          s.plan ? b('run-planned-test', l('模拟下次启动…', 'Simulate Next Startup…', '다음 시작 시뮬레이션…'), () =>
            confirm(planTitle, l('按已保存的配置运行示例测试。', 'Run the sample test with the scheduled settings.', '예약된 설정으로 예시 테스트를 실행합니다.'), now, () => run(s.plan || {}))) : '',
          s.plan ? b('cancel-plan', l('取消计划', 'Cancel schedule', '일정 취소'), () => {
            s.plan = null;
            notify(l('已取消示例计划。', 'Demo schedule canceled.', '예시 일정을 취소했습니다.'));
          }) : '') + options + '</div>' +
        (s.plan ? p(l('计划', 'Scheduled', '예약됨') + ' · ' + later, 'svu-note') : '') +
        (running ? progress(completed, l('正在运行示例诊断', 'Running demo diagnostic', '예시 진단 실행 중') + ' · ' + round(completed) + '%') +
          boxes(b('cancel-test', w('cancel'), () => {
            generation++;
            running = false;
            notify(l('示例检查已取消。', 'Demo test canceled.', '예시 검사를 취소했습니다.'));
          })) : '') +
        (s.result && !running ? group(l('上次示例结果', 'Last demo result', '마지막 예시 결과'),
          p(l('示例内存模式错误数', 'Sample memory pattern errors', '예시 메모리 패턴 오류 수') + ' · ' + s.result.errors) +
          p(modes.find(([key]) => key === s.result.mode)[1] + ' · ' + s.result.passes + ' ' + l('遍', 'passes', '회') +
            ' · ' + s.result.count + ' ' + l('个示例字', 'sample words', '개 예시 워드'), 'svu-muted')) : '')
      ) + footer(close(w('cancel')));
    };
  }

  function optimize(c) {
    const { l, w, control: b, table, main, footer, close, select, check, dialog, dismiss, notify,
      state, after, heading, progress } = c;
    const s = state(() => ({ analyzed: false, extents: [[0, 1], [4, 6], [7, 8], [10, 11], [13, 14], [16, 17], [19, 20], [22, 23]],
      last: '', schedule: true, frequency: 'weekly', priority: true }));
    c.api.setTitle?.(c.tr(names.defrag));
    c.api.resize?.(700, 558);
    const frequencies = [
      ['daily', l('每天', 'Daily', '매일')], ['weekly', l('每周', 'Weekly', '매주')], ['monthly', l('每月', 'Monthly', '매월')]
    ];
    let selected = 'c';
    let task = '';
    let tick = 0;
    let generation = 0;
    let draft;
    const driveC = l('本地磁盘 (C:)', 'Local Disk (C:)', '로컬 디스크 (C:)');
    const driveD = l('CD 驱动器 (D:)', 'CD Drive (D:)', 'CD 드라이브 (D:)');
    const analyzing = l('正在分析', 'Analyzing', '분석 중');
    const optimizing = l('正在优化', 'Optimizing', '최적화 중');
    const percentage = () => Math.round(s.extents.filter(([first, second]) => second !== first + 1).length / s.extents.length * 100);
    const fragmentation = () => l('已碎片化', 'fragmented', '조각화됨') + ' · ' + percentage() + '%';
    function run(key) {
      const token = ++generation;
      task = key;
      tick = 0;
      c.clearStatus();
      const step = () => after(() => {
        if (token !== generation) return;
        tick = Math.min(100, tick + 25);
        if (tick < 100) return step();
        task = '';
        s.analyzed = true;
        if (key === 'analyze') {
          notify(l('C: 示例分析完成', 'C: demo analysis finished', 'C: 예시 분석 완료') + ' · ' + percentage() + '% ' + l('已碎片化', 'fragmented', '조각화됨'));
        } else {
          s.extents = s.extents.map((_, index) => [index * 2, index * 2 + 1]);
          s.last = new Date().toLocaleTimeString(c.api.lang === 'zh' ? 'zh-CN' : c.api.lang);
          notify(l('C: 示例优化完成。', 'C: demo optimization finished.', 'C: 예시 최적화가 끝났습니다.'));
        }
      }, 170);
      step();
    }

    function schedule() {
      draft = { schedule: s.schedule, frequency: s.frequency, priority: s.priority };
      dialog(l('优化计划', 'Optimization Schedule', '최적화 일정'), () =>
        check('schedule-enabled', l('按计划运行', 'Run on a schedule', '예약 실행'), draft.schedule, value => { draft.schedule = value; }) +
        select('schedule-frequency', l('频率', 'Frequency', '빈도'), frequencies, draft.frequency, value => { draft.frequency = value; }, { disabled: !draft.schedule }) +
        check('schedule-priority', l('连续错过三次计划时提高优先级', 'Increase priority after three missed runs', '예약 실행을 세 번 놓치면 우선 순위 높이기'),
          draft.priority, value => { draft.priority = value; }, { disabled: !draft.schedule }) +
        p(l('已选驱动器：C:', 'Selected drive: C:', '선택한 드라이브: C:'), 'svu-muted') +
        boxes(b('dialog-save-schedule', w('ok'), () => {
          Object.assign(s, draft);
          dismiss();
          notify(l('已保存示例优化计划。', 'Demo optimization schedule saved.', '예시 최적화 일정을 저장했습니다.'));
        }, { kind: 'primary' }), b('dialog-cancel', w('cancel'), dismiss)));
    }

    return () => heading(l('优化驱动器', 'Optimize Drives', '드라이브 최적화'),
      l('查看或更改示例驱动器的优化计划。', 'Review or change the sample drive optimization schedule.', '예시 드라이브의 최적화 일정을 보거나 변경합니다.')) +
      main(group(l('状态', 'Status', '상태'),
        table([l('驱动器', 'Drive', '드라이브'), l('媒体类型', 'Media type', '미디어 유형'),
          l('上次运行', 'Last run', '마지막 실행'), l('当前状态', 'Current status', '현재 상태')], [
          ['c', driveC, l('硬盘驱动器', 'Hard disk drive', '하드 디스크 드라이브'), s.last || l('从未运行', 'Never run', '실행한 적 없음'),
            task ? (task === 'analyze' ? analyzing : optimizing) : s.analyzed ? fragmentation() : l('需要分析', 'Needs analysis', '분석 필요')],
          ['d', driveD, l('光盘', 'Optical media', '광학 미디어'), '—', l('不适用', 'Not applicable', '해당 없음')]
        ], { selected, onSelect: key => { selected = key; c.clearStatus(); } }) +
        (task ? progress(tick, (task === 'analyze' ? analyzing : optimizing) + ' · ' + tick + '%') :
          p(selected === 'c' ? 'C: · ' + (c.api.drive?.used ?? 48.2) + ' GB / 120 GB' : l('D: 为示例光盘驱动器。', 'D: is an example optical drive.', 'D:는 예시 광학 드라이브입니다.'), 'svu-vspace svu-muted')) +
        boxes(b('analyze-drive', l('分析', 'Analyze', '분석'), () => run('analyze'), { disabled: selected !== 'c' || Boolean(task) }),
          b('optimize-drive', l('优化', 'Optimize', '최적화'), () => run('optimize'), { disabled: selected !== 'c' || Boolean(task) }),
          task ? b('stop-optimize', l('停止', 'Stop', '중지'), () => {
            generation++;
            task = '';
            notify(l('已停止示例操作。', 'The demo operation stopped.', '예시 작업을 중지했습니다.'));
          }) : '')) +
        group(l('计划的优化', 'Scheduled optimization', '예약된 최적화'),
          p(w(s.schedule ? 'enabled' : 'disabled') + (s.schedule ? ' · ' + frequencies.find(([key]) => key === s.frequency)[1] : '')) +
          boxes(b('schedule-optimize', l('更改设置', 'Change settings', '설정 변경'), schedule)))
      ) + footer(close());
  }

  const CLEANUP = [
    ['downloaded', ['下载的程序文件', 'Downloaded Program Files', '다운로드한 프로그램 파일'], 0,
      ['用于示例旧式网页控件的临时文件。', 'Temporary files for legacy web controls in this sample.', '이 샘플의 레거시 웹 컨트롤 임시 파일입니다.']],
    ['internet', ['Internet 临时文件', 'Temporary Internet Files', '임시 인터넷 파일'], 12.4,
      ['示例网页缓存。', 'Sample cached web content.', '예시 웹 캐시입니다.']],
    ['thumbnails', ['缩略图', 'Thumbnails', '미리 보기 사진'], 7.8,
      ['示例图像的缩略图缓存。', 'Thumbnail cache for sample images.', '예시 이미지의 미리 보기 캐시입니다.']],
    ['recycle', ['回收站', 'Recycle Bin', '휴지통'], 56,
      ['此类别代表示例回收站中暂存的内容。', 'This category represents items in the sample Recycle Bin.', '이 범주는 예시 휴지통의 항목을 나타냅니다.']],
    ['temp', ['临时文件', 'Temporary files', '임시 파일'], 128,
      ['此类别代表应用留下的示例临时数据。', 'This category represents sample temporary app data.', '이 범주는 앱의 예시 임시 데이터를 나타냅니다.']],
    ['updates', ['Windows 更新清理', 'Windows Update Cleanup', 'Windows 업데이트 정리'], 436,
      ['此类别代表已被替换的示例更新文件。', 'This category represents superseded sample update files.', '이 범주는 대체된 예시 업데이트 파일을 나타냅니다.']],
    ['delivery', ['传递优化文件', 'Delivery Optimization Files', '배달 최적화 파일'], 28.5,
      ['此类别代表示例更新下载缓存。', 'This category represents a sample update download cache.', '이 범주는 예시 업데이트 다운로드 캐시를 나타냅니다.']]
  ];

  function cleanup(c) {
    const { l, w, tr, control: b, select, check, main, footer, close, confirm, heading, notify, state, round, dialog, dismiss, table } = c;
    const s = state(() => ({ cleaned: new Set(), total: 0 }));
    let drive = 'c';
    let phase = 'scan';
    let tab = 'files';
    let scanned = 0;
    let system = false;
    let current = 'downloaded';
    let selected = new Set(['downloaded', 'internet', 'thumbnails']);
    const cDrive = l('本地磁盘 (C:)', 'Local Disk (C:)', '로컬 디스크 (C:)');
    const dDrive = l('CD 驱动器 (D:)', 'CD Drive (D:)', 'CD 드라이브 (D:)');
    const driveTitle = l('磁盘清理：驱动器选择', 'Disk Cleanup: Drive Selection', '디스크 정리: 드라이브 선택');
    const title = l('磁盘清理', 'Disk Cleanup', '디스크 정리');
    const inventory = { downloaded: [], internet: ['sample-cache-1.tmp', 'sample-cache-2.tmp'], thumbnails: ['thumbcache_96.db'],
      recycle: ['discarded-demo.zip'], temp: ['sv09-example.tmp'], updates: ['sample-update-package.cab'], delivery: ['sample-delivery.bin'] };
    const available = () => (system ? CLEANUP : CLEANUP.slice(0, 5));
    const amount = key => s.cleaned.has(key) ? 0 : CLEANUP.find(([entry]) => entry === key)[2];
    const sum = () => available().filter(([key]) => selected.has(key)).reduce((value, [key]) => value + amount(key), 0);
    function scan() {
      phase = 'scan';
      tab = 'files';
      scanned = 0;
      c.api.resize?.(413, 215);
      c.clearStatus();
      const total = available().length;
      function step() {
        c.after(() => {
          scanned++;
          if (scanned < total) {
            step();
            return;
          }
          phase = 'files';
          c.api.resize?.(454, 574);
        }, 90);
      }
      step();
    }
    scan();
    const choose = () => {
      if (drive === 'd') {
        notify(l('D: 为示例只读光盘，无可清理类别。', 'D: is a read-only demo disc with no cleanup categories.', 'D:는 정리 항목이 없는 읽기 전용 예시 디스크입니다.'));
        return;
      }
      scan();
    };
    function erase() {
      const total = sum();
      confirm(title, l('从本页示例中清除选定类别？', 'Clear the selected categories from the demo?', '예시에서 선택한 범주를 지울까요?') + ' · ' + round(total) + ' MB',
        l('删除文件（示例）', 'Delete Files (Demo)', '파일 삭제(예시)'), () => {
          const applied = sum();
          available().forEach(([key]) => { if (selected.has(key) && amount(key)) s.cleaned.add(key); });
          s.total += applied;
          c.api.drive?.clean?.(s.total);
          selected = new Set();
          notify(l('已清除示例文件', 'Demo files cleared', '예시 파일 정리 완료') + ' · ' + round(applied) + ' MB');
        });
    }
    return () => {
      c.api.setTitle?.(phase === 'drive' ? driveTitle : phase === 'scan' ? title : title + ' (C:)');
      if (phase === 'scan') {
        const entries = available();
        return main('<div class="svu-prompt">' + c.art('cleanmgr') + '<div>' +
          p(l('正在计算示例磁盘 C: 可释放的空间。', 'Calculating reclaimable space on demo drive C:.', '예시 드라이브 C:에서 확보할 수 있는 공간을 계산하는 중입니다.')) +
          c.progress(scanned / entries.length * 100, tr(entries[scanned][1])) + '</div></div>', 'svu-prompt-area') + footer(close(w('cancel')));
      }
      if (phase === 'drive') {
        return main('<div class="svu-prompt">' + c.art('cleanmgr') + '<div>' +
          p(l('选择要清理的示例驱动器。', 'Select the demo drive to clean up.', '정리할 예시 드라이브를 선택하세요.'), 'svu-prompt-title') +
          select('cleanup-drive', l('驱动器', 'Drives', '드라이브'), [['c', cDrive], ['d', dDrive]], drive, value => { drive = value; }) + '</div></div>',
          'svu-prompt-area') +
          footer(b('choose-cleanup-drive', w('ok'), choose, { kind: 'primary' }), close(w('cancel')));
      }
      const selectedItem = CLEANUP.find(([key]) => key === current);
      const header = c.tabs([['files', title], ['cleanup-options', l('其他选项', 'More Options', '기타 옵션')]], tab, key => { tab = key; c.clearStatus(); });
      const otherActions = boxes(b('system-cleanup', l('清理系统文件', 'Clean up system files', '시스템 파일 정리'), () => {
        system = true;
        scan();
      }, { disabled: system, icon: 'device' }), b('back-cleanup-drive', l('选择驱动器…', 'Choose drive…', '드라이브 선택…'), () => {
        phase = 'drive';
        drive = 'c';
        c.api.resize?.(413, 215);
        c.clearStatus();
      }));
      if (tab !== 'files') return header + main(group(l('磁盘和系统文件', 'Drive and system files', '드라이브 및 시스템 파일'),
        p(l('扫描示例系统文件可把更新和传递优化文件加入清理列表。', 'Scan demo system files to include update and delivery optimization files in the cleanup list.', '예시 시스템 파일을 검사하면 업데이트 및 배달 최적화 파일이 정리 목록에 추가됩니다.')) + otherActions)) + footer(close(w('cancel')));
      return header + heading(title + ' · C:', l('将要清理的示例文件', 'Demo files available for cleanup', '정리할 수 있는 예시 파일')) +
        main(p(l('可以删除的文件', 'Files to delete', '삭제할 파일')) +
          '<div class="svu-clean-items">' + available().map(([key, label]) =>
            '<div class="svu-clean-line' + (current === key ? ' svu-selected' : '') + '">' + check('clean-' + key, tr(label), selected.has(key), value => {
              current = key;
              if (value) selected.add(key); else selected.delete(key);
            }) + b('clean-inspect-' + key, l('查看说明', 'View Description', '설명 보기') + ' · ' + tr(label), () => { current = key; },
              { icon: 'file', iconOnly: true, kind: 'clean-inspect' }) +
            '<span class="svu-clean-size">' + round(amount(key)) + ' MB</span></div>').join('') + '</div>' +
          '<div class="svu-clean-summary">' + esc(l('总共可释放的磁盘空间', 'Total amount of disk space you gain', '확보되는 디스크 공간 합계')) +
          ' · <strong>' + round(sum()) + ' MB</strong></div>' +
          group(w('description'), p(tr(selectedItem[3])) + boxes(b('inspect-cleanup-files', l('查看文件…', 'View Files…', '파일 보기…'), () =>
            dialog(tr(selectedItem[1]), () => table([l('文件名', 'File name', '파일 이름')],
              (s.cleaned.has(current) ? [] : inventory[current]).map(name => [name, name])) +
              boxes(b('dialog-ok', w('ok'), dismiss)), { icon: 'file' })))) +
          otherActions
        , 'svu-clean-panel') + footer(b('apply-cleanup', w('ok'), erase, { disabled: sum() === 0, kind: 'primary' }), close(w('cancel')));
    };
  }

  function printManagement(c) {
    const { l, w, control: b, table, main, close, toolbar, dialog, dismiss, notify, state, confirm } = c;
    const server = 'SV09-DEMO';
    c.api.setTitle?.(c.tr(names.printmgmt));
    c.api.resize?.(948, 686);
    const s = state(() => ({ printers: [
      { id: 'pdf', name: 'Microsoft Print to PDF', driver: 'Microsoft Print To PDF', port: 'PORTPROMPT:', paused: false, jobs: [] },
      { id: 'xps', name: 'Microsoft XPS Document Writer', driver: 'Microsoft XPS Document Writer v4', port: 'PORTPROMPT:', paused: false, jobs: [] }
    ], nextJob: 0 }));
    const folders = {
      root: l('打印管理', 'Print Management', '인쇄 관리'),
      filters: l('自定义筛选器', 'Custom Filters', '사용자 지정 필터'),
      all: l('所有打印机', 'All Printers', '모든 프린터'),
      drivers: l('所有驱动程序', 'All Drivers', '모든 드라이버'),
      withJobs: l('有作业的打印机', 'Printers With Jobs', '작업이 있는 프린터'),
      notReady: l('未就绪的打印机', 'Printers Not Ready', '준비되지 않은 프린터'),
      servers: l('打印服务器', 'Print Servers', '인쇄 서버'),
      ports: l('端口', 'Ports', '포트'),
      deployed: l('已部署的打印机', 'Deployed Printers', '배포된 프린터'),
      printers: l('打印机', 'Printers', '프린터')
    };
    let pane = 'root';
    let selected = '';
    let actionMode = true;
    let menu = '';
    let currentJob = '';
    const past = [];
    let upcoming = [];
    const folded = new Set(['filters', 'servers', 'server']);
    const namesOfJobs = l('打印作业', 'Print jobs', '인쇄 작업');
    const jobsCount = printer => printer.jobs.length;
    const statusOf = printer => printer.paused ? l('已暂停', 'Paused', '일시 중지') : l('就绪', 'Ready', '준비');
    function location(key, printer = '') {
      const previous = [pane, selected];
      if (pane !== key || selected !== printer) {
        past.push(previous);
        upcoming = [];
      }
      [pane, selected] = [key, printer];
      c.clearStatus();
    }
    function openFolder(key) {
      folded.delete(key);
      location(key);
    }
    function go(from, to) {
      to.push([pane, selected]);
      [pane, selected] = from.pop();
      c.clearStatus();
    }
    const serverNode = () => treeFolder('server', server + ' (' + w('local') + ')', () =>
      treeItem('drivers', l('驱动程序', 'Drivers', '드라이버'), 'server-drivers') + treeItem('ports') + treeItem('printers'));
    function treeItem(key, label = folders[key], actionKey = key) {
      return '<li>' + b('print-tree-' + actionKey, label, () => location(key), {
        pressed: pane === key && (key !== 'drivers' || actionKey === key), icon: key === 'printers' ? 'print' : 'folder'
      }) + '</li>';
    }
    function treeFolder(key, label, children) {
      const expanded = !folded.has(key);
      return '<li><div class="svu-tree-row">' + b('print-fold-' + key, expanded ? '−' : '+', () => {
        if (expanded) folded.add(key); else folded.delete(key);
      }, { expanded, kind: 'tree-toggle', title: label }) +
        b('print-tree-' + key, label, () => openFolder(key), {
          pressed: pane === key, icon: key === 'root' ? 'print' : key === 'server' ? 'device' : 'folder'
        }) + '</div>' + (expanded ? '<ul>' + children() + '</ul>' : '') + '</li>';
    }
    function showJobs(printer) {
      currentJob = printer.jobs[0]?.key || '';
      dialog(printer.name, () =>
        table([l('文档名称', 'Document name', '문서 이름'), w('status'), l('所有者', 'Owner', '소유자'), l('页数', 'Pages', '페이지')], printer.jobs.map(job => [
          job.key, l('示例测试页', 'Demo test page', '예시 테스트 페이지') + ' ' + job.number,
          printer.paused ? statusOf(printer) : l('已排队（示例）', 'Queued (demo)', '대기 중(예시)'), 'DemoUser', '1'
        ]), { title: namesOfJobs, selected: currentJob, onSelect: key => { currentJob = key; } }) + boxes(
          b('finish-print-job', l('处理下一项', 'Process Next', '다음 항목 처리'), () => {
            printer.jobs.shift();
            currentJob = printer.jobs[0]?.key || '';
            notify(l('已处理 1 个示例作业。', 'Processed one demo job.', '예시 작업 1개를 처리했습니다.'));
          }, { disabled: printer.paused || !jobsCount(printer) }),
          b('cancel-print-job', l('取消作业', 'Cancel Job', '작업 취소'), () => {
            const index = printer.jobs.findIndex(job => job.key === currentJob);
            if (index < 0) return;
            printer.jobs.splice(index, 1);
            currentJob = printer.jobs[index]?.key || printer.jobs.at(-1)?.key || '';
            notify(l('已取消所选的示例作业。', 'Canceled the selected demo job.', '선택한 예시 작업을 취소했습니다.'));
          }, { disabled: !currentJob }), b('close-print-jobs', w('close'), dismiss)), { icon: 'print' });
    }
    function queueTestPage(printer) {
      const number = ++s.nextJob;
      printer.jobs.push({ key: 'print-job-' + number, number });
      notify(l('已添加到网页示例队列。', 'Added to the web demo queue.', '웹 예시 대기열에 추가했습니다.'));
    }
    function actions(printer) {
      return !printer ? c.empty(l('请选择打印机。', 'Select a printer.', '프린터를 선택하세요.')) : boxes(
        b('queue', l('打开打印队列', 'Open Print Queue', '인쇄 대기열 열기'), () => showJobs(printer), { icon: 'print' }),
        b('test-page', l('添加测试页', 'Add Test Page', '테스트 페이지 추가'), () => queueTestPage(printer), { icon: 'file' }),
        b('pause-queue', printer.paused ? l('继续打印', 'Resume Printing', '인쇄 다시 시작') :
          l('暂停打印', 'Pause Printing', '인쇄 일시 중지'), () => {
          printer.paused = !printer.paused;
          notify(l('示例队列状态', 'Demo queue status', '예시 대기열 상태') + ' · ' + statusOf(printer));
        }),
        b('cancel-jobs', l('取消所有作业', 'Cancel All Jobs', '모든 작업 취소'), () => confirm(printer.name,
          l('清空此示例队列？', 'Clear this demo queue?', '이 예시 대기열을 비울까요?'), w('ok'), () => {
            printer.jobs.length = 0;
            notify(l('示例队列已清空。', 'Demo queue cleared.', '예시 대기열을 비웠습니다.'));
          }), { disabled: !jobsCount(printer) }),
        b('printer-properties', w('properties'), () => dialog(printer.name, () =>
          table([l('项目', 'Item', '항목'), l('值', 'Value', '값')], [
            ['driver', l('驱动程序', 'Driver', '드라이버'), printer.driver], ['port', l('端口', 'Port', '포트'), printer.port],
            ['server', l('服务器', 'Server', '서버'), server], ['st', w('status'), statusOf(printer)]
          ]) + boxes(b('print-properties-test', l('添加测试页', 'Add Test Page', '테스트 페이지 추가'), () => queueTestPage(printer)),
            b('dialog-ok', w('ok'), dismiss)), { icon: 'print' }), { icon: 'device' })
      );
    }
    function detail() {
      const children = { root: ['filters', 'servers', 'deployed'], filters: ['all', 'drivers', 'withJobs', 'notReady'],
        servers: ['server'], server: ['drivers', 'ports', 'printers'] }[pane];
      if (children) {
        return table([w('name')], children.map(key => [key, key === 'server' ? server + ' (' + w('local') + ')' : folders[key]]), {
          onSelect: openFolder
        });
      }
      if (pane === 'drivers') {
        return table([w('name'), l('环境', 'Environment', '환경'), w('version')],
          s.printers.map(printer => [printer.id, printer.driver, 'Windows x64', '10.0.29716.1001']));
      }
      if (pane === 'ports') {
        return table([l('端口名称', 'Port name', '포트 이름'), w('description'), l('服务器', 'Server', '서버')], [
          ['prompt', 'PORTPROMPT:', l('本地端口', 'Local port', '로컬 포트'), server], ['local', 'FILE:', l('本地端口', 'Local port', '로컬 포트'), server]
        ]);
      }
      const printers = s.printers.filter(printer =>
        pane === 'withJobs' ? jobsCount(printer) : pane === 'notReady' ? printer.paused : pane !== 'deployed');
      return table([l('打印机名称', 'Printer name', '프린터 이름'), l('队列状态', 'Queue status', '대기열 상태'), namesOfJobs,
        l('驱动程序', 'Driver', '드라이버')],
      printers.map(printer => [printer.id, printer.name, statusOf(printer), jobsCount(printer), printer.driver]),
      { selected, onSelect: key => { selected = key; }, title: folders[pane] });
    }
    return () => {
      const printer = ['all', 'printers', 'withJobs', 'notReady'].includes(pane) && s.printers.find(item => item.id === selected &&
        (pane !== 'withJobs' || jobsCount(item)) && (pane !== 'notReady' || item.paused));
      const openedMenu = {
        file: () => close(l('退出', 'Exit', '끝내기')),
        action: () => b('print-menu-queue', l('打开打印队列', 'Open Print Queue', '인쇄 대기열 열기'), () => { menu = ''; showJobs(printer); },
          { disabled: !printer, icon: 'print' }),
        view: () => b('print-menu-toggle-pane', l('操作窗格', 'Actions Pane', '작업 창'), () => { menu = ''; actionMode = !actionMode; }, { pressed: actionMode, icon: 'pane' }),
        help: () => b('print-menu-about', l('关于打印管理', 'About Print Management', '인쇄 관리 정보'), () => { menu = ''; c.help(); }, { icon: 'help' })
      };
      return toolbar(...[
        ['file', l('文件', 'File', '파일')], ['action', w('actions')], ['view', l('查看', 'View', '보기')], ['help', w('help')]
      ].map(([key, label]) => b('print-menu-' + key, label, () => { menu = menu === key ? '' : key; }, { menu: true, expanded: menu === key }))) +
        (menu ? '<div class="svu-menu-flyout">' + boxes(openedMenu[menu]()) + '</div>' : '') +
        '<nav class="svu-tools" aria-label="' + esc(w('actions')) + '">' +
        b('print-back', l('返回', 'Back', '뒤로'), () => go(past, upcoming), { icon: 'back', iconOnly: true, disabled: !past.length }) +
        b('print-forward', l('前进', 'Forward', '앞으로'), () => go(upcoming, past), { icon: 'next', iconOnly: true, disabled: !upcoming.length }) +
        b('print-top-refresh', w('refresh'), () => {
          menu = '';
          if (!printer) selected = '';
          c.clearStatus();
        }, { icon: 'refresh', iconOnly: true }) +
        b('print-top-actions', l('操作窗格', 'Actions Pane', '작업 창'), () => { actionMode = !actionMode; }, { pressed: actionMode, icon: 'pane', iconOnly: true }) +
        b('print-top-help', w('help'), c.help, { icon: 'help', iconOnly: true }) + '</nav>' +
        main('<aside class="svu-tree" aria-label="' + esc(folders.root) + '"><ul>' +
          treeFolder('root', folders.root, () =>
            treeFolder('filters', folders.filters, () => treeItem('all') + treeItem('drivers') + treeItem('withJobs') + treeItem('notReady')) +
            treeFolder('servers', folders.servers, serverNode) + treeItem('deployed')) +
          '</ul></aside><section class="svu-pane svu-captioned"><h3>' + esc(pane === 'server' ? server : folders[pane]) + '</h3>' + detail() + '</section>' +
          (actionMode ? '<aside class="svu-pane"><h3>' + esc(w('actions')) + '</h3>' + (pane === 'root' ?
            boxes(b('print-action-printers', folders.all, () => { folded.delete('filters'); location('all'); }, { icon: 'print' })) : actions(printer)) + '</aside>' : ''),
        'svu-console' + (actionMode ? ' svu-console-print' : ''));
    };
  }

  function systemInfo(c) {
    const { l, w, control: b, table, input, check, main, toolbar, dialog, dismiss, notify } = c;
    c.api.setTitle?.(c.tr(names.systeminfo));
    const categories = {
      summary: l('系统摘要', 'System Summary', '시스템 요약'),
      hardware: l('硬件资源', 'Hardware Resources', '하드웨어 리소스'),
      conflicts: l('冲突/共享', 'Conflicts/Sharing', '충돌/공유'),
      memory: l('内存', 'Memory', '메모리'),
      irq: l('IRQ', 'IRQs', 'IRQ'),
      io: l('I/O', 'I/O', 'I/O'),
      components: l('组件', 'Components', '구성 요소'),
      storage: l('存储', 'Storage', '저장소'),
      drives: l('驱动器', 'Drives', '드라이브'),
      disks: l('磁盘', 'Disks', '디스크'),
      display: l('显示', 'Display', '디스플레이'),
      network: l('网络', 'Network', '네트워크'),
      adapter: l('适配器', 'Adapter', '어댑터'),
      multimedia: l('多媒体', 'Multimedia', '멀티미디어'),
      sound: l('声音设备', 'Sound Device', '사운드 장치'),
      software: l('软件环境', 'Software Environment', '소프트웨어 환경'),
      drivers: l('系统驱动程序', 'System Drivers', '시스템 드라이버'),
      services: l('服务', 'Services', '서비스'),
      environment: l('环境变量', 'Environment Variables', '환경 변수'),
      startup: l('启动程序', 'Startup Programs', '시작 프로그램')
    };
    const localDisk = l('本地磁盘', 'Local Disk', '로컬 디스크');
    const physical = l('已安装的物理内存 (RAM)', 'Installed Physical Memory (RAM)', '설치된 실제 메모리(RAM)');
    const arch = l('基于 x64 的电脑', 'x64-based PC', 'x64 기반 PC');
    const directory = l('Windows 目录', 'Windows Directory', 'Windows 디렉터리');
    const lists = {
      summary: [
        [l('操作系统名称', 'OS Name', 'OS 이름'), l('Microsoft Windows 11 IoT 企业版 Insider Preview',
          'Microsoft Windows 11 IoT Enterprise Insider Preview', 'Microsoft Windows 11 IoT Enterprise Insider Preview')],
        [w('version'), '10.0.29716 · 29716.1001 · Dev'],
        [l('其他操作系统描述', 'Other OS Description', '기타 OS 설명'), l('没有资料', 'Not available', '사용할 수 없음')],
        [l('操作系统制造商', 'OS Manufacturer', 'OS 제조업체'), 'Microsoft Corporation'],
        [l('系统名称', 'System Name', '시스템 이름'), 'SV09-DEMO'],
        [l('系统制造商', 'System Manufacturer', '시스템 제조업체'), 'QEMU'],
        [l('系统型号', 'System Model', '시스템 모델'), 'Standard PC (Q35 + ICH9, 2009)'],
        [l('系统类型', 'System Type', '시스템 종류'), arch],
        [l('系统 SKU', 'System SKU', '시스템 SKU'), '—'],
        [l('处理器', 'Processor', '프로세서'), 'QEMU Virtual CPU version 2.5+ · 3.686 GHz · 4 cores'],
        [l('BIOS 版本/日期', 'BIOS Version/Date', 'BIOS 버전/날짜'), 'EDK II edk2-stable202408-prebuilt.qemu.org · 2024/08/13'],
        [l('SMBIOS 版本', 'SMBIOS Version', 'SMBIOS 버전'), '2.8'],
        [l('嵌入式控制器版本', 'Embedded Controller Version', '임베디드 컨트롤러 버전'), '255.255'],
        [l('BIOS 模式', 'BIOS Mode', 'BIOS 모드'), 'UEFI'],
        [l('平台角色', 'Platform Role', '플랫폼 역할'), l('台式机', 'Desktop', '데스크톱')],
        [l('安全启动状态', 'Secure Boot State', '보안 부팅 상태'), l('不支持', 'Unsupported', '지원되지 않음')],
        [l('PCR7 配置', 'PCR7 Configuration', 'PCR7 구성'), l('无法绑定', 'Binding not possible', '바인딩할 수 없음')],
        [directory, 'C:\\WINDOWS'],
        [l('系统目录', 'System Directory', '시스템 디렉터리'), 'C:\\WINDOWS\\system32'],
        [l('启动设备', 'Boot Device', '부팅 장치'), '\\Device\\HarddiskVolume1'],
        [l('区域设置', 'Locale', '로캘'), l('中国', 'China', '중국')],
        [l('硬件抽象层', 'Hardware Abstraction Layer', '하드웨어 추상화 계층'), '10.0.29716.1001'],
        [l('用户名', 'User Name', '사용자 이름'), 'SV09-DEMO\\DemoUser'],
        [l('时区', 'Time Zone', '표준 시간대'), 'UTC+08:00'],
        [physical, '4.00 GB'],
        [l('总的物理内存', 'Total Physical Memory', '전체 실제 메모리'), '3.92 GB'],
        [l('可用物理内存', 'Available Physical Memory', '사용 가능한 실제 메모리'), '2.74 GB'],
        [l('总的虚拟内存', 'Total Virtual Memory', '전체 가상 메모리'), '4.91 GB'],
        [l('可用虚拟内存', 'Available Virtual Memory', '사용 가능한 가상 메모리'), '3.67 GB'],
        [l('页面文件空间', 'Page File Space', '페이징 파일 공간'), '1.00 GB'],
        [l('页面文件', 'Page File', '페이징 파일'), 'C:\\pagefile.sys']
      ],
      conflicts: [['IRQ 16', 'PCI Express Root Port'], ['IRQ 16', 'QEMU USB Controller'], ['IRQ 19', 'SATA AHCI Controller']],
      irq: [['16', 'PCI Express Root Port'], ['19', 'SATA AHCI Controller']],
      io: [['0x00000000–0x0000001F', l('DMA 控制器', 'DMA Controller', 'DMA 컨트롤러')], ['0x00000060', 'PS/2']],
      memory: [[physical, '4.00 GB'], [l('内存映射', 'Memory Map', '메모리 맵'), 'PCI Express · Q35']],
      get drives() { return [['C:', localDisk + ' · NTFS'], [l('C: 容量', 'C: Capacity', 'C: 용량'), '120 GB'],
        [l('C: 可用空间', 'C: Free Space', 'C: 사용 가능한 공간'), (c.api.drive?.free ?? 71.8)+' GB'],
        ['D:', l('示例 CD 驱动器', 'Sample CD Drive', '예시 CD 드라이브')]]; },
      disks: [[l('型号', 'Model', '모델'), 'SV09 Virtual Disk'], [l('容量', 'Capacity', '용량'), '120 GB'], [l('分区样式', 'Partition style', '파티션 스타일'), 'GPT']],
      display: [[l('适配器名称', 'Adapter Name', '어댑터 이름'), 'Microsoft Basic Display Adapter'],
        [l('分辨率', 'Resolution', '해상도'), '1600 × 900']],
      adapter: [[l('适配器', 'Adapter', '어댑터'), 'Intel(R) 82574L Gigabit Network Connection'], ['IPv4', '192.0.2.10'], [w('status'), l('示例配置', 'Demo configuration', '예시 구성')]],
      sound: [[w('name'), 'SV09 Virtual Audio'], [w('status'), w('enabled')]],
      drivers: [['disk', l('磁盘驱动程序', 'Disk driver', '디스크 드라이버')], ['volmgr', l('卷管理器', 'Volume manager', '볼륨 관리자')]],
      services: [['Spooler', l('打印后台处理程序', 'Print Spooler', '인쇄 스풀러')], ['WSearch', l('Windows 搜索', 'Windows Search', 'Windows 검색')]],
      environment: [['SystemRoot', 'C:\\WINDOWS'], ['TEMP', 'C:\\SV09\\Temp']],
      startup: [['Xbox', w('disabled')], ['Terminal', w('disabled')]]
    };
    const branches = { hardware: ['conflicts', 'io', 'irq', 'memory'], components: ['multimedia', 'display', 'network', 'storage'],
      multimedia: ['sound'], network: ['adapter'], storage: ['drives', 'disks'], software: ['drivers', 'environment', 'services', 'startup'] };
    const folded = new Set(Object.keys(branches));
    const parents = Object.fromEntries(Object.entries(branches).flatMap(([parent, children]) => children.map(child => [child, parent])));
    const findLabel = l('查找内容', 'Find what', '찾을 내용');
    const findText = l('查找', 'Find', '찾기');
    const headers = [l('项目', 'Item', '항목'), l('值', 'Value', '값')];
    let pane = 'summary';
    let selected = 'summary-0';
    let searching = true;
    let query = '';
    let searchSignature = '';
    let cursor = -1;
    let scope = '';
    let categoryOnly = false;
    let menu = '';

    function setPane(key) {
      pane = key;
      selected = '';
      cursor = -1;
      if (scope) scope = key;
      c.clearStatus();
    }
    function node(key) {
      const children = branches[key] || [];
      const expanded = !folded.has(key);
      return '<li><div class="svu-tree-row">' +
        (children.length ? b('info-expand-' + key, expanded ? '−' : '+', () => {
          if (expanded) folded.add(key); else folded.delete(key);
        }, { kind: 'tree-toggle', expanded, title: (expanded ? l('折叠', 'Collapse', '축소') : l('展开', 'Expand', '확장')) + ' ' + categories[key] }) : '<span class="svu-tree-pad"></span>') +
        b('info-category-' + key, categories[key], () => setPane(key), { pressed: pane === key, icon: children.length ? 'folder' : 'file' }) +
        '</div>' + (children.length && expanded ? '<ul>' + children.map(node).join('') + '</ul>' : '') +
        '</li>';
    }
    function entriesFor(key) {
      return lists[key] || (branches[key] || []).map(child => [categories[child], '—']);
    }
    function inScope(key) {
      if (!scope) return true;
      for (let parent = key; parent; parent = parents[parent]) if (parent === scope) return true;
      return false;
    }
    function find() {
      const text = tidy(query);
      if (!text) {
        notify(l('请输入要查找的内容。', 'Enter something to find.', '찾을 내용을 입력하세요.'));
        return;
      }
      const hits = categoryOnly ? Object.entries(categories).filter(([key, caption]) => inScope(key) && match(caption, text))
        .map(([key]) => [key, -1]) :
        Object.entries(lists).flatMap(([key, entries]) =>
          inScope(key) ? entries.flatMap((entry, index) => entry.some(value => match(value, text)) ? [[key, index]] : []) : []);
      if (!hits.length) {
        notify(l('没有匹配的项目。', 'No matching items.', '일치하는 항목이 없습니다.'));
        return;
      }
      const signature = [text, scope, categoryOnly].join('\n');
      if (searchSignature !== signature) cursor = -1;
      searchSignature = signature;
      cursor = (cursor + 1) % hits.length;
      const [key, index] = hits[cursor];
      for (let parent = parents[key]; parent; parent = parents[parent]) folded.delete(parent);
      pane = key;
      selected = index < 0 ? '' : key + '-' + index;
      notify(l('匹配', 'Match', '일치') + ' ' + (cursor + 1) + ' / ' + hits.length + ' · ' + categories[key]);
    }
    function menuContents() {
      if (!menu) return '';
      const items = {
        file: () => boxes(b('preview-report', l('查看示例报告…', 'Preview Demo Report…', '예시 보고서 미리 보기…'), () => {
          menu = '';
          dialog(l('系统信息报告', 'System Information Report', '시스템 정보 보고서'), () =>
            p(categories[pane]) + table(headers, entriesFor(pane).map((item, index) => [index, ...item])) +
            boxes(b('dialog-ok', w('ok'), dismiss)), { icon: 'file' });
        }, { icon: 'file' }), c.close(l('退出', 'Exit', '끝내기'))),
        edit: () => boxes(b('show-find', findText, () => { searching = true; menu = ''; c.focusField('find-query'); }, { icon: 'search' }),
          b('info-view-value', l('查看所选内容…', 'Inspect Selected Value…', '선택한 값 보기…'), () => {
            const index = Number(selected.slice(pane.length + 1));
            const [name, value] = entriesFor(pane)[index];
            menu = '';
            dialog(name, () => p(value, 'svu-command') + boxes(b('dialog-ok', w('ok'), dismiss)), { icon: 'file' });
          }, { disabled: !selected, icon: 'file' })),
        view: () => boxes(b('refresh-info', w('refresh'), () => {
          menu = '';
          c.clearStatus();
          notify(l('已刷新示例系统信息。', 'Demo system information refreshed.', '예시 시스템 정보를 새로 고쳤습니다.'));
        }, { icon: 'refresh' }), b('reset-info', categories.summary, () => { menu = ''; setPane('summary'); }, { icon: 'device' })),
        help: () => boxes(b('about-info', l('关于系统信息', 'About System Information', '시스템 정보'), () => { menu = ''; c.help(); }, { icon: 'help' }))
      };
      return '<div class="svu-menu-flyout" data-svu-menu="' + menu + '">' + items[menu]() + '</div>';
    }
    return () => toolbar(...[
      ['file', l('文件', 'File', '파일')], ['edit', l('编辑', 'Edit', '편집')], ['view', l('查看', 'View', '보기')],
      ['help', w('help')]
    ].map(([key, label]) => b('info-menu-' + key, label, () => { menu = menu === key ? '' : key; }, { expanded: menu === key, menu: true }))) +
      menuContents() +
      main('<aside class="svu-tree" aria-label="' + esc(l('系统信息类别', 'System information categories', '시스템 정보 범주')) + '"><ul>' +
        ['summary', 'hardware', 'components', 'software'].map(node).join('') + '</ul></aside>' +
        table(headers, entriesFor(pane).map((item, index) => [pane + '-' + index, ...item]),
        { selected, onSelect: key => { selected = key; }, title: categories[pane] }), 'svu-console') +
      '<div class="svu-searchbar">' + (searching ?
        row(input('find-query', findLabel, query, value => { query = value; }, { inline: true, type: 'search', attrs: 'data-svu-enter="find-info"' }),
          b('find-info', findText, find), b('hide-find', l('关闭查找', 'Close Find', '찾기 닫기'), () => { searching = false; })) +
        row(check('category-scope', l('只搜索所选的类别', 'Search selected category only', '선택한 범주만 검색'), Boolean(scope), value => { scope = value ? pane : ''; cursor = -1; }),
          check('category-only', l('只搜索类别名称', 'Search category names only', '범주 이름만 검색'), categoryOnly, value => { categoryOnly = value; cursor = -1; })) :
        b('unhide-find', findText, () => { searching = true; c.focusField('find-query'); })) + '</div>';
  }

  function config(c) {
    const { l, w, tr, control: b, tabs, main, footer, close, check, input, select, table, state, notify,
      dialog, dismiss, appName } = c;
    const microsoft = 'Microsoft Corporation';
    c.api.resize?.(658, 489);
    const services = [
      ['spool', ['打印后台处理程序', 'Print Spooler', '인쇄 스풀러'], microsoft],
      ['search', ['Windows 搜索', 'Windows Search', 'Windows 검색'], microsoft],
      ['audio', ['Windows 音频', 'Windows Audio', 'Windows 오디오'], microsoft],
      ['iscsi', ['Microsoft iSCSI 发起程序服务', 'Microsoft iSCSI Initiator Service', 'Microsoft iSCSI 초기자 서비스'], microsoft],
      ['argus', ['Argus 示例监视器', 'Argus Demo Monitor', 'Argus 예시 모니터'], 'SV09'],
      ['arke', ['Arke 示例索引服务', 'Arke Demo Indexer', 'Arke 예시 인덱서'], 'SV09']
    ];
    const s = state(() => ({ applied: {
      mode: 'normal', system: true, startup: true, original: true,
      timeout: '30', safe: false, safeMode: 'minimal', noGui: false, log: false, base: false, osInfo: false,
      cpu: '0', maxMemory: '0', services: { spool: true, search: true, audio: true, iscsi: false, argus: true, arke: true }
    } }));
    const labels = [
      ['general', l('常规', 'General', '일반')], ['boot', l('引导', 'Boot', '부팅')],
      ['services', l('服务', 'Services', '서비스')], ['startup', l('启动', 'Startup', '시작')],
      ['tools', l('工具', 'Tools', '도구')]
    ];
    const tools = [
      ['settings', 'ms-settings:about', ['查看 Windows 版本信息。', 'View Windows version information.', 'Windows 버전 정보를 봅니다.']],
      ['systeminfo', 'msinfo32.exe', ['查看示例硬件和软件配置。', 'View sample hardware and software configuration.', '예시 하드웨어 및 소프트웨어 구성을 봅니다.']],
      ['argus', 'taskmgr.exe', ['查看模拟进程与性能。', 'View simulated processes and performance.', '모의 프로세스 및 성능을 봅니다.']],
      ['cleanmgr', 'cleanmgr.exe', ['查看示例磁盘清理类别。', 'View sample disk cleanup categories.', '예시 디스크 정리 범주를 봅니다.']],
      ['registry', 'regedit.exe', ['打开网页内的注册表示例。', 'Open the registry example in this page.', '이 페이지의 레지스트리 예시를 엽니다.']]
    ];
    let draft = { ...s.applied, services: { ...s.applied.services } };
    let tab = 'general';
    let serviceFilter = false;
    let tool = 'settings';
    let bootAdvanced;
    let appliedChanges = false;
    const dirty = () => JSON.stringify(draft) !== JSON.stringify(s.applied);

    function apply() {
      const value = tidy(draft.timeout);
      const time = Number(value);
      if (!/^\d{1,3}$/.test(value) || time < 3) {
        tab = 'boot';
        notify(l('请输入 3 到 999 秒之间的整数。', 'Enter a whole timeout from 3 to 999 seconds.', '3초에서 999초 사이의 정수를 입력하세요.'));
        return false;
      }
      if (dirty()) {
        draft.timeout = String(time);
        s.applied = { ...draft, services: { ...draft.services } };
        appliedChanges = true;
        notify(l('已应用到网页示例配置。', 'Applied to the web demo configuration.', '웹 예시 구성에 적용했습니다.'));
      }
      return true;
    }
    function done() {
      if (!apply()) return;
      if (!appliedChanges) {
        c.api.close?.();
        return;
      }
      dialog(c.tr(names.msconfig), () =>
        p(l('示例启动配置已保存。可在本页查看下次启动将采用的设置。', 'Demo startup settings are saved. Preview what the next demo startup will use.', '예시 시작 설정이 저장되었습니다. 다음 예시 시작에 사용할 설정을 미리 볼 수 있습니다.')) +
        boxes(b('preview-config-restart', l('预览启动', 'Preview Startup', '시작 미리 보기'), () => {
          dialog(l('启动预览', 'Startup Preview', '시작 미리 보기'), () =>
            table([l('项目', 'Item', '항목'), l('值', 'Value', '값')], [
              ['timeout', l('超时（秒）', 'Timeout (seconds)', '제한 시간(초)'), s.applied.timeout],
              ['services', l('已选的示例服务', 'Selected demo services', '선택한 예시 서비스'), Object.values(s.applied.services).filter(Boolean).length],
              ['safe', l('安全引导', 'Safe boot', '안전 부팅'), w(s.applied.safe ? 'enabled' : 'disabled')]
            ]) + boxes(b('startup-preview-close', w('close'), () => c.api.close?.())), { icon: 'device' });
        }), b('close-config-without-restart', l('退出', 'Exit', '끝내기'), () => c.api.close?.(), { kind: 'primary' })), { icon: 'device' });
    }
    function general() {
      const modes = [
        ['normal', l('正常启动', 'Normal startup', '정상 시작'),
          l('加载示例设备驱动程序和服务。', 'Load sample device drivers and services.', '예시 장치 드라이버 및 서비스를 로드합니다.')],
        ['diagnostic', l('诊断启动', 'Diagnostic startup', '진단 시작'),
          l('只加载基本示例设备和服务。', 'Load basic sample devices and services only.', '기본 예시 장치 및 서비스만 로드합니다.')],
        ['selective', l('有选择的启动', 'Selective startup', '선택 모드 시작'),
          l('选择示例启动时加载的类别。', 'Choose what to load at demo startup.', '예시 시작 시 로드할 항목을 선택합니다.')]
      ];
      return group(l('启动选择', 'Startup selection', '시작 선택'),
        modes.map(([key, label, desc]) =>
          '<div class="svu-choice">' + check('start-' + key, label, draft.mode === key, () => {
            draft.mode = key;
            if (key === 'normal') Object.assign(draft, { system: true, startup: true, original: true });
            if (key === 'diagnostic') Object.assign(draft, { system: true, startup: false, original: false });
          }, { group: 'mode' }) + p(desc) + '</div>').join('') +
        '<div class="svu-indent">' + [
          ['system', l('加载系统服务', 'Load system services', '시스템 서비스 로드')],
          ['startup', l('加载启动项', 'Load startup items', '시작 항목 로드')],
          ['original', l('使用原始引导配置', 'Use original boot configuration', '원래 부팅 구성 사용')]
        ].map(([key, label]) => check('mode-' + key, label, draft[key], value => { draft[key] = value; },
          { disabled: draft.mode !== 'selective' })).join('') + '</div>');
    }
    function advancedBoot() {
      bootAdvanced = { cpu: draft.cpu, maxMemory: draft.maxMemory, cpuLimit: draft.cpu !== '0', memoryLimit: draft.maxMemory !== '0' };
      dialog(l('引导高级选项', 'BOOT Advanced Options', '부팅 고급 옵션'), () =>
        check('boot-limit-cpu', l('限制处理器个数', 'Limit the number of processors', '프로세서 수 제한'), bootAdvanced.cpuLimit, value => {
          bootAdvanced.cpuLimit = value; if (value && bootAdvanced.cpu === '0') bootAdvanced.cpu = '1';
        }) +
        select('boot-cpu', l('处理器个数', 'Number of processors', '프로세서 수'),
          [['0', l('默认', 'Default', '기본값')], ['1', '1'], ['2', '2'], ['4', '4']], bootAdvanced.cpu,
          value => { bootAdvanced.cpu = value; }, { disabled: !bootAdvanced.cpuLimit }) +
        check('boot-limit-memory', l('限制最大内存', 'Limit maximum memory', '최대 메모리 제한'), bootAdvanced.memoryLimit, value => {
          bootAdvanced.memoryLimit = value; if (value && bootAdvanced.maxMemory === '0') bootAdvanced.maxMemory = '2048';
        }) +
        select('boot-memory', l('最大内存', 'Maximum memory', '최대 메모리'),
          [['0', l('默认', 'Default', '기본값')], ['2048', '2048 MB'], ['4096', '4096 MB']], bootAdvanced.maxMemory,
          value => { bootAdvanced.maxMemory = value; }, { disabled: !bootAdvanced.memoryLimit }) +
        boxes(b('dialog-boot-apply', w('ok'), () => {
          draft.cpu = bootAdvanced.cpuLimit ? bootAdvanced.cpu : '0';
          draft.maxMemory = bootAdvanced.memoryLimit ? bootAdvanced.maxMemory : '0';
          dismiss();
        }, { kind: 'primary' }),
          b('dialog-cancel', w('cancel'), dismiss)));
    }
    function boot() {
      const flags = [
        ['safe', l('安全引导', 'Safe boot', '안전 부팅')], ['noGui', l('无 GUI 引导', 'No GUI boot', 'GUI 부팅 없음')],
        ['log', l('引导日志', 'Boot log', '부팅 로그')], ['base', l('基本视频', 'Base video', '기본 비디오')],
        ['osInfo', l('操作系统引导信息', 'OS boot information', 'OS 부팅 정보')]
      ];
      const modes = [
        ['minimal', l('最小', 'Minimal', '최소 설치')], ['alternate', l('其他外壳', 'Alternate shell', '대체 셸')],
        ['directory', l('目录服务修复', 'Directory services repair', '디렉터리 서비스 복구')],
        ['network', l('网络', 'Network', '네트워크')]
      ];
      return table([l('操作系统', 'Operating system', '운영 체제'), w('status')], [
        ['os', 'Windows 11 (C:\\Windows)', l('当前操作系统；默认操作系统', 'Current OS; Default OS', '현재 OS, 기본 OS')]
      ], { selected: 'os' }) +
        '<div class="svu-after-list">' + boxes(b('advanced-boot', l('高级选项…', 'Advanced options…', '고급 옵션…'), advancedBoot)) + '</div>' +
        group(l('引导选项', 'Boot options', '부팅 옵션'), '<div class="svu-boot-flags">' +
          flags.map(([key, label]) => check('boot-' + key, label, draft[key], value => { draft[key] = value; })).join('') + '</div>' +
          (draft.safe ? row(...modes.map(([key, label]) =>
            check('safe-' + key, label, draft.safeMode === key, () => { draft.safeMode = key; }, { group: 'safe-mode' }))) : '') +
          row(input('boot-timeout', l('超时（秒）', 'Timeout (seconds)', '제한 시간(초)'), draft.timeout,
            value => {
              draft.timeout = value;
              const applyButton = c.root.querySelector('[data-svu-action="config-apply"]');
              if (applyButton) applyButton.disabled = !dirty();
            }, { max: 3, attrs: 'inputmode="numeric"' })));
    }
    function serviceTab() {
      const subset = services.filter(([, , publisher]) => !serviceFilter || publisher !== microsoft);
      return '<div class="svu-service-list"><div class="svu-service-line svu-service-header">' + [
        l('服务', 'Service', '서비스'), l('制造商', 'Manufacturer', '제조업체'), w('status')
      ].map(label => '<span>' + esc(label) + '</span>').join('') + '</div>' + subset.map(([key, label, publisher]) =>
        '<div class="svu-service-line">' + check('service-' + key, tr(label), draft.services[key], value => { draft.services[key] = value; }) +
        '<span>' + esc(publisher) + '</span><span>' + esc(draft.services[key] ?
          l('正在运行', 'Running', '실행 중') : l('已停止', 'Stopped', '중지됨')) + '</span></div>').join('') + '</div>' +
        row(check('hide-microsoft', l('隐藏所有 Microsoft 服务', 'Hide all Microsoft services', '모든 Microsoft 서비스 숨기기'),
          serviceFilter, value => { serviceFilter = value; })) +
        boxes(b('enable-services', l('全部启用', 'Enable all', '모두 사용'), () => { subset.forEach(([key]) => { draft.services[key] = true; }); }),
          b('disable-services', l('全部禁用', 'Disable all', '모두 사용 안 함'), () => { subset.forEach(([key]) => { draft.services[key] = false; }); }));
    }
    function toolTab() {
      const chosen = tools.find(([key]) => key === tool);
      return table([l('工具名称', 'Tool name', '도구 이름'), w('description')],
        tools.map(([key, , desc]) => [key, appName(key), tr(desc)]), { selected: tool, onSelect: key => { tool = key; } }) +
        '<div class="svu-vspace">' + p(l('所选命令', 'Selected command', '선택한 명령')) +
        p(chosen[1], 'svu-command') +
        boxes(b('launch-config-tool', l('启动', 'Launch', '시작'), () => {
          c.api.open?.(tool, tool === 'settings' ? { section: 'system' } : {});
        })) + '</div>';
    }
    return () => tabs(labels, tab, value => { tab = value; c.clearStatus(); }) +
      main(tab === 'general' ? general() : tab === 'boot' ? boot() : tab === 'services' ? serviceTab() :
        tab === 'tools' ? toolTab() : '<div class="svu-center">' +
          p(l('若要管理启动项，请使用任务管理器的“启动”部分。', 'To manage startup items, use the Startup section of Task Manager.', '시작 항목을 관리하려면 작업 관리자의 시작 섹션을 사용하세요.')) +
          b('open-startup', l('打开任务管理器', 'Open Task Manager', '작업 관리자 열기'), () => c.api.open?.('argus', { tab: 'startup' }), { kind: 'link' }) + '</div>') +
      footer(b('config-ok', w('ok'), done, { kind: 'primary' }),
        close(w('cancel')), b('config-apply', w('apply'), apply, { disabled: !dirty() }), c.helpButton());
  }

  function remote(c) {
    const { l, w, control: b, tabs, table, input, select, check, main, footer, heading, state,
      dialog, dismiss, notify } = c;
    const base = { host: '', resolution: '1280 × 720', depth: '32', audio: 'local', keyboard: 'full',
      clipboard: false, printers: false, experience: 'auto', reconnect: true, font: true, desktop: false,
      warning: 'warn', recording: false, monitors: false, drives: false, cards: false, gateway: 'auto' };
    const s = state(() => ({ profile: null, reviews: 0 }));
    let extended = false;
    let tab = 'general';
    let draft = { ...base, ...s.profile };
    let details;
    c.api.resize?.(475, 284);
    const labels = [
      ['general', l('常规', 'General', '일반')], ['display', l('显示', 'Display', '디스플레이')],
      ['resources', l('本地资源', 'Local Resources', '로컬 리소스')], ['experience', l('体验', 'Experience', '환경')],
      ['advanced', l('高级', 'Advanced', '고급')]
    ];
    const modes = [
      ['auto', l('自动检测连接质量', 'Detect connection quality automatically', '연결 품질 자동 검색')],
      ['lan', l('局域网', 'LAN', 'LAN')], ['broadband', l('高速宽带', 'High-speed broadband', '고속 광대역')],
      ['low', l('低速宽带', 'Low-speed broadband', '저속 광대역')]
    ];
    const audioModes = [
      ['local', l('在此计算机上播放', 'Play on this computer', '이 컴퓨터에서 재생')],
      ['remote', l('在远程计算机上播放', 'Play on remote computer', '원격 컴퓨터에서 재생')],
      ['none', l('不播放', 'Do not play', '재생 안 함')]
    ];
    const keyModes = [
      ['local', l('在此计算机上', 'On this computer', '이 컴퓨터에서')],
      ['remote', l('在远程计算机上', 'On remote computer', '원격 컴퓨터에서')],
      ['full', l('仅在全屏时', 'Only when using the full screen', '전체 화면을 사용할 때만')]
    ];
    const gatewayModes = [
      ['auto', l('自动检测设置', 'Automatically detect settings', '자동으로 설정 검색')],
      ['none', l('直连（示例）', 'Direct (demo)', '직접 연결(예시)')],
      ['sample', 'gateway.example.test']
    ];
    const warningModes = [
      ['warn', l('警告我', 'Warn me', '경고 표시')], ['block', l('不连接', 'Do not connect', '연결 안 함')]
    ];
    const resolutions = ['800 × 600', '1024 × 768', '1280 × 720', '1600 × 900', '1920 × 1080'];
    const defaultHost = 'sv09.example.test';
    const computerLabel = l('计算机', 'Computer', '컴퓨터');
    const note = l('使用示例地址预览本页的连接配置。', 'Use a sample address to preview connection settings in this page.', '예시 주소를 사용해 이 페이지에서 연결 설정을 미리 보세요.');
    const change = key => value => { draft[key] = value; };
    function getHost() {
      const raw = tidy(draft.host).toLowerCase();
      const parts = /^([a-z0-9.-]+)(?::(\d{1,5}))?$/.exec(raw);
      if (!parts) return '';
      const [, host, port] = parts;
      const ip = /^(192\.0\.2|198\.51\.100|203\.0\.113)\.(\d{1,3})$/.exec(host);
      const fixture = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+test$/.test(host) || Boolean(ip && Number(ip[2]) <= 255);
      return fixture && (!port || portNumber(port)) ? raw : '';
    }
    function saveProfile() {
      const host = getHost();
      if (!host) {
        c.focusField('rdp-host');
        notify(l('请输入有效的示例地址，如 sv09.example.test。', 'Enter a valid sample address such as sv09.example.test.', 'sv09.example.test와 같은 올바른 예시 주소를 입력하세요.'));
        return;
      }
      s.profile = { ...draft, host };
      notify(l('远程桌面配置已保存到本次会话。', 'Remote desktop profile saved to this session.', '원격 데스크톱 프로필을 이 세션에 저장했습니다.'));
    }
    function review() {
      const host = getHost();
      if (!host) {
        tab = 'general';
        c.focusField('rdp-host');
        notify(l('请输入 .test 示例主机名或 192.0.2.10 等示例地址。', 'Enter a .test hostname or a sample address such as 192.0.2.10.', '.test 호스트 이름이나 192.0.2.10과 같은 예시 주소를 입력하세요.'));
        return;
      }
      s.reviews++;
      dialog(l('连接预览', 'Connection Preview', '연결 미리 보기'), () =>
        p(l('预览已生成。以下参数仅用于网页会话。', 'Preview generated. The settings below apply to this web session.', '미리 보기를 만들었습니다. 아래 설정은 이 웹 세션에 적용됩니다.'), 'svu-note') +
        table([l('设置', 'Setting', '설정'), l('值', 'Value', '값')], [
          ['computer', computerLabel, host],
          ['resolution', l('分辨率', 'Resolution', '해상도'), draft.resolution],
          ['depth', l('颜色深度', 'Color depth', '색 농도'), draft.depth + ' ' + l('位', 'bit', '비트')],
          ['experience', l('连接质量', 'Connection quality', '연결 품질'), modes.find(([key]) => key === draft.experience)[1]],
          ['audio', l('远程音频', 'Remote audio', '원격 오디오'), audioModes.find(([key]) => key === draft.audio)[1]],
          ['recording', l('录制音频', 'Audio recording', '오디오 녹음'), w(draft.recording ? 'enabled' : 'disabled')],
          ['keys', l('键盘组合键', 'Key combinations', '키 조합'), keyModes.find(([key]) => key === draft.keyboard)[1]],
          ['clipboard', l('剪贴板', 'Clipboard', '클립보드'), w(draft.clipboard ? 'enabled' : 'disabled')],
          ['printers', l('打印机', 'Printers', '프린터'), w(draft.printers ? 'enabled' : 'disabled')],
          ['drives', l('示例驱动器', 'Demo drives', '예시 드라이브'), w(draft.drives ? 'enabled' : 'disabled')],
          ['cards', l('智能卡（示例）', 'Smart cards (demo)', '스마트 카드(예시)'), w(draft.cards ? 'enabled' : 'disabled')],
          ['gateway', l('网关', 'Gateway', '게이트웨이'), gatewayModes.find(([key]) => key === draft.gateway)[1]],
          ['monitors', l('所有监视器', 'All monitors', '모든 모니터'), w(draft.monitors ? 'enabled' : 'disabled')],
          ['warning', l('服务器身份验证', 'Server authentication', '서버 인증'), warningModes.find(([key]) => key === draft.warning)[1]],
          ['font', l('字体平滑', 'Font smoothing', '글꼴 다듬기'), w(draft.font ? 'enabled' : 'disabled')],
          ['desktop', l('桌面背景', 'Desktop background', '바탕 화면 배경'), w(draft.desktop ? 'enabled' : 'disabled')],
          ['reconnect', l('重新连接', 'Reconnect', '다시 연결'), w(draft.reconnect ? 'enabled' : 'disabled')],
          ['status', w('status'), l('仅预览', 'Preview only', '미리 보기 전용')]
        ]) + boxes(b('dialog-review', w('ok'), dismiss, { kind: 'primary' })), { icon: 'device' });
      notify(l('本次会话的连接预览次数', 'Connection previews in this session', '이 세션의 연결 미리 보기 횟수') + ' · ' + s.reviews);
    }
    function general() {
      const login = row(input('rdp-host', computerLabel, draft.host, change('host'), { attrs: 'placeholder="' + defaultHost + '" data-svu-enter="review-remote"', inline: true }),
        b('rdp-sample', l('填入示例', 'Use Sample', '예시 입력'), () => { draft.host = defaultHost; c.clearStatus(); })) +
        '<div class="svu-vspace">' + p(extended ? l('用户名：示例用户', 'User name: Demo user', '사용자 이름: 예시 사용자') : note, 'svu-muted') + '</div>';
      return (extended ? group(l('登录设置', 'Logon settings', '로그온 설정'), login) : '<div class="svu-rdp-compact">' + login + '</div>') +
        (extended ? group(l('连接设置', 'Connection settings', '연결 설정'), p(l('在本次网页会话中保存或还原配置。',
          'Save or restore a profile within this web session.', '이 웹 세션에서 프로필을 저장하거나 복원합니다.')) +
          boxes(b('save-rdp', l('保存', 'Save', '저장'), saveProfile),
            b('load-rdp', l('打开', 'Open', '열기'), () => { draft = { ...s.profile }; notify(l('已载入本次会话的配置。', 'Session profile loaded.', '세션 프로필을 불러왔습니다.')); }, { disabled: !s.profile }),
            b('reset-rdp', l('默认设置', 'Defaults', '기본값'), () => { draft = { ...base }; c.clearStatus(); }))) : '');
    }
    function display() {
      return group(l('显示配置', 'Display configuration', '디스플레이 구성'),
        p(l('选择示例远程桌面的大小。', 'Choose the size of the demo remote desktop.', '예시 원격 데스크톱의 크기를 선택하세요.')) +
        '<div class="svu-rdp-size">' + row(p(l('小', 'Small', '작게')), input('rdp-resolution',
          l('桌面大小', 'Desktop size', '데스크톱 크기'), resolutions.indexOf(draft.resolution), value => {
            draft.resolution = resolutions[Number(value)];
          }, { type: 'range', attrs: 'min="0" max="4" step="1" aria-valuetext="' + esc(draft.resolution) + '"' }),
          p(l('大', 'Large', '크게'))) + p(draft.resolution, 'svu-rdp-resolution') + '</div>' +
        check('rdp-monitors', l('预览中使用所有监视器', 'Use all monitors in the preview', '미리 보기에서 모든 모니터 사용'), draft.monitors, change('monitors'))) +
        group(l('颜色', 'Colors', '색상'), select('rdp-depth', l('颜色质量', 'Color quality', '색 품질'), [
          ['16', l('增强色（16 位）', 'High Color (16 bit)', '하이 컬러(16비트)')],
          ['24', l('真彩色（24 位）', 'True Color (24 bit)', '트루 컬러(24비트)')],
          ['32', l('最高质量（32 位）', 'Highest Quality (32 bit)', '최고 품질(32비트)')]
        ], draft.depth, change('depth')));
    }
    function settingsDialog(title, keys, content, icon) {
      details = Object.fromEntries(keys.map(key => [key, draft[key]]));
      dialog(title, () => content() + boxes(b('dialog-rdp-settings', w('ok'), () => {
        Object.assign(draft, details);
        dismiss();
      }, { kind: 'primary' }), b('dialog-cancel', w('cancel'), dismiss)), { icon });
    }
    function resources() {
      return group(l('远程音频', 'Remote audio', '원격 오디오'),
        row(p(audioModes.find(([key]) => key === draft.audio)[1]), b('rdp-audio-settings', l('设置…', 'Settings…', '설정…'), () => {
          settingsDialog(l('远程音频设置', 'Remote Audio Settings', '원격 오디오 설정'), ['audio', 'recording'], () =>
            group(l('远程音频播放', 'Remote audio playback', '원격 오디오 재생'), audioModes.map(([key, label]) =>
              check('rdp-audio-' + key, label, details.audio === key, () => { details.audio = key; }, { group: 'rdp-audio-mode' })).join('')) +
            group(l('远程音频录制', 'Remote audio recording', '원격 오디오 녹음'), check('rdp-recording',
              l('在预览中标记为启用', 'Mark as enabled in the preview', '미리 보기에서 사용으로 표시'), details.recording, value => { details.recording = value; })), 'audio');
        }, { icon: 'audio' }))) +
        group(l('键盘', 'Keyboard', '키보드'), select('rdp-keyboard',
          l('应用 Windows 组合键', 'Apply Windows key combinations', 'Windows 키 조합 적용'), keyModes, draft.keyboard, change('keyboard'))) +
        group(l('本地设备和资源', 'Local devices and resources', '로컬 장치 및 리소스'),
          check('rdp-clipboard', l('剪贴板', 'Clipboard', '클립보드'), draft.clipboard, change('clipboard')) +
          check('rdp-printers', l('打印机', 'Printers', '프린터'), draft.printers, change('printers')) +
          boxes(b('rdp-more-resources', l('详细信息…', 'More…', '자세히…'), () => {
            settingsDialog(l('本地设备和资源', 'Local Devices and Resources', '로컬 장치 및 리소스'), ['drives', 'cards'], () =>
              p(l('选择要包含在连接预览中的示例设备。', 'Choose demo devices to include in the connection preview.', '연결 미리 보기에 포함할 예시 장치를 선택하세요.')) +
              check('rdp-drives', l('驱动器：SV09 示例卷', 'Drives: SV09 demo volume', '드라이브: SV09 예시 볼륨'), details.drives, value => { details.drives = value; }) +
              check('rdp-cards', l('智能卡：示例读卡器', 'Smart cards: demo reader', '스마트 카드: 예시 리더'), details.cards, value => { details.cards = value; }), 'device');
          })));
    }
    function experience() {
      return group(l('性能', 'Performance', '성능'),
        select('rdp-experience', l('连接速度', 'Connection speed', '연결 속도'), modes, draft.experience, change('experience')) +
        check('rdp-font', l('字体平滑', 'Font smoothing', '글꼴 다듬기'), draft.font, change('font')) +
        check('rdp-desktop', l('桌面背景', 'Desktop background', '바탕 화면 배경'), draft.desktop, change('desktop')) +
        check('rdp-reconnect', l('连接中断时重新连接', 'Reconnect if the connection is dropped', '연결이 끊기면 다시 연결'), draft.reconnect, change('reconnect')));
    }
    function advanced() {
      return group(l('服务器身份验证', 'Server authentication', '서버 인증'), select('rdp-warning',
        l('无法验证示例服务器身份时', 'If demo server authentication fails', '예시 서버 인증에 실패할 경우'), warningModes, draft.warning, change('warning'))) +
        group(l('从任何位置连接', 'Connect from anywhere', '어디서나 연결'),
          row(p(gatewayModes.find(([key]) => key === draft.gateway)[1]), b('rdp-gateway-settings', l('设置…', 'Settings…', '설정…'), () => {
            settingsDialog(l('远程桌面网关设置', 'RD Gateway Settings', '원격 데스크톱 게이트웨이 설정'), ['gateway'], () =>
              select('rdp-gateway', l('示例网关', 'Demo gateway', '예시 게이트웨이'), gatewayModes, details.gateway, value => { details.gateway = value; }), 'device');
          }, { icon: 'device' })));
    }

    return () => heading(l('远程桌面连接', 'Remote Desktop Connection', '원격 데스크톱 연결')) +
      (extended ? tabs(labels, tab, key => { tab = key; c.clearStatus(); }) : '') +
      main(!extended || tab === 'general' ? general() : tab === 'display' ? display() : tab === 'resources' ? resources() :
        tab === 'experience' ? experience() : advanced(), 'svu-remote-panel') +
      footer(b('rdp-options', extended ? l('隐藏选项', 'Hide Options', '옵션 숨기기') : l('显示选项', 'Show Options', '옵션 표시'),
      () => {
        extended = !extended;
        if (!extended) tab = 'general';
        c.api.resize?.(...(extended ? [512, 486] : [475, 284]));
      }, { expanded: extended }),
      boxes(b('review-remote', l('连接（预览）', 'Connect (Preview)', '연결(미리 보기)'), review, { kind: 'primary' }), c.helpButton()));
  }

  const views = Object.freeze({
    iscsi,
    odbc32: odbc,
    odbc64: odbc,
    memdiag: memory,
    printmgmt: printManagement,
    defrag: optimize,
    cleanmgr: cleanup,
    systeminfo: systemInfo,
    msconfig: config,
    remote
  });

  window.SV09Utility = Object.freeze({ mount });
})();
