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
    help:['帮助','Help','도움말'], helpTopics:['帮助主题','Help Topics','도움말 항목'],
    about:['关于','About','정보'], exit:['退出','Exit','끝내기'],
    find:['查找','Find','찾기'], tools:['工具','Tools','도구'], sortBy:['排序方式','Sort by','정렬 기준'],
    monitorMenu:['监视器','Monitor','모니터'],
    organize:['组织','Organize','구성'], windowsTools:['Windows 工具','Windows Tools','Windows 도구'],
    allControlItems:['所有控制面板项','All Control Panel Items','모든 제어판 항목'],
    windowMenu:['窗口','Window','창'], moreActions:['更多操作','More Actions','추가 작업'],
    consoleRoot:['控制台根节点','Console Root','콘솔 루트'],
    showTree:['显示控制台树','Show Console Tree','콘솔 트리 표시'], hideTree:['隐藏控制台树','Hide Console Tree','콘솔 트리 숨기기'],
    showActions:['显示操作窗格','Show Action Pane','작업 창 표시'], hideActions:['隐藏操作窗格','Hide Action Pane','작업 창 숨기기'],
    showGraphs:['显示图表','Show Graphs','그래프 표시'], hideGraphs:['隐藏图表','Hide Graphs','그래프 숨기기'],
    selectAll:['全选','Select all','모두 선택'], sortName:['按名称排序','Sort by name','이름순 정렬'],
    root:['返回根目录','Go to root','루트로 이동'], back:['后退','Back','뒤로'],
    forward:['前进','Forward','앞으로'], refresh:['刷新','Refresh','새로 고침'],
    filter:['筛选此视图','Filter this view','이 보기 필터링'], clear:['清除筛选','Clear filter','필터 지우기'],
    name:['名称','Name','이름'], status:['状态','Status','상태'], source:['来源','Source','원본'],
    desc:['说明','Description','설명'], properties:['属性','Properties','속성'], details:['详细信息','Details','자세히'],
    actions:['操作','Actions','동작'], close:['关闭','Close','닫기'], open:['打开','Open','열기'],
    apply:['应用','Apply','적용'], nextStep:['下一步','Next','다음'], previousStep:['上一步','Back','뒤로'],
    finish:['完成','Finish','마침'], saved:['此会话已更新','Session updated','세션이 업데이트되었습니다'],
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
    stopMonitoring:['停止监视','Stop Monitoring','모니터링 중지'], startMonitoring:['开始监视','Start Monitoring','모니터링 시작'],
    fitColumns:['自动适应窗口中的列','Auto Fit Columns to Window','창에 맞게 열 자동 조정'],
    cards:['图标视图','Icons','아이콘'], list:['详细信息视图','Details view','자세히 보기'],
    startup:['启动类型','Startup Type','시작 유형'], account:['登录身份','Log On As','로그온 계정'], program:['程序','Program','프로그램'],
    logOn:['登录','Log On','로그온'], recovery:['恢复','Recovery','복구'], dependencies:['依存关系','Dependencies','종속성'],
    displayName:['显示名称','Display name','표시 이름'], serviceStatus:['服务状态','Service status','서비스 상태'],
    firstFailure:['第一次失败','First failure','첫째 실패'], secondFailure:['第二次失败','Second failure','둘째 실패'],
    laterFailure:['后续失败','Subsequent failures','이후 실패'], noAction:['不操作','Take No Action','동작 수행 안 함'],
    dependsOn:['此服务依赖以下系统组件','This service depends on the following system components','이 서비스가 종속된 시스템 구성 요소'],
    noDependencies:['无依存关系','No dependencies','종속성 없음'], serviceAccount:['服务帐户','Service account','서비스 계정'],
    sysTools:['系统工具','System Tools','시스템 도구'], events:['事件查看器','Event Viewer','이벤트 뷰어'],
    devmgr:['设备管理器','Device Manager','장치 관리자'], registry:['注册表编辑器','Registry Editor','레지스트리 편집기'],
    trigger:['触发器','Triggers','트리거'], next:['下次运行时间','Next Run Time','다음 실행 시간'], last:['上次运行时间','Last Run Time','마지막 실행 시간'],
    daily:['每天','Daily','매일'], logon:['登录时','At log on','로그온할 때'], idle:['空闲时','On idle','유휴 상태일 때'],
    value:['安全设置','Security Setting','보안 설정'], all:['所有','All','모두'], protocol:['协议','Protocol','프로토콜'],
    firewallState:['防火墙状态','Firewall state','방화벽 상태'],
    domain:['域','Domain','도메인'], private:['专用','Private','개인'], public:['公用','Public','공용'],
    profile:['配置文件','Profile','프로필'], effect:['操作','Action','동작'], allow:['允许','Allow','허용'], block:['阻止','Block','차단'],
    identity:['标识','Identity','ID'], server:['服务器','Server','서버'], library:['库','Library','라이브러리'], service:['服务','Service','서비스'],
    cpu:['处理器','Processor','프로세서'], memory:['内存','Memory','메모리'], disk:['磁盘','Disk','디스크'], network:['网络','Network','네트워크'],
    interval:['采样间隔（秒）','Sample interval (seconds)','샘플 간격(초)'],
    report:['最后报告','Last Report','마지막 보고서'], normal:['正常','Healthy','정상']
  };

  const colors = ['#c00000','#068000','#004cc0','#7e2691'];
  const metrics = ['cpu','memory','disk','network'];
  const serviceAccounts = {
    'Local System':['本地系统','Local System','로컬 시스템'],
    'Local Service':['本地服务','Local Service','로컬 서비스'],
    'Network Service':['网络服务','Network Service','네트워크 서비스']
  };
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
    user:'M11 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M3 19a8 6 0 0 1 16 0', check:'M4 11l5 5 9-10',
    help:'M11 2a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M8 8c0-4 8-4 6 0-1 2-3 2-3 5 M11 15v1',
    pane:'M2 4h18v14H2z M2 7h18 M8 7v11', rightPane:'M2 4h18v14H2z M2 7h18 M14 7v11',
    up:'M4 12l7-7 7 7 M11 5v14', pause:'M7 5v12 M15 5v12', minus:'M4 11h14',
    event:'M5 2h8l5 5v13H5z M13 2v6h5 M8 10h7 M8 14h7 M8 17h4',
    database:'M3 5c0-4 16-4 16 0v11c0 4-16 4-16 0z M3 5c0 4 16 4 16 0 M3 10c0 4 16 4 16 0',
    policy:'M5 2h8l5 5v13H5z M13 2v6h5 M8 11h7 M8 15h7', brick:'M2 5h18v12H2z M2 9h18 M2 13h18 M8 5v4 M14 9v4 M8 13v4'
  };
  const appGlyph = {
    taskschd:'clock', perfmon:'chart', services:'gear', secpol:'policy', admin:'folder',
    com:'cube', compmgmt:'computer', resmon:'chart', firewall:'brick'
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


  function sessionDefaults(state) {
    const service = (id, name, desc, status, startup, account='Local System') =>
      row(id, name, {desc,status,startup,account}, 'gear');
    const task = (id, name, folder, status, trigger, next, last) =>
      row(id, name, {folder,status,trigger,next,last,log:[]}, 'clock');
    const policy = (id, name, value, input, max) => row(id,name,{value,input,max},'shield');
    const component = (id, name, status, kind, identity) => row(id,name,{status,kind,identity},'cube');
    const rule = (id, name, status, profile, effect, protocol) => row(id,name,{status,profile,effect,protocol},'shield');
    const firewallOn = state.security?.firewallOn ?? true;
    return {
      views:new Map(), watchers:new Set(), nonce:0, taskHistory:false,
      services:[
        service('AxInstSV','ActiveX Installer (AxInstSV)',['对 ActiveX 安装请求提供验证。','Validates requests to install ActiveX controls.','ActiveX 컨트롤 설치 요청을 확인합니다.'],'stopped','disabled'),
        service('AppReadiness','App Readiness',['在用户首次登录时准备应用。','Prepares apps when a user first signs in.','사용자가 처음 로그인할 때 앱을 준비합니다.'],'stopped','manual'),
        service('AppIDSvc','Application Identity',['确定应用程序的标识。','Determines the identity of applications.','응용 프로그램의 ID를 확인합니다.'],'stopped','manual','Local Service'),
        service('Appinfo','Application Information',['为交互式应用程序提供启动信息。','Provides launch information for interactive applications.','대화형 응용 프로그램에 시작 정보를 제공합니다.'],'stopped','manual'),
        service('ALG','Application Layer Gateway Service',['支持应用程序层协议。','Supports application-layer protocols.','응용 프로그램 계층 프로토콜을 지원합니다.'],'stopped','manual','Local Service'),
        service('AppMgmt','Application Management',['处理应用程序的安装和枚举。','Processes application installation and enumeration.','응용 프로그램 설치 및 열거를 처리합니다.'],'stopped','disabled'),
        service('AppXSvc','AppX Deployment Service (AppXSVC)',['支持部署打包应用。','Supports deployment of packaged apps.','패키지된 앱 배포를 지원합니다.'],'running','manual'),
        service('BthAvctpSvc',['AVCTP 服务','AVCTP service','AVCTP 서비스'],['为蓝牙音频控制提供支持。','Supports Bluetooth audio controls.','Bluetooth 오디오 제어를 지원합니다.'],'stopped','manual','Local Service'),
        service('BITS',['后台智能传输服务','Background Intelligent Transfer Service','Background Intelligent Transfer Service'],['使用空闲带宽进行后台传输。','Transfers data using idle bandwidth.','유휴 대역폭을 사용하여 데이터를 전송합니다.'],'stopped','manual'),
        service('BrokerInfrastructure','Background Tasks Infrastructure Service',['协调应用程序的后台任务。','Coordinates application background tasks.','응용 프로그램의 백그라운드 작업을 조정합니다.'],'running','auto'),
        service('BFE',['基本筛选引擎','Base Filtering Engine','기본 필터링 엔진'],['为防火墙提供筛选服务。','Provides filtering services for the firewall.','방화벽 필터링 서비스를 제공합니다.'],'running','auto','Local Service'),
        service('CertPropSvc','Certificate Propagation',['从智能卡复制证书。','Copies certificates from smart cards.','스마트 카드에서 인증서를 복사합니다.'],'stopped','disabled'),
        service('KeyIso','CNG Key Isolation',['隔离由应用使用的密钥。','Isolates keys used by applications.','응용 프로그램에서 사용하는 키를 격리합니다.'],'running','manual'),
        service('EventSystem','COM+ Event System',['将事件分发给订阅者。','Distributes events to subscribers.','구독자에게 이벤트를 배포합니다.'],'running','auto','Local Service'),
        service('COMSysApp','COM+ System Application',['管理 COM+ 组件配置。','Manages COM+ component configuration.','COM+ 구성 요소 구성을 관리합니다.'],'stopped','manual'),
        service('AudioSrv',['Windows 音频','Windows Audio','Windows 오디오'],['管理应用和设备的音频。','Manages audio for apps and devices.','앱 및 장치의 오디오를 관리합니다.'],'running','auto','Local Service'),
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
        profiles:{domain:firewallOn,private:firewallOn,public:firewallOn},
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
    return {services:'serviceList'}[id] || 'main';
  }

  function initView(session, id) {
    const place = defaultLocation(id);
    if (!session.views.has(id)) session.views.set(id, {
      location:place, trail:[place], index:0, closed:new Set({
        taskschd:['library','msTasks'],perfmon:['collectors','reports'],com:['main','computers','myComputer'],
        compmgmt:['serviceApps','users','sharedFolders'],secpol:['accounts','localPolicies','publicKeys','restrictions','appPolicies','advancedAudit']
      }[id] || []), filters:{}, selected:{}, sorting:{}, tabs:{},
      layout:'cards', compact:false, paused:false, tick:9, counters:new Set(['cpu']), resCollapsed:new Set(),
      showTree:true, showActions:!['secpol','perfmon'].includes(id), showGraphs:true, showFilter:false,
      graphMode:'line', selectedCounter:'cpu', hiddenCounters:new Set(), resourceChecked:new Set(),
      resOverviewClosed:new Set(['disk','network','memory']), resourceGraphSize:'medium', fitResourceColumns:true, taskRange:'24h',
      dashboardClosed:new Set()
    });
    return session.views.get(id);
  }


  function makeTree(id) {
    const rootTitle = {
      taskschd:['任务计划程序 (本地)','Task Scheduler (Local)','작업 스케줄러(로컬)'],
      compmgmt:['计算机管理 (本地)','Computer Management (Local)','컴퓨터 관리(로컬)'],
      perfmon:['性能','Performance','성능'],
      secpol:['安全设置','Security Settings','보안 설정']
    }[id] || apps[id];
    const root = children => node('main', rootTitle, appGlyph[id], children);
    switch (id) {
      case 'taskschd':
        return root([node('library',['任务计划程序库','Task Scheduler Library','작업 스케줄러 라이브러리'],'folder',[
          node('msTasks','Microsoft','folder',[node('windowsTasks','Windows')])])]);
      case 'perfmon':
        return root([node('monitoring',['监视工具','Monitoring Tools','모니터링 도구'],'folder',[node('graph',apps.perfmon,'chart')]),
          node('collectors',['数据收集器集','Data Collector Sets','데이터 수집기 집합'],'folder',[
            node('userCollectors',['用户定义','User Defined','사용자 정의']),node('systemCollectors',['系统','System','시스템'])]),
          node('reports',['报告','Reports','보고서'],'folder',[
            node('userReports',['用户定义','User Defined','사용자 정의']),node('systemReports',['系统','System','시스템'])])]);
      case 'services':
        return root([node('serviceList',['服务(本地)','Services (Local)','서비스(로컬)'],'gear')]);
      case 'secpol':
        return root([node('accounts',['帐户策略','Account Policies','계정 정책'],'folder',[
          node('passwords',['密码策略','Password Policy','암호 정책']),node('lockout',['帐户锁定策略','Account Lockout Policy','계정 잠금 정책'])]),
        node('localPolicies',['本地策略','Local Policies','로컬 정책'],'folder',[
          node('audit',['审核策略','Audit Policy','감사 정책']),node('rights',['用户权限分配','User Rights Assignment','사용자 권한 할당']),
          node('security',['安全选项','Security Options','보안 옵션'])]),
        node('fwLink',apps.firewall,'brick'),
        node('networkList',['网络列表管理器策略','Network List Manager Policies','네트워크 목록 관리자 정책']),
        node('publicKeys',['公钥策略','Public Key Policies','공개 키 정책'],'folder',[
          node('certTrust',['受信任的根证书颁发机构','Trusted Root Certification Authorities','신뢰할 수 있는 루트 인증 기관'])
        ]),
        node('restrictions',['软件限制策略','Software Restriction Policies','소프트웨어 제한 정책'],'folder',[
          node('restrictionLevels',['安全级别','Security Levels','보안 수준']),node('additionalRules',['其他规则','Additional Rules','추가 규칙'])
        ]),
        node('appPolicies',['应用程序控制策略','Application Control Policies','응용 프로그램 제어 정책'],'folder',[
          node('appLocker',['AppLocker','AppLocker','AppLocker'],'policy')
        ]),
        node('ipPolicy',['IP 安全策略，在本地计算机','IP Security Policies on Local Computer','로컬 컴퓨터의 IP 보안 정책'],'policy'),
        node('advancedAudit',['高级审核策略配置','Advanced Audit Policy Configuration','고급 감사 정책 구성'],'folder',[
          node('auditConfig',['系统审核策略','System Audit Policies','시스템 감사 정책'],'policy')
        ])]);
      case 'com':
        return node('consoleRoot',labels.consoleRoot,'folder',[root([node('computers',['计算机','Computers','컴퓨터'],'folder',[
          node('myComputer',['我的电脑','My Computer','내 컴퓨터'],'computer',[
            node('comApps',['COM+ 应用程序','COM+ Applications','COM+ 응용 프로그램'],'cube'),
            node('dcom',['DCOM 配置','DCOM Config','DCOM 구성'],'cube'),
            node('runningCom',['正在运行的进程','Running Processes','실행 중인 프로세스'],'gear'),
            node('dtc',['分布式事务协调器','Distributed Transaction Coordinator','분산 트랜잭션 코디네이터'],'gear')])])]),
          node('eventLink',['事件查看器 (本地)','Event Viewer (Local)','이벤트 뷰어(로컬)'],'event'),
          node('serviceList',['服务(本地)','Services (Local)','서비스(로컬)'],'gear')]);
      case 'compmgmt':
        return root([node('systemTools',labels.sysTools,'folder',[
          node('taskLink',apps.taskschd,'clock'),node('eventLink',labels.events,'page'),
          node('sharedFolders',['共享文件夹','Shared Folders','공유 폴더'],'folder',[
            node('shares',['共享','Shares','공유']),node('shareSessions',['会话','Sessions','세션']),node('openFiles',['打开的文件','Open Files','열린 파일'])]),
          node('users',['本地用户和组','Local Users and Groups','로컬 사용자 및 그룹'],'user',[
            node('localUsers',['用户','Users','사용자'],'user'),node('localGroups',['组','Groups','그룹'],'user')]),
          node('performance',apps.perfmon,'chart'),node('deviceManager',labels.devmgr,'gear')]),
          node('storage',['存储','Storage','저장소'],'folder',[node('diskManagement',['磁盘管理','Disk Management','디스크 관리'],'drive')]),
          node('serviceApps',['服务和应用程序','Services and Applications','서비스 및 응용 프로그램'],'folder',[
            node('serviceList',apps.services,'gear'),node('wmi',['WMI 控件','WMI Control','WMI 컨트롤'],'gear')])]);
      case 'firewall':
        return root([node('inbound',['入站规则','Inbound Rules','인바운드 규칙'],'shield'),
          node('outbound',['出站规则','Outbound Rules','아웃바운드 규칙'],'shield'),
          node('connection',['连接安全规则','Connection Security Rules','연결 보안 규칙'],'shield'),
          node('monitor',['监视','Monitoring','모니터링'],'chart',[
            node('activeRules',['防火墙','Firewall','방화벽'],'brick'),
            node('activeConnections',['连接安全规则','Connection Security Rules','연결 보안 규칙'],'shield')])]);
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
    return {kind:'service', rows:session.services, cols:[column('name'),column('desc',['描述','Description','설명']),
      column('status'),column('startup'),column('account',['登录为','Log On As','로그온 계정'])],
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
  const policyDescriptions = {
    accounts:['密码和帐户锁定策略','Password and account lockout policies','암호 및 계정 잠금 정책'],
    localPolicies:['审核、用户权利和安全选项策略','Audit, user rights and security options policies','감사, 사용자 권한 및 보안 옵션 정책'],
    networkList:['网络名称、图标和位置策略','Network names, icons and location policies','네트워크 이름, 아이콘 및 위치 정책'],
    fwLink:apps.firewall, appPolicies:['应用程序控制策略','Application Control Policies','응용 프로그램 제어 정책'],
    ipPolicy:['Internet 协议安全性 (IPsec) 管理','Internet Protocol Security (IPsec) management','인터넷 프로토콜 보안(IPsec) 관리'],
    advancedAudit:['高级审核策略配置','Advanced Audit Policy Configuration','고급 감사 정책 구성']
  };
  const policyInventories = {
    networkList:[
      ['unusedNetworks',['未识别的网络','Unidentified Networks','식별되지 않은 네트워크']],
      ['identifying',['正在识别的网络','Identifying Networks','식별 중인 네트워크']],
      ['allNetworks',['所有网络','All Networks','모든 네트워크']]
    ],
    restrictionLevels:[
      ['normal',['不受限的','Unrestricted','제한 없음']],
      ['basic',['基本用户','Basic User','기본 사용자']],
      ['disallowed',['不允许的','Disallowed','허용 안 함']]
    ],
    appLocker:[
      ['executables',['可执行规则','Executable Rules','실행 파일 규칙']],
      ['installer',['Windows Installer 规则','Windows Installer Rules','Windows Installer 규칙']],
      ['scripts',['脚本规则','Script Rules','스크립트 규칙']],
      ['packages',['打包应用规则','Packaged App Rules','패키지된 앱 규칙']]
    ],
    auditConfig:[
      ['system',['系统','System','시스템']],['login',['登录/注销','Logon/Logoff','로그온/로그오프']],
      ['accountManagement',['帐户管理','Account Management','계정 관리']],
      ['policyChange',['策略更改','Policy Change','정책 변경']]
    ]
  };
  const controlShortcuts = [
    'cmd','control','iscsi','odbc32','odbc64','run','argus','wmplegacy','powershell','psx86','ise','ise86','memdiag','xps',
    'events','taskschd','charmap','perfmon','printmgmt','services','secpol','registry','defrag','cleanmgr',
    'systeminfo','msconfig','com','compmgmt','resmon','remote','firewall'
  ];

  const adminPlaces = [
    ['desktop',['桌面','Desktop','바탕 화면'],'computer'], ['downloads',['下载','Downloads','다운로드'],'folder'],
    ['documents',['文档','Documents','문서'],'page'], ['pictures',['图片','Pictures','사진'],'folder'],
    ['music',['音乐','Music','음악'],'folder'], ['videos',['视频','Videos','동영상'],'folder'],
    ['thispc',['此电脑','This PC','내 PC'],'computer'], ['windows',['(C:) 本地磁盘','(C:) Local Disk','(C:) 로컬 디스크'],'drive'],
    ['network',['网络','Network','네트워크'],'computer']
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
    threads:['线程数','Threads','스레드'], name:['映像','Image','이미지'],
    commit:['提交 (KB)','Commit (KB)','커밋(KB)'], working:['工作集 (KB)','Working Set (KB)','작업 집합(KB)'],
    average:['平均 CPU','Average CPU','평균 CPU'], send:['发送 (B/秒)','Send (B/sec)','보내기(B/초)'],
    receive:['接收 (B/秒)','Receive (B/sec)','받기(B/초)'], total:['总计 (B/秒)','Total (B/sec)','합계(B/초)'],
    read:['读取 (B/秒)','Read (B/sec)','읽기(B/초)'], write:['写入 (B/秒)','Write (B/sec)','쓰기(B/초)']
  };

  function resourceTable(tick, place, section = false) {
    const category = place === 'main' ? 'cpu' : place;
    const decorate = item => {
      const change = (tick + item.pid) % 8;
      const sample = key => item[key] ? item[key] + change : 0;
      const cpu = sample('cpu');
      const io = sample('disk') * 1024;
      const traffic = sample('network') * 1024;
      const write = Math.floor(io / 4);
      const send = Math.floor(traffic / 3);
      return {...item,cpu,average:(cpu * .8).toFixed(2),disk:io,read:io-write,write,
        network:traffic,send,receive:traffic-send,commit:item.memory*1216,working:item.memory*1024};
    };
    const keys = {
      cpu:['name','pid','desc','status','threads','cpu','average'], memory:['name','pid','commit','working','status'],
      disk:['name','pid','read','write','disk'], network:['name','pid','send','receive','network']
    }[category];
    const headers = {...resourceHeads,disk:resourceHeads.total,network:resourceHeads.total};
    return {kind:section ? 'resourceSection' : 'resource',adorn:'resource',resourceKey:category,rows:resourceRows.map(decorate),
      cols:keys.map(key => column(key,headers[key] || key))};
  }

  function placePane(context) {
    const {id, session, view, current, api, title} = context;
    const place = current.id;
    const cols = (...keys) => keys.map(key => column(key));
    const folder = () => ({
      kind:'folder',rows:current.children.map(item => row(item.id,item.title,{navigate:item.id,type:'folder',
        desc:policyDescriptions[item.id]},item.glyph)),
      cols:id === 'secpol' ? cols('name','desc') : cols('name'),
      tiles:id === 'com' && ['main','computers','myComputer','consoleRoot'].includes(place)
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
      kind:'taskHome',rows:session.tasks,cols:cols('name','status','trigger','last'),adorn:'taskHome',historyOn:session.taskHistory
    };
    if (session.policies[place]) return {kind:'policy',rows:session.policies[place],cols:cols('name','value')};
    if (policyInventories[place]) return {kind:'inspect',rows:policyInventories[place].map(([key,name]) =>
      row(key,name,{status:['未定义','Not defined','정의되지 않음']},'policy')),cols:cols('name','status')};
    if (session.com[place]) return {kind:'component',rows:session.com[place],cols:['name','kind','status','identity'].map(key => column(key,key === 'kind' ? 'type' : key))};
    if (place === 'runningCom') return {kind:'inspect',rows:session.com.comApps.filter(item => item.status === 'enabled'),
      cols:cols('name','identity')};
    if (id === 'perfmon') {
      if (place === 'main') return {kind:'perfHome',rows:[],cols:[],adorn:'perfHome'};
      if (place === 'graph') return {kind:'perf',rows:[],cols:[],adorn:'perf'};
      if (place === 'userCollectors' || place === 'systemCollectors') {
        return {kind:'collector',rows:session.collectors.filter(item => !!item.custom === (place === 'userCollectors')),cols:cols('name','status','interval','report')};
      }
      if (place === 'systemReports' || place === 'userReports') return {kind:'report',
        rows:session.collectors.filter(item => item.report !== '—' && !!item.custom === (place === 'userReports')),cols:cols('name','report')};
    }
    if (id === 'firewall') {
      if (place === 'main') {
        if (typeof api.state?.security?.firewallOn === 'boolean') session.fw.profiles.private = api.state.security.firewallOn;
        return {kind:'profiles',rows:Object.entries(session.fw.profiles).map(([key,value]) =>
          row(key,key,{status:value?'enabled':'disabled',effect:'block'},'shield')),cols:cols('name','status'),adorn:'profiles'};
      }
      if (place === 'monitor' || place === 'activeRules' || place === 'activeConnections') return {
        kind:'monitor',rows:(place === 'activeConnections' ? session.fw.connection : [...session.fw.inbound,...session.fw.outbound])
          .filter(item => item.status === 'enabled'),cols:cols('name','profile','effect','protocol'),
        adorn:place === 'monitor' ? 'firewallMonitor' : undefined
      };
      return {kind:'rule',rows:session.fw[place],cols:cols('name','status','profile','effect','protocol')};
    }
    if (place === 'diskManagement') return {
      kind:'disks',rows:localDisks.map(d=>d.id==='system' && api.drive ? {...d,free:api.drive.free+' GB'} : d),cols:[column('name',['卷','Volume','볼륨']),column('part',['文件系统','File System','파일 시스템']),
        column('status'),column('capacity',['容量','Capacity','용량']),column('free',['可用空间','Free Space','여유 공간'])],adorn:'disks'
    };
    if (place === 'localUsers') return {kind:'inspect',rows:[
      row('admin','Administrator',{type:['内置帐户','Built-in account','기본 제공 계정'],status:'enabled'},'user'),
      row('guest','Guest',{type:['内置帐户','Built-in account','기본 제공 계정'],status:'disabled'},'user'),
      row('defaultAccount','DefaultAccount',{type:['系统管理帐户','System-managed account','시스템 관리 계정'],status:'disabled'},'user')
    ],cols:cols('name','type','status')};
    if (place === 'localGroups') return {kind:'inspect',rows:[
      row('administrators','Administrators',{desc:['本地管理员','Local administrators','로컬 관리자']},'user'),
      row('guests','Guests',{desc:['来宾帐户','Guest accounts','게스트 계정']},'user'),
      row('users','Users',{desc:['标准用户','Standard users','표준 사용자']},'user')
    ],cols:cols('name','desc')};
    if (place === 'shares') return {kind:'inspect',rows:[
      row('public',['Public（示例）','Public (sample)','Public (예제)'],{desc:'C:\\Users\\Public',type:['目录','Directory','디렉터리']},'folder'),
      row('ipc','IPC$',{desc:['远程 IPC','Remote IPC','원격 IPC'],type:'IPC'},'folder')
    ],cols:cols('name','type','desc')};
    if (place === 'wmi') return {kind:'inspect',rows:[
      row('cimv2','root\\cimv2',{type:['命名空间','Namespace','네임스페이스'],status:'normal'},'folder'),
      row('default','root\\default',{type:['命名空间','Namespace','네임스페이스'],status:'normal'},'folder')
    ],cols:cols('name','type','status')};
    return folder();
  }


  const captions = {
    expandNode:['展开','Expand','확장'], collapseNode:['折叠','Collapse','축소'],
    createTask:['创建任务','Create Task','작업 만들기'],
    createBasicTask:['创建基本任务…','Create Basic Task…','기본 작업 만들기…'],
    runningTasks:['显示所有正在运行的任务','Display All Running Tasks','실행 중인 모든 작업 표시'],
    enableHistory:['启用所有任务历史记录','Enable All Tasks History','모든 작업 기록 사용'],
    disableHistory:['禁用所有任务历史记录','Disable All Tasks History','모든 작업 기록 사용 안 함'],
    taskOverview:['任务计划程序概述','Task Scheduler Overview','작업 스케줄러 개요'],
    taskStatus:['任务状态','Task Status','작업 상태'], activeTasks:['活动任务','Active Tasks','활성 작업'],
    noRunning:['当前没有正在运行的任务。','No tasks are currently running.','현재 실행 중인 작업이 없습니다.'],
    historyDisabled:['任务历史记录已禁用。','Task history is disabled.','작업 기록이 비활성화되었습니다.'],
    taskName:['创建基本任务','Create a Basic Task','기본 작업 만들기'],
    taskTrigger:['任务触发器','Task Trigger','작업 트리거'],
    taskAction:['任务操作','Task Action','작업 동작'],
    taskReview:['摘要','Summary','요약'],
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
    diagram:['磁盘布局','Disk layout','디스크 레이아웃'],
    lineGraph:['折线','Line','선'], histogram:['直方图','Histogram Bar','히스토그램 막대'], graphReport:['报告','Report','보고서'],
    lastValue:['最新','Last','최근'], average:['平均','Average','평균'], minimum:['最小','Minimum','최소'], maximum:['最大','Maximum','최대'],
    counter:['计数器','Counter','카운터'], object:['对象','Object','개체'], instance:['实例','Instance','인스턴스'],
    systemSummary:['系统摘要','System Summary','시스템 요약'], perfOverview:['性能监视器概述','Performance Monitor Overview','성능 모니터 개요'],
    selectService:['选择一个项目来查看它的描述。','Select an item to view its description.','설명을 보려면 항목을 선택하세요.']
  };

  const helpTopics = {
    admin:[
      [['打开管理工具','Open a tool','도구 열기'],['双击快捷方式，或选中后按 Enter。','Double-click a shortcut, or select it and press Enter.','바로 가기를 두 번 클릭하거나 선택 후 Enter 키를 누릅니다.']],
      [['排列快捷方式','Arrange shortcuts','바로 가기 정렬'],['使用“查看”切换图标和详细信息。','Use View to switch between icons and details.','보기에서 아이콘과 자세히 보기 사이를 전환합니다.']]
    ],
    services:[
      [['查找服务','Find a service','서비스 찾기'],['按 Ctrl+F 可按显示名称或服务名称查找。','Press Ctrl+F to find a display name or service name.','Ctrl+F를 눌러 표시 이름 또는 서비스 이름을 찾습니다.']],
      [['查看服务属性','View service properties','서비스 속성 보기'],['双击服务可查看服务名称、说明与启动类型。','Double-click a service to see its name, description and startup type.','서비스를 두 번 클릭하여 이름, 설명 및 시작 유형을 봅니다.']]
    ],
    taskschd:[
      [['浏览任务','Browse tasks','작업 찾아보기'],['在控制台树中打开任务计划程序库，查看触发器、上次运行时间和历史记录。','Open Task Scheduler Library in the console tree for triggers, last run times and history.','콘솔 트리에서 작업 스케줄러 라이브러리를 열어 트리거, 마지막 실행 시간 및 기록을 봅니다.']]
    ],
    perfmon:[
      [['比较计数器','Compare counters','카운터 비교'],['点击绿色加号添加计数器。在图表下方的列表中选择要查看的计数器。','Choose the green plus to add a counter. Select a counter in the list below the graph.','녹색 더하기를 눌러 카운터를 추가합니다. 그래프 아래 목록에서 카운터를 선택합니다.']],
      [['报告','Reports','보고서'],['停止正在运行的数据收集器后，可在“报告”中查看本次样本。','After stopping a running data collector, open Reports to see the sample.','실행 중인 데이터 수집기를 중지한 후 보고서에서 샘플을 봅니다.']]
    ],
    resmon:[
      [['按资源浏览','Browse by resource','리소스별 찾아보기'],['使用 CPU、内存、磁盘和网络选项卡查看相关表格和图表。','Use the CPU, Memory, Disk and Network tabs to view their tables and graphs.','CPU, 메모리, 디스크 및 네트워크 탭에서 표와 그래프를 봅니다.']],
      [['暂停监视','Pause monitoring','모니터링 일시 중지'],['在“文件”菜单中停止监视，可暂停图表和表格更新。','Choose Stop Monitoring in File to pause graph and table updates.','파일 메뉴에서 모니터링 중지를 선택하여 그래프와 표 업데이트를 일시 중지합니다.']]
    ],
    compmgmt:[
      [['系统工具','System Tools','시스템 도구'],['在控制台树中按系统工具、存储和服务分类浏览。','Browse System Tools, Storage and Services in the console tree.','콘솔 트리의 시스템 도구, 저장소 및 서비스를 찾아봅니다.']],
      [['查看卷','View a volume','볼륨 보기'],['打开存储下的磁盘管理，选择卷以查看容量和文件系统。','Open Disk Management under Storage and select a volume to see its capacity and file system.','저장소 아래 디스크 관리에서 볼륨을 선택하여 용량과 파일 시스템을 봅니다.']]
    ],
    com:[
      [['浏览组件','Browse components','구성 요소 찾아보기'],['展开计算机和我的电脑，查看 COM+ 应用程序、DCOM 配置及其他组件。','Expand Computers and My Computer for COM+ Applications, DCOM Config and other components.','컴퓨터와 내 컴퓨터를 확장하여 COM+ 응용 프로그램, DCOM 구성 및 기타 구성 요소를 봅니다.']]
    ],
    secpol:[
      [['浏览本地策略','Browse local policies','로컬 정책 찾아보기'],['在控制台树中选择帐户策略或本地策略。选中一行可查看其值和属性。','Select Account Policies or Local Policies in the console tree. Select a row to inspect its value and properties.','콘솔 트리에서 계정 정책 또는 로컬 정책을 선택합니다. 행을 선택하여 값과 속성을 봅니다.']]
    ],
    firewall:[
      [['查看配置文件和规则','View profiles and rules','프로필 및 규칙 보기'],['“概述”显示配置文件状态。“监视”汇总会话中已启用的规则。','Overview shows profile status. Monitoring lists the enabled rules in this session.','개요에는 프로필 상태가 표시됩니다. 모니터링에는 이 세션에서 사용 중인 규칙이 표시됩니다.']]
    ]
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
      case 'task': return [main('createBasicTask',captions.createBasicTask,'clock'),main('createTask',captions.createTask,'plus'),...selected([
        item?.status === 'running' ? main('end','end','stop') : main('run','run','play',item?.status === 'disabled'),
        toggle(),prop(),main('deleteTask','remove','page')])];
      case 'taskHome': return [main('createBasicTask',captions.createBasicTask,'clock'),main('createTask',captions.createTask,'plus'),
        main('runningTasks',captions.runningTasks,'list'),main('toggleTaskHistory',pane.historyOn ? captions.disableHistory : captions.enableHistory,'event'),
        main('refresh','refresh','refresh'),main('helpTopics','helpTopics','help')];
      case 'policy': return selected([prop()]);
      case 'component':
        return selected(place === 'dtc' ? [startStop(),prop()] : [toggle(),prop()]);
      case 'profiles': return [main('profileEdit',captions.profileEdit,'shield')];
      case 'rule': return [main('createRule',captions.createRule,'plus'),...selected([toggle(),prop(),main('deleteRule','remove','page')])];
      case 'collector':
        return [...(place === 'userCollectors' ? [main('createSet',captions.createSet,'plus')] : []),...selected([startStop(),prop()])];
      case 'perf':
        return [main('addCounter',captions.addCounter,'plus',view.counters.size === metrics.length),
          main('removeCounter',captions.removeCounter,'minus',!view.counters.size),
          main('cycleGraph',captions[{line:'histogram',histogram:'graphReport',report:'lineGraph'}[view.graphMode]],'chart'),
          main('pause',view.paused?'resume':'pause',view.paused?'play':'pause')];
      case 'perfHome': return [main('openGraph',apps.perfmon,'chart'),main('openResource',apps.resmon,'chart')];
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

  function graph(paths,tick,t,small = false,active = '',mode = 'line') {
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
    const curves = paths.map((key,index) => {
      const stroke = small ? '#6cb442' : colors[metrics.indexOf(key)];
      if (mode === 'histogram') {
        const barWidth = width / Math.max(paths.length,1) / 2;
        const size = height * metricValue(key,tick) / 100;
        return '<rect x="' + (index * 2 + .5)*barWidth + '" y="' + (height-size) + '" width="' + barWidth +
          '" height="' + size + '" fill="' + stroke + '"/>';
      }
      const points = Array.from({length:horizon+1},(_,i) =>
        (width * i / horizon).toFixed(2) + ',' + (height - height * metricValue(key,tick-horizon+i) / 100).toFixed(2)).join(' ');
      return '<polyline points="' + points + '" stroke="' + stroke + '" stroke-width="' + (active === key ? 2 : 1.25) +
        '" fill="none" vector-effect="non-scaling-stroke"/>';
    }).join('');
    const aria = esc(Array.from(paths,key => t(key) + ' ' + metricValue(key,tick) + '%').join(', '));
    return '<svg viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none" role="img" aria-label="' +
      aria + '"><g class="svadm-guides">' + guides + '</g>' + curves + '</svg>';
  }

  function renderCharts(id,view,t) {
    if (id === 'perfmon') {
      const key = view.selectedCounter;
      const samples = key ? Array.from({length:60},(_,i) => metricValue(key,view.tick-i)) : [];
      const stats = [samples[0],samples.length ? (samples.reduce((a,b)=>a+b,0)/60).toFixed(1) : null,
        samples.length ? Math.min(...samples) : null,samples.length ? Math.max(...samples) : null];
      const paths = [...view.counters].filter(metric => !view.hiddenCounters.has(metric));
      if (view.graphMode === 'report') return '<dl class="svadm-perf-report">' + paths.map(metric =>
        '<dt>' + esc(t(counterNames[metric])) + '</dt><dd>' + metricValue(metric,view.tick) + '</dd>').join('') + '</dl>';
      return '<div class="svadm-chart-big"><div class="svadm-axis"><b>100</b><b>75</b><b>50</b><b>25</b><b>0</b></div><div class="svadm-plot">' +
        graph(paths,view.tick,t,false,key,view.graphMode) + (view.graphMode === 'line' ? '<div class="svadm-time-axis"><span>60 s</span><span>45 s</span><span>30 s</span><span>15 s</span><span>0 s</span></div>' : '') +
        '</div></div><dl class="svadm-perf-stats">' + ['lastValue','average','minimum','maximum'].map((label,i) =>
          '<dt>' + esc(t(captions[label])) + '</dt><dd>' + (stats[i] ?? '—') + '</dd>').join('') + '</dl>';
    }
    const keys = view.location === 'main' ? ['cpu','disk','network','memory'] : [view.location];
    return keys.map(key =>
      '<div class="svadm-mini-chart"><header><span>' + esc(t(key)) + '</span><b>' + metricValue(key,view.tick) +
      '%</b></header>' + graph([key],view.tick,t,true) + '<div class="svadm-time-axis"><span>60 s</span><span>0%</span></div></div>').join('');
  }

  const counterNames = {
    cpu:['% 处理器时间','% Processor Time','% 프로세서 시간'],
    memory:['% 已提交字节数使用率','% Committed Bytes In Use','% 커밋된 바이트 사용 중'],
    disk:['% 磁盘时间','% Disk Time','% 디스크 시간'], network:['% 网络利用率','% Network Utilization','% 네트워크 사용률']
  };

  function renderCounters(view,t) {
    return '<div class="svadm-counter-list"><table><thead><tr><th></th><th>' + esc(t(captions.counter)) + '</th><th>' +
      esc(t(captions.instance)) + '</th><th>' + esc(t(captions.object)) + '</th></tr></thead><tbody>' +
      Array.from(view.counters,key => '<tr' + (view.selectedCounter === key ? ' class="is-active"' : '') +
        '><td><input type="checkbox" data-svadm-counter-visible="' + key + '" aria-label="' + esc(t(counterNames[key])) +
        '"' + (view.hiddenCounters.has(key) ? '' : ' checked') + '><i style="--svadm-key:' + colors[metrics.indexOf(key)] +
        '"></i></td><td><button data-svadm-counter="' + key + '" aria-pressed="' + (view.selectedCounter === key) + '">' +
        esc(t(counterNames[key])) + '</button></td><td>' + (key === 'memory' ? '—' : '_Total') +
        '</td><td>' + esc(t(key)) + '</td></tr>').join('') + '</tbody></table></div>';
  }

  function renderPerfOverview(view,t) {
    const description = ['展开“监视工具”中的性能监视器查看实时计数器，或打开数据收集器集与报告。','Open Performance Monitor under Monitoring Tools to view live counters, or browse Data Collector Sets and Reports.','모니터링 도구에서 성능 모니터를 열어 실시간 카운터를 보거나 데이터 수집기 집합과 보고서를 찾아봅니다.'];
    const openResource = ['打开资源监视器','Open Resource Monitor','리소스 모니터 열기'];
    return '<section class="svadm-native-panel"><h3>' + esc(t(captions.perfOverview)) + '</h3><div><p>' +
      esc(t(description)) + '</p><button class="svadm-link" data-svadm-action="openResource">' + esc(t(openResource)) +
      '</button></div></section><section class="svadm-native-panel"><h3>' + esc(t(captions.systemSummary)) +
      '</h3><div class="svadm-perf-summary"><strong>\\\\SV09</strong><dl>' +
      ['memory','network','disk','cpu'].map(key => '<dt><b>' + esc(t(key)) + '</b><small>' + esc(t(counterNames[key])) +
        '</small></dt><dd>' + metricValue(key,view.tick).toFixed(3) + '</dd>').join('') + '</dl></div></section>';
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
    if (pane.adorn === 'taskHome') {
      return renderTaskSummary(ctx,pane.rows);
    }
    if (pane.adorn === 'perf') {
      return '<div class="svadm-charts" data-svadm-chart>' + renderCharts(id,view,t) + '</div>' + renderCounters(view,t);
    }
    if (pane.adorn === 'perfHome') return renderPerfOverview(view,t);
    if (pane.adorn === 'disks') {
      return '<div class="svadm-diskmap"><strong>' + esc(t(captions.diagram)) +
        '</strong><div><span>' + icon('drive') + 'Disk 0<br>120.99 GB</span>' +
        pane.rows.map((item,i) => '<button data-svadm-row="' + item.id + '" title="' + esc(t(item.name)) +
          '" style="--svadm-part:' + [62,16,22][i] + '%"><b>' + esc(t(item.name)) + '</b><small>' + item.capacity + '</small></button>').join('') +
        '</div></div>';
    }
    if (pane.adorn === 'profiles') {
      const summary = [['domain',['域配置文件','Domain Profile','도메인 프로필']],
        ['private',['专用配置文件','Private Profile','개인 프로필']],['public',['公用配置文件','Public Profile','공용 프로필']]];
      const description = ['此控制台显示当前网页会话的防火墙配置文件和规则。','This console shows firewall profiles and rules for the current web session.','이 콘솔은 현재 웹 세션의 방화벽 프로필과 규칙을 표시합니다.'];
      const start = ['开始','Getting Started','시작'];
      const links = [['connection',['连接安全规则','Connection Security Rules','연결 보안 규칙']],
        ['inbound',['入站规则','Inbound Rules','인바운드 규칙']],['outbound',['出站规则','Outbound Rules','아웃바운드 규칙']],
        ['monitor',['监视','Monitoring','모니터링']]];
      return '<p class="svadm-fw-intro">' + icon('brick') + esc(t(description)) + '</p><section class="svadm-native-panel"><h3>' +
        esc(t('overview')) + '</h3><div class="svadm-firewall-overview">' + summary.map(([key,title]) => {
          const active = pane.rows.find(record=>record.id===key)?.status === 'enabled';
          const status = active ? ['Windows Defender 防火墙已打开。','Windows Defender Firewall is on.','Windows Defender 방화벽이 켜져 있습니다.'] :
            ['Windows Defender 防火墙已关闭。','Windows Defender Firewall is off.','Windows Defender 방화벽이 꺼져 있습니다.'];
          return '<section><h4>' + esc(t(title)) + '</h4><p data-svadm-profile="' + key + '" data-state="' + (active?'enabled':'disabled') +
            '">' + icon('shield') + esc(t(status)) + '</p></section>';
        }).join('') + '<button class="svadm-link" data-svadm-action="profileEdit">' + esc(t(captions.profileEdit)) +
        '</button></div></section><section class="svadm-native-panel"><h3>' + esc(t(start)) + '</h3><div class="svadm-fw-links">' +
        links.map(([key,label]) => '<button class="svadm-link" data-svadm-node="' + key + '">' + icon('forward') + esc(t(label)) +
          '</button>').join('') + '</div></section>';
    }
    if (pane.adorn === 'firewallMonitor') return '<div class="svadm-fw-links"><button class="svadm-link" data-svadm-node="activeRules">' +
      esc(t(['防火墙','Firewall','방화벽'])) + '</button><button class="svadm-link" data-svadm-node="activeConnections">' +
      esc(t(['连接安全规则','Connection Security Rules','연결 보안 규칙'])) + '</button></div>';
    return '';
  }

  function renderTaskSummary(ctx,rows) {
    const {view,t} = ctx;
    const panel = (key,title,body) => '<section class="svadm-native-panel"><button data-svadm-dashboard="' + key +
      '" aria-expanded="' + !view.dashboardClosed.has(key) + '">' + esc(t(title)) + icon(view.dashboardClosed.has(key)?'chevron':'down') +
      '</button><div' + (view.dashboardClosed.has(key)?' hidden':'') + '>' + body + '</div></section>';
    const range = {
      '1h':['过去 1 小时','Last hour','지난 1시간'],
      '24h':['近 24 小时','Last 24 hours','지난 24시간'],
      '7d':['过去 7 天','Last 7 days','지난 7일'],
      '30d':['过去 30 天','Last 30 days','지난 30일']
    };
    const rangeMs = {'1h':3600000,'24h':86400000,'7d':604800000,'30d':2592000000};
    const ran = rows.filter(item => item.runAt && item.runAt >= Date.now() - rangeMs[view.taskRange]);
    const status = '<label>' + esc(t(['查看此时间段内的任务','Tasks started within','이 기간에 시작된 작업'])) +
      '<select data-svadm-task-range>' + Object.entries(range).map(([key,label]) =>
        '<option value="' + key + '"' + (view.taskRange === key ? ' selected' : '') + '>' + esc(t(label)) + '</option>').join('') +
      '</select></label><p>' + esc(t(['任务','Tasks','작업'])) + ' ' + ran.length + ' · ' + esc(t('running')) + ' ' +
      ran.filter(item => item.status === 'running').length + '</p>' +
      (ran.length ? '<ul>' + ran.map(item => '<li>' + esc(t(item.name)) + ' · ' + esc(item.last) + '</li>').join('') + '</ul>' : '');
    const overview = '<p>' + esc(t(['打开任务计划程序库，查看任务与触发器；使用操作菜单创建任务。','Open Task Scheduler Library to view tasks and triggers. Use the Action menu to create a task.','작업 스케줄러 라이브러리에서 작업과 트리거를 봅니다. 동작 메뉴에서 작업을 만듭니다.'])) +
      '</p><button class="svadm-link" data-svadm-node="library">' + esc(t(['任务计划程序库','Task Scheduler Library','작업 스케줄러 라이브러리'])) +
      '</button>';
    const active = '<ul class="svadm-task-summary">' + rows.filter(item => item.status !== 'disabled').map(item =>
      '<li><button data-svadm-action="summaryTask" data-svadm-task="' + esc(item.id) + '">' + esc(t(item.name)) + '</button><span>' +
      esc(item.next) + '</span></li>').join('') + '</ul>';
    return panel('overview',captions.taskOverview,overview) + panel('status',captions.taskStatus,status) +
      panel('active',captions.activeTasks,active);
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
      return icon('box') + '<button data-svadm-action="launchControl">' + esc(t(['控制面板','Control Panel','제어판'])) + '</button>' +
        icon('chevron') + '<button data-svadm-action="launchControl">' + esc(t('allControlItems')) + '</button>' +
        icon('chevron') + '<b>' + esc(t('windowsTools')) + '</b>';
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
    const sort = view.sorting[pane.kind === 'resourceSection' ? 'resource-' + pane.resourceKey : current.id];
    if (!sort) return rows;
    return rows.slice().sort((left,right) => sort.dir * collator.compare(cell(left,sort.key,pane),cell(right,sort.key,pane)));
  }

  function renderTable(context,pane,rows,selected) {
    const {t,cell,view,current,id} = context;
    if (['perf','perfHome','taskHome','profiles'].includes(pane.kind)) return '';
    if (!rows.length) {
      const empty = view.filters[current.id] ? 'empty' : pane.kind === 'monitor' || pane.kind === 'rule' ?
        ['无规则可显示','There are no rules to display','표시할 규칙이 없습니다'] :
        ['此视图中没有项目','There are no items in this view','이 보기에 항목이 없습니다'];
      return '<p class="svadm-empty">' + esc(t(empty)) + '</p>';
    }
    if ((pane.kind === 'admin' || pane.tiles) && view.layout === 'cards') {
      return '<div class="svadm-shortcuts">' + rows.map(item =>
        '<button type="button" data-svadm-row="' + item.id + '" aria-pressed="' + (item.id === selected?.id) +
        '" title="' + esc(cell(item,'name',pane)) + '"><i>' + context.shortcutIcon(item.id,item.glyph) + '</i><span>' +
        esc(cell(item,'name',pane)) + '</span></button>').join('') + '</div>';
    }
    const sort = view.sorting[pane.kind === 'resourceSection' ? 'resource-' + pane.resourceKey : current.id];
    const head = pane.cols.map(col => {
      const active = sort?.key === col.key;
      return '<th scope="col" data-svadm-col="' + col.key + '"' + (active ? ' aria-sort="' + (sort.dir > 0 ? 'ascending' : 'descending') + '"' : '') +
        '><button data-svadm-sort="' + col.key + '">' + esc(t(col.title)) + (active ? icon(sort.dir > 0 ? 'down' : 'chevron') : '') + '</button></th>';
    }).join('');
    const body = rows.map(item => {
      const active = item.id === selected?.id;
      const identity = esc(item.id);
      return '<tr data-svadm-row="' + identity + '"' + (active ? ' class="is-active"' : '') + '>' +
        pane.cols.map(col => {
          const value = esc(cell(item,col.key,pane));
          if (col.key === 'name') {
            const checkbox = pane.kind === 'resource' ? '<input type="checkbox" data-svadm-process="' + identity +
              '" aria-label="' + esc(t('filter')) + ' · ' + value + '"' + (view.resourceChecked.has(item.id) ? ' checked' : '') + '>' : '';
            return '<td><div class="svadm-row-cell">' + checkbox + '<button data-svadm-row="' + identity +
              '" aria-pressed="' + active + '" title="' + value + '">' + (id === 'resmon' ? '' :
                pane.kind === 'admin' ? context.shortcutIcon(item.id,item.glyph) : icon(item.glyph)) +
              '<span>' + value + '</span></button></div></td>';
          }
          if (col.key === 'status') {
            return '<td data-svadm-col="status" title="' + value + '"><span class="svadm-status-chip" data-state="' +
              esc(item.status) + '">' + value + '</span></td>';
          }
          const live = id === 'resmon' && ['cpu','average','disk','read','write','network','send','receive'].includes(col.key) ?
            ' data-svadm-live="' + col.key + '"' : '';
          return '<td data-svadm-col="' + col.key + '"' + live + ' title="' + value + '">' + value + '</td>';
        }).join('') + '</tr>';
    }).join('');
    return '<div class="svadm-table"' + (pane.resourceKey ? ' data-svadm-resource-table="' + pane.resourceKey + '"' : '') +
      '><table><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  function detailsList(pane,item,ctx,omit = []) {
    const {cell,t} = ctx;
    const columns = pane.cols.filter(col => col.key !== 'name' && !omit.includes(col.key));
    return '<dl>' + columns.map(col => '<dt>' + esc(t(col.title)) + '</dt><dd>' +
      esc(cell(item,col.key,pane) || '—') + '</dd>').join('') + '</dl>';
  }

  function renderInspector(context,pane,selected) {
    const {t,view,current,cell,session} = context;
    if (!selected || (pane.kind === 'service' && view.compact)) return '';
    const tab = view.tabs[current.id] || pane.tabs?.[0];
    const tabBar = pane.tabs ? '<nav class="svadm-inspector-tabs">' + pane.tabs.map(key =>
      '<button type="button" data-svadm-tab="' + key + '" aria-pressed="' + (tab === key) + '">' + esc(t(key)) + '</button>').join('') + '</nav>' : '';
    let content;
    if (pane.kind === 'service' && tab === 'general') {
      content = '<p>' + esc(cell(selected,'desc',pane)) + '</p><dl><dt>' + esc(t(captions.serviceName)) + '</dt><dd>' +
        esc(selected.id) + '</dd><dt>' + esc(t('startup')) + '</dt><dd>' + esc(t(selected.startup)) + '</dd></dl>';
    } else if (pane.kind === 'service' && tab === 'account') {
      content = '<dl><dt>' + esc(t('account')) + '</dt><dd>' + esc(cell(selected,'account',pane)) + '</dd></dl>';
    } else if (pane.kind === 'task' && tab === 'trigger') {
      content = '<dl><dt>' + esc(t('trigger')) + '</dt><dd>' + esc(t(selected.trigger)) +
        '</dd><dt>' + esc(t('next')) + '</dt><dd>' + esc(selected.next) + '</dd></dl>';
    } else if (pane.kind === 'task' && tab === 'history') {
      content = !session.taskHistory ? '<p>' + esc(t(captions.historyDisabled)) + '</p>' :
        selected.log.length ? '<ul class="svadm-history">' + selected.log.map(entry =>
        '<li><time>' + esc(entry.time) + '</time>' + esc(t(entry.key)) + '</li>').join('') + '</ul>' :
        '<p>' + esc(t(captions.noHistory)) + '</p>';
    } else if (pane.kind === 'disks') {
      content = '<p>' + esc(t(selected.role)) + '</p>' + detailsList(pane,selected,context);
    } else {
      content = detailsList(pane,selected,context);
    }
    if (selected.lastOp) content += '<p>' + esc(t(selected.lastOp.key) + ' · ' + selected.lastOp.time) + '</p>';
    return '<section class="svadm-inspector"><header>' + icon(selected.glyph) + '<h3>' +
      esc(cell(selected,'name',pane)) + '</h3></header>' + tabBar + content + '</section>';
  }


  function navigationActions(view) {
    return [action('back','back','back',view.index === 0),action('forward','forward','forward',view.index === view.trail.length - 1)];
  }

  function menuActions(ctx,pane,items) {
    const {view,id,api,current} = ctx;
    const refresh = action('refresh','refresh','refresh');
    const exit = typeof api.close === 'function' ? [action('close',id === 'admin' ? 'close' : 'exit')] : [];
    const find = action('find','find','search');
    const filter = view.filters[current.id] ? [action('clear','clear')] : [];
    const help = ['help',[action('helpTopics','helpTopics','help'),action('about','about')]];
    if (id === 'admin') return [
      ['organize',[...items,...(items.length ? [action('properties','properties','gear')] : []),...exit]],
      ['view',[action('layoutCards','cards','box',view.layout === 'cards'),action('layoutList','list','list',view.layout === 'list'),
        action('sortName','sortName','list'),find,...filter,refresh]],
      help
    ];
    if (id === 'resmon') return [
      ['file',exit],
      ['monitorMenu',[action('pause','startMonitoring','play',!view.paused),action('pause','stopMonitoring','stop',view.paused),
        action('fitColumns','fitColumns',view.fitResourceColumns?'check':undefined)]],
      help
    ];
    const tree = action('toggleTree',view.showTree ? 'hideTree' : 'showTree','pane');
    const actions = action('toggleActions',view.showActions ? 'hideActions' : 'showActions','rightPane');
    const serviceViews = pane.kind === 'service' ? [
      action('extended',captions.extended,'pane',!view.compact),action('standard',captions.standard,'list',view.compact)
    ] : [];
    return [
      ['file',exit],
      ['action',[...items,...(!items.some(item => item.key === 'refresh') ? [refresh] : [])]],
      ['view',[tree,...(id === 'services' ? [] : [actions]),...serviceViews,...(id === 'com' ? [
        action('layoutCards','cards','box',view.layout === 'cards'),action('layoutList','list','list',view.layout === 'list')
      ] : []),...(pane.cols.length ? [find,...filter] : [])]],
      ...(['com','perfmon'].includes(id) ? [['windowMenu',[action('root',apps[id],appGlyph[id])]]] : []),
      help
    ];
  }

  function renderMenu(ctx,menus) {
    const {t} = ctx;
    return '<nav class="svadm-menu" aria-label="' + esc(t('actions')) + '">' +
      menus.filter(([,items]) => items.length).map(([key,items]) => '<details data-svadm-menu="' + key +
        '"><summary data-svadm-menu-key="' + key + '">' + esc(t(key)) + '</summary><div>' +
        items.map(item => renderButton(item,t)).join('') + '</div></details>').join('') + '</nav>';
  }

  function renderToolbar(ctx,pane,actions) {
    const {t,view,current,id} = ctx;
    const admin = id === 'admin';
    const resource = id === 'resmon';
    const support = action('helpTopics','helpTopics','help');
    const refresh = action('refresh','refresh','refresh');
    const showFind = admin || view.showFilter || !!view.filters[current.id];
    const filter = '<label class="svadm-filter"' + (showFind ? '' : ' hidden') + '>' + icon('search') +
      '<input type="search" maxlength="100" data-svadm-filter value="' + esc(view.filters[current.id] || '') +
      '" placeholder="' + esc(t('filter')) + '" aria-label="' + esc(t('filter')) + '"></label>';
    if (resource) return showFind ? '<div class="svadm-toolbar svadm-findbar">' + filter + '</div>' : '';
    const main = admin ? [
      action('launchControl','back','back'),action('launchControl','root','up'),refresh
    ] : [...navigationActions(view),action('toggleTree', view.showTree ? 'hideTree' : 'showTree','pane'),refresh,support,
      ...(!['services'].includes(id) ? [action('toggleActions',view.showActions ? 'hideActions' : 'showActions','rightPane')] : [])];
    const serviceTools = [['start','play'],['stop','stop'],['restart','refresh'],['properties','gear']];
    const appTools = pane.kind === 'perf' ? actions : pane.kind === 'service' ?
      serviceTools.map(([key,glyph]) => actions.find(item => item.key === key) || action(key,key,glyph,true)) :
      pane.kind === 'task' ? actions.filter(item => ['properties','run','end'].includes(item.key)) :
      id === 'com' ? [action('layoutCards','cards','box',view.layout === 'cards'),action('layoutList','list','list',view.layout === 'list')] : [];
    const tools = (items,kind = '') => '<div class="svadm-tools' + kind + '">' +
      items.map(item => renderButton(item,t,true)).join('') + '</div>';
    return '<div class="svadm-toolbar">' + tools(main) +
      (admin ? '<div class="svadm-path">' + renderPath(ctx) + '</div>' :
        (appTools.length ? tools(appTools,' svadm-tools-app') : '') + '<span class="svadm-toolbar-space"></span>') +
      (pane.cols.length ? filter : '') + '</div>';
  }

  function popupActions(ctx,pane,selected,rowKey,nodeKey) {
    const refresh = action('refresh','refresh','refresh');
    if (nodeKey) {
      const branch = ctx.treeMap.get(nodeKey)?.children.length ? [
        action('toggleBranch',ctx.view.closed.has(nodeKey) ? captions.expandNode : captions.collapseNode,'folder')
      ] : [];
      return [...branch,...actionsFor(pane,selected,ctx.view,ctx.current.id),refresh,action('helpTopics','helpTopics','help')];
    }
    if (!rowKey) return ctx.id === 'admin' ? [
      action('layoutCards','cards','box',ctx.view.layout === 'cards'),
      action('layoutList','list','list',ctx.view.layout === 'list'),action('sortName','sortName','list'),refresh
    ] : [...actionsFor(pane,undefined,ctx.view,ctx.current.id),refresh];
    if (pane.kind === 'admin') return [...actionsFor(pane,selected,ctx.view,ctx.current.id),action('properties','properties','gear')];
    if (pane.kind === 'resource') return [action('properties','properties','gear')];
    return actionsFor(pane,selected,ctx.view,ctx.current.id).filter(item =>
      !['createTask','createBasicTask','createRule','createSet','folder'].includes(item.key));
  }

  function renderPopup(ctx,pane,selected,menu) {
    if (!menu) return '';
    const actions = popupActions(ctx,pane,selected,menu.row,menu.node);
    if (!actions.length) return '';
    return '<div class="svadm-context" tabindex="-1" aria-label="' + esc(ctx.t('actions')) + '">' +
      actions.map(item => renderButton(item,ctx.t)).join('') + '</div>';
  }

  function renderResourceTabs(ctx) {
    const {view,t} = ctx;
    return '<nav class="svadm-resource-tabs">' + ['main',...metrics].map(key =>
      '<button data-svadm-node="' + key + '" aria-pressed="' + (view.location === key) + '">' +
      esc(t(key === 'main' ? 'overview' : key === 'cpu' ? 'CPU' : key)) + '</button>').join('') +
      (!view.showGraphs ? renderButton(action('toggleGraphs','showGraphs','rightPane'),t,true) : '') + '</nav>';
  }

  function renderResource(ctx,pane,rows,selected) {
    const {view,t,current,session} = ctx;
    const overview = current.id === 'main';
    const filter = items => view.resourceChecked.size ? items.filter(item => view.resourceChecked.has(item.id)) : items;
    const panelHead = (key,label,open,stat = '') => '<button class="svadm-resource-collapse" data-svadm-action="collapseResources" data-svadm-section="' +
      key + '" aria-expanded="' + open + '">' + icon(open?'down':'chevron') + '<b>' + esc(t(label)) + '</b>' + stat + '</button>';
    const panelStats = key => '<small data-svadm-resource-stat="' + key + '">' + metricValue(key,view.tick) + '%</small>';
    const order = overview ? ['cpu','disk','network','memory'] : [current.id];
    const sections = order.map((key,index) => {
      const open = overview ? !view.resOverviewClosed.has(key) : !view.resCollapsed.has(current.id);
      const header = panelHead(key,overview ? (key === 'cpu' ? 'CPU' : key) : resourceHeads.process,open,panelStats(key));
      if (!open) return '<section class="svadm-resource-panel">' + header + '</section>';
      const section = index ? resourceTable(view.tick,key,true) : pane;
      return '<section class="svadm-resource-panel">' + header +
        renderTable(ctx,section,index ? filter(visibleRows(ctx,section)) : rows,selected) + '</section>';
    }).join('');
    const showServices = current.id === 'cpu' && !view.resCollapsed.has('cpuServices');
    const services = current.id === 'cpu' ? '<section class="svadm-resource-panel">' +
      panelHead('cpuServices',apps.services,showServices) + (showServices ?
        '<div class="svadm-resource-services"><table><thead><tr><th>' + esc(t('name')) + '</th><th>PID</th><th>' +
        esc(t('desc')) + '</th><th>' + esc(t('status')) + '</th></tr></thead><tbody>' +
        ((!view.resourceChecked.size || view.resourceChecked.has('svc')) ? session.services.map(item => '<tr><td>' +
          esc(item.id) + '</td><td>' + (item.status === 'running' ? '892' : '—') + '</td><td>' + esc(t(item.name)) +
          '</td><td>' + esc(t(item.status)) + '</td></tr>').join('') : '') + '</tbody></table></div>' : '') + '</section>' : '';
    const graphViews = {small:['小','Small','작게'],medium:['中','Medium','보통'],large:['大','Large','크게']};
    const graphs = view.showGraphs ? '<aside class="svadm-resource-graphs" data-size="' + view.resourceGraphSize + '"><header>' +
      renderButton(action('toggleGraphs','hideGraphs','rightPane'),t,true) + '<label><span>' + esc(t('view')) +
      '</span><select data-svadm-graph-size aria-label="' + esc(t('view')) + '">' + Object.entries(graphViews).map(([key,name]) =>
        '<option value="' + key + '"' + (view.resourceGraphSize === key ? ' selected' : '') + '>' + esc(t(name)) + '</option>').join('') +
      '</select></label></header><div class="svadm-charts" data-svadm-chart>' + renderCharts('resmon',view,t) + '</div></aside>' : '';
    return '<div class="svadm-work svadm-resource-work' + (graphs ? ' has-graphs' : '') + (view.fitResourceColumns ? ' fit-columns' : '') +
      '"><main class="svadm-main">' +
      sections + services + (current.id === 'memory' ? renderMemory(t) : '') + '</main>' + graphs + '</div>';
  }

  function renderFields(fields,t) {
    return fields.map(item => {
      const caption = '<span>' + esc(t(item.title)) + '</span>';
      if (item.options) return '<label>' + caption + '<select name="' + item.key + '">' + item.options.map(key =>
        '<option value="' + esc(key) + '"' + (key === item.value ? ' selected' : '') + '>' + esc(t(item.optionLabels?.[key] || key)) + '</option>').join('') + '</select></label>';
      return '<label>' + caption + '<input name="' + item.key + '" type="' + item.input + '" value="' +
        esc(item.value) + '"' + (item.input === 'number' ? ' min="' + (item.min ?? 0) + '" max="' + (item.max ?? 3600) + '" step="1"' :
        ' maxlength="96"') + (item.optional ? '' : ' required') + '></label>';
    }).join('');
  }

  function renderDialog(model, t) {
    if (!model) return '';
    const tabs = model.tabs && '<nav class="svadm-dialog-tabs">' + model.tabs.map(tab =>
      '<button type="button" data-svadm-dialog-tab="' + tab.key + '" aria-pressed="' + (model.tab === tab.key) +
      '">' + esc(t(tab.key)) + '</button>').join('') + '</nav>';
    const step = model.steps?.[model.step];
    const stepFields = step ? renderFields(step.fields || [],t) : '';
    const stepContent = step ? '<section class="svadm-wizard-step"><h3>' + esc(t(step.title)) +
      '</h3>' + (step.summary ? '<dl>' + Object.entries(model.values).map(([key,value]) =>
        '<dt>' + esc(t(key)) + '</dt><dd>' + esc(t(step.optionLabels?.[value] || value)) + '</dd>').join('') + '</dl>' : '') +
      stepFields + '</section>' : '';
    const panels = model.tabs ? model.tabs.map(tab =>
      '<section data-svadm-dialog-panel="' + tab.key + '"' + (model.tab === tab.key ? '' : ' hidden') + '>' +
      (tab.content || '') + renderFields(tab.fields || [],t) + '</section>').join('') :
      step ? stepContent : renderFields(model.fields,t);
    const previous = model.step > 0 ? '<button type="button" data-svadm-step="prev">' + esc(t('previousStep')) + '</button>' : '';
    const submit = step ? (model.step === model.steps.length - 1 ? 'finish' : 'nextStep') : model.submit || 'apply';
    return '<div class="svadm-overlay"><form class="svadm-dialog" data-svadm-dialog role="dialog" aria-modal="true" aria-label="' +
      esc(t(model.title)) + '"><header>' + icon(model.glyph || 'gear') + '<b>' + esc(t(model.title)) + '</b><button type="button" data-svadm-action="cancelDialog" aria-label="' +
      esc(t('close')) + '">×</button></header>' + (model.info ? '<p>' + esc(t(model.info)) + '</p>' : '') + (model.content || '') +
      (tabs || '') + panels + '<footer><button type="button" data-svadm-action="cancelDialog">' + esc(t(model.apply ? 'cancel' : 'close')) + '</button>' +
      previous + (model.apply ? '<button type="submit">' + esc(t(submit)) + '</button>' : '') + '</footer></form></div>';
  }

  function renderConsole(ctx,pane,rows,selected, dialog, message, menu) {
    const {id,view,t,current,tree,cell} = ctx;
    const actions = actionsFor(pane,selected,view,current.id);
    const table = renderTable(ctx,pane,rows,selected);
    const resource = id === 'resmon';
    const admin = id === 'admin';
    if (resource) return renderMenu(ctx,menuActions(ctx,pane,actions)) + renderToolbar(ctx,pane,actions) + renderResourceTabs(ctx) +
      renderResource(ctx,pane,rows,selected) + '<footer class="svadm-status"><span>' +
      esc(t(view.paused ? ['监视已停止','Monitoring stopped','모니터링 중지됨'] : ['正在监视','Monitoring','모니터링 중'])) +
      '</span><span aria-live="polite">' + esc(message || t('sim')) + '</span></footer>' + renderDialog(dialog,t) +
      renderPopup(ctx,pane,selected,menu);
    if (admin) {
      const links = adminPlaces.map(([key,name,glyph]) => '<button data-svadm-place="' + key + '">' + icon(glyph) +
        '<span>' + esc(t(name)) + '</span></button>').join('');
      const selection = selected ? esc(cell(selected,'name',pane)) : '';
      return renderToolbar(ctx,pane,actions) + renderMenu(ctx,menuActions(ctx,pane,actions)) +
        '<div class="svadm-work svadm-admin-work"><nav class="svadm-admin-places" aria-label="' + esc(t('folder')) + '">' +
        links + '</nav><main class="svadm-main">' + table + '</main></div><footer class="svadm-status"><span>' +
        rows.length + ' ' + esc(t('count')) + (selection ? ' · ' + selection : '') + '</span><span>' + esc(message) +
        '</span><div class="svadm-admin-views">' +
        renderButton(action('layoutList','list','list',view.layout === 'list'),t,true) +
        renderButton(action('layoutCards','cards','box',view.layout === 'cards'),t,true) +
        '</div></footer>' + renderDialog(dialog,t) + renderPopup(ctx,pane,selected,menu);
    }
    const service = pane.kind === 'service';
    const treeRoot = id === 'services' ? tree.children[0] : tree;
    const nav = admin || !view.showTree ? '' : '<nav class="svadm-tree" aria-label="' + esc(t('tree')) + '"><ul>' + renderTree(treeRoot,view,t) + '</ul></nav>';
    const head = '<header class="svadm-section"><span>' + icon(current.glyph) + '<strong>' + esc(t(current.title)) + '</strong></span>' +
      '<small>' + esc(t(pane.kind === 'perf' ? 'sample' : 'computer')) + '</small></header>';
    const inspector = renderInspector(ctx,pane,selected);
    const serviceActions = !view.compact && selected ? '<div class="svadm-service-actions">' +
      actions.filter(item => item.key !== 'properties').map(item => renderButton(item,t)).join('') + '</div>' : '';
    const serviceTabs = '<div class="svadm-service-toolbar"><button data-svadm-layout="extended" aria-pressed="' + !view.compact + '">' +
      esc(t(captions.extended)) + '</button><button data-svadm-layout="standard" aria-pressed="' + view.compact + '">' +
      esc(t(captions.standard)) + '</button></div>';
    const servicePane = '<div class="svadm-service-content' + (view.compact ? ' is-standard' : '') + '">' +
      (!view.compact ? '<div class="svadm-service-description">' + (inspector || '<p>' + esc(t(captions.selectService)) + '</p>') + serviceActions + '</div>' : '') +
      table + '</div>' + serviceTabs;
    const showHead = !['com','compmgmt','secpol'].includes(id) || service;
    const primary = '<main class="svadm-main">' + (showHead ? head : '') + (service ? servicePane :
      renderVisual(ctx,pane) + table + inspector) + '</main>';
    const asideActions = actions.length ? actions : [action('moreActions','moreActions','forward')];
    const actionArea = !admin && id !== 'services' && view.showActions ? '<aside class="svadm-actions" aria-label="' + esc(t('actions')) +
      '"><h3>' + esc(t('actions')) + '</h3><h4>' + esc(t(current.title)) + '</h4>' +
      (selected ? '<h4>' + esc(cell(selected,'name',pane)) + '</h4>' : '') +
      asideActions.map(item => renderButton(item,t)).join('') + '</aside>' : '';
    const detail = pane.kind === 'perf' ? t(view.paused ? ['采样已暂停','Sampling paused','샘플링 일시 중지됨'] : ['正在采样','Sampling','샘플링 중']) :
      rows.length + ' ' + t('count');
    return renderMenu(ctx,menuActions(ctx,pane,actions)) + renderToolbar(ctx,pane,actions) +
      '<div class="svadm-work' + (nav ? ' has-tree' : '') + (actionArea ? ' has-actions' : '') + '">' + nav + primary + actionArea + '</div>' +
      '<footer class="svadm-status"><span>' + esc(detail) + '</span><span aria-live="polite">' +
      esc(message || t('sim')) + '</span></footer>' + renderDialog(dialog,t) + renderPopup(ctx,pane,selected,menu);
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
      if (!session.taskHistory) return;
      task.log.unshift({key:event,time:now()});
      task.log.length = Math.min(task.log.length,32);
    };
    if (key === 'helpTopics' || key === 'about') {
      const title = key === 'about' ? t('about') + ' · ' + t(apps[ctx.id]) : t('helpTopics') + ' · ' + t(apps[ctx.id]);
      const content = key === 'about' ? '<div class="svadm-about">' + icon(appGlyph[ctx.id]) +
        '<span><b>' + esc(t(apps[ctx.id])) + '</b><br>SV09 · 29716.1001<br>' + esc(t('sim')) + '</span></div>' :
        '<dl class="svadm-help-topics">' + helpTopics[ctx.id].map(([heading,body]) =>
          '<dt>' + esc(t(heading)) + '</dt><dd>' + esc(t(body)) + '</dd>').join('') + '</dl>';
      return showDialog({title,fields:[],glyph:'help',content});
    }
    if (key === 'open' && item) {
      if (pane.kind === 'folder') return navigate(item.navigate);
      if (pane.kind === 'admin' || pane.kind === 'launch') return launch(item.id);
    }
    if (key === 'folder') return navigate('library');
    if (key === 'toggleTaskHistory') {
      session.taskHistory = !session.taskHistory;
      return change();
    }
    if (key === 'runningTasks') {
      const tasks = session.tasks.filter(task => task.status === 'running');
      return showDialog({title:captions.runningTasks,fields:[],glyph:'clock',
        content:tasks.length ? '<dl>' + tasks.map(task => '<dt>' + esc(t(task.name)) + '</dt><dd>' + esc(task.last) + '</dd>').join('') +
          '</dl>' : '',info:tasks.length ? undefined : captions.noRunning});
    }
    if (key === 'openGraph') return navigate('graph');
    if (key === 'openResource') return launch('resmon');
    if (key === 'cycleGraph') {
      view.graphMode = {line:'histogram',histogram:'report',report:'line'}[view.graphMode];
      return change(t('updated'));
    }
    if (key === 'pause') { view.paused = !view.paused; return change(); }
    if (key === 'addCounter' || key === 'removeCounter') {
      const add = key === 'addCounter';
      const keys = metrics.filter(metric => view.counters.has(metric) !== add);
      if (!keys.length) return;
      const counter = add ? keys[0] : view.selectedCounter;
      return showDialog({title:captions[key],glyph:'chart',fields:[{...field('counter',captions.counter,counter,keys),optionLabels:counterNames}],apply:values => {
        if (add) {
          view.counters.add(values.counter);
          view.selectedCounter = values.counter;
        } else {
          view.counters.delete(values.counter);
          view.hiddenCounters.delete(values.counter);
          if (values.counter === view.selectedCounter) view.selectedCounter = view.counters.values().next().value;
        }
      }});
    }
    if (key === 'profileEdit') {
      const options = ['enabled','disabled'];
      const tabs = Object.entries(session.fw.profiles).map(([name,enabled]) =>
        ({key:name,fields:[field(name,'firewallState',enabled?'enabled':'disabled',options)]}));
      return showDialog({title:captions.profileEdit,glyph:'shield',tabs,tab:'private',apply:values => {
        for (const [name,value] of Object.entries(values)) session.fw.profiles[name] = value === 'enabled';
        if (typeof api.setFirewall === 'function') api.setFirewall(session.fw.profiles.private);
        else if (typeof api.state?.security?.firewallOn === 'boolean') {
          api.state.security.firewallOn = session.fw.profiles.private;
          api.refresh?.();
        }
      }});
    }
    if (key === 'createTask' || key === 'createBasicTask' || (pane.kind === 'task' && key === 'properties' && item)) {
      const creating = key !== 'properties';
      const original = creating ? undefined : item;
      const actionNames = {
        none:['仅记录运行结果','Record run in history','실행 기록 남기기'],
        systeminfo:ctx.title('systeminfo'),events:labels.events,notify:['显示网页通知','Show a web notification','웹 알림 표시']
      };
      const general = [inputName(original),{...field('desc','desc',original?.desc || ''),optional:true}];
      const trigger = [field('trigger','trigger',original?.trigger || 'daily',['daily','logon','idle'])];
      const taskAction = [{...field('action','action',original?.action || 'none',Object.keys(actionNames)),optionLabels:actionNames}];
      const apply = values => {
        const folder = pane.folder || 'library';
        const next = values.trigger === 'daily' ? '03:00' : '—';
        if (creating) {
          const record = row(makeId(),values.name,{...values,folder,status:'ready',next,last:'—',log:[]},'clock');
          taskLog(record,'create');
          session.tasks.push(record);
          selectNew(record);
        } else {
          Object.assign(item,{...values,next});
          taskLog(item,'apply');
        }
      };
      const title = creating ? captions[key] : ctx.cell(item,'name',pane);
      if (key === 'createBasicTask') return showDialog({title,glyph:'clock',step:0,values:{},apply,steps:[
        {title:captions.taskName,fields:general},{title:captions.taskTrigger,fields:trigger},
        {title:captions.taskAction,fields:taskAction},{title:captions.taskReview,summary:true,optionLabels:actionNames}
      ]});
      return showDialog({title,glyph:'clock',tab:'general',apply,tabs:[
        {key:'general',fields:general},{key:'trigger',fields:trigger},{key:'action',fields:taskAction}
      ]});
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
      if (pane.kind === 'admin' || pane.kind === 'launch') {
        const command = window.SV09Catalog?.programs?.[item.id]?.[3] || ctx.api.program?.(item.id)?.[3];
        const facts = '<dl><dt>' + esc(t('type')) + '</dt><dd>' + esc(t(item.type || 'program')) + '</dd>' +
          (command ? '<dt>' + esc(t(['目标','Target','대상'])) + '</dt><dd>' + esc(command) + '</dd>' : '') + '</dl>';
        return props([],null,facts);
      }
      if (pane.kind === 'service') {
        const details = entries => '<dl>' + entries.map(([label,value]) =>
          '<dt>' + esc(t(label)) + '</dt><dd>' + esc(value) + '</dd>').join('') + '</dl>';
        const dependencies = {AudioSrv:['Windows Audio Endpoint Builder','Remote Procedure Call (RPC)'],
          BITS:['Remote Procedure Call (RPC)'], Dnscache:['TCP/IP Protocol Driver'], Schedule:['Remote Procedure Call (RPC)'],
          Spooler:['Remote Procedure Call (RPC)'], Winmgmt:['Remote Procedure Call (RPC)']};
        const tabs = [
          {key:'general',content:details([[captions.serviceName,item.id],['displayName',ctx.cell(item,'name',pane)],
            ['desc',ctx.cell(item,'desc',pane)],['serviceStatus',t(item.status)]]),
          fields:[field('startup','startup',item.startup,['auto','manual','disabled'])]},
          {key:'logOn',content:details([['serviceAccount',ctx.cell(item,'account',pane)]])},
          {key:'recovery',content:details(['firstFailure','secondFailure','laterFailure'].map(key => [key,t('noAction')]))},
          {key:'dependencies',content:details([['dependsOn',dependencies[item.id]?.join(' · ') || t('noDependencies')]])}
        ];
        return showDialog({title:ctx.cell(item,'name',pane) + ' · ' + t('properties'),glyph:'gear',tab:'general',tabs,apply:values => {
          item.startup = values.startup;
          if (item.startup === 'disabled') item.status = 'stopped';
        }});
      }
      if (pane.kind === 'policy') {
        const opts = item.input ? null : ['enabled','disabled'];
        const value = {...field('value','value',item.value,opts,item.input),optional:item.id === 'warning',max:item.max};
        return props([value],values => { item.value = item.input === 'number' ? Number(values.value) : values.value; });
      }
      if (pane.kind === 'report' && item.reportSample) {
        const sample = '<dl>' + Object.entries(item.reportSample).map(([metric,value]) =>
          '<dt>' + esc(t(counterNames[metric])) + '</dt><dd>' + esc(value) + '</dd>').join('') + '</dl>';
        return props([],null,detailsList(pane,item,ctx) + sample);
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
        item.reportSample = Object.fromEntries(metrics.map(metric => [metric,metricValue(metric,view.tick)]));
        return change(t(captions.reportReady));
      }
    } else if (key === 'enable' || key === 'disable') {
      item.status = key === 'enable' ? (pane.kind === 'task' ? 'ready' : 'enabled') : 'disabled';
      if (pane.kind === 'task') taskLog(item,key);
    } else if (pane.kind === 'task' && (key === 'run' || key === 'end')) {
      if (item.status === 'disabled') return;
      item.status = key === 'run' ? 'running' : 'ready';
      if (key === 'run') {
        item.last = now();
        item.runAt = Date.now();
        if (item.action === 'notify') api.notify?.(ctx.cell(item,'name',pane),t('running'));
        else if (['systeminfo','events'].includes(item.action)) launch(item.action);
      }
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
      if (key === 'account' && pane.kind === 'service') return localized(serviceAccounts[item.account] || item.account);
      return t(item[key]);
    };
    if (!sessions.has(api.state)) sessions.set(api.state,sessionDefaults(api.state));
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
    let menu = null;
    let message = '';
    let rendered = null;
    let priorClick = null;
    let returnFocus = null;
    const attributes = ['data-svadm-menu-key','data-svadm-node','data-svadm-action','data-svadm-branch',
      'data-svadm-row','data-svadm-sort','data-svadm-tab','data-svadm-layout','data-svadm-counter','data-svadm-dialog-tab',
      'data-svadm-process','data-svadm-graph-size','data-svadm-counter-visible','data-svadm-dashboard','data-svadm-task-range'];

    function focusKey(element) {
      if (!element || !root.contains(element)) return null;
      const key = attributes.find(name => element.hasAttribute(name));
      return key ? [key,element.getAttribute(key)] : null;
    }

    function focusTarget(key) {
      if (!key) return;
      const candidates = root.querySelectorAll(':is(button,summary,input,select)[' + key[0] + ']');
      const button = Array.from(candidates).find(el => el.getAttribute(key[0]) === key[1] && !el.disabled && el.getClientRects().length);
      button?.focus({preventScroll:true});
    }

    function setPlace(place) {
      view.location = place;
      menu = null;
      priorClick = null;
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
      returnFocus = focusKey(root.ownerDocument.activeElement) || returnFocus;
      dialog = model;
      render();
      const controls = [...root.querySelectorAll('.svadm-dialog :is(input,select,button[type="submit"])')];
      const first = controls.find(control => !control.closest('[hidden]')) || root.querySelector('.svadm-dialog footer button');
      first?.focus();
    }

    function selectDialogTab(tab) {
      dialog.tab = tab;
      for (const button of root.querySelectorAll('[data-svadm-dialog-tab]')) {
        button.setAttribute('aria-pressed', String(button.dataset.svadmDialogTab === tab));
      }
      for (const panel of root.querySelectorAll('[data-svadm-dialog-panel]')) {
        panel.hidden = panel.dataset.svadmDialogPanel !== tab;
      }
    }

    function launch(target) {
      if (Object.hasOwn(apps,target) || controlShortcuts.includes(target) || Object.values(links).includes(target)) {
        api.open?.(target);
      }
    }

    function moveWizard(form,direction) {
      const values = Object.fromEntries(new FormData(form));
      Object.assign(dialog.values,values);
      dialog.step += direction;
      const step = dialog.steps[dialog.step];
      for (const input of step.fields || []) {
        if (Object.hasOwn(dialog.values,input.key)) input.value = dialog.values[input.key];
      }
      render();
      root.querySelector('.svadm-wizard-step :is(input,select),.svadm-dialog button[type="submit"]')?.focus();
    }

    function context() {
      return {id,api,root,session,view,tree,treeMap,current:treeMap.get(view.location),t,title,cell,locale,collator,shortcutIcon,navigate,change,showDialog,launch};
    }

    function render() {
      const ctx = context();
      const pane = placePane(ctx);
      const rows = visibleRows(ctx,pane);
      const selection = view.selected[view.location];
      const bare = !(view.filters[view.location] || '').trim();
      const selected = selection === null ? undefined : rows.find(item => item.id === selection) ||
        (selection === undefined && bare && ['admin','folder','taskHome','perf','resource','service'].includes(pane.kind) ? undefined : rows[0]);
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
      root.innerHTML = renderConsole(ctx,pane,rows,selected,dialog,message,menu);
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
      if (menu) {
        const popup = root.querySelector('.svadm-context');
        if (!popup) return;
        const bounds = root.getBoundingClientRect();
        popup.style.left = Math.max(2,Math.min(menu.x - bounds.left,bounds.width - popup.offsetWidth - 2)) + 'px';
        popup.style.top = Math.max(2,Math.min(menu.y - bounds.top,bounds.height - popup.offsetHeight - 2)) + 'px';
      }
    }

    function activate(item) {
      if (!item) return;
      const {pane,ctx} = rendered;
      if (pane.kind === 'folder' || pane.kind === 'admin' || pane.kind === 'launch') handleCommand('open',ctx,pane,item);
      else if (['service','task','policy','component','rule','collector','report','monitor','disks','inspect','resource'].includes(pane.kind)) {
        handleCommand('properties',ctx,pane,item);
      }
    }

    function runAction(key) {
      const {pane,ctx,selected} = rendered;
      if (key === 'refresh') { view.tick++; message = t('updated'); return render(); }
      if (key === 'close') return api.close?.();
      if (key === 'launchControl') return api.open?.('control');
      if (key === 'root') return navigate('main');
      if (key === 'moreActions') {
        const actions = root.querySelector('[data-svadm-menu="action"]');
        if (actions) {
          actions.open = true;
          actions.querySelector('button:not(:disabled)')?.focus();
        }
        return;
      }
      if (key === 'find') {
        view.showFilter = true;
        render();
        root.querySelector('[data-svadm-filter]')?.select();
        return;
      }
      if (key === 'fitColumns') {
        view.fitResourceColumns = !view.fitResourceColumns;
        return render();
      }
      if (key === 'toggleTree' || key === 'toggleActions' || key === 'toggleGraphs') {
        const property = {toggleTree:'showTree',toggleActions:'showActions',toggleGraphs:'showGraphs'}[key];
        view[property] = !view[property];
        return render();
      }
      if (key === 'extended' || key === 'standard') {
        view.compact = key === 'standard';
        return render();
      }
      if (key === 'sortName') {
        const previous = view.sorting[view.location];
        view.sorting[view.location] = {key:'name',dir:previous?.key === 'name' ? -previous.dir : 1};
        return render();
      }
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

    function closeMenus(restoreFocus = false) {
      const restore = menu?.anchor;
      menu = null;
      root.querySelector('.svadm-context')?.remove();
      for (const details of root.querySelectorAll('.svadm-menu details[open]')) {
        if (restoreFocus) details.querySelector('summary')?.focus();
        details.open = false;
      }
      if (restoreFocus && restore) focusTarget(restore);
    }

    function showContext(target,x,y) {
      closeMenus();
      const rowTarget = target.closest('[data-svadm-row]');
      const nodeTarget = target.closest('.svadm-tree [data-svadm-node]');
      const row = rowTarget?.dataset.svadmRow;
      const node = nodeTarget?.dataset.svadmNode;
      if (node) navigate(node);
      if (row) view.selected[view.location] = row;
      const anchor = focusKey(rowTarget?.matches('tr') ? rowTarget.querySelector('button') : rowTarget || nodeTarget);
      menu = {x,y,row,node,anchor};
      render();
      const popup = root.querySelector('.svadm-context');
      if (!popup) menu = null;
      else (popup.querySelector('button:not(:disabled)') || popup).focus({preventScroll:true});
    }

    function dismissOutside(event) {
      if (!root.contains(event.target) || !event.target.closest('.svadm-context,.svadm-menu')) closeMenus();
    }
    root.ownerDocument.addEventListener('pointerdown',dismissOutside);

    root.addEventListener('contextmenu',event => {
      if (dialog || !event.target.closest('.svadm-main,.svadm-tree')) return;
      event.preventDefault();
      showContext(event.target,event.clientX,event.clientY);
    });

    root.addEventListener('click',event => {
      if (event.target.matches('input,select')) return;
      const target = event.target.closest('button, [data-svadm-row], summary');
      if (!target) {
        if (!dialog && event.target.closest('.svadm-main') && !event.target.closest('.svadm-table thead')) {
          if (view.selected[view.location] !== null) {
            view.selected[view.location] = null;
            render();
          }
        }
        return;
      }
      if (!root.contains(target) || target.disabled) return;
      const contextNode = menu?.node;
      returnFocus = menu?.anchor || null;
      menu = null;
      root.querySelector('.svadm-context')?.remove();
      const allMenus = root.querySelectorAll('.svadm-menu details[open]');
      for (const menu of allMenus) if (!target.matches('summary') || !menu.contains(target)) menu.open = false;
      if (target.dataset.svadmBranch) {
        const branch = target.dataset.svadmBranch;
        if (view.closed.has(branch)) view.closed.delete(branch);
        else view.closed.add(branch);
        render();
      } else if (target.dataset.svadmAction) {
        if (target.dataset.svadmAction === 'toggleBranch' && contextNode) {
          if (!view.closed.delete(contextNode)) view.closed.add(contextNode);
          render();
        } else if (target.dataset.svadmAction === 'collapseResources' && id === 'resmon') {
          const section = target.dataset.svadmSection;
          const overview = view.location === 'main';
          const group = overview ? view.resOverviewClosed : view.resCollapsed;
          if (!group.delete(section)) group.add(section);
          render();
        } else if (target.dataset.svadmAction === 'summaryTask') {
          const task = session.tasks.find(item => item.id === target.dataset.svadmTask);
          if (task) {
            view.selected[task.folder] = task.id;
            navigate(task.folder);
          }
        } else runAction(target.dataset.svadmAction);
      } else if (target.dataset.svadmNode) {
        navigate(target.dataset.svadmNode);
      } else if (target.dataset.svadmPlace) {
        api.open?.('arke',{path:target.dataset.svadmPlace});
      } else if (target.dataset.svadmSort) {
        const key = target.dataset.svadmSort;
        const category = target.closest('[data-svadm-resource-table]')?.dataset.svadmResourceTable;
        const sortKey = category && view.location === 'main' && category !== 'cpu' ? 'resource-' + category : view.location;
        const old = view.sorting[sortKey];
        view.sorting[sortKey] = {key,dir:old?.key === key ? -old.dir : 1};
        render();
      } else if (target.dataset.svadmTab) {
        view.tabs[view.location] = target.dataset.svadmTab;
        render();
      } else if (target.dataset.svadmLayout) {
        view.compact = target.dataset.svadmLayout === 'standard';
        render();
      } else if (target.dataset.svadmDialogTab && dialog) {
        selectDialogTab(target.dataset.svadmDialogTab);
      } else if (target.dataset.svadmStep === 'prev' && dialog?.step > 0) {
        moveWizard(target.form,-1);
      } else if (target.dataset.svadmCounter) {
        view.selectedCounter = target.dataset.svadmCounter;
        render();
      } else if (target.dataset.svadmDashboard) {
        const key = target.dataset.svadmDashboard;
        if (!view.dashboardClosed.delete(key)) view.dashboardClosed.add(key);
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
      const counter = event.target.dataset.svadmCounterVisible;
      if (counter) {
        if (event.target.checked) view.hiddenCounters.delete(counter);
        else view.hiddenCounters.add(counter);
        root.querySelector('[data-svadm-chart]').innerHTML = renderCharts(id,view,t);
        return;
      }
      if (event.target.dataset.svadmProcess) {
        const key = event.target.dataset.svadmProcess;
        if (event.target.checked) view.resourceChecked.add(key);
        else view.resourceChecked.delete(key);
        return render();
      }
      if (event.target.hasAttribute('data-svadm-graph-size')) {
        view.resourceGraphSize = event.target.value;
        return render();
      }
      if (event.target.hasAttribute('data-svadm-task-range')) {
        view.taskRange = event.target.value;
        return render();
      }
      if (!event.target.hasAttribute('data-svadm-filter')) return;
      view.filters[view.location] = event.target.value;
      render();
    });

    root.addEventListener('invalid',event => {
      const control = event.target;
      const form = control.form;
      if (!dialog?.apply || !form?.hasAttribute('data-svadm-dialog')) return;
      const firstInvalid = Array.from(form.elements).find(field => field.willValidate && !field.validity.valid);
      if (control !== firstInvalid) {
        if (control.closest('[hidden]')) event.preventDefault();
        return;
      }
      const panel = control.closest('[data-svadm-dialog-panel]');
      if (panel?.hidden) selectDialogTab(panel.dataset.svadmDialogPanel);
      control.focus();
    },true);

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
      if (dialog.steps && dialog.step < dialog.steps.length - 1) return moveWizard(event.target,1);
      const apply = dialog.apply;
      const completed = dialog.steps ? Object.fromEntries(Object.entries(dialog.values).map(([key,value]) => [key,String(value).trim()])) : values;
      dialog = null;
      apply(completed);
      change();
      focusTarget(returnFocus);
    });

    root.addEventListener('keydown',event => {
      if (event.key === 'Escape' && dialog) {
        event.stopPropagation();
        event.preventDefault();
        runAction('cancelDialog');
      } else if (event.key === 'Tab' && dialog) {
        const nodes = Array.from(root.querySelectorAll('.svadm-dialog :is(button,input,select)'))
          .filter(node => !node.disabled && !node.closest('[hidden]'));
        if (event.shiftKey ? event.target === nodes[0] : event.target === nodes.at(-1)) {
          event.preventDefault();
          (event.shiftKey ? nodes.at(-1) : nodes[0])?.focus();
        }
      } else if (event.key === 'Escape' && (menu || root.querySelector('.svadm-menu details[open]'))) {
        event.stopPropagation();
        event.preventDefault();
        closeMenus(true);
      } else if (!dialog && ['F1','F5'].includes(event.key)) {
        event.preventDefault();
        runAction(event.key === 'F1' ? 'helpTopics' : 'refresh');
      } else if (!dialog && event.ctrlKey && event.key.toLowerCase() === 'f' && rendered.pane.cols.length) {
        event.preventDefault();
        runAction('find');
      } else if (!dialog && (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) &&
          event.target.closest('.svadm-main,.svadm-tree')) {
        event.preventDefault();
        const bounds = event.target.getBoundingClientRect();
        showContext(event.target,bounds.left+12,bounds.bottom);
      } else if (event.target.closest('.svadm-context,.svadm-menu details[open] > div') &&
          ['ArrowUp','ArrowDown','Home','End'].includes(event.key)) {
        const options = [...event.target.closest('.svadm-context,.svadm-menu details[open] > div').querySelectorAll('button:not(:disabled)')];
        const current = options.indexOf(event.target);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 :
          (current + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
        event.preventDefault();
        options[next]?.focus();
      } else if (event.target.matches('.svadm-menu summary') && ['ArrowDown','ArrowUp'].includes(event.key)) {
        event.preventDefault();
        const detail = event.target.parentElement;
        for (const open of root.querySelectorAll('.svadm-menu details[open]')) if (open !== detail) open.open = false;
        detail.open = true;
        const items = detail.querySelectorAll('button:not(:disabled)');
        items[event.key === 'ArrowDown' ? 0 : items.length - 1]?.focus();
      } else if (event.key === 'Enter' && event.target.dataset.svadmRow) {
        event.preventDefault();
        const key = event.target.dataset.svadmRow;
        view.selected[view.location] = key;
        activate(rendered.rows.find(item => item.id === key));
      } else if (event.target.dataset.svadmRow && ['ArrowUp','ArrowDown','Home','End'].includes(event.key)) {
        const {rows} = rendered;
        const here = rows.findIndex(item => item.id === event.target.dataset.svadmRow);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? rows.length - 1 :
          Math.max(0,Math.min(rows.length-1,here + (event.key === 'ArrowDown' ? 1 : -1)));
        const id = rows[next]?.id;
        if (!id) return;
        event.preventDefault();
        view.selected[view.location] = id;
        render();
        focusTarget(['data-svadm-row',id]);
      }
    });

    const timer = id === 'perfmon' || id === 'resmon' ? setInterval(() => {
      const chart = root.querySelector('[data-svadm-chart]');
      if ((id === 'perfmon' && !chart) || view.paused || dialog || !root.isConnected) return;
      view.tick++;
      if (chart) chart.innerHTML = renderCharts(id,view,t);
      if (id === 'resmon') {
        const samples = resourceTable(view.tick,view.location).rows;
        for (const td of root.querySelectorAll('[data-svadm-live]')) {
          const sample = samples.find(item => item.id === td.parentElement.dataset.svadmRow);
          if (sample) td.textContent = td.title = sample[td.dataset.svadmLive];
        }
        for (const stat of root.querySelectorAll('[data-svadm-resource-stat]')) {
          stat.textContent = metricValue(stat.dataset.svadmResourceStat,view.tick) + '%';
        }
      }
    },1050) : null;

    const unwatch = id==='compmgmt' ? api.drive?.watch?.(() => {
      if (rendered?.pane?.adorn==='disks') render();
    }) : null;
    session.watchers.add(render);
    const openDiskManagement = id === 'compmgmt' && api.options?.section === 'diskManagement' &&
      api.options !== view.sectionOptions;
    if (openDiskManagement) {
      view.sectionOptions = api.options;
      if (view.location === 'diskManagement') setPlace('diskManagement');
      else navigate('diskManagement');
    } else render();
    return () => {
      root.ownerDocument.removeEventListener('pointerdown',dismissOutside);
      unwatch?.();
      if (timer !== null) clearInterval(timer);
      session.watchers.delete(render);
      root.remove();
    };
  }

  window.SV09Admin = { mount };
})();
