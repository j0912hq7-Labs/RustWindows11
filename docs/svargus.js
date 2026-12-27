/* Argus browser replica. All process and hardware data belongs to the SV09 demo. */
(() => {
  'use strict';

  const apps = window.RustWinApps;
  if (!apps) return;
  const renderBase = apps.renderApp;
  const tickBase = apps.tickArgus;
  const sessions = new WeakMap();
  const views = new WeakMap();
  const locales = ['zh-CN', 'en', 'ko'];
  const ui = (zh, en, ko) => [zh, en, ko];
  const labels = {
    processes: ui('进程', 'Processes', '프로세스'),
    performance: ui('性能', 'Performance', '성능'),
    services: ui('服务', 'Services', '서비스'),
    startup: ui('启动', 'Startup', '시작'),
    connections: ui('连接', 'Connections', '연결'),
    history: ui('历史', 'History', '기록'),
    components: ui('组件', 'Components', '구성 요소'),
    settings: ui('设置', 'Settings', '설정'),
    about: ui('关于', 'About', '정보'),
    search: ui('搜索名称、PID、路径或服务', 'Search name, PID, path or service', '이름, PID, 경로 또는 서비스 검색'),
    searchStartup: ui('搜索名称、发布者或命令', 'Search name, publisher or command', '이름, 게시자 또는 명령 검색'),
    count: ui('进程', 'processes', '개 프로세스'),
    configuration: ui('SV09 虚拟机配置', 'SV09 VM configuration', 'SV09 가상 머신 구성'),
    configNote: ui('配置来自 SV09 虚拟机实录', 'Configuration from the SV09 VM recording', 'SV09 가상 머신 영상의 구성'),
    cpu: ui('处理器', 'Processor', '프로세서'),
    mem: ui('内存', 'Memory', '메모리'),
    disk: ui('存储', 'Storage', '저장소'),
    net: ui('以太网', 'Ethernet', '이더넷'),
    cores: ui('4 核 · 4 线程 · 基准 3.69 GHz', '4 cores · 4 threads · 3.69 GHz base', '4코어 · 4스레드 · 기본 3.69 GHz'),
    slots: ui('1 / 1 插槽 · DIMM', '1 / 1 slots · DIMM', '1 / 1 슬롯 · DIMM'),
    noResults: ui('没有匹配项目', 'No matching items', '일치하는 항목 없음'),
    list: ui('紧凑列表', 'Compact list', '간결한 목록'),
    details: ui('详细信息', 'Details', '세부 정보'),
    overview: ui('概览', 'Overview', '개요'),
    usage: ui('利用率', 'Utilization', '사용률'),
    kernel: ui('内核时间', 'Kernel time', '커널 시간'),
    speed: ui('速度', 'Speed', '속도'),
    capacity: ui('容量', 'Capacity', '용량'),
    used: ui('已用', 'In use', '사용 중'),
    available: ui('可用', 'Available', '사용 가능'),
    receive: ui('接收', 'Receive', '수신'),
    send: ui('发送', 'Send', '송신'),
    host: ui('主机接口', 'Adapter', '어댑터'),
    unitTime: ui('秒', 's', '초'),
    run: ui('正在运行', 'Running', '실행 중'),
    state: ui('状态', 'Status', '상태'),
    publisher: ui('发布者', 'Publisher', '게시자'),
    command: ui('命令', 'Command', '명령'),
    location: ui('位置', 'Location', '위치'),
    reg: ui('注册表 · 当前用户', 'Registry · Current user', '레지스트리 · 현재 사용자'),
    pkg: ui('应用包 · 当前用户', 'App package · Current user', '앱 패키지 · 현재 사용자'),
    enabledCount: ui('已启用 {n} / {total} 项', '{n} of {total} enabled', '{total}개 중 {n}개 사용'),
    refresh: ui('刷新间隔', 'Refresh interval', '새로 고침 간격'),
    pause: ui('暂停采样', 'Pause sampling', '샘플링 일시 정지'),
    resume: ui('恢复采样', 'Resume sampling', '샘플링 재개'),
    paused: ui('已暂停', 'Paused', '일시 정지됨'),
    sampling: ui('每 {n} 秒刷新', 'Refresh every {n}s', '{n}초마다 새로 고침'),
    simulated: ui('网页模拟', 'Browser simulation', '브라우저 시뮬레이션'),
    privacy: ui('进程、采样与启动项均为本页的演示数据。', 'Processes, samples and startup changes are simulated in this page.', '프로세스, 샘플, 시작 항목은 이 페이지에서 시뮬레이션됩니다.'),
    events: ui('会话事件', 'Session events', '세션 이벤트'),
    session: ui('演示已启动', 'Demo opened', '시연 시작'),
    ending: ui('Explorer 已结束，等待外壳恢复', 'Explorer ended, waiting for shell recovery', 'Explorer 종료, 셸 복구 대기 중'),
    recovered: ui('Explorer 已恢复', 'Explorer recovered', 'Explorer 복구 완료'),
    startupChanged: ui('已更改模拟启动项', 'Demo startup entry changed', '모의 시작 항목 변경'),
    source: ui('查看 Argus 源码', 'Argus source', 'Argus 소스'),
    footage: ui('查看 SV09 实录', 'SV09 recording', 'SV09 실제 영상'),
    netEmpty: ui('此演示没有活动连接记录。', 'There are no active connection records in this simulation.', '이 시뮬레이션에 활성 연결 기록이 없습니다.')
  };

  const rootUrl = 'https://j0912hq7-labs.github.io/RustWindows11/';
  const sourceUrl = 'https://github.com/j0912hq7-Labs/RustWindows11/tree/main/source/Argus/argus-26100';
  const tabKeys = ['processes', 'performance', 'services', 'startup', 'connections', 'history', 'components', 'settings', 'about'];
  const metricKeys = ['cpu', 'mem', 'disk', 'net'];
  const colors = { cpu: '#74cfff', mem: '#bba8f6', disk: '#e2ba79', net: '#e49dbb' };
  const hardware = {
    cpu: 'QEMU Virtual CPU version 2.5+',
    mem: '4 GB',
    disk: 'QEMU NVMe Ctrl',
    net: 'Intel(R) 82574L Gigabit Network Connection'
  };
  const shortProcessNames = {
    taskmgr: ui('任务管理器 (Argus)', 'Task Manager (Argus)', '작업 관리자 (Argus)'),
    dwm: ui('桌面窗口管理器', 'Desktop Window Manager', '바탕 화면 창 관리자'),
    explorer: ui('文件资源管理器', 'File Explorer', '파일 탐색기'),
    system: ui('System', 'System', 'System'),
    services: ui('服务和控制器应用', 'Services and Controller App', '서비스 및 컨트롤러 앱'),
    ctfmon: ui('CTF 加载程序', 'CTF Loader', 'CTF 로더'),
    shellruntime: ui('ShellAppRuntime', 'ShellAppRuntime', 'ShellAppRuntime'),
    textinput: ui('Windows 输入体验', 'Windows Input Experience', 'Windows 입력 환경'),
    svchost: ui('服务主机 · State Repository Service', 'Service Host · State Repository Service', '서비스 호스트 · State Repository Service'),
    csrss: ui('Client Server Runtime Process', 'Client Server Runtime Process', 'Client Server Runtime Process'),
    rex: ui('REX 扩展宿主', 'REX Extension Host', 'REX 확장 호스트'),
    winlogon: ui('Windows 登录应用', 'Windows Logon Application', 'Windows 로그온 응용 프로그램')
  };

  const recordedOrder = Object.keys(shortProcessNames);
  const recordedProcesses = [
    { id: 'system', exe: 'System', pid: 4, cpu: 0.6, mem: 1, kernel: true },
    { id: 'services', exe: 'services.exe', pid: 652, cpu: 0.1, mem: 14 },
    { id: 'ctfmon', exe: 'ctfmon.exe', pid: 3604, cpu: 0.3, mem: 22 },
    { id: 'textinput', exe: 'TextInputHost.exe', pid: 4436, cpu: 0.4, mem: 59 },
    { id: 'csrss', exe: 'csrss.exe', pid: 536, cpu: 0.1, mem: 9 }
  ];
  const recordedStartup = [
    { id: 'notepad3', name: 'Notepad3', publisher: 'Rizonesoft', location: 'reg', command: 'Notepad3.exe', enabled: true },
    { id: 'xbox', name: 'Xbox', publisher: 'Microsoft Corporation', location: 'pkg', command: 'XboxPcApp.exe', enabled: false },
    { id: 'terminal', name: ui('终端', 'Terminal', '터미널'), publisher: 'Microsoft Corporation', location: 'pkg', command: 'WindowsTerminal.exe', enabled: false }
  ];
  const services = [
    ['StateRepository', 'State Repository Service', 'svchost.exe'],
    ['EventLog', 'Windows Event Log', 'svchost.exe'],
    ['RpcSs', 'Remote Procedure Call (RPC)', 'svchost.exe']
  ];
  const components = [
    ['Argus', 'Taskmgr.exe', '47.57 MB'],
    ['Arke', 'explorer.exe', '53.96 MB'],
    ['REX Extension Host', 'rex-ext-host.exe', '584 KB'],
    ['ShellAppRuntime', 'ShellAppRuntime.exe', '1.75 MiB']
  ];

  const shapes = {
    search: '<circle cx="10.8" cy="10.8" r="5.5"/><path d="m15 15 4 4"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="1.8"/><path d="M9 20h6m-3-4v4"/>',
    panel: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M14 4v16"/>',
    list: '<path d="M5 7h14M5 12h14M5 17h14"/>',
    details: '<path d="M10 7h9m-9 5h9m-9 5h9M5 7h1m-1 5h1m-1 5h1"/>',
    cpu: '<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M9 3v4m6-4v4m-6 10v4m6-4v4M3 9h4m-4 6h4m10-6h4m-4 6h4"/><rect x="10" y="10" width="4" height="4" rx=".5"/>',
    mem: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 10v3m3-3v3m4-3v3m3-3v3M7 17v2m5-2v2m5-2v2"/>',
    disk: '<path d="m6 5-3 8v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-5l-3-8Z M3 13h18m-5 3h2"/>',
    net: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4m-6 4v-4h12v4"/>',
    app: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 9h16m-12 4h7m-7 3h4"/>',
    argus: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 8h1m6 0h1m-8 4h1m3 0h1m2 0h1m-8 4h1m3 0h1m2 0h1"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    pause: '<path d="M9 6v12m6-12v12"/>',
    play: '<path d="m9 6 9 6-9 6z"/>'
  };

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + shapes[name] + '</svg>';

  function makeCopy(api) {
    const appCopy = api.t();
    const index = Math.max(0, locales.findIndex(locale => window.RustWinI18n?.get(locale) === appCopy));
    return {
      index,
      locale: locales[index],
      text: key => labels[key]?.[index] || key,
      old: appCopy.apps.argus
    };
  }

  function getSession(st) {
    let session = sessions.get(st);
    if (session) return session;
    session = {
      metric: 'cpu',
      perfDetails: false,
      processDetails: false,
      showConfig: true,
      paused: false,
      interval: 1,
      nextSample: 0,
      samples: 0,
      startupQuery: '',
      serviceQuery: '',
      sort: { key: 'recorded', ascending: true },
      extraProcesses: recordedProcesses.map(item => ({ ...item })),
      startup: recordedStartup.map(item => ({ ...item })),
      history: {
        cpu: st.history.cpu.map((n, i) => i < 12 ? 6 + n * 0.4 : n),
        mem: Array.from({ length: 32 }, (_, i) => 20 + Math.sin(i * .3) * 2),
        disk: Array.from({ length: 32 }, (_, i) => 2 + Math.pow(Math.sin(i * 0.75), 4) * 13),
        net: Array.from({ length: 32 }, () => 0)
      },
      events: [{ time: new Date(), key: 'session' }],
      status: 'running'
    };
    sessions.set(st, session);
    return session;
  }

  function rowName(process, copy) {
    return shortProcessNames[process.id]?.[copy.index] || process.exe;
  }

  function processPath(process) {
    if (process.kernel) return '';
    if (process.id === 'explorer') return 'C:\\Windows\\explorer.exe';
    return 'C:\\Windows\\System32\\' + process.exe;
  }

  function getRows(st, session, copy, currentStatus) {
    const query = st.query.trim().toLowerCase();
    let records = [...st.processes, ...session.extraProcesses];
    if (currentStatus === 'recovering') records = records.filter(p => p.id !== 'explorer');
    const rows = records.filter(item => [rowName(item, copy), item.exe, item.pid, processPath(item), item.zh, item.en, item.id === 'svchost' ? services[0][0] : '']
      .some(field => String(field ?? '').toLowerCase().includes(query)));
    const { key, ascending } = session.sort;
    const order = (a, b) => {
      if (key === 'recorded') return recordedOrder.indexOf(a.id) - recordedOrder.indexOf(b.id);
      if (key === 'name') return rowName(a, copy).localeCompare(rowName(b, copy), copy.locale);
      return a[key] - b[key];
    };
    return rows.sort((a, b) => (ascending ? 1 : -1) * order(a, b));
  }

  function metricName(key, copy) {
    if (key === 'cpu') return 'CPU';
    if (key === 'disk') return copy.index === 0 ? '磁盘 0 (C:)' : copy.index === 2 ? '디스크 0 (C:)' : 'Disk 0 (C:)';
    return copy.text(key);
  }

  function metricSummary(key, value, copy) {
    const percent = Math.round(value) + '%';
    if (key === 'cpu') return percent + ' · 3.69 GHz';
    if (key === 'mem') return (4 * value / 100).toFixed(1) + ' / 4.0 GB (' + percent + ')';
    if (key === 'disk') return 'SSD (NVMe) · ' + percent;
    return copy.text('receive') + ' ' + Math.round(value * 10) + ' KB/s';
  }

  const currentValue = (session, key) => session.history[key].at(-1);

  function statusChanged(session, api) {
    const current = api.getShellStatus();
    if (current === session.status) return;
    session.status = current;
    record(session, current === 'recovering' ? 'ending' : 'recovered');
  }

  function record(session, key, detail = '') {
    session.events.unshift({ time: new Date(), key, detail });
    if (session.events.length > 30) session.events.pop();
  }

  function configHtml(copy) {
    const { text: tr } = copy;
    const notes = { cpu: tr('cores'), mem: tr('slots'), disk: '120 GB · SSD (NVMe) · C:', net: '1 Gbps' };
    return '<aside class="sva-config" aria-label="' + esc(tr('configuration')) + '">'
      + '<h3>' + icon('monitor') + esc(tr('configuration')) + '</h3><p>' + esc(tr('configNote')) + '</p>'
      + '<dl>' + metricKeys.map(key => '<div class="sva-config-item" data-metric="' + key + '">'
        + '<span class="sva-device-icon">' + icon(key) + '</span><div><dt>' + esc(tr(key)) + '</dt>'
        + '<dd>' + esc(hardware[key]) + '</dd><small>' + esc(notes[key]) + '</small></div></div>').join('')
      + '</dl></aside>';
  }

  function sortableHeaders(view, rows) {
    const { tr, copy, session } = view;
    const old = copy.old.cols;
    const values = session.processDetails ? [['name', old.name], ['pid', old.pid], ['cpu', old.cpu], ['mem', old.mem]] : [['name', old.name]];
    return '<caption>' + rows.length + ' ' + esc(tr('count')) + '</caption><thead><tr>'
      + values.map(([key, title]) => '<th scope="col" aria-sort="' + (key === session.sort.key ? (session.sort.ascending ? 'ascending' : 'descending') : 'none') + '">'
        + '<button type="button" data-sva-sort="' + key + '">' + esc(title) + '</button></th>').join('') + '</tr></thead>';
  }

  function renderProcesses(view, keepFocus = false) {
    const table = view.root.querySelector('.sva-process-table');
    if (!table) return;
    const { st, session, copy, api, tr } = view;
    const rows = getRows(st, session, copy, api.getShellStatus());
    const active = document.activeElement;
    const activePid = active?.closest?.('[data-sva-pid]')?.dataset.svaPid;
    const activeSort = active?.dataset.svaSort;
    if (api.getShellStatus() !== 'recovering' && !rows.some(p => p.pid === st.selectedPid)) {
      st.selectedPid = rows[0]?.pid ?? null;
    }
    table.innerHTML = sortableHeaders(view, rows) + '<tbody>'
      + rows.map(p => {
        const selected = p.pid === st.selectedPid;
        const emblem = p.id === 'explorer' ? 'folder' : p.id === 'taskmgr' ? 'argus' : p.kernel ? 'cpu' : 'app';
        const name = rowName(p, copy);
        return '<tr aria-selected="' + selected + '" class="' + (selected ? 'is-selected' : '') + '">'
          + '<td><button type="button" class="sva-process-name" data-sva-pid="' + p.pid + '" aria-pressed="' + selected + '" title="' + esc(processPath(p) || name) + '">'
          + '<span data-emblem="' + emblem + '">' + icon(emblem) + '</span><b>' + esc(name) + '</b>'
          + (name === p.exe ? '' : '<code>' + esc(p.exe) + '</code>') + '</button></td>'
          + (session.processDetails ? '<td>' + p.pid + '</td><td data-sva-cpu="' + p.pid + '">' + p.cpu.toFixed(1) + '%</td><td>' + p.mem + ' MB</td>' : '') + '</tr>';
      }).join('')
      + (rows.length ? '' : '<tr><td class="sva-empty" colspan="' + (session.processDetails ? 4 : 1) + '">' + esc(tr('noResults')) + '</td></tr>')
      + '</tbody>';
    const end = view.root.querySelector('[data-sva="end"]');
    end.disabled = api.getShellStatus() === 'recovering' || !rows.some(p => p.pid === st.selectedPid && p.killable);
    if (keepFocus) {
      if (activePid) table.querySelector('[data-sva-pid="' + activePid + '"]')?.focus({ preventScroll: true });
      else if (activeSort) table.querySelector('[data-sva-sort="' + activeSort + '"]')?.focus({ preventScroll: true });
    }
  }

  function processHtml(view) {
    return '<div class="sva-process-grid' + (view.session.showConfig ? '' : ' sva-config-off') + '">'
      + '<div class="sva-table-wrap"><table class="sva-table sva-process-table" aria-label="' + esc(view.tr('processes')) + '"></table></div>'
      + (view.session.showConfig ? configHtml(view.copy) : '') + '</div>';
  }

  function startupName(item, copy) {
    return Array.isArray(item.name) ? item.name[copy.index] : item.name;
  }

  function startupHtml(view) {
    const { session, tr, copy } = view;
    const query = session.startupQuery.trim().toLowerCase();
    const items = session.startup.filter(p => [startupName(p, copy), p.publisher, p.command].some(s => s.toLowerCase().includes(query)));
    const count = session.startup.filter(p => p.enabled).length;
    const old = copy.old;
    return '<div class="sva-startup"><div class="sva-table-wrap"><table class="sva-table sva-startup-table"><thead><tr>'
      + [old.startupCols.name, tr('publisher'), tr('state'), tr('location'), tr('command')].map(x => '<th scope="col">' + esc(x) + '</th>').join('')
      + '</tr></thead><tbody>' + items.map(p => '<tr><td><span class="sva-entry">' + icon('app') + esc(startupName(p, copy)) + '</span></td>'
        + '<td>' + esc(p.publisher) + '</td><td><button class="sva-switch" type="button" role="switch" aria-label="' + esc(startupName(p, copy)) + '" aria-checked="' + p.enabled
        + '" data-sva-startup="' + p.id + '"><span></span>' + esc(p.enabled ? old.startupEnabled : old.startupDisabled) + '</button></td>'
        + '<td>' + esc(tr(p.location)) + '</td><td><code>' + esc(p.command) + '</code></td></tr>').join('')
      + (items.length ? '' : '<tr><td colspan="5" class="sva-empty">' + esc(tr('noResults')) + '</td></tr>') + '</tbody></table></div>'
      + '<footer class="sva-startup-count">' + esc(tr('enabledCount').replace('{n}', count).replace('{total}', session.startup.length)) + '</footer></div>';
  }

  function tableHtml(headers, rows, empty) {
    return '<div class="sva-table-wrap"><table class="sva-table"><thead><tr>'
      + headers.map(value => '<th scope="col">' + esc(value) + '</th>').join('') + '</tr></thead><tbody>'
      + rows.map(row => '<tr>' + row.map(cell => '<td>' + esc(cell) + '</td>').join('') + '</tr>').join('')
      + (rows.length ? '' : '<tr><td class="sva-empty" colspan="' + headers.length + '">' + esc(empty) + '</td></tr>')
      + '</tbody></table></div>';
  }

  function servicesHtml(view) {
    const { tr, copy, session } = view;
    const query = session.serviceQuery.trim().toLowerCase();
    const rows = services.filter(row => row.some(cell => cell.toLowerCase().includes(query))).map(row => [...row, tr('run')]);
    return tableHtml([copy.old.cols.name, tr('services'), tr('command'), tr('state')], rows, tr('noResults'));
  }

  function miniHtml(key, session, copy) {
    const selected = key === session.metric;
    return '<button class="sva-resource' + (selected ? ' is-current' : '') + '" type="button" data-sva-resource="' + key
      + '" aria-pressed="' + selected + '" data-metric="' + key + '"><span><b>' + esc(metricName(key, copy)) + '</b>'
      + '<small title="' + esc(hardware[key]) + '">' + esc(hardware[key]) + '</small>'
      + '<output data-sva-value="' + key + '">' + esc(metricSummary(key, currentValue(session, key), copy)) + '</output></span>'
      + '<canvas data-sva-chart="' + key + '" aria-hidden="true"></canvas></button>';
  }

  function detailedMetrics(key, view) {
    const { tr, session, st } = view;
    const value = currentValue(session, key);
    if (key === 'cpu') return [
      [tr('usage'), '<output data-sva-large="cpu">' + Math.round(value) + '%</output>'],
      [tr('speed'), '3.69 GHz'],
      [tr('count'), String(st.processes.length + session.extraProcesses.length - (view.api.getShellStatus() === 'recovering' ? 1 : 0))],
      [tr('cpu'), '<small>' + esc(tr('cores')) + '</small>']
    ];
    if (key === 'mem') return [
      [tr('used'), '<output data-sva-large="mem">' + (value * .04).toFixed(1) + ' GB</output>'],
      [tr('available'), '<output data-sva-free>' + ((100 - value) * .04).toFixed(1) + ' GB</output>'],
      [tr('capacity'), '4.0 GB']
    ];
    if (key === 'disk') return [[tr('usage'), '<output data-sva-large="disk">' + Math.round(value) + '%</output>'], [tr('capacity'), '120 GB'], [tr('disk'), 'SSD (NVMe)']];
    return [[tr('receive'), '<output data-sva-large="net">' + Math.round(value * 10) + ' KB/s</output>'], [tr('send'), '0 KB/s'], [tr('speed'), '1 Gbps']];
  }

  function perfHtml(view) {
    const { session, copy, tr } = view;
    const key = session.metric;
    const graphSeconds = 60 * session.interval;
    return '<div class="sva-performance"><div class="sva-resources" role="group" aria-label="' + esc(tr('performance')) + '">'
      + metricKeys.map(k => miniHtml(k, session, copy)).join('') + '</div>'
      + '<div class="sva-chart-panel" data-metric="' + key + '"><header><h3>' + esc(metricName(key, copy)) + '</h3>'
      + '<div class="sva-mode" role="group" aria-label="' + esc(tr('performance')) + '">'
      + '<button type="button" data-sva="perf-overview" aria-pressed="' + !session.perfDetails + '">' + esc(tr('overview')) + '</button>'
      + '<button type="button" data-sva="perf-details" aria-pressed="' + session.perfDetails + '">' + esc(tr('details')) + '</button></div>'
      + '<small>' + esc(hardware[key]) + '</small></header>'
      + '<div class="sva-main-chart"><canvas data-sva-chart="' + key + '" data-large aria-hidden="true"></canvas>'
      + '<span class="sva-chart-tl">' + esc(key === 'net' ? tr('receive') + ' KB/s' : tr('usage') + ' %') + '</span>'
      + '<span class="sva-chart-tr">' + (key === 'net' ? '1,000 KB/s' : '100%') + '</span><span class="sva-chart-bl">'
      + graphSeconds + ' ' + esc(tr('unitTime')) + '</span><span class="sva-chart-br">0</span></div>'
      + '<div class="sva-legend"><span>' + esc(key === 'net' ? tr('receive') : tr('usage')) + '</span>'
      + (session.perfDetails && key === 'cpu' ? '<span class="sva-legend-kernel">' + esc(tr('kernel')) + '</span>' : '') + '</div>'
      + '<dl class="sva-metrics">' + detailedMetrics(key, view).map(([label, value]) => '<div><dt>' + esc(label) + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>'
      + (session.perfDetails ? '<p class="sva-chart-note">' + esc(tr('configNote')) + '</p>' : '') + '</div></div>';
  }

  function moreHtml(view) {
    const { st, session, tr, copy } = view;
    if (st.activeTab === 'services') return servicesHtml(view);
    if (st.activeTab === 'connections') return '<section class="sva-info"><h3>' + icon('net') + esc(tr('host')) + '</h3><p>' + esc(hardware.net)
      + ' · 1 Gbps</p><p class="sva-soft">' + esc(tr('netEmpty')) + '</p></section>';
    if (st.activeTab === 'history') return tableHtml([tr('events'), ''], session.events.map(e => [
      tr(e.key) + (e.detail ? ' · ' + e.detail : ''), e.time.toLocaleTimeString(copy.locale)
    ]), tr('noResults'));
    if (st.activeTab === 'components') return tableHtml([tr('components'), tr('command'), tr('capacity')], components);
    if (st.activeTab === 'settings') return '<section class="sva-info"><h3>' + esc(tr('settings')) + '</h3>'
      + '<label class="sva-interval">' + esc(tr('refresh')) + '<select data-sva-interval>' + [1, 2, 5].map(n => '<option value="' + n + '"'
        + (session.interval === n ? ' selected' : '') + '>' + n + ' ' + esc(tr('unitTime')) + '</option>').join('') + '</select></label>'
      + '<button class="sva-secondary" type="button" data-sva="pause">' + icon(session.paused ? 'play' : 'pause')
      + esc(tr(session.paused ? 'resume' : 'pause')) + '</button><p class="sva-soft">' + esc(tr('privacy')) + '</p></section>';
    return '<section class="sva-info"><h3>' + icon('argus') + 'Argus</h3><p>v0.9.2+r5 · SV09</p><p class="sva-soft">' + esc(tr('privacy')) + '</p>'
      + '<ul><li><a href="' + sourceUrl + '">' + esc(tr('source')) + '</a></li><li><a href="' + rootUrl
      + (copy.index === 1 ? 'en.html' : copy.index === 2 ? 'ko.html' : 'zh.html') + '#gallery">' + esc(tr('footage')) + '</a></li></ul></section>';
  }

  function searchSpec(view) {
    const { st, session, tr } = view;
    if (st.activeTab === 'processes') return [st.query, tr('search')];
    if (st.activeTab === 'services') return [session.serviceQuery, tr('search')];
    if (st.activeTab === 'startup') return [session.startupQuery, tr('searchStartup')];
    return null;
  }

  function headerHtml(view) {
    const { st, session, tr, copy, api } = view;
    const search = searchSpec(view);
    const toolbar = search || st.activeTab === 'processes';
    const actionButton = (id, glyph, title, pressed) => '<button type="button" data-sva="' + id + '" class="sva-tool" aria-label="' + esc(title)
      + '" title="' + esc(title) + '" aria-pressed="' + pressed + '">' + icon(glyph) + '</button>';
    return '<nav class="sva-tabs" role="tablist" aria-label="Argus">'
      + tabKeys.map((tab, index) => '<button class="sva-tab" type="button" role="tab" id="sva-tab-' + tab + '" aria-controls="sva-content" data-sva-tab="' + tab
        + '" aria-selected="' + (st.activeTab === tab) + '" tabindex="' + (st.activeTab === tab ? 0 : -1) + '" title="' + esc(tr(tab) + ' (Ctrl+' + (index + 1) + ')') + '">'
        + esc(tr(tab)) + '</button>').join('') + '</nav>'
      + (toolbar ? '<div class="sva-toolbar">' + (search ? '<label class="sva-search">' + icon('search')
        + '<input type="search" data-sva-search autocomplete="off" value="' + esc(search[0]) + '" aria-label="' + esc(search[1]) + '" placeholder="' + esc(search[1]) + '"><kbd>Ctrl+F</kbd></label>' : '')
        + (st.activeTab === 'processes' ? '<div class="sva-actions">'
          + actionButton('columns', session.processDetails ? 'details' : 'list', tr(session.processDetails ? 'list' : 'details'), session.processDetails)
          + actionButton('config', 'panel', tr('configuration'), session.showConfig)
          + '<button class="sva-end" type="button" data-sva="end">' + esc(api.getShellStatus() === 'recovering' ? copy.old.recoveringHint : copy.old.endTask) + '</button></div>' : '') + '</div>' : '');
  }

  function footerHtml(view) {
    const { session, tr } = view;
    return '<footer class="sva-status"><span class="sva-version">v0.9.2+r5</span><span class="sva-soft">' + esc(tr('simulated'))
      + '</span><span class="sva-live' + (session.paused ? ' is-paused' : '') + '"><i></i>'
      + esc(session.paused ? tr('paused') : tr('sampling').replace('{n}', session.interval)) + '</span>'
      + '<button type="button" class="sva-tool" data-sva="pause" title="' + esc(tr(session.paused ? 'resume' : 'pause')) + '" aria-label="'
      + esc(tr(session.paused ? 'resume' : 'pause')) + '">' + icon(session.paused ? 'play' : 'pause') + '</button></footer>';
  }

  function renderPanel(view) {
    const { st, panel } = view;
    if (st.activeTab === 'processes') panel.innerHTML = processHtml(view);
    else if (st.activeTab === 'performance') panel.innerHTML = perfHtml(view);
    else if (st.activeTab === 'startup') panel.innerHTML = startupHtml(view);
    else panel.innerHTML = moreHtml(view);
    if (st.activeTab === 'processes') renderProcesses(view);
    if (st.activeTab === 'performance') refreshCharts(view);
  }

  function renderArgus(container, api) {
    const st = api.state.argus;
    const session = getSession(st);
    const copy = makeCopy(api);
    if (!tabKeys.includes(st.activeTab)) st.activeTab = 'processes';
    const focusTab = document.activeElement?.closest?.('.sva-tab')?.dataset.svaTab;
    statusChanged(session, api);
    const view = { container, api, st, session, copy, tr: copy.text };
    container.innerHTML = '<section class="sva">' + headerHtml(view)
      + '<div class="sva-content" id="sva-content" role="tabpanel" aria-labelledby="sva-tab-' + st.activeTab + '"></div>'
      + footerHtml(view) + '</section>';
    view.root = container.querySelector('.sva');
    view.panel = view.root.querySelector('.sva-content');
    views.set(container, view);
    renderPanel(view);
    if (focusTab) view.root.querySelector('.sva-tab[aria-selected="true"]')?.focus({ preventScroll: true });
    bind(view);
  }

  function changeTab(view, tab, focus = false) {
    if (!tabKeys.includes(tab)) return;
    view.st.activeTab = tab;
    renderArgus(view.container, view.api);
    if (focus) view.container.querySelector('[data-sva-tab="' + tab + '"]')?.focus({ preventScroll: true });
  }

  function rerenderWithFocus(view, selector) {
    renderArgus(view.container, view.api);
    view.container.querySelector(selector)?.focus({ preventScroll: true });
  }

  function selectedProcess(view) {
    return view.st.processes.find(p => p.pid === view.st.selectedPid);
  }

  function bind(view) {
    const { root, st, session, api, copy } = view;
    const search = root.querySelector('[data-sva-search]');
    if (search) search.addEventListener('input', () => {
      if (st.activeTab === 'processes') {
        st.query = search.value;
        renderProcesses(view);
      } else {
        if (st.activeTab === 'startup') session.startupQuery = search.value;
        if (st.activeTab === 'services') session.serviceQuery = search.value;
        renderPanel(view);
      }
    });

    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const { svaTab, svaResource, svaPid, svaSort, svaStartup, sva } = button.dataset;
      if (svaTab) {
        changeTab(view, svaTab, true);
      } else if (svaPid) {
        st.selectedPid = Number(svaPid);
        renderProcesses(view, true);
      } else if (svaSort) {
        session.sort = { key: svaSort, ascending: session.sort.key !== svaSort || !session.sort.ascending };
        renderProcesses(view, true);
      } else if (svaResource) {
        session.metric = svaResource;
        renderPanel(view);
        root.querySelector('[data-sva-resource="' + svaResource + '"]')?.focus({ preventScroll: true });
      } else if (svaStartup) {
        const item = session.startup.find(p => p.id === svaStartup);
        if (!item) return;
        item.enabled = !item.enabled;
        record(session, 'startupChanged', startupName(item, copy) + ' → ' + (item.enabled ? copy.old.startupEnabled : copy.old.startupDisabled));
        renderPanel(view);
        root.querySelector('[data-sva-startup="' + svaStartup + '"]')?.focus({ preventScroll: true });
      } else if (sva === 'end') {
        if (selectedProcess(view)?.killable && api.getShellStatus() !== 'recovering') api.triggerRecovery();
      } else if (sva === 'pause') {
        session.paused = !session.paused;
        session.nextSample = 0;
        rerenderWithFocus(view, st.activeTab === 'settings' && button.closest('.sva-info') ? '.sva-info [data-sva="pause"]' : '.sva-status [data-sva="pause"]');
      } else if (sva === 'columns' || sva === 'config') {
        if (sva === 'columns') session.processDetails = !session.processDetails;
        else session.showConfig = !session.showConfig;
        rerenderWithFocus(view, '[data-sva="' + sva + '"]');
      } else if (sva === 'perf-details' || sva === 'perf-overview') {
        session.perfDetails = sva === 'perf-details';
        renderPanel(view);
        root.querySelector('[data-sva="' + sva + '"]')?.focus({ preventScroll: true });
      }
    });

    root.addEventListener('change', event => {
      if (!event.target.matches('[data-sva-interval]')) return;
      const interval = Number(event.target.value);
      if (![1, 2, 5].includes(interval)) return;
      session.interval = interval;
      session.nextSample = 0;
      rerenderWithFocus(view, '[data-sva-interval]');
    });

    root.addEventListener('keydown', event => {
      if (event.isComposing) return;
      const cmd = event.ctrlKey || event.metaKey;
      if (cmd && !event.altKey && event.key.toLowerCase() === 'f' && search) {
        event.preventDefault();
        search.focus();
        search.select();
        return;
      }
      if (cmd && !event.altKey && /^[1-9]$/.test(event.key)) {
        event.preventDefault();
        changeTab(view, tabKeys[Number(event.key) - 1], true);
        return;
      }
      if (event.target.matches('[data-sva-tab]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const current = tabKeys.indexOf(st.activeTab);
        let index = event.key === 'ArrowLeft' ? current - 1 : current + 1;
        if (event.key === 'Home') index = 0;
        if (event.key === 'End') index = tabKeys.length - 1;
        changeTab(view, tabKeys[(index + tabKeys.length) % tabKeys.length], true);
      } else if (event.target.matches('[data-sva-pid]') && ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const rows = [...root.querySelectorAll('[data-sva-pid]')];
        let index = rows.indexOf(event.target);
        if (event.key === 'ArrowUp') index = Math.max(0, index - 1);
        if (event.key === 'ArrowDown') index = Math.min(rows.length - 1, index + 1);
        if (event.key === 'Home') index = 0;
        if (event.key === 'End') index = rows.length - 1;
        st.selectedPid = Number(rows[index].dataset.svaPid);
        renderProcesses(view);
        root.querySelector('[data-sva-pid="' + st.selectedPid + '"]')?.focus();
      }
    });
  }

  function draw(canvas, session) {
    const key = canvas.dataset.svaChart;
    const history = session.history[key];
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height || !history?.length) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetWidth = Math.round(width * dpr);
    const targetHeight = Math.round(height * dpr);
    if (canvas.width !== targetWidth) canvas.width = targetWidth;
    if (canvas.height !== targetHeight) canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const full = canvas.hasAttribute('data-large');
    const plotWidth = width - 2;
    const plotHeight = height - (full ? 24 : 3);
    const step = plotWidth / Math.max(1, (full ? 60 : history.length) - 1);
    const plot = ratio => {
      ctx.beginPath();
      history.forEach((value, index) => {
        const x = width - 1 - (history.length - 1 - index) * step;
        const y = height - 2 - Math.min(100, Math.max(0, value * ratio)) / 100 * plotHeight;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
    };
    plot(1);
    ctx.strokeStyle = colors[key];
    ctx.lineWidth = full ? 1.7 : 1.15;
    ctx.lineJoin = 'round';
    ctx.setLineDash([]);
    ctx.stroke();
    ctx.lineTo(width - 1, height - 1);
    ctx.lineTo(width - 1 - (history.length - 1) * step, height - 1);
    ctx.closePath();
    ctx.fillStyle = colors[key] + '1d';
    ctx.fill();
    if (key === 'cpu' && full && session.perfDetails) {
      plot(0.32);
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function refreshCharts(view) {
    const { root, session, copy } = view;
    if (!root.isConnected) return;
    root.querySelectorAll('[data-sva-chart]').forEach(canvas => draw(canvas, session));
    root.querySelectorAll('[data-sva-value]').forEach(output => {
      const key = output.dataset.svaValue;
      output.textContent = metricSummary(key, currentValue(session, key), copy);
    });
    const large = root.querySelector('[data-sva-large]');
    if (large) {
      const key = large.dataset.svaLarge;
      const value = currentValue(session, key);
      large.textContent = key === 'mem' ? (value * .04).toFixed(1) + ' GB'
        : key === 'net' ? Math.round(value * 10) + ' KB/s' : Math.round(value) + '%';
      const free = root.querySelector('[data-sva-free]');
      if (free) free.textContent = ((100 - value) * .04).toFixed(1) + ' GB';
    }
  }

  function updateArgus(container, api) {
    const view = views.get(container);
    if (!view || !view.root.isConnected) return tickBase(container, api);
    const { st, session, root } = view;
    statusChanged(session, api);
    const now = performance.now();
    if (!session.paused && now >= session.nextSample) {
      const ticks = session.interval * 1000;
      session.nextSample = session.nextSample && now - session.nextSample < ticks ? session.nextSample + ticks : now + ticks;
      session.samples++;
      const append = (key, value) => {
        const track = session.history[key];
        track.push(value);
        if (track.length > 60) track.shift();
      };
      const sample = session.samples;
      const listening = api.getShellStatus() === 'recovering';
      const cpu = Math.max(2, 9 + 5 * Math.sin(sample * .32) + (listening ? 14 : Math.random() * 4));
      const mem = 20 + Math.sin(sample * .078) * 2;
      append('cpu', cpu);
      append('mem', mem);
      append('disk', 2 + Math.pow(Math.max(0, Math.sin(sample * 0.44)), 4) * (listening ? 24 : 11));
      append('net', 0);
      // The Start menu reads the shared CPU and memory samples.
      for (const [key, value] of [['cpu', cpu], ['mem', mem]]) {
        st.history[key].push(Math.round(value));
        st.history[key].shift();
      }
      [...st.processes, ...session.extraProcesses].forEach((process, i) => {
        const delta = (Math.sin(sample * (0.4 + i * .04)) + Math.random() - 0.5) * .25;
        process.cpu = Math.max(0, Math.min(20, process.cpu + delta));
        const metric = root.querySelector('[data-sva-cpu="' + process.pid + '"]');
        if (metric) metric.textContent = process.cpu.toFixed(1) + '%';
      });
    }
    if (st.activeTab === 'performance') refreshCharts(view);
  }

  apps.renderApp = function (appId, container, api) {
    if (appId === 'argus') return renderArgus(container, api);
    return renderBase.call(this, appId, container, api);
  };
  apps.tickArgus = updateArgus;
})();
