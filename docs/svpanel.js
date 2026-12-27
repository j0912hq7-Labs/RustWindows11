(function () {
  'use strict';

  const labels = {
    control: ['控制面板', 'Control Panel', '제어판'],
    features: ['Windows 功能', 'Windows Features', 'Windows 기능'],
    devices: ['蓝牙和设备', 'Bluetooth & devices', 'Bluetooth 및 장치'],
    devmgr: ['设备管理器', 'Device Manager', '장치 관리자'],
    registry: ['注册表编辑器', 'Registry Editor', '레지스트리 편집기'],
    events: ['事件查看器', 'Event Viewer', '이벤트 뷰어'],
    admin: ['管理工具', 'Administrative Tools', '관리 도구'],
    systeminfo: ['系统信息', 'System Information', '시스템 정보'],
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
    name: ['名称', 'Name', '이름'],
    data: ['数据', 'Data', '데이터'],
    hives: ['注册表项', 'Registry keys', '레지스트리 키'],
    hardware: ['设备列表', 'Device list', '장치 목록'],
    computer: ['此网页电脑', 'This web PC', '이 웹 PC'],
    back: ['返回控制面板', 'Back to Control Panel', '제어판으로 돌아가기'],
    programs: ['程序与功能', 'Programs and features', '프로그램 및 기능'],
    equipment: ['硬件与设备', 'Hardware and devices', '하드웨어 및 장치'],
    administration: ['系统与管理', 'System and administration', '시스템 및 관리'],
    preferences: ['外观与设置', 'Appearance and settings', '모양 및 설정'],
    grouped: ['按类别', 'Categories', '범주'],
    flat: ['全部项目', 'All items', '모든 항목'],
    parent: ['上一级', 'Parent key', '상위 키'],
    details: ['查看值…', 'Inspect value…', '값 보기…'],
    close: ['关闭', 'Close', '닫기'],
    stringDefault: ['(默认)', '(Default)', '(기본값)'],
    unset: ['未设置', 'Value not set', '값이 설정되지 않음']
  };

  const descriptions = {
    control: ['管理网页桌面的功能、设备和会话工具。', 'Manage features, devices, and tools for the web desktop.', '웹 데스크톱 기능, 장치 및 세션 도구를 관리합니다.'],
    features: ['选择要在当前网页会话中启用的功能。', 'Choose the features enabled in this web session.', '현재 웹 세션에서 사용할 기능을 선택합니다.'],
    devices: ['管理网页蓝牙开关，连接或配对示例设备。', 'Manage web Bluetooth and connect or pair sample devices.', '웹 Bluetooth를 관리하고 예제 장치를 연결하거나 페어링합니다.'],
    devmgr: ['按类别浏览会话设备，查看设备状态和属性。', 'Browse session devices by category and inspect their properties.', '세션 장치를 범주별로 탐색하고 상태 및 속성을 확인합니다.'],
    registry: ['浏览网页会话的配置键和值。', 'Browse configuration keys and values for this web session.', '웹 세션의 구성 키와 값을 탐색합니다.'],
    events: ['查看网页桌面记录的事件。', 'Review events recorded by the web desktop.', '웹 데스크톱에 기록된 이벤트를 확인합니다.'],
    admin: ['打开网页桌面的管理工具列表。', 'Open the web desktop administration tools.', '웹 데스크톱 관리 도구를 엽니다.'],
    systeminfo: ['查看网页桌面的系统摘要。', 'Review the web desktop system summary.', '웹 데스크톱 시스템 요약을 확인합니다.'],
    settings: ['调整网页桌面设置。', 'Adjust web desktop settings.', '웹 데스크톱 설정을 조정합니다.']
  };

  const controlCopy = {
    allItems: ['所有控制面板项', 'All Control Panel Items', '모든 제어판 항목'],
    searchControl: ['搜索控制面板', 'Search Control Panel', '제어판 검색'],
    controlPath: ['控制面板路径', 'Control Panel location', '제어판 위치'],
    adjust: ['调整计算机的设置', 'Adjust your computer’s settings', '컴퓨터 설정 조정'],
    viewBy: ['查看方式', 'View by', '보기 기준'],
    large: ['大图标', 'Large icons', '큰 아이콘'],
    small: ['小图标', 'Small icons', '작은 아이콘'],
    category: ['类别', 'Category', '범주'],
    back: ['后退', 'Back', '뒤로'],
    forward: ['前进', 'Forward', '앞으로'],
    up: ['上一级', 'Up', '위로'],
    refresh: ['刷新', 'Refresh', '새로 고침'],
    security: ['系统和安全', 'System and Security', '시스템 및 보안'],
    network: ['网络和 Internet', 'Network and Internet', '네트워크 및 인터넷'],
    hardware: ['硬件和声音', 'Hardware and Sound', '하드웨어 및 소리'],
    programs: ['程序', 'Programs', '프로그램'],
    accounts: ['用户帐户', 'User Accounts', '사용자 계정'],
    appearance: ['外观和个性化', 'Appearance and Personalization', '모양 및 개인 설정'],
    clock: ['时钟和区域', 'Clock and Region', '시계 및 국가'],
    ease: ['轻松使用', 'Ease of Access', '접근성'],
    web: ['网页桌面工具', 'Web desktop tools', '웹 데스크톱 도구'],
    chooseFont: ['选择字体预览', 'Choose a font preview', '글꼴 미리 보기 선택'],
    fontSample: ['示例文字 Aa 123', 'Sample text Aa 123', '예제 텍스트 Aa 123'],
    openSettings: ['打开设置', 'Open Settings', '설정 열기'],
    fontsHint: ['使用网页预览字体效果。', 'Preview the available web font styles.', '웹 글꼴 스타일을 미리 봅니다.']
  };

  // The first thirty entries follow the order of SV09's large-icon view.
  // Rows with no equivalent program offer a local explanation and related web tools.
  const controlRows = [
    ['bitlocker', 'security', ['BitLocker 驱动器加密', 'BitLocker Drive Encryption', 'BitLocker 드라이브 암호화'], 'disk-lock'],
    ['internet', 'network', ['Internet 选项', 'Internet Options', '인터넷 옵션'], 'region-globe'],
    ['iscsi', 'security', ['iSCSI 发起程序', 'iSCSI Initiator', 'iSCSI 초기자'], 'iscsi', 'iscsi'],
    ['remoteapp', 'network', ['RemoteApp 和桌面连接', 'RemoteApp and Desktop Connections', 'RemoteApp 및 데스크톱 연결'], 'remote'],
    ['firewall', 'security', ['Windows Defender 防火墙', 'Windows Defender Firewall', 'Windows Defender 방화벽'], 'firewall', 'firewall'],
    ['windows-tools', 'security', ['Windows 工具', 'Windows Tools', 'Windows 도구'], 'admin', 'admin'],
    ['programs', 'programs', ['程序和功能', 'Programs and Features', '프로그램 및 기능'], 'features', 'features'],
    ['modem', 'hardware', ['电话和调制解调器', 'Phone and Modem', '전화 및 모뎀'], 'devmgr'],
    ['power', 'hardware', ['电源选项', 'Power Options', '전원 옵션'], 'shutdown', 'settings', { section: 'power' }],
    ['work', 'security', ['工作文件夹', 'Work Folders', '작업 폴더'], 'folder'],
    ['keyboard', 'hardware', ['键盘', 'Keyboard', '키보드'], 'osk'],
    ['defaults', 'programs', ['默认程序', 'Default Programs', '기본 프로그램'], 'default-program'],
    ['credentials', 'accounts', ['凭据管理器', 'Credential Manager', '자격 증명 관리자'], 'secpol'],
    ['access', 'ease', ['轻松使用设置中心', 'Ease of Access Center', '접근성 센터'], 'magnifier', 'settings', { section: 'accessibility' }],
    ['region', 'clock', ['区域', 'Region', '국가 또는 지역'], 'region-globe', 'settings', { section: 'region' }],
    ['taskbar', 'appearance', ['任务栏和导航', 'Taskbar and Navigation', '작업 표시줄 및 탐색'], 'control', 'settings', { section: 'taskbar' }],
    ['clock', 'clock', ['日期和时间', 'Date and Time', '날짜 및 시간'], 'date-clock'],
    ['devices', 'hardware', ['设备管理器', 'Device Manager', '장치 관리자'], 'devmgr', 'devmgr'],
    ['printers', 'hardware', ['设备和打印机', 'Devices and Printers', '장치 및 프린터'], 'printmgmt'],
    ['sound', 'hardware', ['声音', 'Sound', '소리'], 'sound', 'settings', { section: 'sound' }],
    ['mouse', 'hardware', ['鼠标', 'Mouse', '마우스'], 'mouse-device', 'devmgr', { deviceId: 'mouse' }],
    ['index', 'security', ['索引选项', 'Indexing Options', '색인 옵션'], 'search'],
    ['sync', 'network', ['同步中心', 'Sync Center', '동기화 센터'], 'sync-arrows'],
    ['network', 'network', ['网络和共享中心', 'Network and Sharing Center', '네트워크 및 공유 센터'], 'network', 'settings', { section: 'network' }],
    ['explorer', 'appearance', ['文件资源管理器选项', 'File Explorer Options', '파일 탐색기 옵션'], 'arke'],
    ['system', 'security', ['系统', 'System', '시스템'], 'systeminfo', 'systeminfo'],
    ['color', 'appearance', ['颜色管理', 'Color Management', '색 관리'], 'paint'],
    ['accounts', 'accounts', ['用户帐户', 'User Accounts', '사용자 계정'], 'user', 'settings', { section: 'profile' }],
    ['autoplay', 'hardware', ['自动播放', 'AutoPlay', '자동 실행'], 'wmp'],
    ['fonts', 'appearance', ['字体', 'Fonts', '글꼴'], 'charmap'],
    ...['devices', 'events', 'registry', 'settings'].map(key => ['web-' + key, 'web', labels[key], key, key])
  ];
  const controlById = new Map(controlRows.map(row => [row[0], row]));
  const controlIcons = {
    'disk-lock': '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M5 13h4m8-2V9a2 2 0 0 0-4 0v2"/><rect x="12" y="11" width="6" height="5" rx=".8"/>',
    'region-globe': '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    'default-program': '<rect x="3" y="4" width="18" height="15" rx="1.5"/><path d="M3 8h18m-12 5 2 2 4-4"/>',
    'date-clock': '<rect x="3" y="4.5" width="14" height="13.5" rx="1.5"/><path d="M6 3v4m7-4v4M3 9h14"/><circle cx="16.5" cy="16.5" r="4.5" fill="#fbfdff"/><path d="M16.5 14v2.5h2"/>',
    'mouse-device': '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 6v4M6 11h12"/>',
    'sync-arrows': '<path d="M4 11a8 8 0 0 1 14-5l2 3M20 4v5h-5m5 4a8 8 0 0 1-14 5l-2-3m0 5v-5h5"/>'
  };
  const controlSections = ['security', 'network', 'hardware', 'programs', 'accounts', 'appearance', 'clock', 'ease', 'web'];
  const controlDetails = {
    bitlocker: [['此页显示网页虚拟磁盘的入口。网页会话没有磁盘加密密钥。', 'Open the web desktop’s virtual disk. This session has no drive-encryption keys.', '웹 데스크톱의 가상 디스크를 엽니다. 이 세션에는 드라이브 암호화 키가 없습니다.'], [['settings', { section: 'disks' }]]],
    internet: [['在会话网络设置中查看 Wi-Fi 和共享。', 'Review Wi-Fi and sharing in session network settings.', '세션 네트워크 설정에서 Wi-Fi와 공유를 확인합니다.'], [['settings', { section: 'network' }]]],
    remoteapp: [['从这里打开网页远程桌面，可查看示例连接选项。', 'Open the web desktop’s Remote Desktop to inspect example connections.', '웹 데스크톱의 원격 데스크톱에서 예제 연결 옵션을 확인합니다.'], [['remote']]],
    modem: [['网页会话没有配置调制解调器。可查看设备管理器中的会话设备。', 'This session has no configured modem. View the session devices in Device Manager.', '이 세션에는 구성된 모뎀이 없습니다. 장치 관리자에서 세션 장치를 확인합니다.'], [['devmgr']]],
    work: [['使用 Arke 浏览网页会话里的文档。', 'Open the session’s Documents folder in Arke.', 'Arke에서 세션의 문서 폴더를 엽니다.'], [['arke', { path: 'documents' }]]],
    keyboard: [['打开屏幕键盘，在当前网页会话里试输入。', 'Try typing with the on-screen keyboard in this session.', '이 세션에서 화상 키보드로 입력을 시험해 봅니다.'], [['osk'], ['tabtip']]],
    defaults: [['查看当前网页会话提供的应用。', 'Browse the applications available in the current web session.', '현재 웹 세션에서 사용할 수 있는 앱을 확인합니다.'], [['settings', { section: 'installed' }]]],
    credentials: [['网页会话里没有保存主机凭据。可查看本地演示帐户。', 'View the local demo account. The web session has no saved host credentials.', '로컬 데모 계정을 확인합니다. 웹 세션에는 저장된 호스트 자격 증명이 없습니다.'], [['settings', { section: 'profile' }]]],
    clock: [['当前时间使用浏览器的本地时钟。显示语言可在区域设置中切换。', 'The clock shown uses browser local time. Change the display language under Region.', '브라우저의 로컬 시간이 표시됩니다. 국가 또는 지역에서 표시 언어를 바꿉니다.'], [['settings', { section: 'region' }]]],
    printers: [['浏览网页会话中的设备和示例打印队列。', 'Browse devices and sample print queues in the web session.', '웹 세션의 장치와 예제 인쇄 대기열을 확인합니다.'], [['devices'], ['printmgmt']]],
    index: [['可以在 Arke 的搜索框里查找本次会话的文件。', 'Search the current session’s files in Arke.', 'Arke에서 현재 세션의 파일을 검색합니다.'], [['arke']]],
    sync: [['网页会话的文件在本次浏览中可用。可在 Arke 打开文档文件夹。', 'The web session files are available during this visit. Open Documents in Arke.', '이번 방문 동안 웹 세션 파일을 사용할 수 있습니다. Arke에서 문서 폴더를 엽니다.'], [['arke', { path: 'documents' }]]],
    explorer: [['打开 Arke，并从工具栏选择文件布局和显示方式。', 'Open Arke and choose a file layout from its toolbar.', 'Arke를 열고 도구 모음에서 파일 보기 방식을 선택합니다.'], [['arke']]],
    color: [['网页使用浏览器的颜色设置。可查看网页桌面的屏幕和图标选项。', 'The page uses the browser’s color settings. View the web desktop’s display and icon options.', '이 페이지는 브라우저의 색 설정을 사용합니다. 웹 데스크톱의 디스플레이와 아이콘 설정을 확인합니다.'], [['settings', { section: 'display' }]]],
    autoplay: [['媒体由你选择后开始播放。可打开网页播放器查看媒体库。', 'Choose media to begin playback. Open the web player to browse its library.', '미디어를 선택하여 재생을 시작합니다. 웹 플레이어에서 라이브러리를 확인합니다.'], [['wmp']]]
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
      views: new Set(),
      controlLayout: 'flat',
      registryPath: '',
      registryFavorites: new Set(),
      registryAddressVisible: true,
      registryStatusVisible: true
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

  const chartIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM8 14h2l2-5 2 7 2-3h1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const pcIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v12H3zM8 21h8m-4-4v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const folderIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  const searchIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m16 16 5 5m-3-10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';

  const registryHives = {
    HKCR: 'HKEY_CLASSES_ROOT',
    HKCU: 'HKEY_CURRENT_USER',
    HKLM: 'HKEY_LOCAL_MACHINE',
    HKU: 'HKEY_USERS',
    HKCC: 'HKEY_CURRENT_CONFIG'
  };
  const softwareKey = registryHives.HKCU + '\\Software';
  const desktopKey = softwareKey + '\\RusTWindows';
  const sessionKey = desktopKey + '\\WebSession';
  const documentKey = registryHives.HKCR + '\\.sv09demo';
  const machineKey = registryHives.HKLM + '\\SOFTWARE\\RustWindows11';
  const defaultUserKey = registryHives.HKU + '\\.DEFAULT';
  const profileKey = registryHives.HKCC + '\\Software\\RustWindows11';
  const registryPaths = [
    '', registryHives.HKCR, documentKey,
    registryHives.HKCU, softwareKey, desktopKey, sessionKey, sessionKey + '\\Devices', sessionKey + '\\Features',
    registryHives.HKLM, registryHives.HKLM + '\\SOFTWARE', machineKey,
    registryHives.HKU, defaultUserKey, registryHives.HKCC, registryHives.HKCC + '\\Software', profileKey
  ];
  const parentKey = path => path.slice(0, Math.max(0, path.lastIndexOf('\\')));
  const keyName = path => path.slice(path.lastIndexOf('\\') + 1);
  const childrenOf = new Map(registryPaths.map(path => [path, []]));
  for (const path of registryPaths.slice(1)) childrenOf.get(parentKey(path)).push(path);

  const registryLabels = {
    ...labels,
    computer: ['计算机', 'Computer', '컴퓨터'],
    file: ['文件', 'File', '파일'],
    edit: ['编辑', 'Edit', '편집'],
    view: ['查看', 'View', '보기'],
    favorites: ['收藏夹', 'Favorites', '즐겨찾기'],
    help: ['帮助', 'Help', '도움말'],
    exit: ['退出', 'Exit', '종료'],
    find: ['查找…', 'Find…', '찾기…'],
    next: ['查找下一个', 'Find Next', '다음 찾기'],
    term: ['查找内容', 'Find what', '찾을 내용'],
    address: ['地址栏', 'Address bar', '주소 표시줄'],
    statusBar: ['状态栏', 'Status bar', '상태 표시줄'],
    refresh: ['刷新', 'Refresh', '새로 고침'],
    add: ['添加到收藏夹', 'Add to Favorites', '즐겨찾기에 추가'],
    remove: ['从收藏夹移除', 'Remove from Favorites', '즐겨찾기에서 제거'],
    about: ['关于注册表编辑器', 'About Registry Editor', '레지스트리 편집기 정보'],
    helpText: [
      '这里可以浏览五个根键下的示例内容和网页桌面会话设置。查找和收藏只在当前网页会话内生效。',
      'Browse sample entries under the five hives and inspect web desktop settings. Search and Favorites apply to this session.',
      '다섯 루트 키의 예제 항목과 웹 데스크톱 설정을 볼 수 있습니다. 검색과 즐겨찾기는 현재 세션에 적용됩니다.'
    ],
    expand: ['展开', 'Expand', '펼치기'],
    collapse: ['折叠', 'Collapse', '접기']
  };

  function mountRegistry(body, api) {
    const { state } = api;
    const session = getSession(state);
    const doc = body.ownerDocument;
    const language = { zh: 0, en: 1, ko: 2 }[api.lang] ?? 1;
    const t = key => registryLabels[key][language];
    const menus = ['file', 'edit', 'view', 'favorites', 'help'];
    const panel = doc.createElement('section');
    panel.className = 'svp';
    panel.dataset.svpPanel = 'registry';
    panel.lang = ['zh-CN', 'en', 'ko'][language];
    panel.setAttribute('aria-label', t('registry'));
    body.replaceChildren(panel);

    let path = session.registryPath;
    let selected = null;
    let address = displayPath(path);
    let invalidAddress = false;
    let menu = '';
    let context = null;
    let dialog = '';
    let returnFocus = '';
    let term = '';
    let findIndex = -1;
    let searchStatus = '';
    let noMatch = false;
    const expanded = new Set(['']);
    const model = { element: panel, render };
    session.views.add(model);
    reveal(path);

    function displayPath(key) {
      return key ? t('computer') + '\\' + key : t('computer');
    }

    function valuesFor(key) {
      if (key === '') return [];
      const dword = (name, value) => [name, 'REG_DWORD', value ? '0x00000001 (1)' : '0x00000000 (0)'];
      const fallback = ['@', 'REG_SZ', key === documentKey ? 'RustWindows11.WebDocument' : t('unset')];
      const samples = {
        [desktopKey]: [['Edition', 'REG_SZ', 'SV09 Web']],
        [machineKey]: [['Edition', 'REG_SZ', 'SV09 Web']],
        [defaultUserKey]: [['Profile', 'REG_SZ', 'Web session']],
        [profileKey]: [['Theme', 'REG_SZ', 'SV09']]
      };
      if (key === sessionKey) return [fallback,
        ['Language', 'REG_SZ', api.lang],
        dword('Bluetooth', state.quick.bluetooth),
        dword('WiFi', state.quick.wifi),
        ['Volume', 'REG_DWORD', '0x' + Number(state.quick.volume).toString(16).padStart(8, '0') + ' (' + state.quick.volume + ')']
      ];
      if (key === sessionKey + '\\Devices') return [fallback, ...bluetoothDevices.map(name => dword(name, session.paired.has(name)))];
      if (key === sessionKey + '\\Features') return [fallback, ...features.map(([name]) => dword(name, session.features.has(name)))];
      return [fallback, ...(samples[key] || [])];
    }

    function reveal(key) {
      for (let current = key; current; current = parentKey(current)) expanded.add(parentKey(current));
    }

    function valueName(name) {
      return name === '@' ? t('stringDefault') : name;
    }

    function focus(name) {
      if (!name) return;
      const next = [...panel.querySelectorAll('[data-reg-focus]')].find(element => element.dataset.regFocus === name && !element.disabled);
      next?.focus({ preventScroll: !name.startsWith('key-') && !name.startsWith('value-') });
    }

    function setPath(key, value = null, focusName = '') {
      if (!childrenOf.has(key)) return;
      path = session.registryPath = key;
      address = displayPath(path);
      invalidAddress = false;
      selected = value;
      menu = '';
      context = null;
      reveal(path);
      render(focusName);
    }

    function tree(key, depth = 0) {
      const idx = registryPaths.indexOf(key);
      const children = childrenOf.get(key);
      const isOpen = expanded.has(key);
      const label = key ? keyName(key) : t('computer');
      return `<div class="svp-reg-node" style="--svp-depth:${depth}">
        ${children.length ? `<button type="button" class="svp-reg-twisty" data-reg-action="toggle" data-svp-key="${idx}"
          aria-expanded="${isOpen}" tabindex="-1" aria-label="${escape(t(isOpen ? 'collapse' : 'expand') + ' ' + label)}">${isOpen ? '▾' : '▸'}</button>` : '<span></span>'}
        <button type="button" class="svp-reg-key" data-reg-action="key" data-svp-key="${idx}" data-reg-focus="key-${idx}"
          aria-pressed="${path === key}" title="${escape(label)}">
          ${key ? folderIcon : pcIcon}<span>${escape(label)}</span>
        </button>
      </div>${isOpen ? children.map(child => tree(child, depth + 1)).join('') : ''}`;
    }

    function valueTable(values) {
      return `<table class="svp-values-table" aria-label="${escape(t('data'))}">
        <thead><tr>${['name', 'type', 'data'].map(key => `<th scope="col">${escape(t(key))}</th>`).join('')}</tr></thead>
        <tbody>${values.map(([key, type, data]) => `<tr data-svp-value-row="${escape(key)}" class="${selected === key ? 'svp-value-selected' : ''}">
          <th scope="row"><button type="button" data-reg-action="value" data-svp-value="${escape(key)}" data-reg-focus="value-${escape(key)}"
            aria-pressed="${selected === key}">${escape(valueName(key))}</button></th>
          <td><code>${escape(type)}</code></td><td><code>${escape(data)}</code></td>
        </tr>`).join('')}</tbody>
      </table>${selected !== null ? `<div class="svp-reg-inspect"><button type="button" class="svp-btn" data-svp-action="inspect-value"
        data-reg-action="inspect" data-reg-focus="inspect" aria-haspopup="dialog">${escape(t('details'))}</button></div>` : ''}`;
    }

    function popup(name) {
      const item = (action, label, { shortcut = '', checked, disabled = false, index } = {}) => {
        const role = checked === undefined ? 'menuitem' : 'menuitemcheckbox';
        return `<button type="button" role="${role}" data-reg-action="${action}" data-reg-focus="item-${action}${index ?? ''}" tabindex="-1"
          ${checked === undefined ? '' : `aria-checked="${checked}"`} ${index === undefined ? '' : `data-svp-key="${index}"`} ${disabled ? 'disabled' : ''}>
          <span aria-hidden="true">${checked ? '✓' : ''}</span><span>${escape(label)}</span><kbd>${shortcut}</kbd>
        </button>`;
      };
      const favorite = () => item('favorite', t(session.registryFavorites.has(path) ? 'remove' : 'add'), { disabled: !path });
      const inspect = () => item('inspect', t('details'), { disabled: selected === null, shortcut: 'Enter' });
      const find = () => item('find', t('find'), { shortcut: 'Ctrl+F' });
      const entries = {
        file: () => item('exit', t('exit')),
        edit: () => inspect() + find() + item('next', t('next'), { shortcut: 'F3' }),
        view: () => item('address', t('address'), { checked: session.registryAddressVisible }) +
          item('status', t('statusBar'), { checked: session.registryStatusVisible }) + item('refresh', t('refresh'), { shortcut: 'F5' }),
        favorites: () => favorite() + [...session.registryFavorites].map(key =>
          item('jump', displayPath(key), { index: registryPaths.indexOf(key) })
        ).join(''),
        help: () => item('about', t('about')),
        context: () => context?.isValue ? inspect() : favorite() + find()
      };
      return `<div class="svp-reg-menu${name === 'context' ? ' svp-reg-context' : ''}" role="menu"
        aria-label="${escape(t(name === 'context' ? 'edit' : name))}">${entries[name]()}</div>`;
    }

    function dialogMarkup(values) {
      if (!dialog) return '';
      const close = `<button type="button" class="svp-btn" data-reg-action="dismiss" data-reg-focus="dismiss">${escape(t('close'))}</button>`;
      const title = t(dialog === 'inspect' ? 'details' : dialog);
      let content = `<p>${escape(t('helpText'))}</p><div class="svp-dialog-footer">${close}</div>`;
      if (dialog === 'find') {
        content = `<form data-reg-find>
          <label class="svp-reg-find-label">${escape(t('term'))}
            <input type="search" data-reg-term data-reg-focus="find-term" maxlength="160" autocomplete="off" spellcheck="false" value="${escape(term)}" required>
          </label>
          ${noMatch ? `<p class="svp-reg-error" role="status">${escape(t('noMatches'))}</p>` : ''}
          <div class="svp-dialog-footer"><button type="submit" class="svp-btn svp-primary">${escape(t('next'))}</button>${close}</div>
        </form>`;
      } else if (dialog === 'inspect') {
        const entry = values.find(([name]) => name === selected);
        if (!entry) return '';
        const [name, type, data] = entry;
        content = `<dl>${[['name', valueName(name)], ['path', displayPath(path)], ['type', type], ['data', data]].map(([key, value]) =>
          `<dt>${escape(t(key))}</dt><dd><code>${escape(value)}</code></dd>`).join('')}
        </dl><div class="svp-dialog-footer">${close}</div>`;
      }
      return `<div class="svp-dialog-layer"><section class="svp-dialog" role="dialog" aria-modal="true" aria-label="${escape(title)}">
        <h2>${escape(title)}</h2>${content}
      </section></div>`;
    }

    function render(nextFocus = '') {
      const active = doc.activeElement;
      const currentFocus = panel.contains(active) ? active.dataset.regFocus : '';
      const selection = ['address', 'find-term'].includes(currentFocus) ? [active.selectionStart, active.selectionEnd] : null;
      const panes = ['.svp-reg-tree', '.svp-reg-values'];
      const scroll = panes.map(selector => panel.querySelector(selector)?.scrollTop ?? 0);
      const values = valuesFor(path);
      panel.innerHTML = `<div class="svp-reg-surface" ${dialog ? 'inert' : ''}>
        <nav class="svp-reg-menubar" aria-label="${escape(t('registry'))}">
          ${menus.map(name => `<div class="svp-reg-menu-wrap"><button type="button" data-reg-action="menu" data-reg-menu="${name}"
            data-reg-focus="menu-${name}" aria-haspopup="menu" aria-expanded="${menu === name}">${escape(t(name))}</button>
            ${menu === name ? popup(name) : ''}</div>`).join('')}
        </nav>
        ${session.registryAddressVisible ? `<form class="svp-reg-address" data-svp-address>
          <button type="button" class="svp-reg-up" data-reg-action="parent" aria-label="${escape(t('parent'))}"
            title="${escape(t('parent'))}" ${path ? '' : 'disabled'}>↑</button>
          <input type="text" data-svp-path data-reg-focus="address" aria-label="${escape(t('path'))}" aria-invalid="${invalidAddress}"
            value="${escape(address)}" maxlength="280" spellcheck="false" autocomplete="off">
          <button type="submit" data-svp-submit data-reg-focus="go">${escape(t('go'))}</button>
        </form>` : ''}
        ${invalidAddress && session.registryAddressVisible ? `<p class="svp-reg-error" role="alert">${escape(t('badPath'))}</p>` : ''}
        <div class="svp-reg-body">
          <div class="svp-reg-tree" role="group" aria-label="${escape(t('hives'))}">${tree('')}</div>
          <div class="svp-reg-values">${valueTable(values)}</div>
        </div>
        ${session.registryStatusVisible ? `<footer class="svp-reg-status"><span role="status">${escape(searchStatus || displayPath(path))}</span>
          <span>${escape(t('readOnly'))}</span></footer>` : ''}
        ${menu === 'context' ? popup(menu) : ''}
      </div>${dialogMarkup(values)}`;
      panes.forEach((selector, index) => { panel.querySelector(selector).scrollTop = scroll[index]; });
      if (menu === 'context' && context) {
        const box = panel.querySelector('.svp-reg-context');
        box.style.left = Math.max(0, Math.min(context.x, panel.clientWidth - box.offsetWidth)) + 'px';
        box.style.top = Math.max(0, Math.min(context.y, panel.clientHeight - box.offsetHeight)) + 'px';
      }
      focus(nextFocus || currentFocus);
      if (!nextFocus && selection && doc.activeElement?.dataset.regFocus === currentFocus) doc.activeElement.setSelectionRange(...selection);
    }

    function showDialog(name, focusName) {
      returnFocus = focusName;
      menu = '';
      context = null;
      noMatch = false;
      dialog = name;
      render(name === 'find' ? 'find-term' : 'dismiss');
    }

    function findNext(reset) {
      const query = term.trim().toLocaleLowerCase();
      if (!query) {
        if (!dialog) showDialog('find', 'menu-edit');
        else {
          noMatch = true;
          render('find-term');
        }
        return;
      }
      const matches = value => String(value).toLocaleLowerCase().includes(query);
      const results = [];
      for (const key of registryPaths.slice(1)) {
        if (matches(keyName(key))) results.push([key, null]);
        for (const [name, , data] of valuesFor(key)) {
          if (matches(valueName(name)) || matches(data)) results.push([key, name]);
        }
      }
      if (!results.length) {
        if (!dialog) showDialog('find', 'menu-edit');
        noMatch = true;
        render('find-term');
        return;
      }
      findIndex = reset ? 0 : (findIndex + 1) % results.length;
      const [key, name] = results[findIndex];
      searchStatus = `${findIndex + 1} / ${results.length} · ${displayPath(key)}`;
      dialog = '';
      setPath(key, name, name === null ? 'key-' + registryPaths.indexOf(key) : 'value-' + name);
    }

    function dismissMenu(restore = false) {
      if (!menu) return;
      const source = context?.focus || 'menu-' + menu;
      menu = '';
      context = null;
      render(restore ? source : '');
    }

    function toggle(key) {
      if (!childrenOf.get(key)?.length) return;
      const focusName = 'key-' + registryPaths.indexOf(key);
      if (!expanded.has(key)) expanded.add(key);
      else {
        expanded.delete(key);
        if (path !== key && (!key || path.startsWith(key + '\\'))) {
          setPath(key, null, focusName);
          return;
        }
      }
      render(focusName);
    }

    const focusMenu = () => panel.querySelector('.svp-reg-menu button:not(:disabled)')?.focus();

    function click(event) {
      const control = event.target.closest('[data-reg-action]');
      if (!control || control.disabled) return dismissMenu();
      const action = control.dataset.regAction;
      const key = registryPaths[Number(control.dataset.svpKey)];
      const source = context?.focus || (menu ? 'menu-' + menu : control.dataset.regFocus);
      if (!['menu', 'find', 'next'].includes(action)) searchStatus = '';
      switch (action) {
        case 'menu':
          if (menu === control.dataset.regMenu) {
            dismissMenu(true);
          } else {
            menu = control.dataset.regMenu;
            context = null;
            render();
            focusMenu();
          }
          break;
        case 'key':
          if (key !== path || selected !== null || menu) setPath(key);
          if (event.detail > 1) toggle(key);
          break;
        case 'toggle':
          if (menu) { menu = ''; context = null; }
          toggle(key);
          break;
        case 'parent':
          setPath(parentKey(path), null, 'address');
          break;
        case 'value':
          if (control.dataset.svpValue !== selected || menu) {
            selected = control.dataset.svpValue;
            menu = '';
            context = null;
            render();
          }
          if (event.detail > 1) showDialog('inspect', 'value-' + selected);
          break;
        case 'inspect':
          if (selected !== null) showDialog('inspect', source);
          break;
        case 'find':
          showDialog('find', source);
          break;
        case 'next':
          findNext(false);
          break;
        case 'about':
          showDialog('about', source);
          break;
        case 'dismiss':
          dialog = '';
          render(returnFocus);
          break;
        case 'address':
          session.registryAddressVisible = !session.registryAddressVisible;
          dismissMenu(true);
          break;
        case 'status':
          session.registryStatusVisible = !session.registryStatusVisible;
          dismissMenu(true);
          break;
        case 'refresh':
          dismissMenu(true);
          break;
        case 'favorite':
          if (!path) break;
          if (session.registryFavorites.has(path)) session.registryFavorites.delete(path);
          else session.registryFavorites.add(path);
          dismissMenu(true);
          break;
        case 'jump':
          setPath(key, null, 'key-' + registryPaths.indexOf(key));
          break;
        case 'exit':
          api.close?.();
          break;
      }
    }

    function showContext(event) {
      const target = event.target.closest('[data-reg-action="key"], [data-svp-value-row]');
      if (!target || dialog) return;
      event.preventDefault();
      event.stopPropagation();
      const isValue = target.matches('tr');
      if (isValue) selected = target.dataset.svpValueRow;
      else {
        path = session.registryPath = registryPaths[Number(target.dataset.svpKey)];
        address = displayPath(path);
        invalidAddress = false;
        selected = null;
      }
      const panelRect = panel.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      context = {
        x: (event.clientX || targetRect.left + 14) - panelRect.left,
        y: (event.clientY || targetRect.bottom) - panelRect.top,
        isValue,
        focus: isValue ? 'value-' + selected : target.dataset.regFocus
      };
      menu = 'context';
      searchStatus = '';
      render();
      focusMenu();
    }

    function input(event) {
      const field = event.target;
      if (field.hasAttribute('data-svp-path')) {
        address = field.value;
        invalidAddress = false;
        field.setAttribute('aria-invalid', 'false');
        panel.querySelector('[role="alert"]')?.remove();
      } else if (field.hasAttribute('data-reg-term')) {
        term = field.value;
      }
    }

    function submit(event) {
      event.preventDefault();
      if (event.target.hasAttribute('data-reg-find')) {
        findNext(true);
        return;
      }
      const typed = address.trim().replace(/^\\+|\\+$/g, '');
      const relative = typed.replace(/^(?:Computer|计算机|컴퓨터)(?:\\|$)/i, '');
      const [root, ...parts] = relative.toUpperCase().split('\\');
      const normalized = [registryHives[root] || root, ...parts].join('\\');
      const match = registryPaths.find(key => key.toUpperCase() === normalized);
      searchStatus = '';
      if (match !== undefined && typed) setPath(match);
      else {
        invalidAddress = true;
        render('address');
      }
    }

    function keydown(event) {
      const consume = () => { event.preventDefault(); event.stopPropagation(); };
      const active = event.target;
      const { key } = event;
      if (dialog) {
        if (key === 'Escape') {
          consume();
          dialog = '';
          render(returnFocus);
        } else if (key === 'Tab') {
          const elements = [...panel.querySelectorAll('.svp-dialog :is(button, input):not(:disabled)')];
          if (event.shiftKey && active === elements[0]) {
            consume();
            elements.at(-1)?.focus();
          } else if (!event.shiftKey && active === elements.at(-1)) {
            consume();
            elements[0]?.focus();
          }
        }
        return;
      }
      if (menu && key === 'Escape') {
        consume();
        dismissMenu(true);
      } else if (menu && active.closest('.svp-reg-menu') && ['ArrowUp', 'ArrowDown', 'Home', 'End', 'Tab'].includes(key)) {
        consume();
        const items = [...panel.querySelectorAll('.svp-reg-menu button:not(:disabled)')];
        const index = items.indexOf(active);
        if (key === 'Tab') dismissMenu(true);
        else if (key === 'Home') items[0]?.focus();
        else if (key === 'End') items.at(-1)?.focus();
        else items[(index + (key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
      } else if (((event.ctrlKey || event.metaKey) && !event.altKey && key.toLowerCase() === 'f') || key === 'F3') {
        consume();
        if (key === 'F3') findNext(false);
        else showDialog('find', active.dataset.regFocus || 'menu-edit');
      } else if (key === 'F5') {
        consume();
        if (menu) dismissMenu(true);
        else render();
      } else if (active.matches('[data-svp-value]') && key === 'Enter') {
        consume();
        selected = active.dataset.svpValue;
        showDialog('inspect', active.dataset.regFocus);
      } else if (active.matches('[data-reg-action="key"]')) {
        moveTreeFocus(event, consume);
      }
    }

    function moveTreeFocus(event, consume) {
      const active = event.target;
      const path = registryPaths[Number(active.dataset.svpKey)];
      const children = childrenOf.get(path);
      const visible = [...panel.querySelectorAll('[data-reg-action="key"]')];
      const index = visible.indexOf(active);
      let next;
      switch (event.key) {
        case 'ArrowUp':
          next = visible[index - 1]?.dataset.regFocus;
          break;
        case 'ArrowDown':
          next = visible[index + 1]?.dataset.regFocus;
          break;
        case 'ArrowLeft':
          if (children.length && expanded.has(path)) { consume(); toggle(path); return; }
          if (path) next = 'key-' + registryPaths.indexOf(parentKey(path));
          break;
        case 'ArrowRight':
          if (children.length && !expanded.has(path)) { consume(); toggle(path); return; }
          if (children.length) next = 'key-' + registryPaths.indexOf(children[0]);
          break;
      }
      if (next) {
        consume();
        searchStatus = '';
        setPath(registryPaths[Number(next.slice(4))], null, next);
      }
    }

    const outside = event => { if (menu && !panel.contains(event.target)) dismissMenu(); };
    const listeners = { click, contextmenu: showContext, input, submit, keydown };
    for (const [type, listener] of Object.entries(listeners)) panel.addEventListener(type, listener);
    doc.addEventListener('pointerdown', outside);
    render();
    return () => {
      session.views.delete(model);
      doc.removeEventListener('pointerdown', outside);
      for (const [type, listener] of Object.entries(listeners)) panel.removeEventListener(type, listener);
    };
  }

  function mount(id, body, api) {
    if (id === 'registry') return mountRegistry(body, api);
    const renderers = { control: controlView, features: featuresView, devices: devicesView, devmgr: managerView };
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
    const controlHistory = [{ layout: session.controlLayout, detail: null }];
    let controlPosition = 0;
    let featureFilter = 'all';
    const pending = new Map();
    let discovering = false;
    const requestedDevice = api.options?.deviceId;
    let selectedDevice = hardware.some(([deviceId]) => deviceId === requestedDevice) ? requestedDevice : 'adapter';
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
        <div class="svp-session" title="${escape(t('session'))}"><i></i>${escape(t('session'))}</div>
      </header>`;
    }

    const controlText = key => localize(controlCopy[key]);
    const controlLabel = row => localize(row[2]);
    const controlGlyph = key => {
      const paths = controlIcons[key];
      if (key === 'search') return `<span class="svp-icon" aria-hidden="true">${searchIcon}</span>`;
      return paths ? `<span class="svp-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${paths}</svg></span>` : icon(key);
    };
    const controlNav = (action, symbol, label, attrs = '') =>
      `<button type="button" class="svp-control-nav-btn" data-svp-action="${action}" title="${escape(label)}" aria-label="${escape(label)}" ${attrs}>${symbol}</button>`;

    function controlView() {
      const current = controlHistory[controlPosition];
      const crumb = current.detail ? controlLabel(controlById.get(current.detail)) :
        current.layout === 'grouped' ? '' : controlText('allItems');
      const isHome = !current.detail && current.layout === 'grouped';
      const sizes = [['grouped', 'category'], ['flat', 'large'], ['small', 'small']];
      return `<div class="svp-control-toolbar">
          <div class="svp-control-nav" role="group" aria-label="${escape(t('control'))}">
            ${controlNav('control-back', '←', controlText('back'), controlPosition === 0 ? 'disabled' : '')}
            ${controlNav('control-forward', '→', controlText('forward'), controlPosition === controlHistory.length - 1 ? 'disabled' : '')}
            ${controlNav('control-up', '↑', controlText('up'), isHome ? 'disabled' : '')}
          </div>
          <div class="svp-control-crumbs" role="group" aria-label="${escape(controlText('controlPath'))}">
            ${icon('control')}<button type="button" data-svp-action="control-home">${escape(t('control'))}</button>
            ${crumb ? `<span aria-hidden="true">›</span><span class="svp-control-crumb-current">${escape(crumb)}</span>` : ''}
            ${controlNav('control-refresh', '↻', controlText('refresh'))}
          </div>
          <form class="svp-control-search">
            <label class="svp-search">${searchIcon}<input type="search" data-svp-search aria-label="${escape(controlText('searchControl'))}"
              placeholder="${escape(controlText('searchControl'))}" value="${escape(query)}" autocomplete="off" spellcheck="false"></label>
          </form>
        </div>
        <div class="svp-control-body">
          <div class="svp-control-top">
            <h1>${escape(controlText('adjust'))}</h1>
            <div class="svp-control-layout" role="group" aria-label="${escape(controlText('viewBy'))}">
              <span>${escape(controlText('viewBy'))}</span>
              ${sizes.map(([layout, name]) => actionButton('control-layout', controlText(name), `data-svp-layout="${layout}" aria-pressed="${!current.detail && current.layout === layout}"`)).join('')}
            </div>
          </div>
          <div class="svp-control-results" data-svp-results data-layout="${current.layout}">${controlItems()}</div>
        </div>`;
    }

    function controlItems() {
      const current = controlHistory[controlPosition];
      if (current.detail) return controlDetail(current.detail);
      const item = row => {
        const [key, group, , art, app] = row;
        const title = controlLabel(row);
        const descriptor = app && descriptions[app] ? desc(app) : controlText(group);
        const attrs = app ? `data-svp-open="${app}" data-svp-control-link="${key}"` :
          `data-svp-action="control-detail" data-svp-control-link="${key}"`;
        return `<button class="svp-card" type="button" ${attrs} title="${escape(descriptor)}">
          ${controlGlyph(art)}<span><b>${escape(title)}</b><small>${escape(descriptor)}</small></span></button>`;
      };
      const matching = controlRows.filter(row => {
        const [key, group, , , app] = row;
        const names = [key, controlLabel(row), controlText(group)];
        if (app && labels[app]) names.push(t(app));
        // Settings destinations have distinct names. Avoid making every entry
        // a hit for "Settings" or for another destination's description.
        if (app && app !== 'settings' && descriptions[app]) names.push(desc(app));
        return matches(...names);
      });
      if (!matching.length) return empty(t('noMatches'));
      const grid = rows => `<div class="svp-grid">${rows.map(item).join('')}</div>`;
      const section = (group, rows) => rows.length ?
        `<section class="svp-control-category" data-svp-category="${group}"><h2>${escape(controlText(group))}</h2>${grid(rows)}</section>` : '';
      if (current.layout !== 'grouped') {
        const general = matching.filter(row => row[1] !== 'web');
        const extras = matching.filter(row => row[1] === 'web');
        return (general.length ? grid(general) : '') + section('web', extras);
      }
      return controlSections.map(group => section(group, matching.filter(row => row[1] === group))).join('');
    }

    function controlDetail(key) {
      const row = controlById.get(key);
      const [note, links] = controlDetails[key] || [controlCopy.fontsHint, []];
      const nameFor = app => api.name?.(app) || (labels[app] ? t(app) : app);
      let example = '';
      if (key === 'fonts') {
        example = `<label class="svp-control-font-picker">${escape(controlText('chooseFont'))}
          <select data-svp-font><option value="proportional">Segoe UI</option><option value="serif">Georgia</option>
          <option value="mono">Consolas</option></select></label>
          <p class="svp-control-font-sample" data-svp-sample="proportional">${escape(controlText('fontSample'))}</p>`;
      } else if (key === 'clock') {
        const time = new Intl.DateTimeFormat(api.lang || 'en', { dateStyle: 'full', timeStyle: 'medium' }).format(new Date());
        example = `<p class="svp-control-clock">${escape(time)}</p>`;
      }
      return `<section class="svp-control-detail">
        <h2 tabindex="-1">${controlGlyph(row[3])}<span>${escape(controlLabel(row))}</span></h2>
        <p>${escape(localize(note))}</p>${example}
        ${links.length ? `<div class="svp-control-detail-actions">${links.map(([app, options], index) =>
          `<button type="button" class="svp-btn" data-svp-open="${app}" data-svp-control-detail-link="${index}">${escape(options?.section ? controlText('openSettings') : nameFor(app))}</button>`
        ).join('')}</div>` : ''}
      </section>`;
    }

    function navigateControl(layout, detail = null) {
      const current = controlHistory[controlPosition];
      if (current.layout !== layout || current.detail !== detail) {
        controlHistory.splice(controlPosition + 1);
        controlHistory.push({ layout, detail });
        controlPosition++;
      }
      if (detail) query = '';
      session.controlLayout = layout;
      render();
    }

    function moveControl(offset) {
      const next = controlPosition + offset;
      if (!controlHistory[next]) return;
      controlPosition = next;
      session.controlLayout = controlHistory[next].layout;
      query = '';
      render();
    }

    function controlOptions(link) {
      if (link.hasAttribute('data-svp-control-detail-link')) {
        const current = controlHistory[controlPosition];
        return controlDetails[current.detail]?.[1][Number(link.dataset.svpControlDetailLink)]?.[1] || {};
      }
      return controlById.get(link.dataset.svpControlLink)?.[5] || {};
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

    function render() {
      const priorScroll = panel.querySelector('.svp-control-body')?.scrollTop || 0;
      for (const [key, checked] of pending) {
        if (checked === session.features.has(key)) pending.delete(key);
      }
      const active = body.ownerDocument.activeElement;
      const focusGroup = ['svpSearch', 'svpAction', 'svpOpen', 'svpFeature', 'svpDevice', 'svpFilter', 'svpLayout', 'svpControlLink', 'svpControlDetailLink'];
      const focusState = panel.contains(active) ? focusGroup
        .filter(key => Object.hasOwn(active.dataset, key))
        .map(key => [key, active.dataset[key]]) : [];
      const selection = active?.type === 'text' || active?.type === 'search' ? [active.selectionStart, active.selectionEnd] : null;
      panel.innerHTML = id === 'control' ? controlView() :
        `${heading()}<div class="svp-content">${renderers[id]()}</div>
        <footer class="svp-back"><button type="button" data-svp-open="control">‹  ${escape(t('back'))}</button></footer>`;
      if (id === 'control') panel.querySelector('.svp-control-body').scrollTop = priorScroll;
      if (focusState.length) {
        const controls = [...panel.querySelectorAll('input,button,select')].filter(element => !element.disabled);
        let candidate = controls.find(element => focusState.every(([key, value]) => element.dataset[key] === value));
        if (!candidate && active.dataset.svpDevice && active.dataset.svpAction) {
          candidate = controls.find(element => element.dataset.svpDevice === active.dataset.svpDevice && element.dataset.svpAction);
        } else if (!candidate && id === 'features') {
          candidate = panel.querySelector('[data-svp-search]');
        } else if (!candidate && id === 'control') {
          candidate = panel.querySelector('.svp-control-detail h2') || panel.querySelector('[data-svp-search]');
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
        const options = id === 'control' ? controlOptions(appLink) :
          appLink.dataset.svpDevice ? { deviceId: appLink.dataset.svpDevice } : {};
        api.open?.(appLink.dataset.svpOpen, options);
        return;
      }
      const control = event.target.closest('[data-svp-action]');
      if (!control || control.disabled) return;
      const { svpAction: action, svpDevice: device } = control.dataset;
      switch (action) {
        case 'control-layout':
          navigateControl(control.dataset.svpLayout);
          break;
        case 'control-home':
          query = '';
          navigateControl('grouped');
          break;
        case 'control-back':
        case 'control-forward':
          moveControl(action === 'control-back' ? -1 : 1);
          break;
        case 'control-up': {
          const current = controlHistory[controlPosition];
          navigateControl(current.detail ? current.layout : 'grouped');
          break;
        }
        case 'control-refresh':
          render();
          break;
        case 'control-detail':
          navigateControl(session.controlLayout, control.dataset.svpControlLink);
          panel.querySelector('.svp-control-body').scrollTop = 0;
          break;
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
      }
    }

    function onInput(event) {
      if (event.target.hasAttribute('data-svp-search')) {
        query = event.target.value;
        if (id === 'control' && controlHistory[controlPosition].detail) navigateControl(session.controlLayout);
        else updateResults();
      }
    }

    function controlSubmit(event) {
      if (!event.target.matches('.svp-control-search')) return;
      event.preventDefault();
      const buttons = panel.querySelectorAll('[data-svp-results] button.svp-card');
      if (query.trim() && buttons.length === 1) buttons[0].click();
    }

    function onChange(event) {
      const input = event.target;
      const key = input.dataset.svpFeature;
      if (input.hasAttribute('data-svp-font')) {
        panel.querySelector('.svp-control-font-sample').dataset.svpSample = input.value;
      } else if (key) {
        if (input.checked === session.features.has(key)) pending.delete(key);
        else pending.set(key, input.checked);
        panel.querySelector('[data-svp-feature-footer]').innerHTML = featureFooter();
      } else if (input.hasAttribute('data-svp-filter')) {
        featureFilter = input.value;
        updateResults();
      }
    }

    panel.addEventListener('click', onClick);
    panel.addEventListener('input', onInput);
    panel.addEventListener('change', onChange);
    if (id === 'control') panel.addEventListener('submit', controlSubmit);
    render();
    return function dispose() {
      session.views.delete(model);
      panel.removeEventListener('click', onClick);
      panel.removeEventListener('input', onInput);
      panel.removeEventListener('change', onChange);
      panel.removeEventListener('submit', controlSubmit);
    };
  }

  window.SV09Panel = { mount, sync };
}());
