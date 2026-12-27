/* SV09 preferences for the Arke desktop session. */
(() => {
  'use strict';

  const groups = {
    system: ['系统', 'System', '시스템'],
    devices: ['蓝牙和设备', 'Bluetooth & devices', 'Bluetooth 및 장치'],
    network: ['网络和 Internet', 'Network & internet', '네트워크 및 인터넷'],
    personalize: ['个性化', 'Personalization', '개인 설정'],
    apps: ['应用', 'Apps', '앱'],
    accounts: ['帐户', 'Accounts', '계정'],
    language: ['时间和语言', 'Time & language', '시간 및 언어'],
    gaming: ['游戏', 'Gaming', '게임'],
    accessibility: ['辅助功能', 'Accessibility', '접근성'],
    privacy: ['隐私和安全性', 'Privacy & security', '개인 정보 및 보안']
  };

  // Group, icon, title, searchable description.
  const pages = {
    display: ['system', 'system', ['屏幕', 'Display', '디스플레이'],
      ['显示分辨率、桌面图标大小', 'Desktop resolution, desktop icon size', '바탕 화면 해상도, 아이콘 크기']],
    sound: ['system', 'sound', ['声音', 'Sound', '소리'],
      ['主音量、输出', 'Volume, output', '볼륨, 출력']],
    notifications: ['system', 'notifications', ['通知', 'Notifications', '알림'],
      ['桌面提示和事件记录', 'Desktop banners and event log', '바탕 화면 배너 및 이벤트 로그']],
    focus: ['system', 'focus', ['专注', 'Focus', '집중'],
      ['暂停桌面通知', 'Pause desktop banners', '바탕 화면 배너 일시 중지']],
    power: ['system', 'power', ['电源', 'Power', '전원'],
      ['睡眠、重新启动和关机', 'Sleep, restart and shut down', '절전, 다시 시작 및 종료']],
    disks: ['system', 'disks', ['存储', 'Storage', '저장소'],
      ['磁盘管理、容量、C 盘', 'Disk Management, capacity, C drive', '디스크 관리, 용량, C 드라이브']],
    sharing: ['system', 'sharing', ['共享', 'Sharing', '공유'],
      ['会话文件和虚拟网络', 'Session files and virtual network', '세션 파일 및 가상 네트워크']],
    multitasking: ['system', 'multitasking', ['多任务处理', 'Multitasking', '멀티태스킹'],
      ['贴靠窗口、桌面和任务管理器', 'Snap windows, desktops and Task Manager', '창 맞춤, 바탕 화면 및 작업 관리자']],
    about: ['system', 'about', ['系统信息', 'About', '정보'],
      ['设备名称、版本和系统工具', 'Device name, build and system tools', '장치 이름, 빌드 및 시스템 도구']],
    bluetooth: ['devices', 'devices', ['蓝牙', 'Bluetooth', 'Bluetooth'],
      ['蓝牙开关和示例设备', 'Bluetooth switch and sample devices', 'Bluetooth 스위치 및 예제 장치']],
    wifi: ['network', 'network', ['Wi-Fi', 'Wi-Fi', 'Wi-Fi'],
      ['连接状态和网络适配器', 'Connection status and network adapters', '연결 상태 및 네트워크 어댑터']],
    background: ['personalize', 'personalize', ['背景', 'Background', '배경'],
      ['桌面壁纸、动态材质', 'Desktop wallpaper and live material', '바탕 화면 배경 및 움직이는 재질']],
    taskbar: ['personalize', 'multitasking', ['任务栏', 'Taskbar', '작업 표시줄'],
      ['显示标题或仅显示图标', 'Show window labels or icons only', '창 레이블 또는 아이콘 표시']],
    material: ['personalize', 'personalize', ['动态材质', 'Live material', '움직이는 재질'],
      ['Venom 预设和物理参数', 'Venom presets and physics', 'Venom 사전 설정 및 물리 효과']],
    installed: ['apps', 'apps', ['已安装的应用', 'Installed apps', '설치된 앱'],
      ['会话应用目录', 'Session app catalog', '세션 앱 카탈로그']],
    profile: ['accounts', 'accounts', ['你的信息', 'Your info', '사용자 정보'],
      ['本地演示帐户', 'Local demo account', '로컬 데모 계정']],
    region: ['language', 'language', ['语言和区域', 'Language & region', '언어 및 지역'],
      ['会话显示语言', 'Session display language', '세션 표시 언어']],
    security: ['privacy', 'privacy', ['会话安全', 'Session security', '세션 보안'],
      ['防火墙、UAC、演示帐户登录', 'Firewall, UAC, demo account sign-in', '방화벽, UAC, 데모 계정 로그인']]
  };

  const paths = {
    system: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 21h8m-4-4v4"/>',
    devices: '<path d="M6 7l12 10-6 4V3l6 4L6 17"/>',
    network: '<path d="M3 8a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 4a4 4 0 0 1 6 0"/><circle cx="12" cy="19" r=".7"/>',
    personalize: '<path d="m10 14 7-10c1.2-1.7 3.7-.1 2.6 1.6l-6.5 10.6M10 14l3.1 2.2m-3.1-2.2c-2.7-.8-4.5 1.3-4.5 3.4 0 1.7-1.4 2.6-2.5 2.7 4.3 1.3 9.8.1 10.1-3.9"/>',
    apps: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    accounts: '<circle cx="12" cy="7" r="3.5"/><path d="M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2z"/>',
    language: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l4 2"/>',
    gaming: '<path d="M7 7h10a4 4 0 0 1 3.8 3.3l1.1 4.7c.6 2.8-2 4-3.8 2.2L16 15H8l-2.1 2.2C4.1 19 1.5 17.8 2.1 15l1.1-4.7A4 4 0 0 1 7 7zm0 3v4m-2-2h4m6 0h.1m3-1.5h.1"/>',
    accessibility: '<circle cx="12" cy="4" r="1.7"/><path d="M4 9l8 2 8-2m-8 2v5m0 0-3.8 5m3.8-5 3.8 5"/>',
    privacy: '<path d="m12 3 7 3v5c0 4.3-2.5 7.3-7 10-4.5-2.7-7-5.7-7-10V6z"/><path d="m9.2 12 2 2 3.7-4"/>',
    sound: '<path d="M4 9h3l5-4v14l-5-4H4zm11-1a5 5 0 0 1 0 8m2-10a8 8 0 0 1 0 12"/>',
    notifications: '<path d="M5 16h14l-1.5-2.5V10a5.5 5.5 0 0 0-11 0v3.5zM10 20h4"/>',
    focus: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.7"/>',
    power: '<path d="M12 3v8m-4.5-6a8 8 0 1 0 9 0"/>',
    disks: '<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M14.5 12h3"/>',
    sharing: '<path d="M12 7H5a1 1 0 0 0-1 1v11h15v-6m-3-9 5 4-5 4m4-4h-4a7 7 0 0 0-7 7"/>',
    multitasking: '<rect x="7" y="4" width="14" height="12" rx="1.1"/><path d="M17 16v4H3V8h4"/>',
    about: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.1"/>',
    search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    back: '<path d="M20 12H5m7-6-7 6 7 6"/>'
  };

  const sessions = new WeakMap();
  const views = new WeakMap();
  const icon = name => `<svg class="sv-settings-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths[name]}</svg>`;

  function render(container, ctx) {
    const { w, L, root, stageEl, drive, state, desk, t, esc, svName, svIcon, catalog, desktopCopy,
      layoutDesktopIcons, drawWallpaper, renderTaskbar, openApp, svPower, refresh } = ctx;
    const area = container.querySelector('.rw-settings');
    if (!w || !area) return;
    const [securityCard, materialCard] = area.querySelectorAll('.rw-card');

    let session = sessions.get(state);
    if (!session) {
      session = { deviceName: 'SV09-DESKTOP', banners: true, focus: false };
      sessions.set(state, session);
    }
    root.classList.toggle('sv-settings-suppress-banners', !session.banners || session.focus);
    w.svOptions ||= {};
    let view = views.get(w);
    if (view?.options !== w.svOptions) {
      view = { options: w.svOptions, back: [], query: '', scroll: 0, focus: '' };
      views.set(w, view);
    }

    const local = words => L(...words);
    const titleFor = key => local(groups[key] ?? pages[key][2]);
    const groupFor = key => pages[key]?.[0] ?? key;
    const parentFor = key => pages[key]?.[0] ?? (key !== 'system' ? 'system' : '');
    const pageFor = key => (Object.hasOwn(groups, key) || Object.hasOwn(pages, key)) ? key : 'system';
    const page = pageFor(w.svOptions.section);
    const activeGroup = groupFor(page);
    const live = desk.wallpaper === 'venom';
    const searchLabel = L('查找设置', 'Find a setting', '설정 검색');
    const backLabel = L('返回', 'Back', '뒤로');
    const labelLocal = L('本地演示帐户', 'Local demo account', '로컬 데모 계정');
    const on = L('开', 'On', '켬');
    const off = L('关', 'Off', '끔');
    const settingsLabel = svName('settings');

    const text = esc;
    const button = (key, label, extra = '') =>
      `<button type="button" class="sv-settings-button" data-pref="${key}" ${extra}>${text(label)}</button>`;
    const choice = (key, label, current) => button(key, label, `aria-pressed="${key === current}"`);
    const go = (key, label = titleFor(key)) =>
      `<button type="button" class="sv-settings-link" data-pref-go="${key}">${text(label)}</button>`;
    const group = (heading, content) => `<section class="sv-settings-group"><h3>${text(heading)}</h3>${content}</section>`;
    const row = (glyph, label, detail, actions = '') => `
      <div class="sv-settings-row">${icon(glyph)}<span><b>${text(label)}</b>
        ${detail ? `<small>${text(detail)}</small>` : ''}</span>${actions ? `<div class="sv-settings-actions">${actions}</div>` : ''}</div>`;
    const linkRow = (key, search = false) => {
      const meta = pages[key];
      const path = search && meta ? `${titleFor(meta[0])} › ${local(meta[3])}` : meta && local(meta[3]);
      return `<button type="button" class="sv-settings-row sv-settings-destination" data-pref-go="${key}">
        ${icon(meta?.[1] || key)}<span><b>${text(titleFor(key))}</b>${path ? `<small>${text(path)}</small>` : ''}</span>
        ${icon('chevron')}</button>`;
    };

    function deviceName() {
      if (!view.naming) return button('rename', L('重命名', 'Rename', '이름 바꾸기'));
      return `<form class="sv-settings-device-form" data-pref-rename>
        <input name="deviceName" aria-label="${text(L('设备名称', 'Device name', '장치 이름'))}"
          value="${text(session.deviceName)}" maxlength="32" required>
        <button type="submit" class="sv-settings-button" data-pref-save>${text(L('保存', 'Save', '저장'))}</button>
        ${button('cancel-rename', L('取消', 'Cancel', '취소'))}</form>`;
    }

    function systemHero() {
      return `<div class="sv-settings-device"><div data-pref-wallpaper="${desk.wallpaper}" aria-hidden="true"></div>
        <div><strong data-pref-device-name>${text(session.deviceName)}</strong>
          <span>Arke + Argus · SV09</span>
          <div class="sv-settings-device-actions">${deviceName()} ${page !== 'about' ? go('about') : ''}</div></div></div>`;
    }

    const iconSizes = () => ['small', 'medium', 'large']
      .map(key => choice(key, desktopCopy()[key], desk.iconSize)).join('');
    const wallpapers = () => ['venom', 'classic']
      .map(key => `<button type="button" class="sv-settings-wallpaper" data-pref="${key}" aria-pressed="${desk.wallpaper === key}">
        <span data-pref-wallpaper="${key}" aria-hidden="true"></span>
        ${text(key === 'classic' ? t().desktop.wallpaperClassic : t().desktop.wallpaperVenom)}</button>`).join('');
    const toggle = (key, pressed, label) => button(key, pressed ? on : off,
      `role="switch" aria-checked="${pressed}" aria-label="${text(label)}"`);
    const bannersLabel = L('桌面通知', 'Desktop banners', '바탕 화면 배너');
    const focusLabel = L('专注状态', 'Focus mode', '집중 모드');

    const sectionContent = {
      system: () => systemHero(),
      display: () => row('system', L('当前分辨率', 'Current resolution', '현재 해상도'),
        `${stageEl.clientWidth} × ${stageEl.clientHeight} px`)
        + row('apps', L('桌面图标', 'Desktop icons', '바탕 화면 아이콘'), '', iconSizes()),
      sound: () => `<label class="sv-settings-row sv-settings-volume">${icon('sound')}
        <span><b>${text(L('主音量', 'Volume', '볼륨'))}</b></span>
        <input type="range" min="0" max="100" value="${state.quick.volume}" data-output>
        <output>${state.quick.volume}%</output></label>`,
      notifications: () => row('notifications', bannersLabel,
        L('显示网页桌面的提示', 'Show messages from the web desktop', '웹 바탕 화면 메시지 표시'),
        toggle('banners', session.banners, bannersLabel))
        + (session.focus ? row('focus', titleFor('focus'), L('专注开启时暂停桌面提示。', 'Focus is pausing desktop banners.', '집중 모드가 바탕 화면 배너를 일시 중지했습니다.'), go('focus')) : '')
        + row('language', svName('events'), L('查看会话操作记录', 'View session activity', '세션 활동 보기'), button('events', L('打开', 'Open', '열기'))),
      focus: () => row('focus', focusLabel,
        L('开启后暂停桌面提示，关闭后恢复原来的通知设置。', 'Pause desktop banners until Focus is turned off.', '집중 모드를 끌 때까지 바탕 화면 배너를 일시 중지합니다.'),
        toggle('focus', session.focus, focusLabel)),
      power: () => row('power', L('网页桌面电源', 'Web desktop power', '웹 바탕 화면 전원'), '',
        button('sleep', L('睡眠', 'Sleep', '절전')) + button('restart', L('重新启动', 'Restart', '다시 시작'))
        + button('shutdown', L('关机', 'Shut down', '종료'))),
      disks: () => `<div class="sv-settings-row sv-settings-volume-card">${icon('disks')}
        <div><b>C: · NTFS</b><small>${text(L('已用', 'Used', '사용 중'))} ${text(drive.used)} GB / 120 GB</small>
        <meter aria-label="${text(L('已用空间', 'Used space', '사용된 공간'))}" min="0" max="120" value="${text(drive.used)}"></meter>
        <small>${text(L('可用', 'Available', '사용 가능'))} ${text(drive.free)} GB</small></div></div>`
        + row('disks', L('磁盘管理', 'Disk Management', '디스크 관리'), '',
          button('drive', L('打开 C 盘', 'Open C drive', 'C 드라이브 열기')) + button('storage', svName('devmgr'))),
      sharing: () => row('sharing', L('网页会话文件', 'Web session files', '웹 세션 파일'),
        L('在文件资源管理器中浏览桌面文件', 'Browse desktop files in File Explorer', '파일 탐색기에서 바탕 화면 파일 찾아보기'), button('files', svName('arke')))
        + row('network', L('虚拟网络位置', 'Virtual network locations', '가상 네트워크 위치'),
          L('浏览此演示的网络视图', 'Browse the network view in this demo', '이 데모의 네트워크 보기 탐색'), button('network-folder', svName('network'))),
      multitasking: () => row('multitasking', L('贴靠窗口和桌面', 'Snap windows and desktops', '창 맞춤 및 바탕 화면'),
        L('选择窗口布局或切换桌面', 'Choose a window layout or switch desktops', '창 레이아웃 선택 또는 바탕 화면 전환'),
        button('layouts', L('打开布局', 'Open layouts', '레이아웃 열기')))
        + row('apps', svName('argus'), L('查看正在运行的会话应用', 'View running session apps', '실행 중인 세션 앱 보기'), button('argus', svName('argus')))
        + linkRow('taskbar'),
      about: () => systemHero() + row('about', 'SV09 · 29716.1001', 'Arke + Argus', button('systeminfo', svName('systeminfo')))
        + linkRow('security'),
      bluetooth: () => row('devices', 'Bluetooth', '', toggle('bt', state.quick.bluetooth, 'Bluetooth'))
        + row('devices', L('示例设备', 'Sample devices', '예제 장치'), '', button('devices', svName('devices'))),
      wifi: () => row('network', 'Wi-Fi', state.quick.wifi ? L('已连接', 'Connected', '연결됨') : L('已断开', 'Offline', '연결 안 됨'),
        toggle('wifi', state.quick.wifi, 'Wi-Fi'))
        + row('network', L('网络适配器', 'Network adapters', '네트워크 어댑터'), '', button('adapters', svName('devmgr'))),
      background: () => group(L('选择桌面背景', 'Choose a desktop background', '바탕 화면 배경 선택'),
        `<div class="sv-settings-wallpapers">${wallpapers()}</div>`) + linkRow('material'),
      taskbar: () => row('multitasking', L('任务栏按钮', 'Taskbar buttons', '작업 표시줄 단추'), '',
        choice('normal', L('显示标题', 'Show labels', '레이블 표시'), root.classList.contains('sv-small-tasks') ? 'compact' : 'normal')
        + choice('compact', L('仅图标', 'Icons only', '아이콘만'), root.classList.contains('sv-small-tasks') ? 'compact' : 'normal')),
      material: () => live ? '' : row('personalize', L('动态壁纸', 'Live wallpaper', '움직이는 배경'),
        L('选择动态壁纸以调整材质。', 'Choose the live wallpaper to adjust its material.', '재질을 조정하려면 움직이는 배경을 선택하세요.'), go('background')),
      installed: () => `<ul class="sv-settings-app-list">${(catalog?.ids ?? []).filter(id => id !== 'settings')
        .map(id => `<li>${svIcon(id)}<span>${text(svName(id))}</span></li>`).join('')}</ul>`,
      profile: () => row('accounts', 'Administrator', labelLocal) + linkRow('security'),
      region: () => row('language', L('显示语言', 'Display language', '표시 언어'),
        L('简体中文', 'English', '한국어'), button('languages', L('选择语言', 'Choose a language', '언어 선택'))),
      gaming: () => row('gaming', svName('gamebar'), L('打开会话游戏栏', 'Open the session Game Bar', '세션 Game Bar 열기'), button('gamebar', L('打开', 'Open', '열기'))),
      accessibility: () => ['magnifier', 'narrator', 'osk'].map(id =>
        row('accessibility', svName(id), '', button(id, L('打开', 'Open', '열기')))).join('')
    };

    const sidebar = Object.keys(groups).map(key => `
      <button type="button" class="sv-settings-nav-item" data-pref-go="${key}" data-pref-nav="${key}"
        ${activeGroup === key ? 'aria-current="true"' : ''}>${icon(key)}<span>${text(titleFor(key))}</span></button>`).join('');

    area.classList.add('sv-settings');
    area.innerHTML = `
      <div class="sv-settings-toolbar">
        <button type="button" class="sv-settings-back" data-pref="back" aria-label="${text(backLabel)}"
          title="${text(backLabel)}">${icon('back')}</button>
        <label class="sv-settings-search">${icon('search')}
          <input type="search" data-pref-search placeholder="${text(searchLabel)}" aria-label="${text(searchLabel)}"
            value="${text(view.query)}" autocomplete="off" spellcheck="false"></label>
      </div>
      <aside class="sv-settings-sidebar">
        <button type="button" class="sv-settings-account" data-pref-go="profile" data-pref-account>
          <span class="sv-settings-avatar">${icon('accounts')}</span>
          <span><b>Administrator</b><small>${text(labelLocal)}</small></span>
        </button>
        <nav aria-label="${text(settingsLabel)}">${sidebar}</nav>
      </aside>
      <section class="sv-settings-content" aria-labelledby="sv-settings-heading"></section>
      <div class="sv-settings-parked" hidden></div>`;

    const content = area.querySelector('.sv-settings-content');
    const parked = area.querySelector('.sv-settings-parked');
    const search = area.querySelector('[data-pref-search]');
    const back = area.querySelector('[data-pref="back"]');
    const renderedKeys = [...Object.keys(groups), ...Object.keys(pages)];

    function matches(key, words) {
      const meta = pages[key];
      const terms = [key, ...(meta ? [...meta[2], ...meta[3]] : groups[key])].join(' ').toLowerCase();
      return words.every(word => terms.includes(word));
    }

    function paint() {
      if (securityCard) parked.append(securityCard);
      if (materialCard) parked.append(materialCard);
      const words = view.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const searching = words.length > 0;
      back.disabled = !searching && !view.back.length && !parentFor(page);
      const parent = pages[page]?.[0];
      const heading = searching ? L('搜索结果', 'Search results', '검색 결과') : titleFor(page);
      const crumb = !searching && parent ? `<span>${go(parent)}</span>${icon('chevron')}` : '';
      content.innerHTML = `<div class="sv-settings-heading">${crumb}<h2 id="sv-settings-heading" tabindex="-1">${text(heading)}</h2></div>`;
      if (searching) {
        const results = renderedKeys.filter(key => matches(key, words));
        content.insertAdjacentHTML('beforeend', results.length ? results.map(key => linkRow(key, true)).join('') :
          `<p class="sv-settings-empty" role="status">${text(L('未找到匹配的设置。', 'No matching settings.', '일치하는 설정이 없습니다.'))}</p>`);
        return;
      }

      if (sectionContent[page]) content.insertAdjacentHTML('beforeend', sectionContent[page]());
      for (const [key, meta] of Object.entries(pages)) {
        if (meta[0] === page) content.insertAdjacentHTML('beforeend', linkRow(key));
      }
      if (page === 'apps') {
        content.insertAdjacentHTML('beforeend', row('apps', svName('features'), '', button('features', L('打开', 'Open', '열기'))));
      }
      if ((page === 'personalize' || page === 'material') && live && materialCard) content.append(materialCard);
      if (page === 'security' && securityCard) content.append(securityCard);
    }

    function repaintSearch() {
      // The original cards retain their input handlers while search results are shown.
      paint();
      content.scrollTop = 0;
    }

    function repaintControls(selector) {
      view.scroll = content.scrollTop;
      view.focus = selector;
      refresh();
    }

    function goTo(key, remember = true) {
      if (remember && key !== page) view.back.push(page);
      w.svOptions.section = key;
      view.query = '';
      view.naming = false;
      view.scroll = 0;
      view.focus = '#sv-settings-heading';
      refresh();
    }

    paint();
    content.scrollTop = view.scroll;
    const focusTarget = view.focus ? area.querySelector(view.focus) : null;
    view.focus = '';
    focusTarget?.focus({ preventScroll: true });

    const launchers = {
      drive: ['arke', { path: 'windows' }], storage: ['devmgr', { deviceId: 'storage' }],
      adapters: ['devmgr', { deviceId: 'network' }], files: ['arke', { path: 'desktop' }],
      'network-folder': ['arke', { path: 'network' }],
      ...Object.fromEntries(['devices', 'events', 'argus', 'systeminfo', 'gamebar', 'magnifier', 'narrator', 'osk', 'features'].map(id => [id, [id]]))
    };

    area.onclick = event => {
      const target = event.target.closest('button[data-pref], button[data-pref-go]');
      if (!target || target.disabled) return;
      const key = target.dataset.pref;
      if (target.dataset.prefGo) return goTo(target.dataset.prefGo);
      if (key === 'back') {
        if (view.query) {
          view.query = search.value = '';
          repaintSearch();
          search.focus();
        } else {
          const previous = view.back.pop() || parentFor(page);
          if (previous) goTo(previous, false);
        }
        return;
      }
      if (Object.hasOwn(launchers, key)) return openApp(...launchers[key]);
      if (['sleep', 'restart', 'shutdown'].includes(key)) return svPower(key);
      if (key === 'languages' || key === 'layouts') {
        const trigger = root.querySelector(key === 'languages' ? '[data-tb="ime"]' : '[data-bezel="layouts"]');
        return trigger?.click();
      }
      if (['small', 'medium', 'large'].includes(key)) {
        desk.iconSize = key;
        layoutDesktopIcons();
      } else if (key === 'classic' || key === 'venom') {
        desk.wallpaper = key;
        stageEl.dataset.wallpaper = key;
        drawWallpaper();
      } else if (key === 'normal' || key === 'compact') {
        root.classList.toggle('sv-small-tasks', key === 'compact');
        renderTaskbar();
      } else if (key === 'wifi' || key === 'bt') {
        const name = key === 'bt' ? 'bluetooth' : key;
        state.quick[name] = !state.quick[name];
        renderTaskbar();
        window.SV09Panel?.sync(state);
      } else if (key === 'rename' || key === 'cancel-rename') {
        view.naming = key === 'rename';
        return repaintControls(view.naming ? '[name="deviceName"]' : '[data-pref="rename"]');
      } else if (key === 'banners' || key === 'focus') {
        session[key] = !session[key];
      }
      repaintControls(`[data-pref="${key}"]`);
    };

    area.oninput = event => {
      if (event.target === search) {
        view.query = search.value;
        repaintSearch();
      } else if (event.target.matches('[data-output]')) {
        state.quick.volume = Number(event.target.value);
        content.querySelector('output').value = `${event.target.value}%`;
        renderTaskbar();
        window.SV09Panel?.sync(state);
      }
    };
    area.onkeydown = event => {
      if (event.target !== search || event.isComposing) return;
      if (event.key === 'Enter' && view.query.trim()) {
        event.preventDefault();
        content.querySelector('[data-pref-go]')?.click();
      } else if (event.key === 'Escape' && view.query) {
        event.preventDefault();
        view.query = search.value = '';
        repaintSearch();
      }
    };
    area.onsubmit = event => {
      if (!event.target.matches('[data-pref-rename]')) return;
      event.preventDefault();
      const input = event.target.elements.deviceName;
      const name = input.value.trim();
      if (!name) {
        input.value = '';
        input.reportValidity();
        return;
      }
      session.deviceName = name;
      view.naming = false;
      repaintControls('[data-pref="rename"]');
    };
  }

  window.SV09Preferences = Object.freeze({ render });
})();
