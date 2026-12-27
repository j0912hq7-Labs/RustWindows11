// Links between the project, the interactive desktop and the creator's site.
(() => {
  const mount = document.querySelector('#os-mount');
  const instance = mount?.rwInstance;
  if (!instance) return;
  const lang = document.documentElement.lang.slice(0,2);
  const guide = {
    zh: ['操作提示','项目介绍与下载','打开左下角的 Arke，拖动标题栏让壁纸拉丝。','在桌面空白处右击新建文件夹。拖出选框，或按 Ctrl、Shift 多选，再一起拖入文件夹。','从 Arke 拖到桌面默认复制，按住 Shift 拖动则移动。按 Esc 取消。','拖入本机文件只会添加名称、类型和大小，不读取文件内容，不上传。网页文件会在刷新后重置。','暂停壁纸','播放壁纸','虚拟桌面'],
    en: ['Controls','Project & downloads','Open Arke at bottom left. Drag its title bar to stretch the metal.','Right-click to create a folder. Drag a selection or use Ctrl and Shift, then move the group into it.','Dragging from Arke to the desktop copies files. Hold Shift to move or press Esc to cancel.','Local drops add only names, types and sizes. Contents stay unread. Nothing is uploaded. Reloading resets the demo files.','Pause wallpaper','Play wallpaper','Virtual desktops'],
    ko: ['사용법','프로젝트 및 다운로드','왼쪽 아래 Arke를 열고 제목 표시줄을 끌어 금속을 늘려 보세요.','우클릭으로 폴더를 만든 후 드래그하거나 Ctrl, Shift로 여러 파일을 선택해 옮겨 보세요.','Arke에서 바탕 화면으로 끌면 복사됩니다. Shift로 이동하고 Esc로 취소하세요.','로컬 파일은 이름과 종류, 크기만 표시됩니다. 내용을 읽거나 업로드하지 않습니다. 새로 고치면 초기화됩니다.','배경 정지','배경 재생','가상 데스크톱']
  }[lang];
  for (const button of document.querySelectorAll('[data-sv-app]')) {
    button.addEventListener('click', () => {
      instance.openApp(button.dataset.svApp);
      mount.querySelector('.rw-win.is-active')?.focus({preventScroll:true});
      document.querySelector('#desktop-os').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
  }
  if (!guide) return;
  const left=mount.querySelector('.rw-bezel-left'),title=left.querySelector('.rw-bezel-title');
  const link=document.createElement('a');
  link.href='#main';
  link.title=guide[1];
  link.setAttribute('aria-label',guide[1]);
  link.className='sv-return';
  title.replaceWith(link);
  const headline = document.title;
  const focusName = 'SV09 · RustWindows11';
  const brand = title.textContent;
  const focused = () => location.hash === '#desktop';
  function syncView() {
    const full = focused();
    const wasFull = document.body.classList.contains('sv-standalone');
    document.body.classList.toggle('sv-standalone', full);
    if (!full && wasFull && (mount.querySelector('.os-fullscreen') || mount.contains(document.fullscreenElement))) {
      mount.querySelector('[data-bezel="fullscreen"]')?.click();
    }
    if (full) link.href='#main';
    else link.removeAttribute('href');
    link.tabIndex=full ? 0 : -1;
    document.title = full ? focusName : headline;
    title.textContent = full ? 'SV09 · '+guide[1] : brand;
    if (full) {
      window.scrollTo({top:0,behavior:'instant'});
      mount.querySelector('.rw-os-root')?.focus({preventScroll:true});
    }
    if (full !== wasFull) {
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event('resize'));
        if (!full) {
          const section = document.getElementById(location.hash.slice(1));
          (section || document.getElementById('main')).scrollIntoView({block:'start',behavior:'instant'});
        }
      });
    }
  }
  // Keep the same mounted session when switching from the introduction.
  window.addEventListener('hashchange', syncView);
  window.addEventListener('pageshow', syncView);
  syncView();
  link.append(title);
  const controls=mount.querySelector('.rw-bezel-actions');
  // The reference clips stay separate from the live, local desktop.
  const words={
    zh:['SV09 实录','开始菜单','切换窗口','文件管理','任务管理','回到桌面','按住 Alt，再按 Q 预览窗口，松开 Alt 切换。加按 Shift 可以反向切换。','把标题栏拖到左边或右边，选择另一扇窗口。拖中缝调宽，双击恢复等宽。四角可分成四格，拖到顶部最大化。'],
    en:['SV09 footage','Start','Switch windows','Files','Task Manager','Back to desktop','Hold Alt and press Q to browse windows. Release Alt to switch. Add Shift to go back.','Drag a title bar to a side and pick a second window. Drag the divider or double-click to reset it. Use a corner for a quarter, or the top edge to maximize.'],
    ko:['SV09 실녹화','시작 메뉴','창 전환','파일 관리','작업 관리자','바탕 화면으로','Alt를 누른 채 Q로 창을 고르고 Alt를 놓아 전환합니다. Shift를 더하면 역순으로 이동합니다.','제목 표시줄을 양옆으로 끌고 다른 창을 선택하세요. 가운데 선을 끌거나 두 번 클릭하면 폭이 조절됩니다. 모서리로 끌면 4분할, 위로 끌면 최대화됩니다.']
  }[lang];
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.className='rw-bezel-btn sv-watch';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-label',words[0]);
  trigger.title=words[0];
  trigger.innerHTML='<svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="9" cy="9" r="8"/><path fill="currentColor" d="M7 5.7 12 9 7 12.3Z"/></svg><span>'+words[0]+'</span>';
  controls.prepend(trigger);
  const reference=document.createElement('dialog');
  reference.className='sv-film';
  reference.setAttribute('aria-label',words[0]);
  reference.innerHTML='<div class="sv-film-nav"><strong>'+words[0]+'</strong><button type="button" class="sv-back">'+words[5]+' ×</button></div><video muted playsinline controls preload="none"></video><div class="sv-chapters"></div>';
  const video=reference.querySelector('video');
  const bar=reference.querySelector('.sv-chapters');
  function chapter(i){
    const key=['start','switch','arke','argus'][i];
    Array.from(bar.children).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
    video.setAttribute('aria-label',words[i+1]);
    video.poster='media/'+key+'.webp';
    video.src='media/'+key+'.mp4';
    video.play().catch(()=>{ /* The native controls remain available. */ });
  }
  words.slice(1,5).forEach((label,i)=>{
    const tab=document.createElement('button');
    tab.type='button';
    tab.textContent=label;
    tab.onclick=()=>chapter(i);
    bar.append(tab);
  });
  reference.querySelector('.sv-back').onclick=()=>reference.close();
  reference.addEventListener('keydown',ev=>ev.stopPropagation());
  reference.addEventListener('close',()=>{
    video.pause();
    video.removeAttribute('src');
    video.load();
    trigger.focus({preventScroll:true});
  });
  mount.querySelector('.rw-bezel').append(reference);
  trigger.onclick=()=>{reference.showModal();chapter(0)};
  const info=document.createElement('button'),pause=document.createElement('button');
  info.className=pause.className='rw-bezel-btn';
  info.textContent=guide[0];
  info.classList.add('sv-hints');
  info.setAttribute('aria-haspopup','dialog');
  const dialog=document.createElement('dialog');
  dialog.className='sv-guide';
  dialog.setAttribute('aria-labelledby','sv-how');
  dialog.innerHTML='<form method="dialog"><strong id="sv-how">'+guide[0]+'</strong><button aria-label="OK">×</button></form>'+
    [guide[2],words[6],words[7],...guide.slice(3,6)].map(line=>'<p>'+line+'</p>').join('')+'<p><kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>W</kbd>　'+guide[8]+'</p>';
  mount.querySelector('.rw-bezel').append(dialog);
  info.onclick=()=>dialog.showModal();
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('click',e=>{
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
  let stopped=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reflect=()=>{
    pause.hidden=window.PAGE.still.matches;
    pause.textContent=stopped?'▶':'Ⅱ';
    pause.title=guide[stopped?7:6];
    pause.setAttribute('aria-label',pause.title);
  };
  pause.classList.add('sv-pause');
  reflect();
  document.addEventListener('metal-pause',e=>{stopped=!!e.detail;reflect()});
  pause.onclick=()=>document.querySelector('.pause')?.click();
  controls.prepend(info,pause);
})();
