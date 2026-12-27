(() => {
  'use strict';

  const backslash = String.fromCharCode(92);
  const winPath = (...parts) => parts.join(backslash);
  const homePath = winPath('C:', 'Users', 'Administrator');
  const build = '10.0.29716.1001';
  const sessions = new WeakMap();
  const iseSessions = new WeakMap();
  let mountSequence = 0;
  const ps5 = '5.1.' + build.split('.').slice(2).join('.');
  const profiles = {
    powershell7: { version: '7.6.9', edition: 'Core', arch: 'AMD64' },
    pwsh: { version: '7.6.9', edition: 'Core', arch: 'AMD64' },
    powershell: { version: ps5, edition: 'Desktop', arch: 'AMD64' },
    psx86: { version: ps5, edition: 'Desktop', arch: 'x86' },
    ise: { version: ps5, edition: 'Desktop', arch: 'AMD64' },
    ise86: { version: ps5, edition: 'Desktop', arch: 'x86' },
    cmd: { version: build, arch: 'AMD64' },
    winget: { version: '1.12.350', arch: 'AMD64' }
  };

  const names = {
    powershell7: 'PowerShell', pwsh: 'pwsh', powershell: 'Windows PowerShell 5.1',
    psx86: 'Windows PowerShell 5.1 (x86)', ise: 'Windows PowerShell ISE 5.1',
    ise86: 'Windows PowerShell ISE 5.1 (x86)', winget: 'winget'
  };
  const terminalDefaults = { wt32: 'powershell', wtappx: 'powershell7' };
  const terminalProfiles = ['powershell7', 'powershell', 'psx86', 'cmd', 'winget'];
  const launchAliases = {
    notepad: 'notepad3', explorer: 'arke', eventvwr: 'events', taskmgr: 'argus',
    snippingtool: 'snip', mspaint: 'paint', wt: 'wt32', terminal: 'wt32',
    powershell_ise: 'ise', 'ms-settings': 'settings', devmgmt: 'devmgr',
    regedit: 'registry', optionalfeatures: 'features'
  };
  const shellLaunchIds = ['settings', 'devices', 'features', 'devmgr'];

  const translations = {
    zh: {
      simulation: '网页模拟 · 输入 help 查看命令',
      packagesOnly: '离线示例目录 · 输入 winget --help',
      unsupported: '此命令不在演示范围内。输入 help 查看可用命令。',
      appMissing: '未找到此网页桌面应用。',
      emptyFolder: '文件夹为空。',
      missingPath: '虚拟路径不存在。',
      missingContent: '此条目没有可显示的文本内容。',
      apps: '网页应用', version: '版本', architecture: '架构', path: '路径',
      helpTopics: ['显示命令', '列出虚拟文件', '切换虚拟文件夹', '显示当前位置', '读取虚拟文本',
        '显示文本', '清屏', '显示版本', '打开网页应用', '关闭当前会话'],
      packageHelp: ['显示版本', '搜索示例目录', '查看已安装示例', '显示包信息'],
      packageName: '名称', packageVersion: '版本', packageSource: '来源', packageNone: '没有匹配的包。',
      installed: '已安装（示例）', available: '可用（示例）',
      selectProfile: '选择终端配置文件', profileList: '配置文件', tabList: '终端标签页',
      addTab: '新建标签页', closeTab: '关闭标签页', prompt: '输入命令', output: '会话输出',
      cmd: '命令提示符', appx: '终端 (AppX)', win32: '终端 (Win32)',
      newFile: '新建', openFile: '打开', save: '保存', saveAs: '另存为', close: '关闭',
      run: '运行脚本', runSelection: '运行所选内容', commands: '命令', file: '文件', view: '视图',
      scriptName: '文件名', untitled: '无标题', scriptList: '脚本标签页', editor: '脚本编辑器',
      saveToDesktop: '保存到虚拟桌面', openFromDesktop: '从虚拟桌面打开',
      noScripts: '虚拟桌面上没有可打开的脚本。', invalidName: '请输入有效的 .ps1 文件名。',
      duplicate: '同名文件已存在。', stale: '原脚本已更改。请另存为副本。',
      unavailableScript: '原脚本已删除、进入回收站或无法写入。请另存为副本。',
      cancel: '取消', discard: '放弃更改', discardPrompt: '关闭未保存的脚本？',
      saved: '已保存到虚拟桌面', running: '模拟运行完成', ready: '就绪', line: '行', col: '列',
      restored: '已恢复未保存的脚本',
      editorBoundary: '网页模拟 · 脚本仅保存到虚拟桌面',
      scriptLimit: '请分段运行。每次最多运行 200 行。',
      useCommands: '选择命令以插入示例', insert: '插入', commandSearch: '筛选命令'
    },
    en: {
      simulation: 'Web simulation · Type help for commands',
      packagesOnly: 'Offline sample catalog · Type winget --help',
      unsupported: 'Command unavailable in this demo. Type help for available commands.',
      appMissing: 'This web desktop app was not found.',
      emptyFolder: 'The folder is empty.',
      missingPath: 'The virtual path was not found.',
      missingContent: 'This item has no text to display.',
      apps: 'Web apps', version: 'Version', architecture: 'Architecture', path: 'Path',
      helpTopics: ['Show commands', 'List virtual files', 'Change virtual folder', 'Show current location', 'Read virtual text',
        'Print text', 'Clear the screen', 'Show version', 'Open a web app', 'Close the current session'],
      packageHelp: ['Show version', 'Search the sample catalog', 'Show installed samples', 'Show package details'],
      packageName: 'Name', packageVersion: 'Version', packageSource: 'Source', packageNone: 'No matching packages.',
      installed: 'Installed (sample)', available: 'Available (sample)',
      selectProfile: 'Choose a terminal profile', profileList: 'Profiles', tabList: 'Terminal tabs',
      addTab: 'New tab', closeTab: 'Close tab', prompt: 'Enter command', output: 'Session output',
      cmd: 'Command Prompt', appx: 'Terminal (AppX)', win32: 'Terminal (Win32)',
      newFile: 'New', openFile: 'Open', save: 'Save', saveAs: 'Save as', close: 'Close',
      run: 'Run script', runSelection: 'Run selection', commands: 'Commands', file: 'File', view: 'View',
      scriptName: 'File name', untitled: 'Untitled', scriptList: 'Script tabs', editor: 'Script editor',
      saveToDesktop: 'Save to virtual desktop', openFromDesktop: 'Open from virtual desktop',
      noScripts: 'The virtual desktop has no scripts to open.', invalidName: 'Enter a valid .ps1 file name.',
      duplicate: 'A file with that name already exists.', stale: 'The file changed in another window. Save a copy.',
      unavailableScript: 'The original script was deleted, recycled, or is read-only. Save a copy.',
      cancel: 'Cancel', discard: 'Discard changes', discardPrompt: 'Close the unsaved script?',
      saved: 'Saved to the virtual desktop', running: 'Simulated run complete', ready: 'Ready', line: 'Ln', col: 'Col',
      restored: 'Unsaved scripts restored',
      editorBoundary: 'Web simulation · Scripts are saved to the virtual desktop',
      scriptLimit: 'Run the script in sections of up to 200 lines.',
      useCommands: 'Select a command to insert its example', insert: 'Insert', commandSearch: 'Filter commands'
    },
    ko: {
      simulation: '웹 시뮬레이션 · help로 명령 보기',
      packagesOnly: '오프라인 예제 카탈로그 · winget --help 입력',
      unsupported: '이 데모에서 사용할 수 없는 명령입니다. help를 입력하세요.',
      appMissing: '이 웹 데스크톱 앱을 찾을 수 없습니다.',
      emptyFolder: '폴더가 비어 있습니다.',
      missingPath: '가상 경로를 찾을 수 없습니다.',
      missingContent: '이 항목에 표시할 텍스트가 없습니다.',
      apps: '웹 앱', version: '버전', architecture: '아키텍처', path: '경로',
      helpTopics: ['명령 표시', '가상 파일 목록 보기', '가상 폴더 변경', '현재 위치 표시', '가상 텍스트 읽기',
        '텍스트 표시', '화면 지우기', '버전 표시', '웹 앱 열기', '현재 세션 닫기'],
      packageHelp: ['버전 표시', '예제 카탈로그 검색', '설치된 예제 보기', '패키지 정보 표시'],
      packageName: '이름', packageVersion: '버전', packageSource: '원본', packageNone: '일치하는 패키지가 없습니다.',
      installed: '설치됨 (예제)', available: '사용 가능 (예제)',
      selectProfile: '터미널 프로필 선택', profileList: '프로필', tabList: '터미널 탭',
      addTab: '새 탭', closeTab: '탭 닫기', prompt: '명령 입력', output: '세션 출력',
      cmd: '명령 프롬프트', appx: '터미널 (AppX)', win32: '터미널 (Win32)',
      newFile: '새로 만들기', openFile: '열기', save: '저장', saveAs: '다른 이름으로 저장', close: '닫기',
      run: '스크립트 실행', runSelection: '선택 영역 실행', commands: '명령', file: '파일', view: '보기',
      scriptName: '파일 이름', untitled: '제목 없음', scriptList: '스크립트 탭', editor: '스크립트 편집기',
      saveToDesktop: '가상 바탕 화면에 저장', openFromDesktop: '가상 바탕 화면에서 열기',
      noScripts: '가상 바탕 화면에 열 수 있는 스크립트가 없습니다.',
      invalidName: '올바른 .ps1 파일 이름을 입력하세요.',
      duplicate: '같은 이름의 파일이 이미 있습니다.', stale: '다른 창에서 파일이 변경되었습니다. 복사본으로 저장하세요.',
      unavailableScript: '원본 스크립트가 삭제되었거나 휴지통에 있거나 읽기 전용입니다. 복사본으로 저장하세요.',
      cancel: '취소', discard: '변경 내용 버리기', discardPrompt: '저장하지 않은 스크립트를 닫을까요?',
      saved: '가상 바탕 화면에 저장됨', running: '모의 실행 완료', ready: '준비', line: '줄', col: '열',
      restored: '저장하지 않은 스크립트 복원됨',
      editorBoundary: '웹 시뮬레이션 · 스크립트는 가상 바탕 화면에 저장됩니다',
      scriptLimit: '한 번에 최대 200줄씩 나누어 실행하세요.',
      useCommands: '명령을 선택하면 예제를 삽입할 수 있습니다', insert: '삽입', commandSearch: '명령 필터'
    }
  };

  const samples = [
    ['PowerShell', 'Microsoft.PowerShell', profiles.powershell7.version, true],
    ['Windows Terminal', 'Microsoft.WindowsTerminal', '1.23.10353.0', true],
    ['Notepad3', 'Rizonesoft.Notepad3', '6.25.822.1', true],
    ['7-Zip', '7zip.7zip', '26.00', false],
    ['Mozilla Firefox', 'Mozilla.Firefox', '146.0', false],
    ['VLC media player', 'VideoLAN.VLC', '3.0.21', false],
    ['Python 3.13', 'Python.Python.3.13', '3.13.11', false],
    ['Microsoft Visual Studio Code', 'Microsoft.VisualStudioCode', '1.107.1', false]
  ];

  const helpExamples = ['help', 'dir', 'cd Documents', 'pwd', 'Get-Content hello.ps1',
    'echo Hello, SV09!', 'cls', '$PSVersionTable', 'start APP', 'exit'];
  const packageExamples = ['winget --version', 'winget search QUERY', 'winget list [QUERY]', 'winget show ID'];

  function element(parent, tag, className, text) {
    const node = parent.ownerDocument.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  function button(parent, text, click, className, label = text) {
    const node = element(parent, 'button', className, text);
    node.type = 'button';
    if (label) {
      node.setAttribute('aria-label', label);
      node.title = label;
    }
    node.addEventListener('click', click);
    return node;
  }

  function keyAction(event) {
    event.preventDefault();
    event.stopPropagation();
  }

  function trimQuotes(value) {
    return value.trim().replace(/^(['"])([\s\S]*)\1$/, '$2');
  }

  function profileName(id, t) {
    return names[id] ?? (id === 'cmd' ? t.cmd : id === 'wt32' ? t.win32 : t.appx);
  }

  function listFiles(api, path) {
    return api.files?.list?.(path) ?? api.state.arke?.fs?.[path] ?? [];
  }

  function itemName(api, item) {
    return api.files?.itemName?.(item) ?? item.name;
  }

  function hasPath(api, path) {
    return api.files?.has?.(path) ?? Object.hasOwn(api.state.arke?.fs ?? {}, path);
  }

  const standardPath = {
    profile: homePath, home: homePath, system32: winPath('C:', 'Windows', 'System32'),
    windows: winPath('C:', 'Windows'), thispc: winPath('C:', ''),
    source: winPath('C:', 'source', 'Arke'), desktop: winPath(homePath, 'Desktop'),
    downloads: winPath(homePath, 'Downloads'), documents: winPath(homePath, 'Documents'),
    pictures: winPath(homePath, 'Pictures'), music: winPath(homePath, 'Music'),
    videos: winPath(homePath, 'Videos')
  };

  function folderOwner(api, path) {
    for (const [parent, entries] of Object.entries(api.state.arke?.fs ?? {})) {
      const item = entries.find((entry) => !entry.fixed && entry.path === path);
      if (item) return { parent, item };
    }
    return null;
  }

  function parentPath(api, path) {
    if (path === 'system32') return 'windows';
    return api.files?.parent?.(path) ?? folderOwner(api, path)?.parent
      ?? (['profile', 'home'].includes(path) ? path : 'profile');
  }

  function virtualPath(api, path, seen = new Set()) {
    if (Object.hasOwn(standardPath, path)) return standardPath[path];
    if (seen.has(path)) return homePath;
    seen.add(path);
    const owner = folderOwner(api, path);
    const name = api.files?.name?.(path) || owner?.item.name || path;
    const parent = api.files?.parent?.(path) ?? owner?.parent;
    return winPath((parent ? virtualPath(api, parent, seen) : homePath).replace(/[\\]+$/, ''), name);
  }

  function walkFolders(api, start, components) {
    let current = start;
    for (const segment of components) {
      if (!segment || segment === '.') continue;
      if (segment === '..') {
        current = parentPath(api, current);
        continue;
      }
      const token = segment.toLowerCase();
      const match = listFiles(api, current).find((item) =>
        [itemName(api, item), item.name].some((name) => name?.toLowerCase() === token)
        && (item.path || item.targetPath));
      const dest = match?.path ?? match?.targetPath;
      if (!dest || !hasPath(api, dest)) return null;
      current = dest;
    }
    return current;
  }

  function resolvePath(api, current, input) {
    const name = trimQuotes(input).replaceAll('/', backslash).replace(/[\\]+$/, '');
    const key = name.toLowerCase();
    if (/^[a-z]:/i.test(name)) {
      const roots = Object.keys(standardPath).filter((id) => id === 'system32' || hasPath(api, id));
      roots.sort((a, b) => standardPath[b].length - standardPath[a].length);
      for (const id of roots) {
        const prefix = standardPath[id].replace(/[\\]+$/, '');
        if (key === prefix.toLowerCase()) return id;
        if (key.startsWith(prefix.toLowerCase() + backslash)) {
          const folder = walkFolders(api, id, name.slice(prefix.length + 1).split(backslash));
          if (folder) return folder;
        }
      }
      return null;
    }
    const components = name.split(backslash);
    if (components[0] === '~') return walkFolders(api, 'profile', components.slice(1));
    return walkFolders(api, current, components) ?? (hasPath(api, name) ? name : hasPath(api, key) ? key : null);
  }

  function requestedDirectory(api, current) {
    for (const candidate of [api.options?.cwd, api.options?.path, api.options?.directory]) {
      if (typeof candidate !== 'string' || !candidate.trim()) continue;
      if (hasPath(api, candidate)) return candidate;
      const path = resolvePath(api, current, candidate);
      if (path) return path;
    }
    return current;
  }

  function shellSession(api, profile) {
    const path = profile === 'cmd' ? 'system32' : hasPath(api, 'profile') ? 'profile' : 'desktop';
    return { profile, path, rows: [], history: [], draft: '',
      recall: null, welcome: true };
  }

  function applyDirectory(model, session, api) {
    if (model.directoryOptions === api.options) return;
    model.directoryOptions = api.options;
    session.path = requestedDirectory(api, session.path);
  }

  function promptText(session, api) {
    const prefix = session.profile === 'cmd' || session.profile === 'winget' ? '' : 'PS ';
    return prefix + virtualPath(api, session.path) + '>';
  }

  function showResult(session, kind, value) {
    if (value !== '') session.rows.push({ kind, value });
    if (session.rows.length > 300) session.rows.splice(0, session.rows.length - 300);
  }

  function packageHelp(t) {
    return packageExamples.map((example, i) => example + '  —  ' + t.packageHelp[i]).join('\n');
  }

  function packageCommand(raw, t) {
    const [, action = '', args = ''] = raw.match(/^(\S*)(?:\s+([\s\S]*))?$/);
    switch (action.toLowerCase()) {
      case '':
      case '-?':
      case '--help':
      case 'help':
        return { text: packageHelp(t) };
      case '-v':
      case '--version':
        return { text: 'v' + profiles.winget.version + '  ·  ' + t.packagesOnly.split(' · ')[0] };
      case 'search':
      case 'list':
      case 'show': {
        const filter = /^(--id|--name|-q|--query)\s+/i.exec(args)?.[0] ?? '';
        const query = args.slice(filter.length);
        const normalized = trimQuotes(query).toLowerCase();
        const op = action.toLowerCase();
        if (!normalized && op === 'show') return { text: packageHelp(t) };
        const byId = filter.toLowerCase().startsWith('--id');
        const byName = filter.toLowerCase().startsWith('--name');
        const matches = samples.filter(([name, id, , installed]) =>
          (op !== 'list' || installed) && ((!byId && name.toLowerCase().includes(normalized))
            || (!byName && id.toLowerCase().includes(normalized))));
        if (!matches.length) return { text: t.packageNone };
        if (op === 'show') {
          return { text: matches.map(([name, id, version, installed]) => name + ' [' + id + ']\n'
            + t.packageVersion + '  ' + version + '\n' + t.packageSource + '  SV09\n'
            + (installed ? t.installed : t.available)).join('\n\n') };
        }
        return { table: matches.map(([name, id, version]) => [name, id, version, 'SV09']) };
      }
      default: return { text: t.unsupported, error: true };
    }
  }

  function appId(api, input) {
    const launch = trimQuotes(input).trim();
    const token = launch.toLowerCase().replace(/(?:\.(?:exe|msc)|:)$/, '');
    if (!token) return null;
    const catalog = window.SV09Catalog;
    const available = [...(api.catalog ?? catalog?.ids ?? Object.keys(names)), ...shellLaunchIds];
    const resolved = catalog?.resolve?.(launch);
    if (available.includes(resolved)) return resolved;
    const alias = Object.hasOwn(launchAliases, token) ? launchAliases[token] : token;
    if (available.includes(alias)) return alias;
    return available.find((id) => api.name?.(id)?.toLowerCase() === token) ?? null;
  }

  function commandHelp(session, t) {
    const examples = [...helpExamples];
    if (session.profile === 'cmd') examples[7] = 'ver';
    return examples.map((example, i) => example + '  —  ' + t.helpTopics[i]).join('\n')
      + '\n' + t.apps + '  ·  notepad3, explorer, taskmgr, pwsh, wt';
  }

  function runCommand(rawInput, session, api, t, close, fromScript = false) {
    const raw = rawInput.trim();
    if (!raw || (fromScript && raw.startsWith('#'))) return;
    showResult(session, 'command', promptText(session, api) + ' ' + raw);
    const [, word, args = ''] = raw.match(/^(\S+)(?:\s+([\s\S]*))?$/);
    const command = word.toLowerCase();
    const output = (value) => showResult(session, 'text', value);
    const error = (value) => showResult(session, 'error', value);
    const packageMode = session.profile === 'winget';
    if (command === 'winget' || command === 'winget.exe' || (packageMode
      && /^(?:search|list|show|help|-\?|--help|-v|--version)$/.test(command))) {
      const response = packageCommand(command.startsWith('winget') ? args : raw, t);
      if (response.table) showResult(session, 'table', response.table);
      else if (response.error) error(response.text);
      else output(response.text);
      return;
    }
    if (!args && /^(?:cls|clear|clear-host)$/.test(command)) {
      session.rows = [];
      session.welcome = false;
    } else if (!args && command === 'exit' && !fromScript) {
      close();
    } else if (packageMode) {
      error(t.unsupported);
    } else if (!args && /^(?:help|\?|get-help|get-command)$/.test(command)) {
      output(commandHelp(session, t));
    } else if (/^(?:dir|ls|gci|get-childitem)$/.test(command)) {
      const folder = args ? resolvePath(api, session.path, args) : session.path;
      const entries = listFiles(api, folder);
      if (!folder) error(t.missingPath);
      else output(entries.length ? entries.map((entry) => itemName(api, entry)).join('\n') : t.emptyFolder);
    } else if (/^(?:cd|chdir|sl|set-location)$/.test(command)) {
      const folder = args ? resolvePath(api, session.path, args) : 'profile';
      if (folder) session.path = folder;
      else error(t.missingPath);
    } else if (!args && /^(?:pwd|gl|get-location)$/.test(command)) {
      output(virtualPath(api, session.path));
    } else if (/^(?:type|cat|get-content)$/.test(command)) {
      const filename = trimQuotes(args).toLowerCase();
      const match = listFiles(api, session.path).find((entry) => itemName(api, entry).toLowerCase() === filename);
      if (!match) error(t.missingPath);
      else if (typeof match.textContent !== 'string') error(t.missingContent);
      else output(match.textContent.slice(0, 12000));
    } else if (/^(?:echo|write-output|write-host)$/.test(command)) {
      output(trimQuotes(args));
    } else if (!args && /^(?:ver|sysinfo)$/.test(command)) {
      output('Microsoft Windows [10.0.29716.1001] · SV09');
    } else if (!args && command === '$psversiontable' && session.profile !== 'cmd') {
      const info = profiles[session.profile];
      output('PSVersion     ' + info.version + '\nPSEdition     ' + info.edition
        + '\nPlatform      Win32NT\nArchitecture  ' + info.arch);
    } else if (!args && command === '$env:processor_architecture' && session.profile !== 'cmd') {
      output(profiles[session.profile].arch);
    } else if (!fromScript && /^(?:start|start-process)$/.test(command)) {
      const target = appId(api, args);
      if (target) api.open(target);
      else error(t.appMissing);
    } else {
      const target = fromScript ? null : appId(api, raw);
      if (target) api.open(target);
      else error(t.unsupported);
    }
  }

  function drawTable(parent, rows, t) {
    const scroller = element(parent, 'div', 'svdc-table-scroller');
    const table = element(scroller, 'table', 'svdc-table');
    const heading = element(element(table, 'thead'), 'tr');
    [t.packageName, 'ID', t.packageVersion, t.packageSource].forEach((label) => {
      element(heading, 'th', '', label).scope = 'col';
    });
    const body = element(table, 'tbody');
    for (const row of rows) {
      const tr = element(body, 'tr');
      row.forEach((cell) => element(tr, 'td', '', cell));
    }
  }

  function drawWelcome(output, id, t) {
    const info = profiles[id];
    let headline;
    if (id === 'cmd') headline = 'Microsoft Windows [' + t.version + ' ' + build + ']';
    else if (id === 'winget') headline = 'Windows Package Manager v' + info.version;
    else if (info.edition === 'Core') headline = 'PowerShell ' + info.version;
    else headline = (id.startsWith('ise') ? 'Windows PowerShell ISE 5.1' : 'Windows PowerShell 5.1')
      + (info.arch === 'x86' ? ' (x86)' : '');
    element(output, 'div', 'svdc-line svdc-welcome', headline);
  }

  function connectConsole(parent, session, api, t, close) {
    const shell = element(parent, 'section', 'svdc-shell');
    shell.dataset.profile = session.profile;
    const scroll = element(shell, 'div', 'svdc-scroll');
    const output = element(scroll, 'div', 'svdc-output');
    output.setAttribute('role', 'log');
    output.setAttribute('aria-label', t.output);
    const form = element(scroll, 'form', 'svdc-form');
    const mark = element(form, 'span', 'svdc-mark');
    mark.setAttribute('aria-hidden', 'true');
    const input = element(form, 'input', 'svdc-input rw-term-input');
    input.setAttribute('aria-label', t.prompt);
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.spellcheck = false;
    input.maxLength = 2048;
    input.value = session.draft;
    let historyIndex = session.history.length;

    const draw = () => {
      output.replaceChildren();
      if (session.welcome) drawWelcome(output, session.profile, t);
      for (const row of session.rows) {
        if (row.kind === 'table') drawTable(output, row.value, t);
        else element(output, 'div', 'svdc-line svdc-' + row.kind, row.value);
      }
      mark.textContent = promptText(session, api);
      scroll.scrollTop = scroll.scrollHeight;
    };

    input.addEventListener('input', () => {
      session.draft = input.value;
      historyIndex = session.history.length;
      session.recall = null;
    });
    input.addEventListener('keydown', (event) => {
      if (event.isComposing || event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      keyAction(event);
      if (historyIndex === session.history.length) session.recall = input.value;
      historyIndex = Math.max(0, Math.min(session.history.length,
        historyIndex + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = session.draft = session.history[historyIndex] ?? session.recall ?? '';
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const raw = input.value.trim();
      if (!raw) return;
      session.history.push(raw);
      if (session.history.length > 100) session.history.shift();
      historyIndex = session.history.length;
      input.value = session.draft = '';
      session.recall = null;
      runCommand(raw, session, api, t, close);
      draw();
    });
    scroll.addEventListener('click', (event) => {
      if (event.target === scroll || event.target === form || event.target === mark) input.focus();
    });
    draw();
    return { draw, focus: () => input.focus({ preventScroll: true }) };
  }

  function addIcon(parent, id, api) {
    if (typeof api.icon !== 'function') return;
    const icon = element(parent, 'span', 'svdc-profile-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = api.icon(id) || '';
  }

  function plainConsole(id, host, api, t, model) {
    model.session ??= shellSession(api, id);
    applyDirectory(model, model.session, api);
    element(host, 'aside', 'svdc-notice', t.packagesOnly);
    return connectConsole(host, model.session, api, t, api.close).focus;
  }

  function tabbedConsole(id, host, frame, api, t, model, signal) {
    const profile = terminalDefaults[id] ?? id;
    model.tabs ??= [shellSession(api, profile)];
    model.active ??= 0;
    applyDirectory(model, model.tabs[model.active], api);
    const title = frame?.querySelector('.rw-win-title');
    if (title) frame.classList.add('svdc-terminal-window');
    const head = element(title ?? host, 'div', 'svdc-tab-header');
    const strip = element(head, 'div', 'svdc-tab-list');
    strip.setAttribute('role', 'tablist');
    strip.setAttribute('aria-label', t.tabList);
    const plus = button(head, '+', () => newTab(profile), 'svdc-chrome-button', t.addTab);
    const dropdown = button(head, '⌄', () => toggleMenu(menu.hidden), 'svdc-chrome-button svdc-dropdown', t.selectProfile);
    dropdown.setAttribute('aria-expanded', 'false');
    const menu = element(head, 'div', 'svdc-profile-list');
    menu.hidden = true;
    menu.setAttribute('role', 'group');
    menu.setAttribute('aria-label', t.profileList);
    const notice = element(host, 'aside', 'svdc-notice');
    notice.textContent = (Object.hasOwn(terminalDefaults, id) ? profileName(id, t) + ' · ' : '') + t.simulation;
    const content = element(host, 'div', 'svdc-terminal-content');
    content.id = model.uid + '-terminal';
    content.setAttribute('role', 'tabpanel');

    let consoleView;
    function toggleMenu(visible) {
      menu.hidden = !visible;
      dropdown.setAttribute('aria-expanded', String(visible));
      if (visible) menu.querySelector('button')?.focus();
    }

    function switchTo(index, tabFocus = false) {
      if (index < 0 || index >= model.tabs.length) return;
      model.active = index;
      draw();
      if (tabFocus) strip.querySelector('[aria-selected="true"]')?.focus();
      else consoleView.focus();
    }

    function newTab(nextProfile) {
      toggleMenu(false);
      model.tabs.push(shellSession(api, nextProfile));
      switchTo(model.tabs.length - 1);
    }

    function closeTab(index) {
      if (model.tabs.length === 1) {
        api.close();
        return;
      }
      model.tabs.splice(index, 1);
      switchTo(model.active > index ? model.active - 1 : Math.min(model.active, model.tabs.length - 1));
    }

    for (const item of terminalProfiles) {
      const entry = button(menu, '', () => newTab(item), 'svdc-profile-option', profileName(item, t));
      addIcon(entry, item, api);
      element(entry, 'span', '', profileName(item, t));
    }

    function draw() {
      strip.replaceChildren();
      for (const [index, session] of model.tabs.entries()) {
        const group = element(strip, 'div', 'svdc-tab-group');
        group.setAttribute('role', 'presentation');
        group.dataset.active = String(index === model.active);
        const label = profileName(session.profile, t);
        const tab = button(group, '', () => switchTo(index), 'svdc-tab', label);
        tab.id = model.uid + '-tab-' + index;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', content.id);
        tab.tabIndex = index === model.active ? 0 : -1;
        tab.setAttribute('aria-selected', group.dataset.active);
        addIcon(tab, session.profile, api);
        element(tab, 'span', 'svdc-tab-name', label);
        const close = button(group, '×', () => closeTab(index), 'svdc-tab-close', t.closeTab + ' · ' + label);
        close.tabIndex = index === model.active ? 0 : -1;
        if (index === model.active) {
          content.setAttribute('aria-labelledby', tab.id);
          group.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        }
      }
      plus.disabled = model.tabs.length >= 20;
      dropdown.disabled = plus.disabled;
      content.replaceChildren();
      consoleView = connectConsole(content, model.tabs[model.active], api, t, () => closeTab(model.active));
    }

    const scope = frame ?? host;
    scope.addEventListener('pointerdown', (event) => {
      if (!menu.hidden && !menu.contains(event.target) && !dropdown.contains(event.target)) toggleMenu(false);
    }, { signal });
    scope.addEventListener('focusout', (event) => {
      if (!menu.hidden && event.relatedTarget && !head.contains(event.relatedTarget)) toggleMenu(false);
    }, { signal });
    scope.addEventListener('keydown', (event) => {
      if (event.isComposing) return;
      const ctrl = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (!menu.hidden && key === 'escape') {
        keyAction(event);
        toggleMenu(false);
        dropdown.focus();
      } else if (!menu.hidden && menu.contains(event.target) && (key === 'arrowup' || key === 'arrowdown')) {
        keyAction(event);
        const options = Array.from(menu.querySelectorAll('button'));
        const step = key === 'arrowup' ? -1 : 1;
        options[(options.indexOf(event.target) + step + options.length) % options.length].focus();
      } else if (ctrl && event.shiftKey && key === 't') {
        keyAction(event);
        if (!plus.disabled) newTab(profile);
      } else if (ctrl && event.shiftKey && key === 'w') {
        keyAction(event);
        closeTab(model.active);
      } else if ((ctrl && key === 'tab') || (event.target.getAttribute?.('role') === 'tab'
        && ['arrowleft', 'arrowright', 'home', 'end'].includes(key))) {
        keyAction(event);
        const total = model.tabs.length;
        const step = event.shiftKey || key === 'arrowleft' ? -1 : 1;
        const next = key === 'home' ? 0 : key === 'end' ? total - 1 : (model.active + step + total) % total;
        switchTo(next, key !== 'tab');
      }
    }, { signal });
    draw();
    return { head, focus: () => consoleView.focus() };
  }

  function scriptFilename(raw) {
    const value = raw.trim();
    if (!value || value.length > 110 || /[<>:"/\\|?*\u0000-\u001f]/.test(value)
      || /[. ]$/.test(value) || /^(?:CON|PRN|AUX|NUL|COM[0-9¹²³]|LPT[0-9¹²³])(?:\.|$)/i.test(value)) return '';
    return /\.ps1$/i.test(value) ? value : value + '.ps1';
  }

  function findScript(api, id) {
    if (!id) return null;
    for (const [path, entries] of Object.entries(api.state.arke?.fs ?? {})) {
      const file = entries.find((entry) => entry.id === id && /\.ps1$/i.test(entry.name)
        && typeof entry.textContent === 'string');
      if (file) return { path, file };
    }
    return null;
  }

  function iseSession(state) {
    let session = iseSessions.get(state);
    if (!session) {
      session = { drafts: new Map(), nextFile: 0 };
      iseSessions.set(state, session);
    }
    return session;
  }

  function dirtyScript(doc) {
    return doc.text !== doc.saved;
  }

  function rememberDrafts(state, model) {
    const docs = model.docs.filter(dirtyScript);
    const { drafts } = iseSession(state);
    if (!docs.length) {
      drafts.delete(model.id);
      return;
    }
    drafts.set(model.id, {
      docs: docs.map((doc) => ({ ...doc })),
      active: Math.max(0, docs.indexOf(model.docs[model.active])),
      nextScript: model.nextScript,
      commands: model.commands
    });
  }

  function restoreDrafts(state, model) {
    if (model.docs) return;
    const snapshot = iseSession(state).drafts.get(model.id);
    if (snapshot) {
      Object.assign(model, snapshot, {
        docs: snapshot.docs.map((doc) => ({ ...doc })),
        restored: true
      });
    }
  }

  function saveScript(api, script, raw, saveAs) {
    const current = saveAs ? null : findScript(api, script.fileId);
    let previous = current?.file;
    if (!saveAs && script.fileId && (!previous || previous.fixed || previous !== script.fileRef)) {
      return { error: 'unavailableScript' };
    }
    const name = scriptFilename(current?.file.name ?? raw);
    if (!name) return { error: 'invalidName' };
    const path = current?.path ?? 'desktop';
    const files = listFiles(api, path);
    if (!hasPath(api, path) || path === 'recycle' || api.files?.writable?.(path) === false) {
      return { error: 'unavailableScript' };
    }
    if (previous && previous.textContent !== script.saved) return { error: 'stale' };
    if (files.some((file) => file !== previous && itemName(api, file).toLowerCase() === name.toLowerCase())) {
      return { error: 'duplicate' };
    }
    if (!previous) {
      const session = iseSession(api.state);
      let id;
      do { id = 'sv09-ise-' + ++session.nextFile; }
      while (findScript(api, id) || api.files?.get?.(id));
      previous = { id, icon: 'terminal', typeKey: 'text' };
      files.push(previous);
    }
    const size = new TextEncoder().encode(script.text).length + ' B';
    Object.assign(previous, { name, size, textContent: script.text });
    Object.assign(script, { name, fileId: previous.id, fileRef: previous, saved: script.text });
    return { file: previous };
  }

  const editorExamples = [
    ['Clear-Host', 'Clear-Host'],
    ['Get-ChildItem', 'Get-ChildItem'],
    ['Get-Location', 'Get-Location'],
    ['Get-Help', 'Get-Help'],
    ['Write-Output', 'Write-Output "Hello, SV09!"'],
    ['Write-Host', 'Write-Host "Hello, SV09!"'],
    ['$PSVersionTable', '$PSVersionTable']
  ];

  function iseWindow(id, host, api, t, model) {
    const blankScript = () => ({ number: ++model.nextScript, text: '', saved: '', start: 0, end: 0 });
    model.nextScript ??= 0;
    model.docs ??= [blankScript()];
    model.active ??= 0;
    model.session ??= shellSession(api, id);
    applyDirectory(model, model.session, api);

    function openScript(file) {
      const index = model.docs.findIndex((doc) => doc.fileRef === file);
      if (index < 0) {
        model.docs.push({ ...blankScript(), name: file.name, fileId: file.id, fileRef: file,
          text: file.textContent, saved: file.textContent });
        return model.docs.length - 1;
      }
      const doc = model.docs[index];
      if (!dirtyScript(doc)) {
        const text = file.textContent;
        Object.assign(doc, { name: file.name, text, saved: text,
          start: Math.min(doc.start, text.length), end: Math.min(doc.end, text.length) });
      }
      return index;
    }

    const requested = findScript(api, api.options?.fileId)?.file;
    if (requested && model.requestedOptions !== api.options) {
      model.requestedOptions = api.options;
      model.active = openScript(requested);
    }
    const script = () => model.docs[model.active];
    const scriptLabel = (doc) => doc.name ?? t.untitled + doc.number + '.ps1';

    const bar = element(host, 'div', 'svdc-ise-menu');
    const fileMenuButton = button(bar, t.file, () => selectMenu(fileMenu, fileMenuButton));
    const viewMenuButton = button(bar, t.view, () => selectMenu(viewMenu, viewMenuButton));
    const fileMenu = element(bar, 'div', 'svdc-ise-popover');
    const viewMenu = element(bar, 'div', 'svdc-ise-popover svdc-ise-view-menu');
    const menus = [[fileMenu, fileMenuButton], [viewMenu, viewMenuButton]];
    for (const [menu, trigger] of menus) {
      menu.hidden = true;
      menu.setAttribute('role', 'group');
      menu.setAttribute('aria-label', trigger.textContent);
      trigger.setAttribute('aria-expanded', 'false');
    }
    function hideMenus() {
      for (const [menu, trigger] of menus) {
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      }
    }
    function selectMenu(menu, trigger) {
      const show = menu.hidden;
      hideMenus();
      if (show) {
        menu.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        menu.querySelector('button').focus();
      }
    }
    function menuItem(menu, label, action) {
      return button(menu, label, () => {
        hideMenus();
        action();
      });
    }

    const tools = element(host, 'div', 'svdc-ise-tools');
    function tool(glyph, label, action, className = '') {
      return button(tools, glyph, action, 'svdc-ise-tool ' + className, label);
    }
    const newDoc = () => {
      model.docs.push(blankScript());
      selectDoc(model.docs.length - 1);
    };
    tool('▤', t.newFile + ' (Ctrl+N)', newDoc);
    tool('▱', t.openFile + ' (Ctrl+O)', openPanel);
    tool('▣', t.save + ' (Ctrl+S)', saveActive);
    tool('▶', t.run + ' (F5)', () => run(false), 'svdc-ise-run');
    tool('▸', t.runSelection + ' (F8)', () => run(true), 'svdc-ise-run');
    const toggle = tool('▥', t.commands, () => changeCommands(), 'svdc-ise-toggle');
    menuItem(fileMenu, t.newFile, newDoc);
    menuItem(fileMenu, t.openFile, openPanel);
    menuItem(fileMenu, t.save, saveActive);
    menuItem(fileMenu, t.saveAs, () => savePanel(true));
    menuItem(fileMenu, t.close, () => closeDoc(model.active));
    menuItem(viewMenu, t.commands, () => changeCommands());
    const tabs = element(host, 'div', 'svdc-ise-tabs');
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', t.scriptList);
    const notice = element(host, 'aside', 'svdc-notice');
    notice.textContent = t.editorBoundary;
    const pane = element(host, 'div', 'svdc-ise-pane');
    const panel = element(pane, 'div', 'svdc-ise-dialog');
    panel.hidden = true;
    panel.setAttribute('role', 'group');
    const editor = element(pane, 'div', 'svdc-ise-editor');
    editor.id = model.uid + '-editor';
    editor.setAttribute('role', 'tabpanel');
    const gutter = element(editor, 'div', 'svdc-ise-gutter');
    gutter.setAttribute('aria-hidden', 'true');
    const numbers = element(gutter, 'div', 'svdc-ise-numbers');
    const area = element(editor, 'textarea', 'svdc-ise-area');
    area.maxLength = 32768;
    area.wrap = 'off';
    area.spellcheck = false;
    area.setAttribute('aria-label', t.editor);
    const consolePane = element(pane, 'div', 'svdc-ise-terminal');
    const consoleView = connectConsole(consolePane, model.session, api, t, api.close);
    const commandPane = element(pane, 'aside', 'svdc-ise-commands');
    const commandBar = element(commandPane, 'header', 'svdc-ise-cmd-label', t.commands);
    button(commandBar, '×', () => changeCommands(false), '', t.close);
    const filter = element(commandPane, 'input', 'svdc-ise-filter');
    filter.type = 'search';
    filter.placeholder = t.commandSearch;
    filter.setAttribute('aria-label', t.commandSearch);
    const commandList = element(commandPane, 'div', 'svdc-ise-cmd-list');
    commandList.setAttribute('aria-label', t.useCommands);
    const status = element(host, 'div', 'svdc-ise-status');
    const statusText = element(status, 'span', '', t.ready);
    statusText.setAttribute('role', 'status');
    const cursor = element(status, 'span', 'svdc-ise-position');

    function updateTabs() {
      tabs.replaceChildren();
      for (const [index, doc] of model.docs.entries()) {
        const group = element(tabs, 'div', 'svdc-ise-tab-pair');
        group.setAttribute('role', 'presentation');
        const active = String(index === model.active);
        group.dataset.active = active;
        const tab = button(group, scriptLabel(doc) + (dirtyScript(doc) ? '*' : ''), () => selectDoc(index), 'svdc-ise-tab');
        tab.id = model.uid + '-script-' + index;
        tab.tabIndex = index === model.active ? 0 : -1;
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-controls', editor.id);
        tab.setAttribute('aria-selected', active);
        const close = button(group, '×', () => closeDoc(index), 'svdc-tab-close', t.closeTab + ' · ' + scriptLabel(doc));
        close.tabIndex = index === model.active ? 0 : -1;
        if (index === model.active) {
          editor.setAttribute('aria-labelledby', tab.id);
          group.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        }
      }
    }
    function updateEditor() {
      const lines = area.value.split('\n');
      numbers.textContent = lines.map((_, index) => index + 1).join('\n');
      gutter.scrollTop = area.scrollTop;
      const prefix = area.value.slice(0, area.selectionStart);
      const line = prefix.split('\n').length;
      const col = prefix.length - prefix.lastIndexOf('\n');
      cursor.textContent = t.line + ' ' + line + ' · ' + t.col + ' ' + col + ' · ' + profiles[id].arch;
    }
    function trackSelection() {
      Object.assign(script(), { start: area.selectionStart, end: area.selectionEnd });
      updateEditor();
    }
    function updateScript() {
      const doc = script();
      const wasDirty = dirtyScript(doc);
      doc.text = area.value;
      if (wasDirty !== dirtyScript(doc)) updateTabs();
      trackSelection();
      statusText.textContent = t.ready;
    }
    function hidePanel() {
      panel.hidden = true;
      panel.replaceChildren();
    }
    function selectDoc(index, focus = true) {
      hidePanel();
      model.active = index;
      const doc = script();
      area.value = doc.text;
      area.setSelectionRange(doc.start, doc.end);
      updateTabs();
      updateEditor();
      statusText.textContent = t.ready;
      if (focus) area.focus({ preventScroll: true });
    }
    function showPanel(title) {
      panel.replaceChildren();
      panel.hidden = false;
      panel.setAttribute('aria-label', title);
      element(panel, 'strong', 'svdc-ise-dialog-title', title);
    }
    function cancelPanel() {
      hidePanel();
      area.focus({ preventScroll: true });
    }
    function openPanel() {
      showPanel(t.openFromDesktop);
      const docs = listFiles(api, 'desktop').filter((entry) =>
        typeof entry.textContent === 'string' && /\.ps1$/i.test(entry.name));
      if (docs.length) {
        const choices = element(panel, 'div', 'svdc-ise-open-list');
        for (const entry of docs) {
          button(choices, entry.name, () => selectDoc(openScript(entry)));
        }
        choices.querySelector('button')?.focus();
      } else {
        element(panel, 'p', 'svdc-ise-empty', t.noScripts);
      }
      const cancel = button(panel, t.cancel, cancelPanel);
      if (!docs.length) cancel.focus();
    }
    function completeSave() {
      cancelPanel();
      updateTabs();
      statusText.textContent = t.saved;
      api.refresh?.();
    }
    function savePanel(saveAs, reason = '') {
      showPanel(t.saveToDesktop);
      const doc = script();
      const form = element(panel, 'form', 'svdc-ise-save-form');
      const label = element(form, 'label', '', t.scriptName);
      const input = element(label, 'input', 'svdc-ise-filename');
      input.value = scriptLabel(doc);
      input.maxLength = 110;
      input.setAttribute('autocomplete', 'off');
      const feedback = element(form, 'div', 'svdc-ise-error', reason);
      feedback.setAttribute('role', 'status');
      const actions = element(form, 'div', 'svdc-ise-actions');
      button(actions, t.save, () => {}, 'svdc-ise-primary').type = 'submit';
      button(actions, t.cancel, cancelPanel);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const result = saveScript(api, doc, input.value, saveAs);
        if (result.error) feedback.textContent = t[result.error];
        else completeSave();
      });
      input.focus();
      input.select();
    }
    function saveActive() {
      const doc = script();
      if (!doc.fileId) {
        savePanel(true);
        return;
      }
      const result = saveScript(api, doc, doc.name, false);
      if (result.error) savePanel(true, t[result.error]);
      else completeSave();
    }
    function closeDoc(index) {
      const remove = () => {
        model.docs.splice(index, 1);
        if (!model.docs.length) model.docs.push(blankScript());
        selectDoc(model.active > index ? model.active - 1 : Math.min(model.active, model.docs.length - 1));
      };
      if (dirtyScript(model.docs[index])) {
        showPanel(t.discardPrompt);
        const actions = element(panel, 'div', 'svdc-ise-actions');
        button(actions, t.discard, remove);
        button(actions, t.cancel, cancelPanel).focus();
      } else remove();
    }
    function run(selection) {
      const source = selection && area.selectionStart !== area.selectionEnd
        ? area.value.slice(area.selectionStart, area.selectionEnd)
        : selection ? area.value.split('\n')[area.value.slice(0, area.selectionStart).split('\n').length - 1]
          : area.value;
      const lines = source.split(/\r?\n/);
      if (lines.length > 200) {
        statusText.textContent = t.scriptLimit;
        return;
      }
      for (const line of lines) runCommand(line, model.session, api, t, () => {}, true);
      consoleView.draw();
      statusText.textContent = t.running;
    }
    function insertExample(value) {
      const offset = area.selectionStart;
      area.setRangeText(value, offset, area.selectionEnd, 'end');
      updateScript();
      area.focus();
    }
    function commandChoices() {
      commandList.replaceChildren();
      const value = filter.value.toLowerCase();
      for (const [label, example] of editorExamples) {
        if (label.toLowerCase().includes(value)) {
          button(commandList, label, () => insertExample(example), '', t.insert + ' · ' + label);
        }
      }
    }
    function changeCommands(show = commandPane.hidden) {
      model.commands = show;
      commandPane.hidden = !show;
      pane.dataset.commands = String(show);
      toggle.setAttribute('aria-pressed', String(show));
      if (show) filter.focus();
      else area.focus();
    }
    commandPane.hidden = model.commands !== true;
    pane.dataset.commands = String(!commandPane.hidden);
    toggle.setAttribute('aria-pressed', String(!commandPane.hidden));
    filter.addEventListener('input', commandChoices);
    area.addEventListener('input', updateScript);
    for (const event of ['scroll', 'keyup', 'select', 'click']) area.addEventListener(event, trackSelection);
    host.addEventListener('pointerdown', (event) => {
      if (!bar.contains(event.target)) hideMenus();
    });
    host.addEventListener('keydown', (event) => {
      if (event.isComposing) return;
      const key = event.key.toLowerCase();
      const ctrl = event.ctrlKey || event.metaKey;
      if (key === 'escape' && !panel.hidden) {
        keyAction(event);
        cancelPanel();
      } else if (key === 'escape' && menus.some(([menu]) => !menu.hidden)) {
        keyAction(event);
        const [, trigger] = menus.find(([menu]) => !menu.hidden);
        hideMenus();
        trigger.focus();
      } else if ((ctrl && ['n', 'o', 's'].includes(key)) || key === 'f5' || key === 'f8') {
        keyAction(event);
        if (key === 'n') newDoc();
        else if (key === 'o') openPanel();
        else if (key === 's') {
          if (event.shiftKey) savePanel(true);
          else saveActive();
        } else run(key === 'f8');
      } else if (event.target.getAttribute?.('role') === 'tab' && ['arrowleft', 'arrowright'].includes(key)) {
        keyAction(event);
        const step = key === 'arrowleft' ? -1 : 1;
        selectDoc((model.active + step + model.docs.length) % model.docs.length, false);
        tabs.querySelector('[aria-selected="true"]')?.focus();
      }
    });
    commandChoices();
    selectDoc(model.active, false);
    if (model.restored) {
      statusText.textContent = t.restored;
      model.restored = false;
    }
    return () => area.focus({ preventScroll: true });
  }

  function mount(id, body, api) {
    if (id !== 'cmd' && !Object.hasOwn(names, id) && !Object.hasOwn(terminalDefaults, id)) return;
    const frame = body.closest('.rw-win');
    const previous = sessions.get(body);
    if (previous && previous.id !== id) previous.dispose?.();
    const model = previous?.id === id ? previous : { id, uid: 'svdc-' + ++mountSequence };
    model.dispose?.();
    sessions.set(body, model);
    const controller = new AbortController();
    const { signal } = controller;
    const t = translations[api.lang] ?? translations.en;
    const areISE = id === 'ise' || id === 'ise86';
    const appearance = areISE ? 'ise' : id === 'winget' ? 'winget' : 'terminal';
    body.replaceChildren();
    const host = element(body, 'div', 'svdc-surface svdc-' + appearance);
    const hadFocus = model.restoreFocus;
    let focus;
    let head;
    if (areISE) {
      frame?.classList.add('svdc-ise-window');
      restoreDrafts(api.state, model);
      focus = iseWindow(id, host, api, t, model);
    } else if (id === 'winget') {
      frame?.classList.add('svdc-winget-window');
      focus = plainConsole(id, host, api, t, model);
    } else {
      ({ head, focus } = tabbedConsole(id, host, frame, api, t, model, signal));
    }
    frame?.addEventListener('focus', (event) => {
      if (event.target === frame && !frame.inert) focus();
    }, { signal });
    if (hadFocus && !frame?.inert) focus();
    const dispose = () => {
      if (model.dispose !== dispose) return;
      model.restoreFocus = host.contains(body.ownerDocument.activeElement)
        || Boolean(head?.contains(body.ownerDocument.activeElement));
      if (areISE) rememberDrafts(api.state, model);
      controller.abort();
      head?.remove();
      host.remove();
      frame?.classList.remove('svdc-terminal-window', 'svdc-ise-window', 'svdc-winget-window');
      model.dispose = null;
    };
    model.dispose = dispose;
    return dispose;
  }

  window.SV09Console = { mount };
})();
