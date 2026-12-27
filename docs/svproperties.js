/* Read-only properties for the start menu's virtual program entries. */
(() => {
  'use strict';

  const labels = {
    properties: ['属性', 'Properties', '속성'],
    permissions: ['NTFS 权限管理', 'NTFS Permissions', 'NTFS 권한'],
    general: ['常规', 'General', '일반'],
    compatibility: ['兼容性', 'Compatibility', '호환성'],
    signatures: ['数字签名', 'Digital Signatures', '디지털 서명'],
    security: ['安全', 'Security', '보안'],
    details: ['详细信息', 'Details', '자세히'],
    fileType: ['文件类型', 'File type', '파일 형식'],
    application: ['应用程序', 'Application', '응용 프로그램'],
    consoleDocument: ['管理控制台文档', 'Management Console document', '관리 콘솔 문서'],
    packageEntry: ['应用包入口', 'Packaged app entry', '패키지 앱 항목'],
    shellEntry: ['Shell 入口', 'Shell entry', '셸 항목'],
    description: ['描述', 'Description', '설명'],
    location: ['位置', 'Location', '위치'],
    target: ['启动目标', 'Launch target', '실행 대상'],
    origin: ['来源', 'Source', '출처'],
    source: ['Arke 开始菜单源码', 'Arke Start menu source', 'Arke 시작 메뉴 소스'],
    catalog: ['SV09 应用目录', 'SV09 app catalog', 'SV09 앱 목록'],
    size: ['大小', 'Size', '크기'],
    unknown: ['未采集', 'Not recorded', '기록 없음'],
    signatureState: ['未核验', 'Unverified', '확인되지 않음'],
    openLocation: ['打开文件位置', 'Open file location', '파일 위치 열기'],
    advanced: ['高级', 'Advanced', '고급'],
    advancedSecurity: ['高级安全设置', 'Advanced security settings', '고급 보안 설정'],
    advancedTitle: ['权限来源与范围', 'Permission source and scope', '권한 출처 및 범위'],
    scope: ['适用范围', 'Applies to', '적용 대상'],
    objectOnly: ['仅此示例文件', 'This sample file only', '이 예제 파일만'],
    attrs: ['属性标记', 'Attributes', '파일 특성'],
    readOnly: ['只读', 'Read-only', '읽기 전용'],
    hidden: ['隐藏', 'Hidden', '숨김'],
    checkCompatibility: ['运行兼容性疑难解答', 'Run compatibility troubleshooter', '호환성 문제 해결사 실행'],
    compatibilityInfo: ['兼容性设置由 Windows 针对实际文件保存。SV09 网页体验中可查看目录里的启动目标。',
      'Windows saves compatibility settings for the actual file. The SV09 web desktop can show the catalog launch target.',
      'Windows는 실제 파일에 호환성 설정을 저장합니다. SV09 웹 데스크톱에서 앱 목록의 실행 대상을 확인할 수 있습니다.'],
    signatureInfo: ['数字签名验证需要读取实际二进制文件。当前显示的是 SV09 应用目录中的信息。',
      'Signature verification requires the actual binary. The fields shown here come from the SV09 app catalog.',
      '디지털 서명을 확인하려면 실제 바이너리가 필요합니다. 여기에 표시된 정보는 SV09 앱 목록의 정보입니다.'],
    fieldInfo: ['网页只显示目录中已知的文件信息。路径用来说明该项目在 SV09 中的位置。',
      'The web desktop shows file information recorded in the catalog. Paths describe the entry’s location in SV09.',
      '웹 데스크톱은 앱 목록에 기록된 파일 정보를 표시합니다. 경로는 SV09 안의 항목 위치를 나타냅니다.'],
    preview: ['SV09 网页预览 · 只读示例', 'SV09 web preview · Read-only', 'SV09 웹 미리 보기 · 읽기 전용'],
    securityInfo: ['权限表使用示例数据。可选择对象，查看允许项、拒绝项和继承来源。',
      'This permission table uses sample data. Select a group to inspect its allow entries, deny entries and inheritance.',
      '이 권한 표는 예제 데이터입니다. 그룹을 선택해 허용, 거부, 상속 정보를 확인할 수 있습니다.'],
    nativeSecurity: ['Windows 安全属性', 'Windows Security Properties', 'Windows 보안 속성'],
    owner: ['当前所有者', 'Current owner', '현재 소유자'],
    elevation: ['获取超级管理员权限', 'Request elevated access', '관리자 권한 요청'],
    setAdmins: ['设为 Administrators', 'Set to Administrators', 'Administrators로 설정'],
    setCurrent: ['设为当前用户', 'Set to current user', '현재 사용자로 설정'],
    inheritance: ['权限继承', 'Inheritance', '권한 상속'],
    inheritanceEnabled: ['已启用 · 示例', 'Enabled · sample', '사용 · 예제'],
    enable: ['启用继承', 'Enable inheritance', '상속 사용'],
    disableConvert: ['禁用并转为显式权限', 'Disable and convert', '상속을 끄고 명시적 권한으로 변환'],
    disableRemove: ['禁用并删除继承权限', 'Disable and remove inherited entries', '상속을 끄고 상속된 항목 제거'],
    groups: ['组或用户名', 'Group or user names', '그룹 또는 사용자 이름'],
    rights: ['权限', 'Permissions', '권한'],
    allow: ['允许', 'Allow', '허용'],
    deny: ['拒绝', 'Deny', '거부'],
    refresh: ['刷新', 'Refresh', '새로 고침'],
    refreshed: ['已刷新网页示例', 'Web sample refreshed', '웹 예제를 새로 고쳤습니다'],
    explicit: ['显式', 'Explicit', '명시적'],
    inherited: ['继承', 'Inherited', '상속됨'],
    full: ['完全控制', 'Full control', '모든 권한'],
    modify: ['修改', 'Modify', '수정'],
    execute: ['读取和执行', 'Read & execute', '읽기 및 실행'],
    read: ['读取', 'Read', '읽기'],
    write: ['写入', 'Write', '쓰기'],
    special: ['特殊权限', 'Special permissions', '특수 권한'],
    toggle: ['切换允许或拒绝', 'Switch allow or deny', '허용 또는 거부 전환'],
    remove: ['移除主体', 'Remove principal', '보안 주체 제거'],
    ok: ['确定', 'OK', '확인'],
    cancel: ['取消', 'Cancel', '취소'],
    apply: ['应用', 'Apply', '적용'],
    close: ['关闭', 'Close', '닫기']
  };

  // These full paths are declared by start_menu.rs for the built-in tiles.
  const builtInTargets = {
    arke: 'C:\\Windows\\explorer.exe',
    argus: 'C:\\Windows\\System32\\Taskmgr.exe',
    network: 'C:\\Windows\\System32\\control.exe',
    devmgr: 'C:\\Windows\\System32\\mmc.exe',
    events: 'C:\\Windows\\System32\\eventvwr.exe',
    notepad: 'C:\\Windows\\notepad.exe',
    notepad3: 'C:\\Windows\\notepad.exe',
    powershell: 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe',
    cmd: 'C:\\Windows\\System32\\cmd.exe',
    paint: 'C:\\Windows\\System32\\mspaint.exe',
    snip: 'C:\\Windows\\System32\\SnippingTool.exe',
    registry: 'C:\\Windows\\regedit.exe'
  };
  const principals = [
    {name: 'BUILTIN\\Administrators', inherited: false, full: true},
    {name: 'NT AUTHORITY\\SYSTEM', inherited: false, full: true},
    {name: 'BUILTIN\\Users', inherited: true, full: false},
    {name: 'BUILTIN\\Administrators', inherited: true, full: true}
  ];
  const propertyTabs = ['general', 'compatibility', 'signatures', 'security', 'details'];
  const rights = ['full', 'modify', 'execute', 'read', 'write', 'special'];
  const activeMounts = new WeakMap();
  let viewCount = 0;

  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  const iconTags = new Set(['svg', 'g', 'defs', 'linearGradient', 'radialGradient', 'stop', 'path',
    'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon']);
  const iconAttributes = new Set(('viewBox width height x y x1 y1 x2 y2 x3 y3 rx ry r cx cy fx fy d points transform '
    + 'id offset stop-color stop-opacity opacity fill fill-opacity fill-rule clip-rule stroke stroke-width '
    + 'stroke-linecap stroke-linejoin stroke-opacity gradientTransform gradientUnits').split(' '));
  const iconPaint = new Set(['fill', 'stroke', 'stop-color']);
  const safePaint = /^(?:none|currentColor|#[0-9a-f]{3,8}|url\(#[\w-]+\))$/i;

  function programIcon(document, markup) {
    const template = document.createElement('template');
    template.innerHTML = typeof markup === 'string' ? markup : '';
    const image = template.content.querySelector('img,svg');
    if (image?.localName === 'img' && /^assets\/[\w-]+\.(?:png|svg|webp)$/i.test(image.getAttribute('src') || '')) {
      const result = document.createElement('img');
      result.src = image.getAttribute('src');
      result.alt = '';
      return result;
    }
    if (image?.localName !== 'svg') return null;

    function clone(shape) {
      if (!iconTags.has(shape.localName) || shape.namespaceURI !== 'http://www.w3.org/2000/svg') return null;
      const result = document.createElementNS(shape.namespaceURI, shape.localName);
      for (const {name, value} of shape.attributes) {
        if (!iconAttributes.has(name)) continue;
        if (iconPaint.has(name) && !safePaint.test(value)) continue;
        result.setAttribute(name, value);
      }
      for (const child of shape.children) {
        const renderable = clone(child);
        if (renderable) result.append(renderable);
      }
      return result;
    }

    return clone(image);
  }

  function render(body, options) {
    const document = body.ownerDocument;
    activeMounts.get(body)?.abort();
    const controller = new document.defaultView.AbortController();
    const eventOptions = { signal: controller.signal };
    activeMounts.set(body, controller);

    const root = document.createElement('div');
    const id = 'sv-file-' + ++viewCount;
    root.className = 'svp-file';
    body.replaceChildren(root);

    const index = options.lang === 'en' ? 1 : options.lang === 'ko' ? 2 : 0;
    const text = key => labels[key][index];
    const knownTarget = Object.hasOwn(builtInTargets, options.id) ? builtInTargets[options.id] : '';
    const target = knownTarget || String(options.exe || '');
    const name = String(options.name || target || 'SV09');
    const file = target.split(/[\\/]/).pop() || name;
    const ext = file.match(/\.(exe|cpl|msc|lnk|dll)$/i)?.[0].toLowerCase();
    const path = target.includes('\\') ? target.slice(0, target.lastIndexOf('\\')) : text('catalog');
    const type = ext === '.msc' ? text('consoleDocument')
      : ext === '.exe' ? text('application')
        : /^(shell|ms-settings):/i.test(target) ? text('shellEntry')
          : /^ms-windows-store:/i.test(target) ? text('packageEntry') : '';
    const fileType = [type, ext && '(' + ext + ')'].filter(Boolean).join(' ') || '—';
    const origin = text(knownTarget ? 'source' : 'catalog');

    let mode = options.tab === 'permissions' ? 'permissions' : 'properties';
    let tab = 'general';
    let selected = 0;
    let expanded = false;
    let status = '';

    const button = (key, action, attrs = '') =>
      '<button type="button" data-sv-file-act="' + action + '"' + attrs + '>' + text(key) + '</button>';
    const disabled = key => button(key, 'disabled', ' disabled');
    const fieldList = pairs => '<dl class="svp-file-fields">' + pairs.map(([key, value]) =>
      '<dt>' + text(key) + '</dt><dd>' + escape(value) + '</dd>').join('') + '</dl>';

    function header() {
      return '<header class="svp-file-header"><span class="svp-file-icon" aria-hidden="true"></span><div><strong>' +
        escape(file) + '</strong><small>' + escape(mode === 'permissions' ? target || name : name) +
        '</small></div>' + (mode === 'permissions' ? disabled('elevation') : '') + '</header>';
    }

    function principalList() {
      return '<div class="svp-file-principals" role="group" aria-label="' + text('groups') + '">' + principals.map((person, i) =>
        '<button type="button" data-sv-file-act="principal" data-principal="' + i + '" aria-pressed="' +
        (selected === i) + '"><span>' + escape(person.name) + '</span><small>' +
        text(person.inherited ? 'inherited' : 'explicit') + ' · ' + text('allow') + ' · ' +
        text(person.full ? 'full' : 'execute') + '</small></button>').join('') + '</div>';
    }

    function permissionTable() {
      const person = principals[selected];
      return '<table class="svp-file-rights"><caption>' + escape(person.name) + '</caption>' +
        '<thead><tr><th scope="col">' + text('rights') + '</th><th scope="col">' + text('allow') +
        '</th><th scope="col">' + text('deny') + '</th></tr></thead><tbody>' + rights.map(right => {
          const allowed = right !== 'special' && (person.full || right === 'read' || right === 'execute');
          return '<tr><th scope="row">' + text(right) + '</th><td' +
            (allowed ? ' data-allowed' : '') + '>' + (allowed ? '✓' : '—') + '</td><td>—</td></tr>';
        }).join('') + '</tbody></table>';
    }

    function togglePanel(key) {
      return button(key, 'toggle-panel', ' aria-expanded="' + expanded + '" aria-controls="' + id + '-extra"');
    }

    function extraPanel() {
      return '<section class="svp-file-extra" id="' + id + '-extra"' + (expanded ? '' : ' hidden') +
        '><h3>' + text(mode === 'permissions' ? 'advancedTitle' : 'attrs') + '</h3>' +
        (mode === 'permissions'
          ? fieldList([['owner', principals[0].name], ['inheritance', text(principals[selected].inherited ? 'inherited' : 'explicit')],
            ['scope', text('objectOnly')]])
          : fieldList([['readOnly', text('unknown')], ['hidden', text('unknown')], ['origin', origin]])) +
        '</section>';
    }

    function propertyPage() {
      switch (tab) {
        case 'compatibility':
          return '<h3>' + text('compatibility') + '</h3><p>' + text('compatibilityInfo') + '</p>' +
            fieldList([['target', target || '—']]) + disabled('checkCompatibility');
        case 'signatures':
          return '<h3>' + text('signatures') + '</h3><p>' + text('signatureInfo') + '</p>' +
            fieldList([['target', target || '—'], ['signatures', text('signatureState')]]);
        case 'security':
          return '<p>' + text('securityInfo') + '</p>' + principalList() + permissionTable() +
            '<div class="svp-file-actions">' + button('permissions', 'show-permissions') + '</div>';
        case 'details':
          return '<h3>' + text('details') + '</h3>' +
            fieldList([['description', name], ['fileType', fileType], ['target', target || '—'],
              ['size', text('unknown')], ['signatures', text('signatureState')], ['origin', origin]]) +
            '<p>' + text('fieldInfo') + '</p>';
        default:
          return fieldList([['fileType', fileType], ['description', name]]) +
            fieldList([['location', path], ['target', target || '—'], ['size', text('unknown')]]) +
            '<div class="svp-file-actions">' + button('openLocation', 'location') + togglePanel('advanced') +
            '</div>' + extraPanel();
      }
    }

    function properties() {
      const tabs = propertyTabs.map(key => '<button type="button" role="tab" id="' + id + '-tab-' +
        key + '" aria-controls="' + id + '-page" data-sv-file-act="tab" data-page="' + key +
        '" aria-selected="' + (key === tab) + '" tabindex="' + (key === tab ? 0 : -1) + '">' +
        text(key) + '</button>').join('');
      return '<div class="svp-file-tabs" role="tablist" aria-label="' + text('properties') + '">' + tabs +
        '</div><section class="svp-file-page" id="' + id + '-page" role="tabpanel" aria-labelledby="' +
        id + '-tab-' + tab + '" tabindex="0">' + header() + propertyPage() +
        '</section><footer class="svp-file-footer"><small>' + text('preview') +
        '</small><div class="svp-file-actions">' + button('ok', 'close', ' class="svp-file-primary"') +
        button('cancel', 'close') + disabled('apply') + '</div></footer>';
    }

    function permissions() {
      return header() + '<section class="svp-file-owner"><div><p>' + text('owner') +
        ' <strong>' + escape(principals[0].name) + '</strong></p><div class="svp-file-actions">' +
        disabled('setAdmins') + disabled('setCurrent') + '</div></div><div><small>' + text('inheritance') +
        ' · ' + text('inheritanceEnabled') + '</small><div class="svp-file-actions">' +
        disabled('enable') + disabled('disableConvert') + disabled('disableRemove') + '</div></div></section>' +
        '<div class="svp-file-permission-layout"><section class="svp-file-groups"><header><h3>' +
        text('groups') + '</h3>' + button('refresh', 'refresh') + '</header>' + principalList() +
        '<div class="svp-file-actions">' + ['Users', 'Everyone', 'Admins'].map(label =>
          '<button type="button" disabled>+ ' + label + '</button>').join('') + '</div>' +
        '<div class="svp-file-actions">' + disabled('toggle') + disabled('remove') +
        '</div></section><section class="svp-file-inspector">' + permissionTable() + '</section></div>' +
        extraPanel() + '<footer class="svp-file-footer"><small>' + text('preview') +
        '</small><span class="svp-file-status" role="status">' + escape(status) + '</span>' +
        '<div class="svp-file-actions"><div class="svp-file-actions">' + button('nativeSecurity', 'show-security') +
        togglePanel('advancedSecurity') + '</div><div class="svp-file-actions">' + disabled('apply') +
        button('ok', 'close', ' class="svp-file-primary"') + button('close', 'close') + '</div></div></footer>';
    }

    function paint(focusSelector, preserveScroll = false) {
      const previousScroll = preserveScroll ? root.querySelector('.svp-file-page')?.scrollTop : undefined;
      root.dataset.svFileView = mode;
      root.innerHTML = mode === 'permissions' ? permissions() : properties();
      const art = programIcon(document, options.icon);
      if (art) root.querySelector('.svp-file-icon').append(art);
      if (previousScroll !== undefined) root.querySelector('.svp-file-page').scrollTop = previousScroll;
      if (focusSelector) root.querySelector(focusSelector)?.focus({ preventScroll: true });
    }

    function syncFrame() {
      const acl = mode === 'permissions';
      const title = text(acl ? 'permissions' : 'properties');
      options.setTitle?.(acl ? file + ' — ' + title : file + ' ' + title);
      options.setSize?.(...(acl ? [746, 583] : [470, 651]));
    }

    function switchTab(next) {
      if (!propertyTabs.includes(next)) return;
      tab = next;
      expanded = false;
      paint('[data-page="' + next + '"]');
    }

    function switchMode(next, nextTab) {
      mode = next;
      tab = nextTab;
      expanded = false;
      status = '';
      paint(mode === 'permissions' ? '[data-principal="' + selected + '"]' : '[data-page="' + tab + '"]');
      syncFrame();
    }

    root.addEventListener('click', event => {
      const control = event.target.closest('button[data-sv-file-act]');
      if (!control || control.disabled || !root.contains(control)) return;
      switch (control.dataset.svFileAct) {
        case 'tab':
          switchTab(control.dataset.page);
          break;
        case 'location':
          options.openLocation?.();
          break;
        case 'close':
          options.close?.();
          break;
        case 'show-permissions':
          switchMode('permissions', 'general');
          break;
        case 'show-security':
          switchMode('properties', 'security');
          break;
        case 'toggle-panel':
          expanded = !expanded;
          root.querySelector('.svp-file-extra').hidden = !expanded;
          control.setAttribute('aria-expanded', String(expanded));
          break;
        case 'principal': {
          const next = Number(control.dataset.principal);
          if (!Number.isInteger(next) || !principals[next]) break;
          selected = next;
          paint('[data-principal="' + selected + '"]', true);
          break;
        }
        case 'refresh':
          status = text('refreshed');
          root.querySelector('.svp-file-status').textContent = status;
          break;
      }
    }, eventOptions);

    root.addEventListener('keydown', event => {
      const current = event.target.closest('[role="tab"]');
      if (current && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        const i = propertyTabs.indexOf(current.dataset.page);
        const end = propertyTabs.length - 1;
        const next = {ArrowLeft: i <= 0 ? end : i - 1, ArrowRight: i >= end ? 0 : i + 1, Home: 0, End: end};
        switchTab(propertyTabs[next[event.key]]);
      } else if (event.key === 'Escape' && expanded) {
        event.preventDefault();
        event.stopPropagation();
        root.querySelector('[data-sv-file-act="toggle-panel"]').click();
        root.querySelector('[data-sv-file-act="toggle-panel"]').focus();
      }
    }, eventOptions);

    paint();
    syncFrame();
  }

  window.SV09Properties = Object.freeze({render,target(id){
    return Object.hasOwn(builtInTargets,id) ? builtInTargets[id] : '';
  }});
})();
