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
    let modalFocus = '';
    let renderView;
    let dead = false;

    function control(key, label, handler, options = {}) {
      const { disabled = false, kind = '', pressed, title, tab = false, dim = false } = options;
      if (handler && !disabled) actions.set(key, handler);
      return '<button type="button" class="svu-button' + (kind ? ' svu-' + kind : '') +
        (dim ? ' svu-dim' : '') + '" data-svu-action="' + esc(key) + '"' +
        (disabled ? ' disabled' : '') + (title ? ' title="' + esc(title) + '"' : '') +
        (tab ? ' role="tab" aria-selected="' + Boolean(pressed) + '" tabindex="' + (pressed ? '0' : '-1') + '"' :
          typeof pressed === 'boolean' ? ' aria-pressed="' + pressed + '"' : '') +
        '>' + esc(label) + '</button>';
    }

    function input(key, label, value, handler, options = {}) {
      const { type = 'text', max = 80, attrs = '', inline = false } = options;
      changes.set(key, handler);
      return '<label class="svu-field' + (inline ? ' svu-inline' : '') + '">' + esc(label) +
        '<input data-svu-field="' + esc(key) + '" type="' + type + '" value="' + esc(value) + '"' +
        (type === 'text' || type === 'search' ? ' maxlength="' + max + '" autocomplete="off" spellcheck="false"' : '') +
        ' ' + attrs + '></label>';
    }

    function select(key, label, entries, value, handler) {
      changes.set(key, handler);
      return '<label class="svu-field">' + esc(label) + '<select data-svu-field="' + esc(key) + '">' +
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
          '<tr><td colspan="' + headers.length + '" class="svu-empty">' + esc(empty) + '</td></tr>') +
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
    }

    function dialog(title, contents) {
      modalFocus = root.ownerDocument.activeElement?.dataset.svuAction || '';
      modal = { title, contents };
    }

    function dismiss() {
      modal = null;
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
    const close = (label = w('close')) => control('close', label, () => api.close?.());
    const helpButton = () => control('help', w('help'), help);
    const formatAmount = new Intl.NumberFormat(root.lang, { maximumFractionDigits: 1 });
    const round = number => formatAmount.format(number);
    const empty = text => p(text || w('none'), 'svu-empty');
    const appName = key => api.name?.(key) || tr(names[key] || key);
    const progress = (value, label) => '<label class="svu-progress"><span>' + esc(label) +
      '</span><progress max="100" value="' + value + '"></progress></label>';

    const c = {
      id, api, session, l, tr, w, control, input, select, check, tabs, table, heading, toolbar, main, footer, art,
      notify, clearStatus, dialog, dismiss, help, confirm, after, state, indexed, close, helpButton,
      round, empty, appName, progress
    };
    renderView = views[id](c);

    function repaint(focusKey = '', fieldKey = '', selection = null) {
      actions.clear();
      changes.clear();
      const focused = root.ownerDocument.activeElement;
      const priorAction = focusKey || (root.contains(focused) ? focused.dataset.svuAction : '');
      const priorField = fieldKey || (root.contains(focused) ? focused.dataset.svuField : '');
      const scrolls = [...root.querySelectorAll('.svu-list, .svu-main, .svu-core')].map(node => node.scrollTop);
      const hadModal = Boolean(root.querySelector('.svu-modal'));
      const message = '<div class="svu-status" role="status">' + esc(status || w('preview')) + '</div>';
      let inner = '<div class="svu-core"' + (modal ? ' inert' : '') + '>' + renderView() + message + '</div>';
      if (modal) {
        inner += '<div class="svu-shade"><section class="svu-modal" role="dialog" aria-modal="true" aria-label="' +
          esc(modal.title) + '" tabindex="-1"><header>' + esc(modal.title) + '</header><div class="svu-modal-content">' +
          modal.contents() + (status ? '<div class="svu-modal-status" role="status">' + esc(status) + '</div>' : '') +
          '</div></section></div>';
      }
      root.innerHTML = inner;
      const newScrolls = root.querySelectorAll('.svu-list, .svu-main, .svu-core');
      newScrolls.forEach((el, i) => { if (scrolls[i]) el.scrollTop = scrolls[i]; });
      if (modal && !hadModal) {
        (root.querySelector('.svu-modal input, .svu-modal select, .svu-modal button') ||
          root.querySelector('.svu-modal'))?.focus({ preventScroll: true });
        return;
      }
      const getControl = key => [...root.querySelectorAll('[data-svu-action]')].find(node => node.dataset.svuAction === key);
      const field = [...root.querySelectorAll('[data-svu-field]')].find(node => node.dataset.svuField === priorField);
      const activePane = modal ? root.querySelector('.svu-modal') : root;
      const target = hadModal && !modal ? getControl(modalFocus) : field || getControl(priorAction);
      if (target && activePane.contains(target) && !target.disabled) {
        target.focus({ preventScroll: true });
        if (selection && typeof target.selectionStart === 'number') target.setSelectionRange(...selection);
      } else if (modal) {
        (activePane.querySelector('input, select, button') || activePane).focus({ preventScroll: true });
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
      const fieldAction = event.target.dataset.svuEnter;
      if (event.key === 'Enter' && !event.isComposing && fieldAction && actions.has(fieldAction)) {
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
    const { l, w, control: b, table, tabs, main, footer, close, input, check, dialog, dismiss,
      notify, state, helpButton } = c;
    const portal = '192.0.2.40';
    const target = 'iqn.2026-12.example.sv09:storage';
    const s = state(() => ({ enabled: false, discovered: false, portal: '', connected: false,
      favorite: false, volume: false, initiator: 'iqn.2026-12.example.sv09:initiator' }));
    let tab = 'targets';
    let host = '';
    let address = portal;
    let initiator = s.initiator;
    let targetSelected = false;
    let favorite = true;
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
      notify(l('示例目标已接入本页的模拟会话。', 'The demo target is attached to this simulated session.', '예시 대상이 이 모의 세션에 연결되었습니다.'));
    };
    const openConnection = () => {
      dialog(l('连接到目标', 'Connect To Target', '대상에 연결'), () => p(target) +
        check('favorite-choice', l('将此连接添加到收藏的目标列表', 'Add this connection to the list of Favorite Targets', '이 연결을 즐겨찾는 대상 목록에 추가'), favorite, value => { favorite = value; }) +
        boxes(b('dialog-connect', w('ok'), () => { dismiss(); connect(); }, { kind: 'primary' }), b('dialog-cancel', w('cancel'), dismiss)));
    };
    function discover(value, quick = false) {
      const address = tidy(value);
      if (!knownPortal(address)) {
        notify(l('示例目录无此门户。请使用 192.0.2.40。', 'That portal is outside the demo catalog. Use 192.0.2.40.', '예시 카탈로그에 없는 포털입니다. 192.0.2.40을 사용하세요.'));
        return false;
      }
      s.portal = address;
      s.discovered = true;
      targetSelected = true;
      if (quick) tab = 'targets';
      notify(l('在示例目录中找到 1 个目标。', 'Found one target in the demo catalog.', '예시 카탈로그에서 대상 1개를 찾았습니다.'));
      return true;
    }
    function targetPanel() {
      return group(l('快速连接', 'Quick Connect', '빠른 연결'),
        p(l('输入示例目标门户 192.0.2.40 或 storage.example.test。', 'Enter the demo target portal 192.0.2.40 or storage.example.test.', '예시 대상 포털 192.0.2.40 또는 storage.example.test를 입력하세요.')) +
        row(input('target-host', l('目标', 'Target', '대상'), host, value => { host = value; }, { inline: true }),
          b('quick-connect', l('快速连接…', 'Quick Connect…', '빠른 연결…'), () => {
            if (discover(host, true) && !s.connected) openConnection();
          }))) +
        group(l('发现的目标', 'Discovered targets', '검색된 대상'),
          table([w('name'), w('status')], s.discovered || s.connected ? [['target', target, targetStatus()]] : [], {
            onSelect: () => { targetSelected = true; }, selected: targetSelected ? 'target' : ''
          }) + '<div class="svu-after-list">' + boxes(
            b('connect-target', l('连接', 'Connect', '연결'), openConnection, { disabled: !targetSelected || s.connected }),
            b('disconnect-target', l('断开连接', 'Disconnect', '연결 끊기'), () => {
              s.connected = false;
              s.volume = false;
              notify(l('示例目标已断开。', 'The demo target was detached.', '예시 대상의 연결이 해제되었습니다.'));
            }, { disabled: !s.connected }),
            b('target-properties', w('properties'), () => dialog(w('properties'), () => p(target) +
              table([w('name'), w('status')], [['session', l('示例会话', 'Demo session', '예시 세션'), targetStatus()]]) +
              boxes(b('dialog-ok', w('ok'), dismiss))), { disabled: !targetSelected }),
            b('refresh-targets', w('refresh'), () => { if (s.portal) discover(s.portal); else notify(l('请先添加示例目标门户。', 'Add the demo target portal first.', '예시 대상 포털을 먼저 추가하세요.')); })
          ) + '</div>');
    }
    function discoveryPanel() {
      return group(l('目标门户', 'Target portals', '대상 포털'),
        table([l('地址', 'Address', '주소'), l('端口', 'Port', '포트')], s.portal ? [['portal', s.portal, '3260']] : []) +
        '<div class="svu-after-list">' + boxes(b('discover-portal', l('发现门户…', 'Discover Portal…', '포털 검색…'), () => {
          address = s.portal || portal;
          dialog(l('发现目标门户', 'Discover Target Portal', '대상 포털 검색'), () =>
            input('portal-address', l('IP 地址或 DNS 名称', 'IP address or DNS name', 'IP 주소 또는 DNS 이름'), address, value => { address = value; }) +
            p('TCP 3260 · ' + portal, 'svu-muted') +
            boxes(b('dialog-portal', w('ok'), () => { dismiss(); discover(address); }, { kind: 'primary' }), b('dialog-cancel', w('cancel'), dismiss)));
        }), b('remove-portal', w('remove'), () => {
          s.portal = '';
          s.discovered = false;
          targetSelected = s.connected;
          notify(l('已从示例列表移除门户。', 'Portal removed from the demo list.', '예시 목록에서 포털을 제거했습니다.'));
        }, { disabled: !s.portal })) + '</div>') +
        group(l('iSNS 服务器', 'iSNS servers', 'iSNS 서버'), c.empty());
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
        return group(l('RADIUS 服务器', 'RADIUS servers', 'RADIUS 서버'),
          table([l('服务器地址', 'Server address', '서버 주소')], []) +
          p(l('网页示例不提供身份验证，也不接受共享密钥。', 'Authentication and shared keys are unavailable in this web demo.', '이 웹 예시에서는 인증 및 공유 키를 사용할 수 없습니다.'), 'svu-muted'));
      }
      return group(l('发起程序名称', 'Initiator name', '초기자 이름'),
        p(s.initiator, 'svu-command') + boxes(b('change-iqn', l('更改…', 'Change…', '변경…'), () => {
          initiator = s.initiator;
          dialog(l('更改发起程序名称', 'Change Initiator Name', '초기자 이름 변경'), () =>
            input('initiator-name', l('示例 IQN', 'Demo IQN', '예시 IQN'), initiator, value => { initiator = value; }, { max: 120 }) +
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
      if (!s.enabled) {
        return c.heading(l('Microsoft iSCSI', 'Microsoft iSCSI', 'Microsoft iSCSI')) +
          main(p(l('要查看属性，请为网页示例启用模拟的 Microsoft iSCSI 服务。', 'Enable the simulated Microsoft iSCSI service to view initiator properties.', '초기자 속성을 보려면 모의 Microsoft iSCSI 서비스를 사용하도록 설정하세요.'), 'svu-note')) +
          footer(b('enable-demo', w('yes'), () => { s.enabled = true; }, { kind: 'primary' }), close(w('no')));
      }
      return tabs(labels, tab, value => { tab = value; c.clearStatus(); }) +
        main(tab === 'targets' ? targetPanel() : tab === 'discovery' ? discoveryPanel() : preferences()) +
        footer(close(w('ok')), helpButton());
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
    const entries = bits === '32' ? ['sql', 'access', 'excel', 'text'] : ['sql'];
    const user = indexed(session, 'odbcUser', () => [
      { key: 'user-sv09', name: 'SV09 Preview', driver: 'sql', bits: '64', description: 'SV09' },
      { key: 'user-legacy', name: 'Legacy Catalog', driver: 'access', bits: '32', description: 'SV09' }
    ]);
    const s = state(() => ({ system: [], file: [], next: 0, tracing: false, pooling: new Set(['sql']) }));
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
    const driverName = key => DRIVER_DATA[key][0];
    const data = () => tab === 'user' ? user : s[tab];
    const allowedName = value => value && value.length <= 32 && !/[\[\]{}(),;?*=!@\\/<>:"|]/.test(value);
    const driverSelect = () => select('dsn-driver', l('驱动程序', 'Driver', '드라이버'),
      entries.map(key => [key, driverName(key)]), draft.driver, value => { draft.driver = value; });
    function editDsn(item) {
      draft = item ? { ...item } : { name: '', driver: entries[0], description: '', bits };
      const title = item ? w('configure') : l('创建新数据源', 'Create New Data Source', '새 데이터 원본 만들기');
      dialog(title, () => driverSelect() +
        input('dsn-name', l('数据源名称', 'Data source name', '데이터 원본 이름'), draft.name, value => { draft.name = value; }, { max: 32 }) +
        input('dsn-description', w('description'), draft.description, value => { draft.description = value; }, { max: 80 }) +
        p(l('仅保存示例定义。本界面不提供数据库登录。', 'Saves a demo definition. Database sign-in is unavailable here.', '예시 정의를 저장합니다. 여기에서는 데이터베이스에 로그인할 수 없습니다.'), 'svu-muted') +
        boxes(b('dialog-save-dsn', w('ok'), () => {
          const name = tidy(draft.name);
          if (!allowedName(name)) {
            notify(l('请输入有效的 DSN 名称。', 'Enter a valid DSN name.', '올바른 DSN 이름을 입력하세요.'));
            return;
          }
          if (data().some(other => other.name.toLowerCase() === name.toLowerCase() && other.key !== draft.key)) {
            notify(l('已有同名数据源。', 'A data source already uses that name.', '같은 이름의 데이터 원본이 있습니다.'));
            return;
          }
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
          dismiss();
          notify(l('示例 DSN 已保存。', 'Demo DSN saved.', '예시 DSN을 저장했습니다.'));
        }, { kind: 'primary' }), b('dialog-cancel', w('cancel'), dismiss)));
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
          if (index !== -1) list.splice(index, 1);
          selected = '';
          notify(l('已移除示例数据源。', 'Demo data source removed.', '예시 데이터 원본을 제거했습니다.'));
        });
      return (tab === 'file' ? p('C:\\SV09\\DemoDSN', 'svu-command') : '') +
        '<div class="svu-list-actions">' + table(cols, rows, {
          selected, onSelect: value => { selected = value; c.clearStatus(); }, title: labels.find(([key]) => key === tab)[1]
        }) + boxes(b('add-dsn', w('add'), () => editDsn()), b('remove-dsn', w('remove'), remove, { disabled: !editable }),
          b('configure-dsn', w('configure'), () => editDsn(current), { disabled: !editable })) + '</div>' +
        '<div class="svu-after-list">' + p(current && !editable ?
          l('请使用与此数据源位数匹配的管理器进行配置。', 'Use the administrator that matches this data source architecture to configure it.', '이 데이터 원본의 아키텍처와 일치하는 관리자를 사용하여 구성하세요.') :
          l('选中数据源可查看驱动程序并管理示例定义。', 'Select a data source to view its driver and manage its demo definition.', '데이터 원본을 선택하여 드라이버를 보고 예시 정의를 관리하세요.'), 'svu-muted') +
        (current?.description ? p(current.description) : '') + '</div>';
    }
    function otherPanel() {
      const driver = l('驱动程序', 'Driver', '드라이버');
      if (tab === 'drivers') {
        return group(l('已安装的示例 ODBC 驱动程序', 'Installed demo ODBC drivers', '설치된 예시 ODBC 드라이버'),
          table([w('name'), w('version'), l('文件', 'File', '파일')],
            entries.map(key => [key, ...DRIVER_DATA[key]])));
      }
      if (tab === 'tracing') {
        return group(l('ODBC 调用跟踪', 'ODBC Call Tracing', 'ODBC 호출 추적'),
          p(s.tracing ? l('示例跟踪已开启。', 'Demo tracing is on.', '예시 추적이 켜져 있습니다.') :
            l('示例跟踪已停止。', 'Demo tracing is off.', '예시 추적이 꺼져 있습니다.'), 'svu-note') +
          p(l('此开关记录示例会话的跟踪状态。', 'This switch records the tracing state for the demo session.', '이 스위치는 예시 세션의 추적 상태를 기록합니다.')) +
          boxes(b('toggle-trace', s.tracing ? l('立即停止跟踪', 'Stop Tracing Now', '지금 추적 중지') :
            l('立即开始跟踪', 'Start Tracing Now', '지금 추적 시작'), () => { s.tracing = !s.tracing; })));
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
    return () => tabs(labels, tab, value => { tab = value; selected = ''; c.clearStatus(); }) +
      main(['user', 'system', 'file'].includes(tab) ? dsnPanel() : otherPanel()) + footer(close(w('ok')), helpButton());
  }

  function memory(c) {
    const { l, w, control: b, main, footer, close, select, confirm, state, notify, after,
      heading, progress, round } = c;
    const s = state(() => ({ plan: '', mode: 'standard', passes: '2', result: null }));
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
    function run() {
      const token = ++generation;
      running = true;
      completed = 0;
      s.plan = '';
      step();
      function step() {
        after(() => {
          if (generation !== token) return;
          completed = Math.min(100, completed + 20);
          if (completed === 100) {
            running = false;
            const count = { basic: 128, standard: 512, extended: 2048 }[s.mode];
            const words = new Uint32Array(count);
            let errors = 0;
            for (let pass = 0; pass < Number(s.passes); pass++) {
              const pattern = index => Math.imul(index + pass + 1, 2654435761) >>> 0;
              for (let index = 0; index < words.length; index++) words[index] = pattern(index);
              for (let index = 0; index < words.length; index++) if (words[index] !== pattern(index)) errors++;
            }
            s.result = { mode: s.mode, passes: s.passes, count, errors };
            notify(l('示例诊断已结束。', 'The demo diagnostic has finished.', '예시 진단이 끝났습니다.'));
          } else step();
        }, 160);
      }
    }
    return () => {
      const choices = '<div class="svu-choices">' +
        b('restart-demo', l('立即重新启动并检查问题（示例）', 'Restart now and check for problems (demo)', '지금 다시 시작하여 문제 확인(예시)'),
          () => confirm(planTitle, l('运行示例检查。此处不会重启电脑。', 'Run the sample test here. Your PC will not restart.', '여기에서 예시 검사를 실행합니다. PC가 다시 시작되지 않습니다.'), now, run),
          { disabled: running }) +
        b('schedule-test', l('下次启动计算机时检查问题', 'Check for problems the next time I start my computer', '다음에 컴퓨터를 시작할 때 문제 확인'),
          () => { s.plan = 'next'; notify(l('下次启动检查已加入本次网页示例计划。', 'A startup test was added to this web demo schedule.', '시작 시 검사를 이 웹 예시 일정에 추가했습니다.')); },
          { disabled: running || s.plan === 'next' }) + '</div>';
      const options = advanced ? group(l('测试选项', 'Test options', '테스트 옵션'),
        row(select('memory-mode', l('测试组合', 'Test mix', '테스트 조합'), modes, s.mode, value => { s.mode = value; }),
          select('memory-passes', l('循环次数', 'Pass count', '반복 횟수'), [['1', '1'], ['2', '2'], ['4', '4']], s.passes, value => { s.passes = value; }))) : '';
      return heading(baseTitle) + main(
        p(l('Windows 内存诊断可演示启动前检查的流程。', 'Explore the startup test workflow with Windows Memory Diagnostic.', 'Windows 메모리 진단으로 시작 전 검사 흐름을 살펴볼 수 있습니다.')) +
        choices + '<div class="svu-vspace">' + boxes(b('memory-options', l('测试选项', 'Test options', '테스트 옵션'),
          () => { advanced = !advanced; }, { pressed: advanced, disabled: running }),
          s.plan ? b('cancel-plan', l('取消计划', 'Cancel schedule', '일정 취소'), () => {
            s.plan = '';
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
      ) + footer(close());
    };
  }

  function optimize(c) {
    const { l, w, control: b, table, main, footer, close, select, check, dialog, dismiss, notify,
      state, after, heading, progress } = c;
    const s = state(() => ({ analyses: 0, passes: 0, last: '', schedule: true, frequency: 'weekly' }));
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
    const usable = l('正常（示例）', 'OK (demo)', '정상(예시)');
    function run(key) {
      const token = ++generation;
      task = key;
      tick = 0;
      const step = () => after(() => {
        if (token !== generation) return;
        tick = Math.min(100, tick + 25);
        if (tick < 100) return step();
        task = '';
        if (key === 'analyze') {
          s.analyses++;
          notify(l('C: 示例分析完成。当前样本的碎片率为 0%。', 'C: demo analysis finished. The sample shows 0% fragmented.', 'C: 예시 분석이 끝났습니다. 샘플 조각화는 0%입니다.'));
        } else {
          s.passes++;
          s.last = new Date().toLocaleTimeString(c.api.lang === 'zh' ? 'zh-CN' : c.api.lang);
          notify(l('C: 示例优化完成。', 'C: demo optimization finished.', 'C: 예시 최적화가 끝났습니다.'));
        }
      }, 170);
      step();
    }

    function schedule() {
      draft = { schedule: s.schedule, frequency: s.frequency };
      dialog(l('优化计划', 'Optimization Schedule', '최적화 일정'), () =>
        check('schedule-enabled', l('按计划运行', 'Run on a schedule', '예약 실행'), draft.schedule, value => { draft.schedule = value; }) +
        select('schedule-frequency', l('频率', 'Frequency', '빈도'), frequencies, draft.frequency, value => { draft.frequency = value; }) +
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
          ['c', driveC, l('固态驱动器', 'Solid state drive', '솔리드 스테이트 드라이브'), s.last || l('从未运行', 'Never run', '실행한 적 없음'),
            task ? (task === 'analyze' ? analyzing : optimizing) : s.analyses || s.passes ? usable : l('需要分析', 'Needs analysis', '분석 필요')],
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
    const { l, w, tr, control: b, select, check, main, footer, close, confirm, heading, notify, state, round } = c;
    const s = state(() => ({ cleaned: new Set(), total: 0 }));
    let drive = 'c';
    let phase = 'drive';
    let system = false;
    let current = 'internet';
    let selected = new Set(['downloaded', 'internet', 'thumbnails']);
    const cDrive = l('本地磁盘 (C:)', 'Local Disk (C:)', '로컬 디스크 (C:)');
    const dDrive = l('CD 驱动器 (D:)', 'CD Drive (D:)', 'CD 드라이브 (D:)');
    const driveTitle = l('磁盘清理：驱动器选择', 'Disk Cleanup: Drive Selection', '디스크 정리: 드라이브 선택');
    const title = l('磁盘清理', 'Disk Cleanup', '디스크 정리');
    const available = () => (system ? CLEANUP : CLEANUP.slice(0, 5));
    const amount = key => s.cleaned.has(key) ? 0 : CLEANUP.find(([entry]) => entry === key)[2];
    const sum = () => available().filter(([key]) => selected.has(key)).reduce((value, [key]) => value + amount(key), 0);
    const choose = () => {
      if (drive === 'd') {
        notify(l('D: 为示例只读光盘，无可清理类别。', 'D: is a read-only demo disc with no cleanup categories.', 'D:는 정리 항목이 없는 읽기 전용 예시 디스크입니다.'));
        return;
      }
      phase = 'files';
      c.clearStatus();
    };
    function erase() {
      const total = sum();
      confirm(title, l('从本页示例中清除选定类别？', 'Clear the selected categories from the demo?', '예시에서 선택한 범주를 지울까요?') + ' · ' + round(total) + ' MB',
        l('删除文件（示例）', 'Delete Files (Demo)', '파일 삭제(예시)'), () => {
          available().forEach(([key]) => { if (selected.has(key)) s.cleaned.add(key); });
          s.total += total;
          c.api.drive?.clean(s.total);
          selected = new Set();
          notify(l('已清除示例文件', 'Demo files cleared', '예시 파일 정리 완료') + ' · ' + round(total) + ' MB');
        });
    }
    return () => {
      if (phase === 'drive') {
        return heading(driveTitle) + main(p(l('选择要清理的示例驱动器。', 'Select the demo drive to clean up.', '정리할 예시 드라이브를 선택하세요.')) +
          select('cleanup-drive', l('驱动器', 'Drives', '드라이브'), [['c', cDrive], ['d', dDrive]], drive, value => { drive = value; })) +
          footer(b('choose-cleanup-drive', w('ok'), choose, { kind: 'primary' }), close(w('cancel')));
      }
      const selectedItem = CLEANUP.find(([key]) => key === current);
      return heading(title + ' · C:', 'C: · ' + round(48.2 - s.total / 1000) + ' GB / 120 GB') +
        main(p(l('可以删除的文件', 'Files to delete', '삭제할 파일')) +
          '<div class="svu-clean-items">' + available().map(([key, label]) =>
            '<div class="svu-clean-line">' + check('clean-' + key, tr(label), selected.has(key), value => {
              current = key;
              if (value) selected.add(key); else selected.delete(key);
            }) + '<span class="svu-clean-size">' + round(amount(key)) + ' MB</span></div>').join('') + '</div>' +
          '<div class="svu-clean-summary">' + esc(l('总共可释放的磁盘空间', 'Total amount of disk space you gain', '확보되는 디스크 공간 합계')) +
          ' · <strong>' + round(sum()) + ' MB</strong></div>' +
          group(w('description'), p(tr(selectedItem[3]))) +
          boxes(b('system-cleanup', l('清理系统文件', 'Clean up system files', '시스템 파일 정리'), () => {
            system = !system;
            if (!system) {
              selected.delete('updates');
              selected.delete('delivery');
              current = 'internet';
            }
          }, { pressed: system }), b('back-cleanup-drive', l('选择驱动器…', 'Choose drive…', '드라이브 선택…'), () => { phase = 'drive'; }))
        , 'svu-clean-panel') + footer(b('apply-cleanup', w('ok'), erase, { disabled: sum() === 0, kind: 'primary' }), close(w('cancel')));
    };
  }

  function printManagement(c) {
    const { l, w, control: b, table, main, footer, close, toolbar, dialog, dismiss, notify, state, confirm } = c;
    const server = 'DESKTOP-FSDH956';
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
    let pane = 'all';
    let selected = 'pdf';
    let actionMode = true;
    const folded = new Set();
    const namesOfJobs = l('打印作业', 'Print jobs', '인쇄 작업');
    const jobsCount = printer => printer.jobs.length;
    const statusOf = printer => printer.paused ? l('已暂停', 'Paused', '일시 중지') : l('就绪', 'Ready', '준비');
    const serverNode = () => treeFolder('server', server + ' (' + w('local') + ')', () =>
      treeItem('drivers', l('驱动程序', 'Drivers', '드라이버'), 'server-drivers') + treeItem('ports') + treeItem('printers'));
    function treeItem(key, label = folders[key], actionKey = key) {
      return '<li>' + b('print-tree-' + actionKey, label, () => { pane = key; selected = ''; c.clearStatus(); }, {
        pressed: pane === key && (key !== 'drivers' || actionKey === key)
      }) + '</li>';
    }
    function treeFolder(key, label, children) {
      const expanded = !folded.has(key);
      return '<li>' + b('print-fold-' + key, (expanded ? '▾ ' : '▸ ') + label, () => {
        if (expanded) folded.add(key); else folded.delete(key);
      }, { pressed: expanded }) + (expanded ? '<ul>' + children() + '</ul>' : '') + '</li>';
    }
    function showJobs(printer) {
      dialog(printer.name, () =>
        table([l('文档名称', 'Document name', '문서 이름'), w('status')], printer.jobs.map(job => [
          job.key, job.name, printer.paused ? statusOf(printer) : l('已排队（示例）', 'Queued (demo)', '대기 중(예시)')
        ]), { title: namesOfJobs }) + boxes(
          b('finish-print-job', l('处理下一项', 'Process Next', '다음 항목 처리'), () => {
            printer.jobs.shift();
            notify(l('已处理 1 个示例作业。', 'Processed one demo job.', '예시 작업 1개를 처리했습니다.'));
          }, { disabled: printer.paused || !jobsCount(printer) }),
          b('close-print-jobs', w('close'), dismiss)));
    }
    function actions(printer) {
      return !printer ? c.empty(l('请选择打印机。', 'Select a printer.', '프린터를 선택하세요.')) : boxes(
        b('queue', l('打开打印队列', 'Open Print Queue', '인쇄 대기열 열기'), () => showJobs(printer)),
        b('test-page', l('添加测试页', 'Add Test Page', '테스트 페이지 추가'), () => {
          printer.jobs.push({ key: 'print-job-' + ++s.nextJob, name: l('示例测试页', 'Demo test page', '예시 테스트 페이지') + ' ' + s.nextJob });
          notify(l('已添加到网页示例队列。', 'Added to the web demo queue.', '웹 예시 대기열에 추가했습니다.'));
        }),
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
          ]) + boxes(b('dialog-ok', w('ok'), dismiss))))
      );
    }
    function detail() {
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
      const printer = !['ports', 'drivers', 'deployed'].includes(pane) && s.printers.find(item => item.id === selected &&
        (pane !== 'withJobs' || jobsCount(item)) && (pane !== 'notReady' || item.paused));
      return toolbar(
        b('print-top-refresh', w('refresh'), () => notify(l('已刷新示例视图。', 'The demo view was refreshed.', '예시 보기를 새로 고쳤습니다.'))),
        b('print-top-actions', l('操作窗格', 'Actions Pane', '작업 창'), () => { actionMode = !actionMode; }, { pressed: actionMode }),
        b('print-top-help', w('help'), c.help)) +
        main('<aside class="svu-tree" aria-label="' + esc(folders.root) + '"><ul>' +
          treeFolder('root', folders.root, () =>
            treeFolder('filters', folders.filters, () => treeItem('all') + treeItem('drivers') + treeItem('withJobs') + treeItem('notReady')) +
            treeFolder('servers', folders.servers, serverNode) + treeItem('deployed')) +
          '</ul></aside><section class="svu-pane svu-captioned"><h3>' + esc(folders[pane]) + '</h3>' + detail() + '</section>' +
          (actionMode ? '<aside class="svu-pane"><h3>' + esc(w('actions')) + '</h3>' + actions(printer) + '</aside>' : ''),
        'svu-console' + (actionMode ? ' svu-console-print' : '')) + footer(close());
    };
  }

  function systemInfo(c) {
    const { l, w, control: b, table, input, check, main, toolbar, dialog, dismiss, notify } = c;
    const categories = {
      summary: l('系统摘要', 'System Summary', '시스템 요약'),
      hardware: l('硬件资源', 'Hardware Resources', '하드웨어 리소스'),
      conflicts: l('冲突/共享', 'Conflicts/Sharing', '충돌/공유'),
      memory: l('内存', 'Memory', '메모리'),
      components: l('组件', 'Components', '구성 요소'),
      storage: l('存储', 'Storage', '저장소'),
      drives: l('驱动器', 'Drives', '드라이브'),
      display: l('显示', 'Display', '디스플레이'),
      network: l('网络', 'Network', '네트워크'),
      software: l('软件环境', 'Software Environment', '소프트웨어 환경'),
      drivers: l('系统驱动程序', 'System Drivers', '시스템 드라이버'),
      services: l('服务', 'Services', '서비스'),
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
        [l('系统名称', 'System Name', '시스템 이름'), 'DESKTOP-FSDH956'],
        [l('系统制造商', 'System Manufacturer', '시스템 제조업체'), 'QEMU'],
        [l('系统型号', 'System Model', '시스템 모델'), 'Standard PC (Q35 + ICH9, 2009)'],
        [l('系统类型', 'System Type', '시스템 종류'), arch],
        [l('处理器', 'Processor', '프로세서'), 'QEMU Virtual CPU version 2.5+ · 3.686 GHz · 4 cores'],
        [l('BIOS 版本/日期', 'BIOS Version/Date', 'BIOS 버전/날짜'), 'EDK II edk2-stable202408-prebuilt.qemu.org · 2024/08/13'],
        [l('SMBIOS 版本', 'SMBIOS Version', 'SMBIOS 버전'), '2.8'],
        [l('BIOS 模式', 'BIOS Mode', 'BIOS 모드'), 'UEFI'],
        [l('安全启动状态', 'Secure Boot State', '보안 부팅 상태'), l('不支持', 'Unsupported', '지원되지 않음')],
        [directory, 'C:\\WINDOWS'],
        [l('系统目录', 'System Directory', '시스템 디렉터리'), 'C:\\WINDOWS\\system32'],
        [l('启动设备', 'Boot Device', '부팅 장치'), '\\Device\\HarddiskVolume1'],
        [l('硬件抽象层', 'Hardware Abstraction Layer', '하드웨어 추상화 계층'), '10.0.29716.1001'],
        [l('用户名', 'User Name', '사용자 이름'), 'DESKTOP-FSDH956\\Administrator'],
        [physical, '4.00 GB'],
        [l('总的物理内存', 'Total Physical Memory', '전체 실제 메모리'), '3.92 GB']
      ],
      conflicts: [['IRQ 16', 'PCI Express Root Port'], ['IRQ 16', 'QEMU USB Controller'], ['IRQ 19', 'SATA AHCI Controller']],
      memory: [[physical, '4.00 GB'], [l('内存映射', 'Memory Map', '메모리 맵'), 'PCI Express · Q35']],
      get drives() { return [['C:', localDisk + ' · NTFS'], [l('C: 容量', 'C: Capacity', 'C: 용량'), '120 GB'],
        [l('C: 可用空间', 'C: Free Space', 'C: 사용 가능한 공간'), (c.api.drive?.free ?? 71.8)+' GB'],
        ['D:', l('示例 CD 驱动器', 'Sample CD Drive', '예시 CD 드라이브')]]; },
      display: [[l('适配器名称', 'Adapter Name', '어댑터 이름'), 'Microsoft Basic Display Adapter'],
        [l('分辨率', 'Resolution', '해상도'), '1600 × 900']],
      network: [[l('适配器', 'Adapter', '어댑터'), 'Intel(R) 82574L Gigabit Network Connection'], [w('status'), l('示例配置', 'Demo configuration', '예시 구성')]],
      drivers: [['disk', l('磁盘驱动程序', 'Disk driver', '디스크 드라이버')], ['volmgr', l('卷管理器', 'Volume manager', '볼륨 관리자')]],
      services: [['Spooler', l('打印后台处理程序', 'Print Spooler', '인쇄 스풀러')], ['WSearch', l('Windows 搜索', 'Windows Search', 'Windows 검색')]],
      startup: [['Xbox', w('disabled')], ['Terminal', w('disabled')]]
    };
    const folded = new Set(['hardware', 'components', 'storage', 'software']);
    const parents = { conflicts: 'hardware', memory: 'hardware', storage: 'components', display: 'components',
      network: 'components', drives: 'storage', drivers: 'software', services: 'software', startup: 'software' };
    const findLabel = l('查找内容', 'Find what', '찾을 내용');
    const findText = l('查找', 'Find', '찾기');
    const headers = [l('项目', 'Item', '항목'), l('值', 'Value', '값')];
    let pane = 'summary';
    let selected = 'summary-0';
    let searching = true;
    let query = '';
    let lastQuery = '';
    let cursor = -1;
    let scope = false;
    let categoryOnly = false;
    let menu = '';

    function setPane(key) {
      pane = key;
      selected = '';
      cursor = -1;
      c.clearStatus();
    }
    function node(key, children = []) {
      const expanded = !folded.has(key);
      return '<li><div class="svu-tree-row">' +
        (children.length ? b('info-expand-' + key, expanded ? '−' : '+', () => {
          if (expanded) folded.add(key); else folded.delete(key);
        }, { title: (expanded ? l('折叠', 'Collapse', '축소') : l('展开', 'Expand', '확장')) + ' ' + categories[key] }) : '') +
        b('info-category-' + key, categories[key], () => setPane(key), { pressed: pane === key }) +
        '</div>' + (children.length && expanded ? '<ul>' + children.map(child => Array.isArray(child) ? node(...child) : node(child)).join('') + '</ul>' : '') +
        '</li>';
    }
    function find() {
      const text = tidy(query);
      if (!text) {
        notify(l('请输入要查找的内容。', 'Enter something to find.', '찾을 내용을 입력하세요.'));
        return;
      }
      const include = key => !scope || key === pane;
      const hits = categoryOnly ? Object.entries(categories).filter(([key, caption]) => include(key) && match(caption, text))
        .map(([key]) => [key, -1]) :
        Object.entries(lists).flatMap(([key, entries]) =>
          include(key) ? entries.flatMap((entry, index) => entry.some(value => match(value, text)) ? [[key, index]] : []) : []);
      if (!hits.length) {
        notify(l('没有匹配的项目。', 'No matching items.', '일치하는 항목이 없습니다.'));
        return;
      }
      if (lastQuery !== query) cursor = -1;
      lastQuery = query;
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
            p(categories[pane]) + table(headers, (lists[pane] || []).map((item, index) => [index, ...item])) +
            boxes(b('dialog-ok', w('ok'), dismiss)));
        }), c.close(l('退出', 'Exit', '끝내기'))),
        edit: () => boxes(b('show-find', findText, () => { searching = true; menu = ''; })),
        view: () => boxes(b('refresh-info', w('refresh'), () => {
          menu = '';
          c.clearStatus();
          notify(l('已刷新示例系统信息。', 'Demo system information refreshed.', '예시 시스템 정보를 새로 고쳤습니다.'));
        }), b('reset-info', categories.summary, () => { menu = ''; setPane('summary'); })),
        help: () => boxes(b('about-info', l('关于系统信息', 'About System Information', '시스템 정보'), () => { menu = ''; c.help(); }))
      };
      return '<div class="svu-menu-flyout">' + items[menu]() + '</div>';
    }
    return () => toolbar(...[
      ['file', l('文件', 'File', '파일')], ['edit', l('编辑', 'Edit', '편집')], ['view', l('查看', 'View', '보기')],
      ['help', w('help')]
    ].map(([key, label]) => b('info-menu-' + key, label, () => { menu = menu === key ? '' : key; }, { pressed: menu === key }))) +
      menuContents() +
      main('<aside class="svu-tree" aria-label="' + esc(l('系统信息类别', 'System information categories', '시스템 정보 범주')) + '"><ul>' +
        node('summary') + node('hardware', ['conflicts', 'memory']) +
        node('components', [['storage', ['drives']], 'display', 'network']) +
        node('software', ['drivers', 'services', 'startup']) + '</ul></aside>' +
        table(headers, (lists[pane] || Object.entries(parents).filter(([, parent]) => parent === pane)
          .map(([key]) => [categories[key], '—'])).map((item, index) => [pane + '-' + index, ...item]),
        { selected, onSelect: key => { selected = key; }, title: categories[pane] }), 'svu-console') +
      '<div class="svu-searchbar">' + (searching ?
        row(input('find-query', findLabel, query, value => { query = value; }, { inline: true, type: 'search', attrs: 'data-svu-enter="find-info"' }),
          b('find-info', findText, find), b('hide-find', l('关闭查找', 'Close Find', '찾기 닫기'), () => { searching = false; })) +
        row(check('category-scope', l('只搜索所选的类别', 'Search selected category only', '선택한 범주만 검색'), scope, value => { scope = value; cursor = -1; }),
          check('category-only', l('只搜索类别名称', 'Search category names only', '범주 이름만 검색'), categoryOnly, value => { categoryOnly = value; cursor = -1; })) :
        b('unhide-find', findText, () => { searching = true; })) + '</div>';
  }

  function config(c) {
    const { l, w, tr, control: b, tabs, main, footer, close, check, input, select, table, state, notify,
      dialog, dismiss, appName } = c;
    const microsoft = 'Microsoft Corporation';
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
    const dirty = () => JSON.stringify(draft) !== JSON.stringify(s.applied);

    function apply() {
      const time = Number(draft.timeout);
      if (!Number.isInteger(time) || time < 3 || time > 999 || !String(draft.timeout).trim()) {
        tab = 'boot';
        notify(l('请输入 3 到 999 秒之间的整数。', 'Enter a whole timeout from 3 to 999 seconds.', '3초에서 999초 사이의 정수를 입력하세요.'));
        return false;
      }
      if (dirty()) {
        draft.timeout = String(time);
        s.applied = { ...draft, services: { ...draft.services } };
        notify(l('已应用到网页示例配置。', 'Applied to the web demo configuration.', '웹 예시 구성에 적용했습니다.'));
      }
      return true;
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
      bootAdvanced = { cpu: draft.cpu, maxMemory: draft.maxMemory };
      dialog(l('引导高级选项', 'BOOT Advanced Options', '부팅 고급 옵션'), () =>
        select('boot-cpu', l('处理器个数', 'Number of processors', '프로세서 수'),
          [['0', l('默认', 'Default', '기본값')], ['1', '1'], ['2', '2'], ['4', '4']], bootAdvanced.cpu,
          value => { bootAdvanced.cpu = value; }) +
        select('boot-memory', l('最大内存', 'Maximum memory', '최대 메모리'),
          [['0', l('默认', 'Default', '기본값')], ['2048', '2048 MB'], ['4096', '4096 MB']], bootAdvanced.maxMemory,
          value => { bootAdvanced.maxMemory = value; }) +
        boxes(b('dialog-boot-apply', w('ok'), () => { Object.assign(draft, bootAdvanced); dismiss(); }, { kind: 'primary' }),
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
            value => { draft.timeout = value; return true; }, { max: 3, attrs: 'inputmode="numeric"' })));
    }
    function serviceTab() {
      const subset = services.filter(([, , publisher]) => !serviceFilter || publisher !== microsoft);
      return '<div class="svu-service-list">' + subset.map(([key, label, publisher]) =>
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
      footer(b('config-ok', w('ok'), () => { if (apply()) c.api.close?.(); }, { kind: 'primary' }),
        close(w('cancel')), b('config-apply', w('apply'), apply, { disabled: !dirty() }), c.helpButton());
  }

  function remote(c) {
    const { l, w, control: b, tabs, table, input, select, check, main, footer, heading, state,
      dialog, dismiss, notify, close } = c;
    const base = { host: '', resolution: '1280 × 720', depth: '32', audio: 'local', keyboard: 'full',
      clipboard: false, printers: false, experience: 'auto', reconnect: true, font: true, desktop: false,
      warning: 'warn' };
    const s = state(() => ({ profile: null, reviews: 0 }));
    let extended = false;
    let tab = 'general';
    let draft = { ...base, ...s.profile };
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
    const defaultHost = 'sv09.example.test';
    const computerLabel = l('计算机', 'Computer', '컴퓨터');
    const note = l('仅使用示例地址。此处不接受登录凭据。', 'Use a sample address. This window does not accept sign-in credentials.', '예시 주소를 사용하세요. 이 창에서는 로그인 자격 증명을 받지 않습니다.');
    const change = key => value => { draft[key] = value; };
    function getHost() {
      const raw = tidy(draft.host).toLowerCase();
      const parts = /^([a-z0-9.-]+)(?::(\d{1,5}))?$/.exec(raw);
      if (!parts) return '';
      const [, host, port] = parts;
      const ip = /^(192\.0\.2|198\.51\.100|203\.0\.113)\.(\d{1,3})$/.exec(host);
      const fixture = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+test$/.test(host) || Boolean(ip && Number(ip[2]) <= 255);
      return fixture && (!port || Number(port) >= 1 && Number(port) <= 65535) ? raw : '';
    }
    function saveProfile() {
      const host = getHost();
      if (!host) {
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
        notify(l('请输入 .test 示例主机名或 192.0.2.10 等示例地址。', 'Enter a .test hostname or a sample address such as 192.0.2.10.', '.test 호스트 이름이나 192.0.2.10과 같은 예시 주소를 입력하세요.'));
        return;
      }
      s.reviews++;
      dialog(l('连接预览', 'Connection Preview', '연결 미리 보기'), () =>
        p(l('预览已生成。网页没有发起远程连接。', 'Preview generated. The page opened no remote connection.', '미리 보기를 만들었습니다. 페이지에서 원격 연결을 시작하지 않았습니다.'), 'svu-note') +
        table([l('设置', 'Setting', '설정'), l('值', 'Value', '값')], [
          ['computer', computerLabel, host],
          ['resolution', l('分辨率', 'Resolution', '해상도'), draft.resolution],
          ['depth', l('颜色深度', 'Color depth', '색 농도'), draft.depth + ' ' + l('位', 'bit', '비트')],
          ['experience', l('连接质量', 'Connection quality', '연결 품질'), modes.find(([key]) => key === draft.experience)[1]],
          ['audio', l('远程音频', 'Remote audio', '원격 오디오'), audioModes.find(([key]) => key === draft.audio)[1]],
          ['keys', l('键盘组合键', 'Key combinations', '키 조합'), keyModes.find(([key]) => key === draft.keyboard)[1]],
          ['clipboard', l('剪贴板', 'Clipboard', '클립보드'), w(draft.clipboard ? 'enabled' : 'disabled')],
          ['printers', l('打印机', 'Printers', '프린터'), w(draft.printers ? 'enabled' : 'disabled')],
          ['reconnect', l('重新连接', 'Reconnect', '다시 연결'), w(draft.reconnect ? 'enabled' : 'disabled')],
          ['status', w('status'), l('仅预览', 'Preview only', '미리 보기 전용')]
        ]) + boxes(b('dialog-review', w('ok'), dismiss, { kind: 'primary' })));
      notify(l('本次会话的连接预览次数', 'Connection previews in this session', '이 세션의 연결 미리 보기 횟수') + ' · ' + s.reviews);
    }
    function general() {
      return group(l('登录设置', 'Logon settings', '로그온 설정'),
        row(input('rdp-host', computerLabel, draft.host, change('host'), { attrs: 'placeholder="' + defaultHost + '" data-svu-enter="review-remote"', inline: true })) +
        (extended ? row(p(l('用户名：示例用户', 'User name: Demo user', '사용자 이름: 예시 사용자'), 'svu-muted')) : '') +
        '<div class="svu-vspace">' + p(note, 'svu-muted') + boxes(b('rdp-sample', l('填入示例', 'Use Sample', '예시 입력'),
          () => { draft.host = defaultHost; })) + '</div>') +
        (extended ? group(l('连接设置', 'Connection settings', '연결 설정'), p(l('在本次网页会话中保存或还原配置。',
          'Save or restore a profile within this web session.', '이 웹 세션에서 프로필을 저장하거나 복원합니다.')) +
          boxes(b('save-rdp', l('保存', 'Save', '저장'), saveProfile),
            b('load-rdp', l('打开', 'Open', '열기'), () => { draft = { ...s.profile }; notify(l('已载入本次会话的配置。', 'Session profile loaded.', '세션 프로필을 불러왔습니다.')); }, { disabled: !s.profile }),
            b('reset-rdp', l('默认设置', 'Defaults', '기본값'), () => { draft = { ...base }; c.clearStatus(); }))) : '');
    }
    function display() {
      return group(l('显示配置', 'Display configuration', '디스플레이 구성'),
        p(l('选择示例远程桌面的大小。', 'Choose the size of the demo remote desktop.', '예시 원격 데스크톱의 크기를 선택하세요.')) +
        select('rdp-resolution', l('桌面大小', 'Desktop size', '데스크톱 크기'), [
          ['1024 × 768', '1024 × 768'], ['1280 × 720', '1280 × 720'], ['1600 × 900', '1600 × 900'], ['1920 × 1080', '1920 × 1080']
        ], draft.resolution, change('resolution'))) +
        group(l('颜色', 'Colors', '색상'), select('rdp-depth', l('颜色质量', 'Color quality', '색 품질'), [
          ['16', l('增强色（16 位）', 'High Color (16 bit)', '하이 컬러(16비트)')],
          ['24', l('真彩色（24 位）', 'True Color (24 bit)', '트루 컬러(24비트)')],
          ['32', l('最高质量（32 位）', 'Highest Quality (32 bit)', '최고 품질(32비트)')]
        ], draft.depth, change('depth')));
    }
    function resources() {
      return group(l('远程音频', 'Remote audio', '원격 오디오'),
        select('rdp-audio', l('远程音频播放', 'Remote audio playback', '원격 오디오 재생'), audioModes, draft.audio, change('audio'))) +
        group(l('键盘', 'Keyboard', '키보드'), select('rdp-keyboard',
          l('应用 Windows 组合键', 'Apply Windows key combinations', 'Windows 키 조합 적용'), keyModes, draft.keyboard, change('keyboard'))) +
        group(l('本地设备和资源', 'Local devices and resources', '로컬 장치 및 리소스'),
          check('rdp-clipboard', l('剪贴板', 'Clipboard', '클립보드'), draft.clipboard, change('clipboard')) +
          check('rdp-printers', l('打印机', 'Printers', '프린터'), draft.printers, change('printers')));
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
        l('无法验证示例服务器身份时', 'If demo server authentication fails', '예시 서버 인증에 실패할 경우'), [
          ['warn', l('警告我', 'Warn me', '경고 표시')], ['block', l('不连接', 'Do not connect', '연결 안 함')]
        ], draft.warning, change('warning'))) +
        group(l('从任何位置连接', 'Connect from anywhere', '어디서나 연결'),
          p(l('网页示例仅提供连接参数预览。', 'This web demo previews connection parameters.', '이 웹 예시는 연결 설정을 미리 보여 줍니다.'), 'svu-note'));
    }

    return () => heading(l('远程桌面连接', 'Remote Desktop Connection', '원격 데스크톱 연결')) +
      (extended ? tabs(labels, tab, key => { tab = key; c.clearStatus(); }) : '') +
      main(!extended || tab === 'general' ? general() : tab === 'display' ? display() : tab === 'resources' ? resources() :
        tab === 'experience' ? experience() : advanced(), 'svu-remote-panel') +
      footer(b('rdp-options', extended ? l('隐藏选项', 'Hide Options', '옵션 숨기기') : l('显示选项', 'Show Options', '옵션 표시'),
        () => { extended = !extended; if (!extended) tab = 'general'; }, { pressed: extended }),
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
