(function () {
  'use strict';

  const labels = {
    control: ['控制面板', 'Control Panel', '제어판'],
    features: ['Windows 功能', 'Windows Features', 'Windows 기능'],
    devices: ['蓝牙和设备', 'Bluetooth & devices', 'Bluetooth 및 장치'],
    devmgr: ['设备管理器', 'Device Manager', '장치 관리자'],
    registry: ['注册表编辑器', 'Registry Editor', '레지스트리 편집기'],
    events: ['事件查看器', 'Event Viewer', '이벤트 뷰어'],
    settings: ['设置', 'Settings', '설정'],
    session: ['网页会话示例', 'Web session demo', '웹 세션 데모'],
    search: ['搜索', 'Search', '검색'],
    noMatches: ['没有匹配项', 'No matches', '일치하는 항목이 없습니다'],
    enabled: ['已启用', 'Enabled', '사용'],
    disabled: ['已禁用', 'Disabled', '사용 안 함'],
    connected: ['已连接', 'Connected', '연결됨'],
    disconnected: ['未连接', 'Disconnected', '연결 안 됨'],
    on: ['开启', 'On', '켜짐'],
    off: ['关闭', 'Off', '꺼짐'],
    all: ['全部', 'All', '모두'],
    apply: ['应用更改', 'Apply changes', '변경 적용'],
    discard: ['撤销更改', 'Discard changes', '변경 취소'],
    pending: ['有待应用的更改', 'Changes ready to apply', '적용할 변경 사항 있음'],
    featuresSaved: ['已更新会话功能', 'Session features updated', '세션 기능을 업데이트했습니다'],
    addDevice: ['添加设备', 'Add device', '장치 추가'],
    foundDevices: ['可配对的示例设备', 'Available sample devices', '페어링 가능한 예제 장치'],
    pairedDevices: ['已配对设备', 'Paired devices', '페어링된 장치'],
    pair: ['配对', 'Pair', '페어링'],
    connect: ['连接', 'Connect', '연결'],
    disconnect: ['断开', 'Disconnect', '연결 끊기'],
    noBluetooth: ['开启蓝牙以配对或连接示例设备。', 'Turn on Bluetooth to pair or connect sample devices.', 'Bluetooth를 켜면 예제 장치를 페어링하거나 연결할 수 있습니다.'],
    noAvailable: ['示例设备均已配对。', 'All sample devices are paired.', '모든 예제 장치가 페어링되었습니다.'],
    properties: ['属性', 'Properties', '속성'],
    status: ['状态', 'Status', '상태'],
    type: ['类型', 'Type', '유형'],
    provider: ['提供商', 'Provider', '공급자'],
    instance: ['会话设备 ID', 'Session device ID', '세션 장치 ID'],
    deviceHint: ['请选择设备查看属性。', 'Select a device to inspect its properties.', '장치를 선택하여 속성을 확인하세요.'],
    readOnly: ['会话数据 · 只读', 'Session data · Read-only', '세션 데이터 · 읽기 전용'],
    path: ['注册表路径', 'Registry path', '레지스트리 경로'],
    go: ['转到', 'Go', '이동'],
    badPath: ['会话中没有此注册表路径。', 'This registry path is unavailable in the session.', '이 세션에 해당 레지스트리 경로가 없습니다.'],
    noValues: ['此项没有值。', 'This key has no values.', '이 키에 값이 없습니다.'],
    name: ['名称', 'Name', '이름'],
    data: ['数据', 'Data', '데이터'],
    hives: ['注册表项', 'Registry keys', '레지스트리 키'],
    hardware: ['设备列表', 'Device list', '장치 목록'],
    computer: ['此网页电脑', 'This web PC', '이 웹 PC'],
    back: ['返回控制面板', 'Back to Control Panel', '제어판으로 돌아가기']
  };

  const descriptions = {
    control: ['管理网页桌面的功能、设备和会话工具。', 'Manage features, devices, and tools for the web desktop.', '웹 데스크톱 기능, 장치 및 세션 도구를 관리합니다.'],
    features: ['选择要在当前网页会话中启用的功能。', 'Choose the features enabled in this web session.', '현재 웹 세션에서 사용할 기능을 선택합니다.'],
    devices: ['管理网页蓝牙开关，连接或配对示例设备。', 'Manage web Bluetooth and connect or pair sample devices.', '웹 Bluetooth를 관리하고 예제 장치를 연결하거나 페어링합니다.'],
    devmgr: ['按类别浏览会话设备，查看设备状态和属性。', 'Browse session devices by category and inspect their properties.', '세션 장치를 범주별로 탐색하고 상태 및 속성을 확인합니다.'],
    registry: ['浏览网页会话的配置键和值。', 'Browse configuration keys and values for this web session.', '웹 세션의 구성 키와 값을 탐색합니다.'],
    events: ['查看网页桌面记录的事件。', 'Review events recorded by the web desktop.', '웹 데스크톱에 기록된 이벤트를 확인합니다.'],
    settings: ['调整网页桌面设置。', 'Adjust web desktop settings.', '웹 데스크톱 설정을 조정합니다.']
  };

  const features = [
    ['netfx', ['.NET Framework 3.5', '.NET Framework 3.5', '.NET Framework 3.5'], ['旧版应用的框架支持', 'Framework support for older apps', '이전 앱용 프레임워크 지원']],
    ['netcore', ['.NET Framework 4.8 高级服务', '.NET Framework 4.8 Advanced Services', '.NET Framework 4.8 고급 서비스'], ['现代 .NET 应用的运行组件', 'Runtime components for .NET apps', '.NET 앱용 런타임 구성 요소']],
    ['pdf', ['Microsoft 打印为 PDF', 'Microsoft Print to PDF', 'Microsoft PDF로 인쇄'], ['虚拟 PDF 打印机', 'Virtual PDF printer', '가상 PDF 프린터']],
    ['sandbox', ['Windows 沙盒', 'Windows Sandbox', 'Windows 샌드박스'], ['用于短期测试的隔离环境', 'Isolated environment for temporary testing', '임시 테스트용 격리 환경']],
    ['wsl', ['适用于 Linux 的 Windows 子系统', 'Windows Subsystem for Linux', 'Linux용 Windows 하위 시스템'], ['Linux 环境支持', 'Linux environment support', 'Linux 환경 지원']],
    ['hyperv', ['Hyper-V', 'Hyper-V', 'Hyper-V'], ['虚拟化组件', 'Virtualization components', '가상화 구성 요소']],
    ['media', ['媒体功能', 'Media Features', '미디어 기능'], ['媒体播放组件', 'Media playback components', '미디어 재생 구성 요소']]
  ];

  const categories = {
    bluetooth: ['蓝牙', 'Bluetooth', 'Bluetooth'],
    display: ['显示适配器', 'Display adapters', '디스플레이 어댑터'],
    storage: ['磁盘驱动器', 'Disk drives', '디스크 드라이브'],
    network: ['网络适配器', 'Network adapters', '네트워크 어댑터'],
    print: ['打印队列', 'Print queues', '인쇄 대기열']
  };

  const hardware = [
    ['adapter', 'bluetooth', ['网页蓝牙适配器', 'Web Bluetooth Adapter', '웹 Bluetooth 어댑터']],
    ['mouse', 'bluetooth', ['无线鼠标', 'Wireless Mouse', '무선 마우스']],
    ['buds', 'bluetooth', ['无线耳机', 'Wireless Headphones', '무선 헤드폰']],
    ['keyboard', 'bluetooth', ['无线键盘', 'Wireless Keyboard', '무선 키보드']],
    ['display', 'display', ['网页显示适配器', 'Web Display Adapter', '웹 디스플레이 어댑터']],
    ['storage', 'storage', ['网页虚拟磁盘', 'Web Virtual Disk', '웹 가상 디스크']],
    ['network', 'network', ['网页无线网卡', 'Web Wireless Network Adapter', '웹 무선 네트워크 어댑터']],
    ['pdf', 'print', features.find(([id]) => id === 'pdf')[1]]
  ];

  const bluetoothDevices = ['mouse', 'buds', 'keyboard'];
  const sessions = new WeakMap();

  function getSession(state) {
    if (!sessions.has(state)) sessions.set(state, {
      features: new Set(['netcore', 'pdf', 'media']),
      paired: new Set(['mouse']),
      connected: new Set(['mouse']),
      views: new Set()
    });
    return sessions.get(state);
  }

  function sync(state) {
    const session = sessions.get(state);
    if (!session) return;
    for (const view of session.views) {
      if (view.element.isConnected) view.render();
      else session.views.delete(view);
    }
  }

  function escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function hardwareStatus(state, session, id) {
    if (id === 'adapter') return state.quick.bluetooth ? 'enabled' : 'disabled';
    if (id === 'network') return state.quick.wifi ? 'connected' : 'disconnected';
    if (id === 'pdf') return session.features.has('pdf') ? 'enabled' : 'disabled';
    if (bluetoothDevices.includes(id)) {
      return state.quick.bluetooth && session.connected.has(id) ? 'connected' : 'disconnected';
    }
    return 'enabled';
  }

  const rootKey = 'HKEY_CURRENT_USER';
  const softwareKey = rootKey + '\\Software';
  const desktopKey = softwareKey + '\\RusTWindows';
  const sessionKey = desktopKey + '\\WebSession';
  const registryKeys = [
    [rootKey, 0], [softwareKey, 1], [desktopKey, 2], [sessionKey, 3],
    [sessionKey + '\\Devices', 4], [sessionKey + '\\Features', 4]
  ];

  const chartIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM8 14h2l2-5 2 7 2-3h1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const pcIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v12H3zM8 21h8m-4-4v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const folderIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const searchIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 16 5 5m-3-10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

  function mount(id, body, api) {
    const renderers = { control: controlView, features: featuresView, devices: devicesView, devmgr: managerView, registry: registryView };
    if (!Object.hasOwn(renderers, id)) return undefined;

    const { state } = api;
    const session = getSession(state);
    const language = { zh: 0, en: 1, ko: 2 }[api.lang] ?? 1;
    const localize = copy => copy[language];
    const t = key => localize(labels[key]);
    const desc = key => localize(descriptions[key]);
    const glyph = key => api.icon?.(key) || (key === 'events' ? chartIcon : pcIcon);
    const openClick = '[data-svp-open]';
    const panel = body.ownerDocument.createElement('section');
    panel.className = 'svp';
    panel.dataset.svpPanel = id;
    panel.lang = api.lang === 'zh' ? 'zh-CN' : language === 2 ? 'ko' : 'en';
    panel.setAttribute('aria-label', t(id));
    body.replaceChildren(panel);

    let query = '';
    let featureFilter = 'all';
    const pending = new Map();
    let discovering = false;
    const requestedDevice = api.options?.deviceId;
    let selectedDevice = hardware.some(([deviceId]) => deviceId === requestedDevice) ? requestedDevice : 'adapter';
    let registryPath = sessionKey;
    let address = registryPath;
    let addressError = false;
    let selectedValue = '';
    const model = { element: panel, render };
    session.views.add(model);

    const icon = key => `<span class="svp-icon svp-icon--${key}" aria-hidden="true">${glyph(key)}</span>`;
    const actionButton = (action, label, attributes = '', controls = '') =>
      `<button type="button" class="svp-btn ${controls}" data-svp-action="${action}" ${attributes}>${escape(label)}</button>`;
    const matches = (...values) => values.some(value => value.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
    const empty = message => `<p class="svp-empty" role="status">${escape(message)}</p>`;

    function search() {
      return `<label class="svp-search">${searchIcon}<input type="search" data-svp-search
        aria-label="${escape(t('search'))}" placeholder="${escape(t('search'))}" value="${escape(query)}"></label>`;
    }

    function heading() {
      return `<header class="svp-header">
        <div class="svp-headline">
          ${icon(id)}<div><h1>${escape(t(id))}</h1><p>${escape(desc(id))}</p></div>
        </div>
        <div class="svp-session" title="${escape(t('session'))}"><i></i>${escape(id === 'registry' ? t('readOnly') : t('session'))}</div>
      </header>`;
    }

    function controlView() {
      return `<div class="svp-toolbar">${search()}</div>
        <div class="svp-grid" data-svp-results>${controlItems()}</div>`;
    }

    function controlItems() {
      return ['features', 'devices', 'devmgr', 'registry', 'events', 'settings']
        .filter(key => matches(t(key), desc(key)))
        .map(key => `<button class="svp-card" type="button" data-svp-open="${key}">${icon(key)}
          <span><b>${escape(t(key))}</b><small>${escape(desc(key))}</small></span><span class="svp-arrow" aria-hidden="true">›</span>
        </button>`).join('') || empty(t('noMatches'));
    }

    function featureItems() {
      return features.filter(([key, name, description]) =>
        matches(key, localize(name), localize(description)) &&
          (featureFilter === 'all' || session.features.has(key) === (featureFilter === 'enabled'))
      ).map(([key, name, description]) => `<label class="svp-row svp-feature">
        <input type="checkbox" data-svp-feature="${key}" ${(pending.get(key) ?? session.features.has(key)) ? 'checked' : ''}>
        <span><b>${escape(localize(name))}</b><small>${escape(localize(description))}</small></span>
      </label>`).join('') || empty(t('noMatches'));
    }

    function featureFooter() {
      return `<span role="status">${pending.size ? escape(t('pending')) : ''}</span>
        ${actionButton('discard', t('discard'), pending.size ? '' : 'disabled')}
        ${actionButton('apply', t('apply'), pending.size ? '' : 'disabled', 'svp-primary')}`;
    }

    function featuresView() {
      return `<div class="svp-toolbar">${search()}
        <select data-svp-filter aria-label="${escape(localize(['按状态筛选', 'Filter by status', '상태별 필터링']))}">
          ${['all', 'enabled', 'disabled'].map(key => `<option value="${key}" ${featureFilter === key ? 'selected' : ''}>${escape(t(key))}</option>`).join('')}
        </select></div>
        <div class="svp-list" data-svp-results>${featureItems()}</div>
        <div class="svp-footer" data-svp-feature-footer>${featureFooter()}</div>`;
    }

    function deviceName(key) {
      return localize(hardware.find(([deviceId]) => deviceId === key)[2]);
    }

    function deviceRow(key, paired) {
      const online = hardwareStatus(state, session, key) === 'connected';
      const action = paired ? online ? 'disconnect' : 'connect' : 'pair';
      const actionAttrs = `data-svp-device="${key}" ${state.quick.bluetooth ? '' : 'disabled'}`;
      return `<div class="svp-row svp-device">
        ${icon('devices')}<span><b>${escape(deviceName(key))}</b>
          ${paired ? `<small>${escape(t(online ? 'connected' : 'disconnected'))}</small>` : ''}</span>
        ${paired ? `<button type="button" class="svp-btn svp-device-props" data-svp-open="devmgr" data-svp-device="${key}">${escape(t('properties'))}</button>` : ''}
        ${actionButton(action, t(action), actionAttrs, paired ? '' : 'svp-primary')}
      </div>`;
    }

    function devicesView() {
      const enabled = state.quick.bluetooth;
      const found = bluetoothDevices.filter(key => !session.paired.has(key));
      return `<div class="svp-list">
        <div class="svp-row svp-bluetooth">${icon('devices')}
          <span><b>Bluetooth</b><small>${escape(t(enabled ? 'on' : 'off'))}</small></span>
          <button type="button" class="svp-switch" role="switch" aria-checked="${enabled}" aria-label="Bluetooth" data-svp-action="toggle-bluetooth"><i></i></button>
        </div></div>
        <div class="svp-subhead"><h2>${escape(t('pairedDevices'))}</h2>
          ${actionButton('discover', t('addDevice'), `aria-expanded="${discovering}" ${enabled ? '' : 'disabled'}`, 'svp-primary')}</div>
        ${enabled ? '' : `<p class="svp-muted">${escape(t('noBluetooth'))}</p>`}
        <div class="svp-list">${bluetoothDevices.filter(key => session.paired.has(key)).map(key => deviceRow(key, true)).join('')}</div>
        ${discovering && enabled ? `<div class="svp-subhead"><h2>${escape(t('foundDevices'))}</h2></div>
          <div class="svp-list">${found.length ? found.map(key => deviceRow(key, false)).join('') : empty(t('noAvailable'))}</div>` : ''}`;
    }

    function managerItems() {
      const available = hardware.filter(([key, group, name]) =>
        (!bluetoothDevices.includes(key) || session.paired.has(key)) &&
        matches(key, localize(categories[group]), localize(name))
      );
      return Object.entries(categories).map(([group, label]) => {
        const entries = available.filter(([, category]) => group === category);
        if (!entries.length) return '';
        return `<div class="svp-tree-group">
          <h3>${glyph(group === 'bluetooth' ? 'devices' : 'devmgr')}${escape(localize(label))}</h3>
          ${entries.map(([key, , name]) =>
            `<button type="button" class="svp-tree-item svp-device-item" data-svp-action="select-device" data-svp-device="${key}" aria-pressed="${selectedDevice === key}">
              ${pcIcon}<span>${escape(localize(name))}</span></button>`
          ).join('')}
        </div>`;
      }).join('') || empty(t('noMatches'));
    }

    function managerView() {
      const idValue = selectedDevice;
      const selected = hardware.find(([key]) => key === idValue);
      const selectedAvailable = selected && (!bluetoothDevices.includes(idValue) || session.paired.has(idValue));
      return `<div class="svp-toolbar">${search()}</div>
        <div class="svp-split svp-manager">
          <div class="svp-pane">
            <h2 class="svp-pane-heading">${pcIcon}${escape(t('computer'))}</h2>
            <div data-svp-results aria-label="${escape(t('hardware'))}">${managerItems()}</div>
          </div>
          <div class="svp-pane svp-detail">
            <h2 class="svp-pane-heading">${escape(t('properties'))}</h2>
            ${selectedAvailable ? `<div class="svp-properties">
              ${icon(idValue === 'adapter' || bluetoothDevices.includes(idValue) ? 'devices' : 'devmgr')}
              <h3>${escape(deviceName(idValue))}</h3>
              <dl>
                <dt>${escape(t('status'))}</dt><dd>${escape(t(hardwareStatus(state, session, idValue)))}</dd>
                <dt>${escape(t('type'))}</dt><dd>${escape(localize(categories[selected[1]]))}</dd>
                <dt>${escape(t('provider'))}</dt><dd>RusTWindows Web</dd>
                <dt>${escape(t('instance'))}</dt><dd><code>SV09/${escape(idValue.toUpperCase())}</code></dd>
              </dl>
              ${selected[1] === 'bluetooth' ? `<button type="button" class="svp-btn" data-svp-open="devices">${escape(t('devices'))}</button>` : ''}
            </div>` : empty(t('deviceHint'))}
          </div>
        </div>`;
    }

    function valuesAt(path) {
      const dword = (name, value) => [name, 'REG_DWORD', value ? '0x00000001 (1)' : '0x00000000 (0)'];
      if (path === desktopKey) return [['Edition', 'REG_SZ', 'SV09 Web']];
      if (path === sessionKey) return [
        ['Language', 'REG_SZ', api.lang],
        dword('Bluetooth', state.quick.bluetooth),
        dword('WiFi', state.quick.wifi),
        ['Volume', 'REG_DWORD', String(state.quick.volume)]
      ];
      if (path === sessionKey + '\\Devices') return bluetoothDevices.map(key => dword(key, session.paired.has(key)));
      if (path === sessionKey + '\\Features') return features.map(([key]) => dword(key, session.features.has(key)));
      return [];
    }

    function registryView() {
      const values = valuesAt(registryPath);
      const selection = values.find(([key]) => key === selectedValue);
      return `<form class="svp-toolbar svp-address" data-svp-address>
          <input type="text" data-svp-path aria-label="${escape(t('path'))}" aria-invalid="${addressError}"
            value="${escape(address)}" spellcheck="false" autocomplete="off">
          <button type="submit" class="svp-btn svp-primary" data-svp-submit>${escape(t('go'))}</button>
        </form>
        ${addressError ? `<p class="svp-path-error" role="alert">${escape(t('badPath'))}</p>` : ''}
        <div class="svp-split svp-registry">
          <div class="svp-pane"><h2 class="svp-pane-heading">${escape(t('hives'))}</h2>
            ${registryKeys.map(([path, depth], i) => `<button type="button" class="svp-tree-item" style="--svp-depth:${depth}"
              data-svp-action="select-key" data-svp-key="${i}" aria-pressed="${registryPath === path}">
              ${folderIcon}<span>${escape(path.split('\\').at(-1))}</span></button>`).join('')}
          </div>
          <div class="svp-pane svp-values">
            <table class="svp-values-table">
              <thead><tr>${['name', 'type', 'data'].map(key => `<th scope="col">${escape(t(key))}</th>`).join('')}</tr></thead>
              <tbody>${values.map(([key, type, data]) => `<tr>
                <th scope="row"><button type="button" data-svp-action="select-value" data-svp-value="${escape(key)}" aria-pressed="${selection?.[0] === key}">${escape(key)}</button></th>
                <td><code>${escape(type)}</code></td><td><code>${escape(data)}</code></td>
              </tr>`).join('')}</tbody>
            </table>
            ${values.length ? '' : empty(t('noValues'))}
            ${selection ? `<div class="svp-key-selection" role="status"><strong>${escape(selection[0])}</strong><code>${escape(selection[1])}</code><code>${escape(selection[2])}</code></div>` : ''}
          </div>
        </div>`;
    }

    function render() {
      for (const [key, checked] of pending) {
        if (checked === session.features.has(key)) pending.delete(key);
      }
      const active = body.ownerDocument.activeElement;
      const focusGroup = ['svpPath', 'svpSearch', 'svpAction', 'svpOpen', 'svpFeature', 'svpDevice', 'svpFilter', 'svpKey', 'svpValue', 'svpSubmit'];
      const focusState = panel.contains(active) ? focusGroup
        .filter(key => Object.hasOwn(active.dataset, key))
        .map(key => [key, active.dataset[key]]) : [];
      const selection = active?.type === 'text' || active?.type === 'search' ? [active.selectionStart, active.selectionEnd] : null;
      panel.innerHTML = `${heading()}<div class="svp-content">${renderers[id]()}</div>
        ${id === 'control' ? '' : `<footer class="svp-back"><button type="button" data-svp-open="control">‹  ${escape(t('back'))}</button></footer>`}`;
      if (focusState.length) {
        const controls = [...panel.querySelectorAll('input,button,select')].filter(element => !element.disabled);
        let candidate = controls.find(element => focusState.every(([key, value]) => element.dataset[key] === value));
        if (!candidate && active.dataset.svpDevice && active.dataset.svpAction) {
          candidate = controls.find(element => element.dataset.svpDevice === active.dataset.svpDevice && element.dataset.svpAction);
        } else if (!candidate && id === 'features') {
          candidate = panel.querySelector('[data-svp-search]');
        }
        candidate?.focus({ preventScroll: true });
        if (selection && candidate?.setSelectionRange) candidate.setSelectionRange(...selection);
      }
    }

    function updateResults() {
      const contents = { control: controlItems, features: featureItems, devmgr: managerItems };
      panel.querySelector('[data-svp-results]').innerHTML = contents[id]();
    }

    function updateSession(message) {
      api.notify?.(message);
      sync(state);
      api.refresh?.();
    }

    function onClick(event) {
      const appLink = event.target.closest(openClick);
      if (appLink) {
        api.open?.(appLink.dataset.svpOpen, appLink.dataset.svpDevice ? { deviceId: appLink.dataset.svpDevice } : {});
        return;
      }
      const control = event.target.closest('[data-svp-action]');
      if (!control || control.disabled) return;
      const { svpAction: action, svpDevice: device } = control.dataset;
      switch (action) {
        case 'discard':
          pending.clear();
          render();
          break;
        case 'apply':
          for (const [key, checked] of pending) {
            if (checked) session.features.add(key);
            else session.features.delete(key);
          }
          pending.clear();
          updateSession(t('featuresSaved'));
          break;
        case 'toggle-bluetooth':
          state.quick.bluetooth = !state.quick.bluetooth;
          if (!state.quick.bluetooth) discovering = false;
          updateSession(`Bluetooth · ${t(state.quick.bluetooth ? 'on' : 'off')}`);
          break;
        case 'discover':
          discovering = !discovering;
          render();
          break;
        case 'pair':
        case 'connect':
        case 'disconnect':
          if (!state.quick.bluetooth) return;
          if (action === 'pair') session.paired.add(device);
          if (action === 'disconnect') session.connected.delete(device);
          else session.connected.add(device);
          updateSession(`${deviceName(device)} · ${t(action === 'disconnect' ? 'disconnected' : 'connected')}`);
          break;
        case 'select-device':
          selectedDevice = device;
          render();
          break;
        case 'select-key':
          selectKey(registryKeys[Number(control.dataset.svpKey)][0]);
          break;
        case 'select-value':
          selectedValue = control.dataset.svpValue;
          render();
          break;
      }
    }

    function selectKey(path) {
      registryPath = path;
      address = path;
      addressError = false;
      selectedValue = '';
      render();
    }

    function onInput(event) {
      if (event.target.hasAttribute('data-svp-search')) {
        query = event.target.value;
        updateResults();
      }
      if (event.target.hasAttribute('data-svp-path')) address = event.target.value;
    }

    function onChange(event) {
      const input = event.target;
      const key = input.dataset.svpFeature;
      if (key) {
        if (input.checked === session.features.has(key)) pending.delete(key);
        else pending.set(key, input.checked);
        panel.querySelector('[data-svp-feature-footer]').innerHTML = featureFooter();
      } else if (input.hasAttribute('data-svp-filter')) {
        featureFilter = input.value;
        updateResults();
      }
    }

    function onSubmit(event) {
      if (!event.target.hasAttribute('data-svp-address')) return;
      event.preventDefault();
      const typedPath = address.trim().replace(/^Computer\\/i, '').replace(/\\+$/, '').toUpperCase();
      const match = registryKeys.find(([path]) => path.toUpperCase() === typedPath);
      if (match) selectKey(match[0]);
      else {
        addressError = true;
        render();
      }
    }

    panel.addEventListener('click', onClick);
    panel.addEventListener('input', onInput);
    panel.addEventListener('change', onChange);
    panel.addEventListener('submit', onSubmit);
    render();
    return function dispose() {
      session.views.delete(model);
      panel.removeEventListener('click', onClick);
      panel.removeEventListener('input', onInput);
      panel.removeEventListener('change', onChange);
      panel.removeEventListener('submit', onSubmit);
    };
  }

  window.SV09Panel = { mount, sync };
}());
