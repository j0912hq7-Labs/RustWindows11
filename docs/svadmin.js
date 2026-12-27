(() => {
  'use strict';

  const sessions = new WeakMap();
  const apps = {
    taskschd: ['任务计划程序', 'Task Scheduler', '작업 스케줄러'],
    perfmon: ['性能监视器', 'Performance Monitor', '성능 모니터'],
    services: ['服务', 'Services', '서비스'],
    secpol: ['本地安全策略', 'Local Security Policy', '로컬 보안 정책'],
    admin: ['管理工具', 'Administrative Tools', '관리 도구'],
    com: ['组件服务', 'Component Services', '구성 요소 서비스'],
    compmgmt: ['计算机管理', 'Computer Management', '컴퓨터 관리'],
    resmon: ['资源监视器', 'Resource Monitor', '리소스 모니터'],
    firewall: ['高级安全 Windows Defender 防火墙', 'Windows Defender Firewall with Advanced Security', '고급 보안이 포함된 Windows Defender 방화벽']
  };
  const labels = {
    file:['文件','File','파일'], action:['操作','Action','동작'], view:['查看','View','보기'],
    root:['返回根目录','Go to root','루트로 이동'], back:['后退','Back','뒤로'],
    forward:['前进','Forward','앞으로'], refresh:['刷新','Refresh','새로 고침'],
    filter:['筛选此视图','Filter this view','이 보기 필터링'], clear:['清除筛选','Clear filter','필터 지우기'],
    name:['名称','Name','이름'], status:['状态','Status','상태'], source:['来源','Source','원본'],
    desc:['说明','Description','설명'], properties:['属性','Properties','속성'], details:['详细信息','Details','자세히'],
    actions:['操作','Actions','동작'], close:['关闭','Close','닫기'], open:['打开','Open','열기'],
    apply:['应用','Apply','적용'], saved:['此会话已更新','Session updated','세션이 업데이트되었습니다'],
    updated:['视图已刷新','View refreshed','보기를 새로 고쳤습니다'], sim:['网页模拟','Web simulation','웹 시뮬레이션'],
    sample:['模拟数据','Simulated data','시뮬레이션 데이터'], tree:['控制台树','Console tree','콘솔 트리'],
    expand:['展开或折叠','Expand or collapse','확장 또는 축소'],
    empty:['没有匹配的项目','No matching items','일치하는 항목이 없습니다'], count:['个项目','items','개 항목'],
    selection:['当前选中','Selected item','선택한 항목'], enabled:['已启用','Enabled','사용'], disabled:['已禁用','Disabled','사용 안 함'],
    ready:['准备就绪','Ready','준비'], running:['正在运行','Running','실행 중'], stopped:['已停止','Stopped','중지됨'],
    start:['启动','Start','시작'], stop:['停止','Stop','중지'], restart:['重新启动','Restart','다시 시작'],
    run:['运行','Run','실행'], end:['结束','End','끝내기'], enable:['启用','Enable','사용'], disable:['禁用','Disable','사용 안 함'],
    create:['创建','Create','만들기'], remove:['删除','Remove','제거'], cancel:['取消','Cancel','취소'],
    auto:['自动','Automatic','자동'], manual:['手动','Manual','수동'], local:['本地','Local','로컬'],
    computer:['本地计算机','Local Computer','로컬 컴퓨터'], folder:['文件夹','Folder','폴더'], general:['常规','General','일반'], history:['历史记录','History','기록'],
    yes:['是','Yes','예'], no:['否','No','아니요'], overview:['概述','Overview','개요'], type:['类型','Type','유형'],
    pause:['暂停采样','Pause sampling','샘플링 일시 중지'], resume:['继续采样','Resume sampling','샘플링 계속'],
    cards:['图标视图','Icons','아이콘'], list:['详细信息视图','Details view','자세히 보기'],
    startup:['启动类型','Startup Type','시작 유형'], account:['登录身份','Log On As','로그온 계정'], program:['程序','Program','프로그램'],
    sysTools:['系统工具','System Tools','시스템 도구'], events:['事件查看器','Event Viewer','이벤트 뷰어'],
    devmgr:['设备管理器','Device Manager','장치 관리자'], registry:['注册表编辑器','Registry Editor','레지스트리 편집기'],
    trigger:['触发器','Triggers','트리거'], next:['下次运行时间','Next Run Time','다음 실행 시간'], last:['上次运行时间','Last Run Time','마지막 실행 시간'],
    daily:['每天','Daily','매일'], logon:['登录时','At log on','로그온할 때'], idle:['空闲时','On idle','유휴 상태일 때'],
    value:['安全设置','Security Setting','보안 설정'], all:['所有','All','모두'], protocol:['协议','Protocol','프로토콜'],
    domain:['域','Domain','도메인'], private:['专用','Private','개인'], public:['公用','Public','공용'],
    profile:['配置文件','Profile','프로필'], effect:['操作','Action','동작'], allow:['允许','Allow','허용'], block:['阻止','Block','차단'],
    identity:['标识','Identity','ID'], server:['服务器','Server','서버'], library:['库','Library','라이브러리'], service:['服务','Service','서비스'],
    cpu:['处理器','Processor','프로세서'], memory:['内存','Memory','메모리'], disk:['磁盘','Disk','디스크'], network:['网络','Network','네트워크'],
    interval:['采样间隔（秒）','Sample interval (seconds)','샘플 간격(초)'],
    report:['最后报告','Last Report','마지막 보고서'], normal:['正常','Healthy','정상']
  };

  const colors = ['#1769ad','#6245ab','#943f75','#9a5316'];
  const metrics = ['cpu','memory','disk','network'];
  const glyphs = {
    folder:'M2 5h6l2 2h10v11H2z M2 8h18', computer:'M2 3h18v12H2z M11 15v4 M7 19h8',
    clock:'M11 2a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M11 6v6l4 2',
    gear:'M8 3h6l1 3 3 1 1 5-3 2-1 4H9l-2-3-4-1-1-5 4-2z M11 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    shield:'M11 2 3 5v6c0 4 3 7 8 9 5-2 8-5 8-9V5z M7 11l3 3 5-6',
    cube:'M11 2 3 6v10l8 4 8-4V6z M3 6l8 4 8-4 M11 10v10', drive:'M4 5h14l2 8v4H2v-4z M2 13h18 M16 15h2 M5 15h2',
    chart:'M3 3v16h17 M5 15l4-6 4 3 6-8', list:'M7 5h12 M7 11h12 M7 17h12 M3 5h1 M3 11h1 M3 17h1',
    page:'M5 2h8l5 5v13H5z M13 2v6h5 M8 12h7 M8 16h7', search:'M9 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12z M14 14l6 6',
    back:'M12 4 5 11l7 7 M5 11h14', forward:'M10 4l7 7-7 7 M3 11h14', refresh:'M18 8a7 7 0 1 0 1 5 M18 3v5h-5',
    play:'M7 4l12 7-12 7z', stop:'M5 5h12v12H5z', plus:'M11 3v16 M3 11h16', more:'M4 11h1 M10 11h2 M17 11h1',
    chevron:'M9 6l5 5-5 5', down:'M6 9l5 5 5-5', box:'M2 4h18v14H2z M2 8h18 M8 8v10',
    user:'M11 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M3 19a8 6 0 0 1 16 0', check:'M4 11l5 5 9-10'
  };
  const appGlyph = {
    taskschd:'clock', perfmon:'chart', services:'gear', secpol:'shield', admin:'folder',
    com:'cube', compmgmt:'computer', resmon:'chart', firewall:'shield'
  };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  const icon = (name, tone = name) =>
    '<svg class="svadm-glyph" data-tone="' + esc(tone) + '" viewBox="0 0 22 22" aria-hidden="true"><path d="' +
    glyphs[name] + '"/></svg>';
  const node = (id, title, glyph = 'folder', children = []) => ({id, title, glyph, children});
  const row = (id, name, values = {}, glyph = 'page') => ({id, name, glyph, ...values});
  const action = (key, text, glyph, disabled = false) => ({key, text, glyph, disabled});
  const column = (key, title = key) => ({key, title});
  const field = (key, title, value, options, input = 'text') => ({key, title, value, options, input});


  function sessionDefaults() {
    const service = (id, name, desc, status, startup, account='Local System') =>
      row(id, name, {desc,status,startup,account}, 'gear');
    const task = (id, name, folder, status, trigger, next, last) =>
      row(id, name, {folder,status,trigger,next,last,log:[]}, 'clock');
    const policy = (id, name, value, input, max) => row(id,name,{value,input,max},'shield');
    const component = (id, name, status, kind, identity) => row(id,name,{status,kind,identity},'cube');
    const rule = (id, name, status, profile, effect, protocol) => row(id,name,{status,profile,effect,protocol},'shield');
    return {
      views:new Map(), watchers:new Set(), nonce:0,
      services:[
        service('AudioSrv',['Windows 音频','Windows Audio','Windows 오디오'],['管理应用和设备的音频。','Manages audio for apps and devices.','앱 및 장치의 오디오를 관리합니다.'],'running','auto','Local Service'),
        service('BFE',['基本筛选引擎','Base Filtering Engine','기본 필터링 엔진'],['为防火墙提供筛选服务。','Provides filtering services for the firewall.','방화벽 필터링 서비스를 제공합니다.'],'running','auto','Local Service'),
        service('BITS',['后台智能传输服务','Background Intelligent Transfer Service','Background Intelligent Transfer Service'],['使用空闲带宽进行后台传输。','Transfers data using idle bandwidth.','유휴 대역폭을 사용하여 데이터를 전송합니다.'],'stopped','manual'),
        service('Dnscache',['DNS 客户端','DNS Client','DNS 클라이언트'],['缓存名称解析结果。','Caches name resolution results.','이름 확인 결과를 캐시합니다.'],'running','auto','Network Service'),
        service('EventLog',['Windows 事件日志','Windows Event Log','Windows 이벤트 로그'],['记录系统和应用程序事件。','Records system and application events.','시스템 및 응용 프로그램 이벤트를 기록합니다.'],'running','auto','Local Service'),
        service('Schedule',apps.taskschd,['按计划运行任务。','Runs tasks on a schedule.','일정에 따라 작업을 실행합니다.'],'running','auto'),
        service('Spooler',['打印后台处理程序','Print Spooler','인쇄 스풀러'],['管理打印任务队列。','Manages the print queue.','인쇄 작업 대기열을 관리합니다.'],'stopped','manual'),
        service('W32Time',['Windows 时间','Windows Time','Windows 시간'],['为系统提供时间同步。','Provides time synchronization.','시간 동기화를 제공합니다.'],'stopped','manual','Local Service'),
        service('Winmgmt',['Windows 管理规范','Windows Management Instrumentation','Windows Management Instrumentation'],['提供管理信息和事件。','Provides management information and events.','관리 정보 및 이벤트를 제공합니다.'],'running','auto')
      ],
      tasks:[
        task('maintenance',['维护检查','Maintenance Check','유지 관리 검사'],'library','ready','daily','03:00','02:59'),
        task('inventory',['系统清单','System Inventory','시스템 인벤토리'],'library','disabled','logon','—','—'),
        task('idle',['空闲维护','Idle Maintenance','유휴 유지 관리'],'windowsTasks','ready','idle','—','00:16'),
        task('cleanup',['临时数据清理','Temporary Data Cleanup','임시 데이터 정리'],'windowsTasks','ready','daily','04:30','04:30')
      ],
      policies:{
        passwords:[
          policy('length',['密码长度最小值','Minimum password length','최소 암호 길이'],8,'number',128),
          policy('age',['密码最长使用期限','Maximum password age','최대 암호 사용 기간'],42,'number',365),
          policy('complex',['密码必须符合复杂性要求','Password must meet complexity requirements','암호는 복잡성을 만족해야 함'],'enabled'),
          policy('remembered',['强制密码历史','Enforce password history','최근 암호 기억'],5,'number',24)
        ],
        lockout:[
          policy('limit',['帐户锁定阈值','Account lockout threshold','계정 잠금 임계값'],10,'number',999),
          policy('lockTime',['帐户锁定时间','Account lockout duration','계정 잠금 기간'],15,'number',999)
        ],
        audit:[
          policy('logonAudit',['审核登录事件','Audit logon events','로그온 이벤트 감사'],'enabled'),
          policy('objectAudit',['审核对象访问','Audit object access','개체 액세스 감사'],'disabled'),
          policy('changeAudit',['审核策略更改','Audit policy change','정책 변경 감사'],'enabled')
        ],
        rights:[
          policy('localLogon',['允许本地登录','Allow log on locally','로컬 로그온 허용'],'Administrators, Users','text'),
          policy('shutdown',['关闭系统','Shut down the system','시스템 종료'],'Administrators, Users','text')
        ],
        security:[
          policy('guest',['帐户：来宾帐户状态','Accounts: Guest account status','계정: 게스트 계정 상태'],'disabled'),
          policy('warning',['交互式登录：提示信息文本','Interactive logon: Message text','대화형 로그온: 메시지 텍스트'],'','text')
        ]
      },
      com:{
        comApps:[
          component('catalog',['系统应用程序','System Application','시스템 응용 프로그램'],'enabled','server','Local System'),
          component('libraryCom',['目录组件','Catalog Components','카탈로그 구성 요소'],'enabled','library','Interactive User'),
          component('reports',['报告组件','Report Components','보고서 구성 요소'],'disabled','server','Interactive User')
        ],
        dcom:[
          component('securityCenter','Security Center Broker','enabled','server','Local Service'),
          component('runtimeBroker','RuntimeBroker','enabled','server','Interactive User'),
          component('shellService','Shell Service Host','enabled','server','Local System')
        ],
        dtc:[component('localDtc',['本地 DTC','Local DTC','로컬 DTC'],'stopped','service','Network Service')]
      },
      fw:{
        profiles:{domain:true,private:true,public:true},
        inbound:[
          rule('core',['核心网络诊断','Core Networking Diagnostics','핵심 네트워킹 진단'],'enabled','all','allow','ICMPv4'),
          rule('media',['媒体设备发现','Media Device Discovery','미디어 장치 검색'],'disabled','private','allow','UDP'),
          rule('fileShare',['文件和打印机共享','File and Printer Sharing','파일 및 프린터 공유'],'disabled','private','allow','TCP')
        ],
        outbound:[
          rule('dns',['DNS 客户端','DNS Client','DNS 클라이언트'],'enabled','all','allow','UDP'),
          rule('updates',['更新服务','Update Service','업데이트 서비스'],'enabled','all','allow','TCP'),
          rule('guestApps',['来宾应用','Guest Apps','게스트 앱'],'enabled','public','block','TCP')
        ],
        connection:[rule('diagnostic',['诊断连接','Diagnostic Connection','진단 연결'],'disabled','private','allow','TCP')]
      },
      collectors:[
        row('systemPerf',['系统性能','System Performance','시스템 성능'],{status:'stopped',interval:15,report:'—'},'chart'),
        row('systemDiag',['系统诊断','System Diagnostics','시스템 진단'],{status:'stopped',interval:10,report:'—'},'chart')
      ]
    };
  }

  function defaultLocation(id) {
    return {services:'serviceList', com:'myComputer'}[id] || 'main';
  }

  function initView(session, id) {
    const place = defaultLocation(id);
    if (!session.views.has(id)) session.views.set(id, {
      location:place, trail:[place], index:0, closed:new Set(), filters:{}, selected:{}, sorting:{}, tabs:{},
      layout:'cards', compact:false, paused:false, tick:9, counters:new Set(['cpu']), resCollapsed:new Set()
    });
    return session.views.get(id);
  }


  function makeTree(id) {
    const root = children => node('main', apps[id], appGlyph[id], children);
    switch (id) {
      case 'taskschd':
        return root([node('library',['任务计划程序库','Task Scheduler Library','작업 스케줄러 라이브러리'],'folder',[
          node('windowsTasks','Microsoft / Windows')])]);
      case 'perfmon':
        return root([node('monitoring',['监视工具','Monitoring Tools','모니터링 도구'],'folder',[node('graph',apps.perfmon,'chart')]),
          node('collectors',['数据收集器集','Data Collector Sets','데이터 수집기 집합'],'folder',[
            node('userCollectors',['用户定义','User Defined','사용자 정의']),node('systemCollectors',['系统','System','시스템'])]),
          node('reports',['报告','Reports','보고서'],'folder',[node('systemReports',['系统报告','System Reports','시스템 보고서'])])]);
      case 'services':
        return root([node('serviceList',['服务(本地)','Services (Local)','서비스(로컬)'],'gear')]);
      case 'secpol':
        return root([node('accounts',['帐户策略','Account Policies','계정 정책'],'folder',[
          node('passwords',['密码策略','Password Policy','암호 정책']),node('lockout',['帐户锁定策略','Account Lockout Policy','계정 잠금 정책'])]),
        node('localPolicies',['本地策略','Local Policies','로컬 정책'],'folder',[
          node('audit',['审核策略','Audit Policy','감사 정책']),node('rights',['用户权限分配','User Rights Assignment','사용자 권한 할당']),
          node('security',['安全选项','Security Options','보안 옵션'])]),
        node('fwLink',apps.firewall,'shield')]);
      case 'com':
        return root([node('computers',['计算机','Computers','컴퓨터'],'computer',[
          node('myComputer',['我的电脑','My Computer','내 컴퓨터'],'computer',[
            node('comApps',['COM+ 应用程序','COM+ Applications','COM+ 응용 프로그램'],'cube'),
            node('dcom',['DCOM 配置','DCOM Config','DCOM 구성'],'cube'),
            node('dtc',['分布式事务协调器','Distributed Transaction Coordinator','분산 트랜잭션 코디네이터'],'gear')])])]);
      case 'compmgmt':
        return root([node('systemTools',labels.sysTools,'folder',[
          node('taskLink',apps.taskschd,'clock'),node('eventLink',labels.events,'page'),
          node('sharedFolders',['共享文件夹','Shared Folders','공유 폴더']),
          node('users',['本地用户和组','Local Users and Groups','로컬 사용자 및 그룹'],'user'),
          node('performance',apps.perfmon,'chart'),node('deviceManager',labels.devmgr,'gear')]),
          node('storage',['存储','Storage','저장소'],'folder',[node('diskManagement',['磁盘管理','Disk Management','디스크 관리'],'drive')]),
          node('serviceApps',['服务和应用程序','Services and Applications','서비스 및 응용 프로그램'],'folder',[
            node('serviceList',apps.services,'gear'),node('wmi',['WMI 控件','WMI Control','WMI 컨트롤'],'gear')])]);
      case 'firewall':
        return root([node('inbound',['入站规则','Inbound Rules','인바운드 규칙'],'shield'),
          node('outbound',['出站规则','Outbound Rules','아웃바운드 규칙'],'shield'),
          node('connection',['连接安全规则','Connection Security Rules','연결 보안 규칙'],'shield'),
          node('monitor',['监视','Monitoring','모니터링'],'chart')]);
      case 'resmon':
        return root(metrics.map(key => node(key,labels[key],'chart')));
      default:
        return root([]);
    }
  }

  function flatten(tree, parent, map = new Map()) {
    map.set(tree.id,{...tree,parent});
    tree.children.forEach(child => flatten(child,tree.id,map));
    return map;
  }

  function servicePane(session) {
    return {kind:'service', rows:session.services, cols:['name','desc','status','startup','account'].map(key => column(key)),
      tabs:['general','account'], adorn:'service'};
  }

  function taskPane(session, place) {
    const folder = place === 'taskLink' ? 'library' : place;
    return {kind:'task', rows:session.tasks.filter(item => item.folder === folder),
      cols:['name','status','trigger','next','last'].map(key => column(key)), tabs:['general','trigger','history'],
      folder, adorn:'task'};
  }

  const links = {
    eventLink:'events', performance:'perfmon', deviceManager:'devmgr', fwLink:'firewall'
  };
  const controlShortcuts = [
    'com','compmgmt','defrag','cleanmgr','events','secpol','odbc32','odbc64','perfmon','printmgmt','registry',
    'resmon','services','msconfig','systeminfo','taskschd','firewall','memdiag'
  ];

  const localDisks = [
    row('system','SV09 (C:)',{part:'NTFS',capacity:'120 GB',free:'71.8 GB',status:'normal',role:['启动、分页文件','Boot, Page File','부팅, 페이지 파일']},'drive'),
    row('efi',['EFI 系统分区','EFI System Partition','EFI 시스템 파티션'],{part:'FAT32',capacity:'260 MB',free:'—',status:'normal',role:'EFI'},'drive'),
    row('recovery',['恢复分区','Recovery Partition','복구 파티션'],{part:'NTFS',capacity:'750 MB',free:'—',status:'normal',role:'WinRE'},'drive')
  ];
  const resourceRows = [
    row('arke','arke.exe',{pid:2140,cpu:19,memory:212,disk:9,network:1,threads:32,status:'running',desc:['文件资源管理器','File Explorer','파일 탐색기']},'page'),
    row('argus','argus.exe',{pid:3152,cpu:10,memory:86,disk:3,network:0,threads:16,status:'running',desc:['任务管理器','Task Manager','작업 관리자']},'page'),
    row('svc','svchost.exe',{pid:892,cpu:4,memory:71,disk:2,network:6,threads:11,status:'running',desc:['服务主机','Service Host','서비스 호스트']},'gear'),
    row('dwm','dwm.exe',{pid:904,cpu:8,memory:115,disk:1,network:0,threads:10,status:'running',desc:['桌面窗口管理器','Desktop Window Manager','바탕 화면 창 관리자']},'page'),
    row('console','mmc.exe',{pid:4820,cpu:3,memory:47,disk:1,network:0,threads:7,status:'running',desc:['管理控制台','Management Console','관리 콘솔']},'box'),
    row('shell','shellexperiencehost.exe',{pid:2744,cpu:6,memory:103,disk:4,network:2,threads:14,status:'running',desc:['桌面外壳','Desktop shell','데스크톱 셸']},'page')
  ];
  const resourceHeads = {
    process:['进程','Processes','프로세스'], pid:'PID', cpu:'CPU (%)', memory:['工作集 (MB)','Working Set (MB)','작업 집합 (MB)'],
    disk:['磁盘 I/O (KB/秒)','Disk I/O (KB/s)','디스크 I/O (KB/초)'],
    network:['网络 I/O (KB/秒)','Network I/O (KB/s)','네트워크 I/O (KB/초)'],
    threads:['线程数','Threads','스레드'], name:['映像','Image','이미지']
  };

  function resourceTable(tick, place) {
    const category = place === 'main' ? 'cpu' : place;
    const decorate = item => {
      const change = (tick + item.pid) % 8;
      const sample = key => item[key] ? item[key] + change : 0;
      return {...item,cpu:sample('cpu'),disk:sample('disk'),network:sample('network')};
    };
    const keys = {
      cpu:['name','pid','desc','status','threads','cpu'], memory:['name','pid','memory','status'],
      disk:['name','pid','disk','status'], network:['name','pid','network','status']
    }[category];
    return {kind:'resource',adorn:'resource',rows:resourceRows.map(decorate),cols:keys.map(key => column(key,resourceHeads[key] || key))};
  }

  function placePane(context) {
    const {id, session, view, current, api, title} = context;
    const place = current.id;
    const cols = (...keys) => keys.map(key => column(key));
    const folder = () => ({
      kind:'folder',rows:current.children.map(item => row(item.id,item.title,{navigate:item.id,type:'folder'},item.glyph)),
      cols:[column('name'),column('type')], list:true
    });
    const launch = target => ({kind:'launch', target, rows:[row(target,title(target),{},appGlyph[target] || 'page')], cols:cols('name')});
    if (id === 'admin') return {kind:'admin',rows:controlShortcuts.map(key =>
      row(key,title(key),{type:['快捷方式','Shortcut','바로 가기']},appGlyph[key] || 'page')),
      cols:cols('name','type')};
    if (id === 'resmon') return resourceTable(view.tick,place);
    if (links[place]) return launch(links[place]);
    if (id === 'services' || place === 'serviceList') return servicePane(session);
    if (place === 'taskLink' || place === 'library' || place === 'windowsTasks') return taskPane(session,place);
    if (id === 'taskschd' && place === 'main') return {
      kind:'taskHome',rows:session.tasks,cols:cols('name','status','trigger','last'),adorn:'taskHome'
    };
    if (session.policies[place]) return {kind:'policy',rows:session.policies[place],cols:cols('name','value')};
    if (session.com[place]) return {kind:'component',rows:session.com[place],cols:['name','kind','status','identity'].map(key => column(key,key === 'kind' ? 'type' : key))};
    if (id === 'perfmon') {
      if (place === 'main' || place === 'graph') return {kind:'perf',rows:[],cols:[],adorn:'perf'};
      if (place === 'userCollectors' || place === 'systemCollectors') {
        return {kind:'collector',rows:session.collectors.filter(item => !!item.custom === (place === 'userCollectors')),cols:cols('name','status','interval','report')};
      }
      if (place === 'systemReports') return {kind:'report',rows:session.collectors.filter(item => item.report !== '—'),cols:cols('name','report')};
    }
    if (id === 'firewall') {
      if (place === 'main') {
        if (typeof api.state?.security?.firewallOn === 'boolean') session.fw.profiles.private = api.state.security.firewallOn;
        return {kind:'profiles',rows:Object.entries(session.fw.profiles).map(([key,value]) =>
          row(key,key,{status:value?'enabled':'disabled',effect:'block'},'shield')),cols:cols('name','status'),adorn:'profiles'};
      }
      if (place === 'monitor') return {kind:'monitor',rows:[...session.fw.inbound,...session.fw.outbound].filter(item => item.status === 'enabled'),cols:cols('name','profile','effect','protocol')};
      return {kind:'rule',rows:session.fw[place],cols:cols('name','status','profile','effect','protocol')};
    }
    if (place === 'diskManagement') return {
      kind:'disks',rows:localDisks.map(d=>d.id==='system' && api.drive ? {...d,free:api.drive.free+' GB'} : d),cols:[column('name',['卷','Volume','볼륨']),column('part',['文件系统','File System','파일 시스템']),
        column('status'),column('capacity',['容量','Capacity','용량']),column('free',['可用空间','Free Space','여유 공간'])],adorn:'disks'
    };
    if (place === 'users') return {kind:'inspect',rows:[
      row('admin','Administrator',{type:['内置帐户','Built-in account','기본 제공 계정'],status:'enabled'},'user'),
      row('guest','Guest',{type:['内置帐户','Built-in account','기본 제공 계정'],status:'disabled'},'user'),
      row('users','Users',{type:['本地组','Local group','로컬 그룹'],status:'enabled'},'user')
    ],cols:cols('name','type','status')};
    if (place === 'sharedFolders') return {kind:'inspect',rows:[
      row('public',['Public（示例）','Public (sample)','Public (예제)'],{desc:'C:\\Users\\Public',type:['目录','Directory','디렉터리']},'folder')
    ],cols:cols('name','type','desc')};
    if (place === 'wmi') return {kind:'inspect',rows:[
      row('cimv2','root\\cimv2',{type:['命名空间','Namespace','네임스페이스'],status:'normal'},'folder'),
      row('default','root\\default',{type:['命名空间','Namespace','네임스페이스'],status:'normal'},'folder')
    ],cols:cols('name','type','status')};
    return folder();
  }


  const captions = {
    createTask:['创建任务','Create Task','작업 만들기'],
    createRule:['新建规则','New Rule','새 규칙'],
    createSet:['新建数据收集器集','New Data Collector Set','새 데이터 수집기 집합'],
    profileEdit:['防火墙属性','Firewall Properties','방화벽 속성'],
    addCounter:['添加计数器','Add Counter','카운터 추가'],
    removeCounter:['删除计数器','Remove Counter','카운터 제거'],
    serviceName:['服务名称','Service Name','서비스 이름'],
    reportReady:['报告已保存','Report saved','보고서가 저장되었습니다'],
    time:['时间','Time','시간'],
    activity:['事件','Event','이벤트'],
    extended:['扩展','Extended','확장'],
    standard:['标准','Standard','표준'],
    healthy:['正常（主分区）','Healthy (Primary Partition)','정상(주 파티션)'],
    noHistory:['此任务还没有会话历史记录。','This task has no session history yet.','이 작업의 세션 기록이 아직 없습니다.'],
    diagram:['磁盘布局','Disk layout','디스크 레이아웃']
  };

  function actionsFor(pane,item,view,place) {
    const main = (key,text,glyph,disabled) => action(key,text,glyph,disabled);
    const prop = () => main('properties','properties','gear');
    const startStop = () => item?.status === 'running' ? main('stop','stop','stop') :
      main('start','start','play',item?.startup === 'disabled');
    const toggle = () => item?.status === 'disabled' ? main('enable','enable','check') : main('disable','disable','stop');
    const selected = items => item ? items : [];
    switch (pane.kind) {
      case 'service': return selected([startStop(),...(item?.status === 'running' ? [main('restart','restart','refresh')] : []),prop()]);
      case 'task': return [main('createTask',captions.createTask,'plus'),...selected([
        item?.status === 'running' ? main('end','end','stop') : main('run','run','play',item?.status === 'disabled'),
        toggle(),prop(),main('deleteTask','remove','page')])];
      case 'taskHome': return [main('folder','open','folder'),main('createTask',captions.createTask,'plus')];
      case 'policy': return selected([prop()]);
      case 'component':
        return selected(place === 'dtc' ? [startStop(),prop()] : [toggle(),prop()]);
      case 'profiles': return [main('profileEdit',captions.profileEdit,'shield')];
      case 'rule': return [main('createRule',captions.createRule,'plus'),...selected([toggle(),prop(),main('deleteRule','remove','page')])];
      case 'collector':
        return [...(place === 'userCollectors' ? [main('createSet',captions.createSet,'plus')] : []),...selected([startStop(),prop()])];
      case 'perf':
        return [main('addCounter',captions.addCounter,'plus',view.counters.size === metrics.length),
          main('removeCounter',captions.removeCounter,'list',view.counters.size <= 1),main('pause',view.paused?'resume':'pause',view.paused?'play':'stop')];
      case 'resource': return [main('pause',view.paused?'resume':'pause',view.paused?'play':'stop')];
      case 'launch': case 'admin': case 'folder': return selected([main('open','open','folder')]);
      case 'report': case 'monitor': case 'disks': case 'inspect': return selected([prop()]);
      default: return [];
    }
  }

  function metricValue(key,tick) {
    const index = metrics.indexOf(key);
    const base = [32,48,18,14][index];
    const phase = index * 1.21;
    return Math.max(1,Math.round(base + Math.sin(tick * .86 + phase)*8 + Math.sin(tick * .31 + phase)*[15,4,10,7][index] +
      (key === 'cpu' && tick % 16 === 9 ? 14 : 0)));
  }

  function graph(paths,tick,t,small = false) {
    const width = 600;
    const height = small ? 124 : 205;
    const horizon = 59;
    const guides = Array.from({length:6},(_,index) => {
      const y = height * index / 5;
      return '<line x1="0" x2="' + width + '" y1="' + y + '" y2="' + y + '"/>';
    }).join('') + Array.from({length:13},(_,index) => {
      const x = width * index / 12;
      return '<line y1="0" y2="' + height + '" x1="' + x + '" x2="' + x + '"/>';
    }).join('');
    const curves = Array.from(paths,key => {
      const points = Array.from({length:horizon+1},(_,i) =>
        (width * i / horizon).toFixed(2) + ',' + (height - height * metricValue(key,tick-horizon+i) / 100).toFixed(2)).join(' ');
      return '<polyline points="' + points + '" stroke="' + colors[metrics.indexOf(key)] + '" fill="none" vector-effect="non-scaling-stroke"/>';
    }).join('');
    const aria = esc(Array.from(paths,key => t(key) + ' ' + metricValue(key,tick) + '%').join(', '));
    return '<svg viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none" role="img" aria-label="' +
      aria + '"><g class="svadm-guides">' + guides + '</g>' + curves + '</svg>';
  }

  function renderCharts(id,view,t) {
    if (id === 'perfmon') {
      const legend = Array.from(view.counters,key =>
        '<li><i style="--svadm-key:' + colors[metrics.indexOf(key)] + '"></i><span>' + esc(t(key)) +
        '</span><b>' + metricValue(key,view.tick) + '%</b></li>').join('');
      return '<div class="svadm-chart-big"><div class="svadm-axis"><b>100</b><b>75</b><b>50</b><b>25</b><b>0</b></div><div class="svadm-plot">' +
        graph(view.counters,view.tick,t) + '<div class="svadm-time-axis"><span>60 s</span><span>45 s</span><span>30 s</span><span>15 s</span><span>0 s</span></div></div></div>' +
        '<ul class="svadm-legend">' + legend + '</ul>';
    }
    const keys = view.location === 'main' ? metrics : [view.location];
    return keys.map(key =>
      '<div class="svadm-mini-chart"><header><span>' + esc(t(key)) + '</span><b>' + metricValue(key,view.tick) +
      '%</b></header>' + graph([key],view.tick,t,true) + '</div>').join('');
  }

  function renderMemory(t) {
    const groups = [
      [['硬件保留','Hardware Reserved','하드웨어 예약'],2,'#728090','82 MB'],
      [['正在使用','In Use','사용 중'],46,'#6245ab','1.84 GB'],
      [['已修改','Modified','수정됨'],5,'#946017','205 MB'],
      [['备用','Standby','대기'],27,'#2670a7','1.08 GB'],
      [['可用','Free','여유'],20,'#a4bad0','0.80 GB']
    ];
    const name = ['物理内存','Physical Memory','실제 메모리'];
    const caption = esc(t(name));
    return '<section class="svadm-memory"><header><b>' + caption +
      '</b><span>4 GB</span></header><div role="img" aria-label="' + esc(groups.map(([label,,,size]) =>
        t(label) + ' ' + size).join(', ')) + '">' + groups.map(([label,percent,color,size]) =>
        '<i title="' + esc(t(label) + ' · ' + size) + '" style="--svadm-memory:' + color + ';width:' + percent + '%"></i>').join('') +
      '</div><ul class="svadm-legend">' + groups.map(([label,,color,size]) =>
        '<li><i style="--svadm-key:' + color + '"></i><span>' + esc(t(label)) + '</span><b>' + size + '</b></li>').join('') + '</ul></section>';
  }

  function renderVisual(ctx,pane) {
    const {id,view,t} = ctx;
    const tag = (label,value) => '<div><span>' + esc(t(label)) + '</span><b>' + esc(value) + '</b></div>';
    if (pane.adorn === 'taskHome') {
      const rows = pane.rows;
      return '<div class="svadm-statline">' +
        tag(['任务','Tasks','작업'],rows.length) +
        tag('running',rows.filter(item => item.status === 'running').length) +
        tag('disabled',rows.filter(item => item.status === 'disabled').length) + '</div>';
    }
    if (pane.adorn === 'perf' || pane.adorn === 'resource') {
      return '<div class="svadm-charts" data-svadm-chart>' + renderCharts(id,view,t) + '</div>' +
        (id === 'resmon' && view.location === 'memory' ? renderMemory(t) : '');
    }
    if (pane.adorn === 'disks') {
      return '<div class="svadm-diskmap"><strong>' + esc(t(captions.diagram)) +
        '</strong><div><span>' + icon('drive') + 'Disk 0<br>120.99 GB</span>' +
        pane.rows.map((item,i) => '<button data-svadm-row="' + item.id + '" title="' + esc(t(item.name)) +
          '" style="--svadm-part:' + [62,16,22][i] + '%"><b>' + esc(t(item.name)) + '</b><small>' + item.capacity + '</small></button>').join('') +
        '</div></div>';
    }
    if (pane.adorn === 'profiles') {
      return '<div class="svadm-profiles">' + pane.rows.map(item =>
        '<button data-svadm-row="' + item.id + '" aria-pressed="' + (view.selected.main === item.id) + '">' +
        icon('shield') + '<span><b>' + esc(t(item.name)) + '</b><small>' + esc(t(item.status)) + '</small></span></button>').join('') + '</div>';
    }
    if (pane.adorn === 'service') {
      return '<div class="svadm-service-toolbar"><button data-svadm-layout="extended" aria-pressed="' + !view.compact + '">' +
        esc(t(captions.extended)) + '</button><button data-svadm-layout="standard" aria-pressed="' + view.compact + '">' +
        esc(t(captions.standard)) + '</button><span>' + esc(t('computer')) + '</span></div>';
    }
    return '';
  }


  function renderButton(a,t,compact = false) {
    const label = esc(t(a.text));
    return '<button type="button" data-svadm-action="' + a.key + '" aria-label="' + label + '" title="' + label + '"' +
      (a.disabled ? ' disabled' : '') + '>' + (a.glyph ? icon(a.glyph) : '') +
      (compact ? '' : '<span>' + label + '</span>') + '</button>';
  }

  function renderTree(item,view,t,depth = 0) {
    const child = item.children.length > 0;
    const expanded = !view.closed.has(item.id);
    const active = item.id === view.location;
    const spacer = child ?
      '<button type="button" class="svadm-disclose" data-svadm-branch="' + item.id + '" aria-expanded="' + expanded +
      '" aria-label="' + esc(t('expand') + ' · ' + t(item.title)) + '">' + icon(expanded?'down':'chevron') + '</button>' :
      '<span class="svadm-disclose"></span>';
    return '<li><div class="svadm-treenode' + (active ? ' is-active' : '') + '" style="--svadm-depth:' + depth + '">' + spacer +
      '<button type="button" data-svadm-node="' + item.id + '"' + (active ? ' aria-current="location"' : '') +
      ' title="' + esc(t(item.title)) + '">' + icon(item.glyph) + '<span>' + esc(t(item.title)) + '</span></button></div>' +
      (child && expanded ? '<ul>' + item.children.map(next => renderTree(next,view,t,depth+1)).join('') + '</ul>' : '') + '</li>';
  }

  function renderPath(context) {
    const {current,treeMap,t,id} = context;
    if (id === 'admin') {
      return '<button data-svadm-action="launchControl">' + esc(t(['控制面板','Control Panel','제어판'])) + '</button>' + icon('chevron') + '<b>' + esc(t(apps.admin)) + '</b>';
    }
    let entry = current;
    const result = [];
    while (entry) {
      result.unshift(entry.id === current.id ? '<b>' + esc(t(entry.title)) + '</b>' :
        '<button data-svadm-node="' + entry.id + '">' + esc(t(entry.title)) + '</button>' + icon('chevron'));
      entry = treeMap.get(entry.parent);
    }
    return result.join('');
  }

  function visibleRows(ctx,pane) {
    const {cell,t,view,current,collator} = ctx;
    const rawQuery = (view.filters[current.id] || '').trim().toLocaleLowerCase();
    const rows = rawQuery ? pane.rows.filter(item => pane.cols.some(col =>
      cell(item,col.key,pane).toLocaleLowerCase().includes(rawQuery) || item.id.toLocaleLowerCase().includes(rawQuery))) : pane.rows;
    const sort = view.sorting[current.id];
    if (!sort) return rows;
    return rows.slice().sort((left,right) => sort.dir * collator.compare(cell(left,sort.key,pane),cell(right,sort.key,pane)));
  }

  function renderTable(context,pane,rows,selected) {
    const {t,cell,view,current,id} = context;
    if (pane.kind === 'perf') return '';
    if (!rows.length) return '<p class="svadm-empty">' + esc(t('empty')) + '</p>';
    if (pane.kind === 'admin' && view.layout === 'cards') {
      return '<div class="svadm-shortcuts">' + rows.map(item =>
        '<button type="button" data-svadm-row="' + item.id + '" aria-pressed="' + (item.id === selected?.id) +
        '" title="' + esc(cell(item,'name',pane)) + '"><i>' + context.shortcutIcon(item.id,item.glyph) + '</i><span>' +
        esc(cell(item,'name',pane)) + '</span></button>').join('') + '</div>';
    }
    const sort = view.sorting[current.id];
    const head = pane.cols.map(col => {
      const active = sort?.key === col.key;
      return '<th scope="col" data-svadm-col="' + col.key + '"' + (active ? ' aria-sort="' + (sort.dir > 0 ? 'ascending' : 'descending') + '"' : '') +
        '><button data-svadm-sort="' + col.key + '">' + esc(t(col.title)) + (active ? icon(sort.dir > 0 ? 'down' : 'chevron') : '') + '</button></th>';
    }).join('');
    const body = rows.map(item => {
      const active = item.id === selected?.id;
      return '<tr data-svadm-row="' + esc(item.id) + '"' + (active ? ' class="is-active"' : '') + '>' +
        pane.cols.map(col => {
          const value = esc(cell(item,col.key,pane));
          if (col.key === 'name') {
            return '<td><button data-svadm-row="' + esc(item.id) + '" aria-pressed="' + active + '" title="' + value +
              '">' + icon(item.glyph) + '<span>' + value + '</span></button></td>';
          }
          if (col.key === 'status') {
            return '<td><span class="svadm-status-chip" data-state="' + item.status + '">' + value + '</span></td>';
          }
          const live = id === 'resmon' && metrics.includes(col.key) ? ' data-svadm-live="' + col.key + '"' : '';
          return '<td data-svadm-col="' + col.key + '"' + live + ' title="' + value + '">' + value + '</td>';
        }).join('') + '</tr>';
    }).join('');
    return '<div class="svadm-table"><table><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  function detailsList(pane,item,ctx,omit = []) {
    const {cell,t} = ctx;
    const columns = pane.cols.filter(col => col.key !== 'name' && !omit.includes(col.key));
    return '<dl>' + columns.map(col => '<dt>' + esc(t(col.title)) + '</dt><dd>' +
      esc(cell(item,col.key,pane) || '—') + '</dd>').join('') + '</dl>';
  }

  function renderInspector(context,pane,selected) {
    const {t,view,current,cell} = context;
    if (!selected || (pane.kind === 'service' && view.compact)) return '';
    const tab = view.tabs[current.id] || pane.tabs?.[0];
    const tabBar = pane.tabs ? '<nav class="svadm-inspector-tabs">' + pane.tabs.map(key =>
      '<button type="button" data-svadm-tab="' + key + '" aria-pressed="' + (tab === key) + '">' + esc(t(key)) + '</button>').join('') + '</nav>' : '';
    let content;
    if (pane.kind === 'service' && tab === 'general') {
      content = '<p>' + esc(cell(selected,'desc',pane)) + '</p><dl><dt>' + esc(t(captions.serviceName)) + '</dt><dd>' +
        esc(selected.id) + '</dd><dt>' + esc(t('startup')) + '</dt><dd>' + esc(t(selected.startup)) + '</dd></dl>';
    } else if (pane.kind === 'service' && tab === 'account') {
      content = '<dl><dt>' + esc(t('account')) + '</dt><dd>' + esc(selected.account) + '</dd></dl>';
    } else if (pane.kind === 'task' && tab === 'trigger') {
      content = '<dl><dt>' + esc(t('trigger')) + '</dt><dd>' + esc(t(selected.trigger)) +
        '</dd><dt>' + esc(t('next')) + '</dt><dd>' + esc(selected.next) + '</dd></dl>';
    } else if (pane.kind === 'task' && tab === 'history') {
      content = selected.log.length ? '<ul class="svadm-history">' + selected.log.map(entry =>
        '<li><time>' + esc(entry.time) + '</time>' + esc(t(entry.key)) + '</li>').join('') + '</ul>' :
        '<p>' + esc(t(captions.noHistory)) + '</p>';
    } else if (pane.kind === 'disks') {
      content = '<p>' + esc(t(selected.role)) + '</p>' + detailsList(pane,selected,context);
    } else if (pane.kind === 'profiles') {
      const protectedProfile = ['默认阻止未经允许的入站连接。','Unsolicited inbound connections are blocked by default.','허용되지 않은 인바운드 연결은 기본적으로 차단됩니다.'];
      const inactiveProfile = ['此配置文件已在网页会话中停用。','This profile is disabled in the web session.','웹 세션에서 이 프로필이 비활성화되었습니다.'];
      content = '<p>' + esc(t(selected.status === 'enabled' ? protectedProfile : inactiveProfile)) + '</p>';
    } else if (pane.kind === 'resource') {
      content = '<p>' + esc(t(selected.desc)) + '</p>' + detailsList(pane,selected,context,['desc']);
    } else {
      content = detailsList(pane,selected,context);
    }
    if (selected.lastOp) content += '<p>' + esc(t(selected.lastOp.key) + ' · ' + selected.lastOp.time) + '</p>';
    return '<section class="svadm-inspector"><header>' + icon(selected.glyph) + '<h3>' +
      esc(cell(selected,'name',pane)) + '</h3></header>' + tabBar + content + '</section>';
  }


  function renderMenu(ctx,items) {
    const {t,api,id} = ctx;
    const menus = [
      ['file',[action('root','root','folder'),...(typeof api.close === 'function' ? [action('close','close','page')] : [])]],
      ['action',items.length ? items : [action('refresh','refresh','refresh')]],
      ['view',id === 'admin' ? [action('layoutCards','cards','box'),action('layoutList','list','list'),action('refresh','refresh','refresh')] :
        [action('refresh','refresh','refresh'),action('clear','clear','search')]]
    ];
    return '<nav class="svadm-menu" aria-label="' + esc(t('actions')) + '">' +
      menus.map(([key,actions]) => '<details><summary>' + esc(t(key)) + '</summary><div>' +
        actions.map(item => renderButton(item,t)).join('') + '</div></details>').join('') + '</nav>';
  }

  function renderToolbar(ctx,pane,actions) {
    const {t,view,current,id} = ctx;
    const left = [action('back','back','back',view.index === 0),action('forward','forward','forward',view.index >= view.trail.length - 1),
      action('refresh','refresh','refresh')].map(item => renderButton(item,t,true)).join('');
    const special = id === 'admin' ?
      renderButton(action(view.layout === 'cards' ? 'layoutList' : 'layoutCards',view.layout === 'cards' ? 'list' : 'cards','list'),t,true) :
      actions.filter(item => !item.disabled).slice(0,2).map(item => renderButton(item,t,true)).join('');
    const filter = '<label class="svadm-filter">' + icon('search') + '<input type="search" maxlength="100" data-svadm-filter value="' +
      esc(view.filters[current.id] || '') + '" placeholder="' + esc(t('filter')) + '" aria-label="' + esc(t('filter')) + '"></label>';
    return '<div class="svadm-toolbar"><div class="svadm-tools">' + left + '</div><div class="svadm-path">' + renderPath(ctx) +
      '</div>' + (special ? '<div class="svadm-tools">' + special + '</div>' : '') + (pane.kind === 'perf' ? '' : filter) + '</div>';
  }

  function renderResourceTabs(ctx) {
    const {view,t} = ctx;
    return '<nav class="svadm-resource-tabs">' + ['main',...metrics].map(key =>
      '<button data-svadm-node="' + key + '" aria-pressed="' + (view.location === key) + '">' +
      esc(t(key === 'main' ? 'overview' : key === 'cpu' ? ['CPU','CPU','CPU'] : key)) + '</button>').join('') + '</nav>';
  }

  function renderDialog(model, t) {
    if (!model) return '';
    const inputs = model.fields.map(item => {
      const caption = '<span>' + esc(t(item.title)) + '</span>';
      if (item.options) return '<label>' + caption + '<select name="' + item.key + '">' + item.options.map(key =>
        '<option value="' + esc(key) + '"' + (key === item.value ? ' selected' : '') + '>' + esc(t(key)) + '</option>').join('') + '</select></label>';
      return '<label>' + caption + '<input name="' + item.key + '" type="' + item.input + '" value="' +
        esc(item.value) + '"' + (item.input === 'number' ? ' min="' + (item.min ?? 0) + '" max="' + (item.max ?? 3600) + '" step="1"' :
        ' maxlength="96"') + (item.optional ? '' : ' required') + '></label>';
    }).join('');
    return '<div class="svadm-overlay"><form class="svadm-dialog" data-svadm-dialog role="dialog" aria-modal="true" aria-label="' +
      esc(t(model.title)) + '"><header>' + icon(model.glyph || 'gear') + '<b>' + esc(t(model.title)) + '</b><button type="button" data-svadm-action="cancelDialog" aria-label="' +
      esc(t('close')) + '">×</button></header>' + (model.info ? '<p>' + esc(t(model.info)) + '</p>' : '') + (model.content || '') +
      inputs + '<footer><button type="button" data-svadm-action="cancelDialog">' + esc(t(model.apply ? 'cancel' : 'close')) + '</button>' +
      (model.apply ? '<button type="submit">' + esc(t(model.submit || 'apply')) + '</button>' : '') + '</footer></form></div>';
  }

  function renderConsole(ctx,pane,rows,selected, dialog, message) {
    const {id,view,t,current,tree,cell} = ctx;
    const actions = actionsFor(pane,selected,view,current.id);
    const table = renderTable(ctx,pane,rows,selected);
    const resource = id === 'resmon';
    const admin = id === 'admin';
    const collapsed = resource && view.resCollapsed.has(current.id);
    const nav = resource || admin ? '' : '<nav class="svadm-tree" aria-label="' + esc(t('tree')) + '"><ul>' + renderTree(tree,view,t) + '</ul></nav>';
    const head = '<header class="svadm-section"><span>' + icon(current.glyph) + '<strong>' + esc(t(current.title)) + '</strong></span>' +
      '<small>' + esc(t(resource || pane.kind === 'perf' ? 'sample' : 'computer')) + '</small></header>';
    const processHead = resource ? '<button class="svadm-resource-collapse" data-svadm-action="collapseResources" aria-expanded="' +
      !collapsed + '">' + icon(collapsed?'chevron':'down') + esc(t(resourceHeads.process)) + '<small>' + rows.length + '</small></button>' : '';
    const inspector = !collapsed ? renderInspector(ctx,pane,selected) : '';
    const primary = '<main class="svadm-main">' + head + renderVisual(ctx,pane) + processHead + (collapsed ? '' : table) +
      inspector + '</main>';
    const actionArea = actions.length ? '<aside class="svadm-actions" aria-label="' + esc(t('actions')) +
      '"><h3>' + esc(t('actions')) + '</h3>' + (selected ? '<h4>' + esc(cell(selected,'name',pane)) + '</h4>' : '') +
      actions.map(item => renderButton(item,t)).join('') + '</aside>' : '';
    const detail = resource || pane.kind === 'perf' ? t(view.paused ? ['采样已暂停','Sampling paused','샘플링 일시 중지됨'] : ['正在采样','Sampling','샘플링 중']) :
      rows.length + ' ' + t('count');
    return renderMenu(ctx,actions) + renderToolbar(ctx,pane,actions) + (resource ? renderResourceTabs(ctx) : '') +
      '<div class="svadm-work' + (nav ? ' has-tree' : '') + (actionArea ? ' has-actions' : '') + '">' + nav + primary + actionArea + '</div>' +
      '<footer class="svadm-status"><span>' + esc(detail) + '</span><span aria-live="polite">' +
      esc(message || t('sim')) + '</span></footer>' + renderDialog(dialog,t);
  }


  function handleCommand(key,ctx,pane,item) {
    const {session,view,current,api,t,locale,navigate,showDialog,change,launch} = ctx;
    const now = () => new Date().toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
    const selectNew = record => { view.selected[current.id] = record.id; view.filters[current.id] = ''; };
    const makeId = () => 'session-' + ++session.nonce;
    const props = (fields, apply, content) => showDialog({
      title:item ? ctx.cell(item,'name',pane) : 'properties', glyph:item?.glyph, fields, apply, content
    });
    const inputName = item => field('name','name',item ? ctx.cell(item,'name',pane) : '');
    const taskLog = (task, event) => {
      task.log.unshift({key:event,time:now()});
      task.log.length = Math.min(task.log.length,32);
    };
    if (key === 'open' && item) {
      if (pane.kind === 'folder') return navigate(item.navigate);
      if (pane.kind === 'admin' || pane.kind === 'launch') return launch(item.id);
    }
    if (key === 'folder') return navigate('library');
    if (key === 'pause') { view.paused = !view.paused; return change(); }
    if (key === 'collapseResources') {
      if (view.resCollapsed.has(current.id)) view.resCollapsed.delete(current.id);
      else view.resCollapsed.add(current.id);
      return change();
    }
    if (key === 'addCounter' || key === 'removeCounter') {
      const add = key === 'addCounter';
      const keys = metrics.filter(metric => view.counters.has(metric) !== add);
      if (!keys.length || (!add && keys.length === 1)) return;
      return showDialog({title:captions[key],glyph:'chart',fields:[field('counter',['计数器','Counter','카운터'],keys[0],keys)],apply:values => {
        if (add) view.counters.add(values.counter);
        else view.counters.delete(values.counter);
      }});
    }
    if (key === 'profileEdit') {
      const options = ['enabled','disabled'];
      const profileFields = Object.entries(session.fw.profiles).map(([name,enabled]) =>
        field(name,name,enabled?'enabled':'disabled',options));
      return showDialog({title:captions.profileEdit,glyph:'shield',fields:profileFields,apply:values => {
        for (const [name,value] of Object.entries(values)) session.fw.profiles[name] = value === 'enabled';
        if (typeof api.setFirewall === 'function') api.setFirewall(session.fw.profiles.private);
        else if (typeof api.state?.security?.firewallOn === 'boolean') {
          api.state.security.firewallOn = session.fw.profiles.private;
          api.refresh?.();
        }
      }});
    }
    if (key === 'createTask' || (pane.kind === 'task' && key === 'properties' && item)) {
      const creating = key === 'createTask';
      const original = creating ? undefined : item;
      const fields = [inputName(original),field('trigger','trigger',original?.trigger || 'daily',['daily','logon','idle'])];
      return showDialog({title:creating?captions.createTask:ctx.cell(item,'name',pane),glyph:'clock',fields,apply:values => {
        const folder = pane.folder || 'library';
        const next = values.trigger === 'daily' ? '03:00' : '—';
        if (creating) {
          const record = row(makeId(),values.name,{folder,status:'ready',trigger:values.trigger,next,last:'—',log:[]},'clock');
          taskLog(record,'create');
          session.tasks.push(record);
          selectNew(record);
        } else {
          Object.assign(item,{name:values.name,trigger:values.trigger,next});
          taskLog(item,'apply');
        }
      }});
    }
    if (key === 'createRule' || (pane.kind === 'rule' && key === 'properties' && item)) {
      const creating = key === 'createRule';
      const original = creating ? undefined : item;
      const fields = [inputName(original),field('profile','profile',original?.profile || 'all',['all','domain','private','public']),
        field('effect','effect',original?.effect || 'allow',['allow','block']),
        field('protocol','protocol',original?.protocol || 'TCP',['TCP','UDP','ICMPv4','ICMPv6','all'])];
      return showDialog({title:creating?captions.createRule:ctx.cell(item,'name',pane),glyph:'shield',fields,apply:values => {
        if (creating) {
          const record = row(makeId(),values.name,{status:'enabled',profile:values.profile,effect:values.effect,protocol:values.protocol},'shield');
          session.fw[current.id].push(record);
          selectNew(record);
        } else {
          Object.assign(item,values);
        }
      }});
    }
    if (key === 'createSet' || (pane.kind === 'collector' && key === 'properties' && item)) {
      const creating = key === 'createSet';
      const original = creating ? undefined : item;
      const fields = [inputName(original),{...field('interval','interval',original?.interval || 15,null,'number'),min:1}];
      return showDialog({title:creating?captions.createSet:ctx.cell(item,'name',pane),glyph:'chart',fields,apply:values => {
        if (creating) {
          const record = row(makeId(),values.name,{custom:true,status:'stopped',interval:Number(values.interval),report:'—'},'chart');
          session.collectors.push(record);
          selectNew(record);
        } else {
          Object.assign(item,{name:values.name,interval:Number(values.interval)});
        }
      }});
    }
    if (!item) return;
    if (key === 'properties') {
      if (pane.kind === 'service') {
        return props([field('startup','startup',item.startup,['auto','manual','disabled'])],values => {
          item.startup = values.startup;
          if (item.startup === 'disabled') item.status = 'stopped';
        },detailsList(pane,item,ctx,['startup']));
      }
      if (pane.kind === 'policy') {
        const opts = item.input ? null : ['enabled','disabled'];
        const value = {...field('value','value',item.value,opts,item.input),optional:item.id === 'warning',max:item.max};
        return props([value],values => { item.value = item.input === 'number' ? Number(values.value) : values.value; });
      }
      return props([],null,detailsList(pane,item,ctx));
    }
    if (key === 'deleteTask' || key === 'deleteRule') {
      const list = key === 'deleteTask' ? session.tasks : session.fw[current.id];
      return showDialog({title:'remove',glyph:item.glyph,info:ctx.cell(item,'name',pane),fields:[],submit:'remove',apply:() => {
        const index = list.indexOf(item);
        if (index >= 0) list.splice(index,1);
      }});
    }
    if (['start','stop','restart'].includes(key)) {
      if (item.startup === 'disabled' && key !== 'stop') return;
      item.status = key === 'stop' ? 'stopped' : 'running';
      item.lastOp = {key,time:now()};
      if (pane.kind === 'collector' && key === 'stop') {
        item.report = now();
        return change(t(captions.reportReady));
      }
    } else if (key === 'enable' || key === 'disable') {
      item.status = key === 'enable' ? (pane.kind === 'task' ? 'ready' : 'enabled') : 'disabled';
      if (pane.kind === 'task') taskLog(item,key);
    } else if (pane.kind === 'task' && (key === 'run' || key === 'end')) {
      if (item.status === 'disabled') return;
      item.status = key === 'run' ? 'running' : 'ready';
      if (key === 'run') item.last = now();
      taskLog(item,key);
    } else {
      return;
    }
    change();
  }


  function mount(id,body,api) {
    if (!Object.hasOwn(apps,id) || !body || !api.state || typeof api.state !== 'object') return;
    const lang = ({zh:0,en:1,ko:2})[api.lang] ?? 1;
    const locale = ['zh-CN','en-US','ko-KR'][lang];
    const localized = value => Array.isArray(value) ? value[lang] : String(value ?? '');
    const t = value => localized(typeof value === 'string' && Object.hasOwn(labels,value) ? labels[value] : value);
    const title = key => Object.hasOwn(apps,key) ? localized(apps[key]) : api.name?.(key) || key;
    const shortcutIcon = (key,fallback) => api.icon?.(key) || icon(fallback);
    const cell = (item,key,pane) => {
      if (key === 'name' && pane.kind !== 'profiles') return localized(item.name);
      if (key === 'value' && item.input === 'text') return localized(item.value);
      return t(item[key]);
    };
    if (!sessions.has(api.state)) sessions.set(api.state,sessionDefaults());
    const session = sessions.get(api.state);
    const view = initView(session,id);
    const tree = makeTree(id);
    const treeMap = flatten(tree);
    const collator = new Intl.Collator(locale,{numeric:true,sensitivity:'base'});
    const root = body.ownerDocument.createElement('div');
    root.className = 'svadm';
    root.dataset.svadmApp = id;
    body.replaceChildren(root);
    let dialog = null;
    let message = '';
    let rendered = null;
    let priorClick = null;
    let returnFocus = null;
    const attributes = ['data-svadm-node','data-svadm-action','data-svadm-branch','data-svadm-row','data-svadm-sort','data-svadm-tab','data-svadm-layout'];

    function focusKey(element) {
      if (!element || !root.contains(element)) return null;
      const key = attributes.find(name => element.hasAttribute(name));
      return key ? [key,element.getAttribute(key)] : null;
    }

    function focusTarget(key) {
      if (!key) return;
      const candidates = root.querySelectorAll('button[' + key[0] + ']');
      const button = Array.from(candidates).find(el => el.getAttribute(key[0]) === key[1] && !el.disabled && el.getClientRects().length);
      button?.focus({preventScroll:true});
    }

    function setPlace(place) {
      view.location = place;
      let parent = treeMap.get(place)?.parent;
      while (parent) {
        view.closed.delete(parent);
        parent = treeMap.get(parent)?.parent;
      }
      message = '';
      render();
      root.querySelector('.svadm-main').scrollTop = 0;
    }

    function navigate(place) {
      if (!treeMap.has(place) || place === view.location) return;
      view.trail.splice(view.index+1,Infinity,place);
      view.index = view.trail.length-1;
      setPlace(place);
    }

    function change(note = t('saved')) {
      message = note;
      render();
      for (const watcher of session.watchers) if (watcher !== render) watcher();
    }

    function showDialog(model) {
      returnFocus = focusKey(root.ownerDocument.activeElement);
      dialog = model;
      render();
      root.querySelector('.svadm-dialog :is(input,select,button[type="submit"])')?.focus();
      if (!model.apply) root.querySelector('.svadm-dialog footer button')?.focus();
    }

    function launch(target) {
      if (Object.hasOwn(apps,target) || controlShortcuts.includes(target) || Object.values(links).includes(target)) {
        api.open?.(target);
      }
    }

    function context() {
      return {id,api,root,session,view,tree,treeMap,current:treeMap.get(view.location),t,title,cell,locale,collator,shortcutIcon,navigate,change,showDialog,launch};
    }

    function render() {
      const ctx = context();
      const pane = placePane(ctx);
      const rows = visibleRows(ctx,pane);
      const selected = rows.find(item => item.id === view.selected[view.location]) || rows[0];
      const prevMain = root.querySelector('.svadm-main');
      const prevTree = root.querySelector('.svadm-tree');
      const tableScroll = root.querySelector('.svadm-table')?.scrollLeft || 0;
      const mainScroll = prevMain?.scrollTop || 0;
      const treeScroll = prevTree?.scrollTop || 0;
      const active = root.ownerDocument.activeElement;
      const focus = focusKey(active);
      const search = !!active?.hasAttribute('data-svadm-filter') && root.contains(active);
      const anchor = search ? [active.selectionStart,active.selectionEnd] : null;
      const draft = dialog && root.querySelector('[data-svadm-dialog]') ?
        [...new FormData(root.querySelector('[data-svadm-dialog]'))] : null;
      const draftFocus = draft && active?.name;
      rendered = {ctx,pane,rows,selected};
      root.innerHTML = renderConsole(ctx,pane,rows,selected,dialog,message);
      root.querySelector('.svadm-main').scrollTop = mainScroll;
      const newTree = root.querySelector('.svadm-tree');
      if (newTree) newTree.scrollTop = treeScroll;
      const newTable = root.querySelector('.svadm-table');
      if (newTable) newTable.scrollLeft = tableScroll;
      if (search) {
        const input = root.querySelector('[data-svadm-filter]');
        input?.focus({preventScroll:true});
        if (anchor[0] !== null) input?.setSelectionRange(...anchor);
      } else if (focus) {
        focusTarget(focus);
      }
      if (draft) {
        const form = root.querySelector('[data-svadm-dialog]');
        for (const [key,value] of draft) if (form.elements.namedItem(key)) form.elements.namedItem(key).value = value;
        if (draftFocus) form.elements.namedItem(draftFocus)?.focus({preventScroll:true});
      }
    }

    function activate(item) {
      if (!item) return;
      const {pane,ctx} = rendered;
      if (pane.kind === 'folder' || pane.kind === 'admin' || pane.kind === 'launch') handleCommand('open',ctx,pane,item);
      else if (['service','task','policy','component','rule','collector','report','monitor','disks','inspect'].includes(pane.kind)) {
        handleCommand('properties',ctx,pane,item);
      } else if (pane.kind === 'profiles') {
        handleCommand('profileEdit',ctx,pane,item);
      }
    }

    function runAction(key) {
      const {pane,ctx,selected} = rendered;
      if (key === 'refresh') { view.tick++; message = t('updated'); return render(); }
      if (key === 'close') return api.close?.();
      if (key === 'launchControl') return api.open?.('control');
      if (key === 'root') return navigate('main');
      if (key === 'clear') { view.filters[view.location] = ''; return render(); }
      if (key === 'layoutCards' || key === 'layoutList') {
        view.layout = key === 'layoutCards' ? 'cards' : 'list';
        return render();
      }
      if (key === 'back' || key === 'forward') {
        const cursor = view.index + (key === 'back' ? -1 : 1);
        if (cursor >= 0 && cursor < view.trail.length) {
          view.index = cursor;
          setPlace(view.trail[cursor]);
        }
        return;
      }
      if (key === 'cancelDialog') {
        dialog = null;
        render();
        focusTarget(returnFocus);
        return;
      }
      return handleCommand(key,ctx,pane,selected);
    }

    root.addEventListener('click',event => {
      const target = event.target.closest('button, [data-svadm-row], summary');
      if (!target || !root.contains(target) || target.disabled) return;
      const allMenus = root.querySelectorAll('.svadm-menu details[open]');
      for (const menu of allMenus) if (!target.matches('summary') || !menu.contains(target)) menu.open = false;
      if (target.dataset.svadmBranch) {
        const branch = target.dataset.svadmBranch;
        if (view.closed.has(branch)) view.closed.delete(branch);
        else view.closed.add(branch);
        render();
      } else if (target.dataset.svadmAction) {
        runAction(target.dataset.svadmAction);
      } else if (target.dataset.svadmNode) {
        navigate(target.dataset.svadmNode);
      } else if (target.dataset.svadmSort) {
        const key = target.dataset.svadmSort;
        const old = view.sorting[view.location];
        view.sorting[view.location] = {key,dir:old?.key === key ? -old.dir : 1};
        render();
      } else if (target.dataset.svadmTab) {
        view.tabs[view.location] = target.dataset.svadmTab;
        render();
      } else if (target.dataset.svadmLayout) {
        view.compact = target.dataset.svadmLayout === 'standard';
        render();
      } else if (target.dataset.svadmRow) {
        const item = rendered.rows.find(entry => entry.id === target.dataset.svadmRow);
        if (!item) return;
        const key = view.location + '/' + item.id;
        const time = Date.now();
        const double = priorClick?.key === key && time - priorClick.time < 380 && event.detail > 0;
        priorClick = double || event.detail === 0 ? null : {key,time};
        if (double) return activate(item);
        if (view.selected[view.location] !== item.id) {
          view.selected[view.location] = item.id;
          render();
        }
      }
    });

    root.addEventListener('input',event => {
      if (!event.target.hasAttribute('data-svadm-filter')) return;
      view.filters[view.location] = event.target.value;
      render();
    });

    root.addEventListener('submit',event => {
      if (!event.target.hasAttribute('data-svadm-dialog') || !dialog?.apply) return;
      event.preventDefault();
      const values = Object.fromEntries(Array.from(new FormData(event.target),([key,value]) => [key,String(value).trim()]));
      const name = event.target.elements.namedItem('name');
      if (name && !values.name) {
        name.value = '';
        name.reportValidity();
        return;
      }
      const apply = dialog.apply;
      dialog = null;
      apply(values);
      change();
      focusTarget(returnFocus);
    });

    root.addEventListener('keydown',event => {
      if (event.key === 'Escape' && dialog) {
        event.stopPropagation();
        event.preventDefault();
        runAction('cancelDialog');
      } else if (event.key === 'Tab' && dialog) {
        const nodes = Array.from(root.querySelectorAll('.svadm-dialog :is(button,input,select)'));
        if (event.shiftKey ? event.target === nodes[0] : event.target === nodes.at(-1)) {
          event.preventDefault();
          (event.shiftKey ? nodes.at(-1) : nodes[0])?.focus();
        }
      } else if (event.key === 'Enter' && event.target.dataset.svadmRow) {
        event.preventDefault();
        activate(rendered.rows.find(item => item.id === event.target.dataset.svadmRow));
      }
    });

    const timer = id === 'perfmon' || id === 'resmon' ? setInterval(() => {
      const chart = root.querySelector('[data-svadm-chart]');
      if (!chart || view.paused || dialog || !root.isConnected) return;
      view.tick++;
      chart.innerHTML = renderCharts(id,view,t);
      if (id === 'resmon') {
        const samples = resourceTable(view.tick,view.location).rows;
        for (const td of root.querySelectorAll('[data-svadm-live]')) {
          const sample = samples.find(item => item.id === td.parentElement.dataset.svadmRow);
          if (sample) td.textContent = td.title = sample[td.dataset.svadmLive];
        }
      }
    },1050) : null;

    const unwatch = id==='compmgmt' ? api.drive?.watch?.(() => {
      if (rendered?.pane?.adorn==='disks') render();
    }) : null;
    session.watchers.add(render);
    render();
    return () => {
      unwatch?.();
      if (timer !== null) clearInterval(timer);
      session.watchers.delete(render);
      root.remove();
    };
  }

  window.SV09Admin = { mount };
})();
