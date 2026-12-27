(() => {
  'use strict';
  const serials = new WeakMap();
  const lastFormat = new WeakMap();

  // Read only explicitly pasted contact text. No host files or external requests.
  function readCSV(text) {
    const rows = [];
    let row = [], value = '', quoted = false, closedQuote = false;
    for (let i=0; i<text.length; i++) {
      const ch=text[i];
      if (quoted) {
        if (ch === '"' && text[i+1] === '"') { value+='"'; i++; }
        else if (ch === '"') { quoted=false; closedQuote=true; }
        else value+=ch;
      } else if (ch === ',' || ch === '\n') {
        row.push(value.trim()); value='';
        closedQuote=false;
        if (ch === '\n') { rows.push(row); row=[]; }
      } else if (closedQuote && /\S/.test(ch)) return null;
      else if (ch === '"') {
        if (value.trim()) return null;
        value=''; quoted=true;
      } else value+=ch;
    }
    if (quoted) return null;
    if (row.length || value || closedQuote) { row.push(value.trim()); rows.push(row); }
    while (rows.length && rows[0].every(value => !value)) rows.shift();
    const headers=(rows[0]||[]).map(x=>x.toLowerCase());
    const column=keys=>headers.findIndex(title=>keys.includes(title));
    const name=column(['name','姓名','名称','이름','full name','display name']);
    const first=column(['first name','given name','名']);
    const last=column(['last name','family name','姓','성']);
    if(name<0 && first<0 && last<0)return rows;
    const mail=column(['email','mail','e-mail','电子邮件','邮箱','이메일','email address','e-mail address']);
    const phone=column(['phone','tel','telephone','mobile','mobile phone','电话','手机','전화','연락처']);
    rows.shift();
    return rows.map(r=>[r[name]||[r[first],r[last]].filter(Boolean).join(' '),r[mail]||'',r[phone]||'']);
  }
  function parse(text, format) {
    const clean=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();
    if (!clean) return [];
    if (!format) return readCSV(clean);
    const unfolded = clean.replace(/\n[ \t]/g, '');
    if (format === 2 && !/^END:VCARD$/i.test(unfolded.split('\n').at(-1))) return null;
    const blocks = (format === 1 ? unfolded.split(/\n\s*\n/) : unfolded.split(/^END:VCARD$/mi)).filter(block => block.trim());
    if (format === 2 && blocks.some(block => !/^BEGIN:VCARD$/mi.test(block))) return null;
    const field = (block,names) => {
      const line=block.split('\n').find(row => names.includes(row.split(/[:;]/)[0].split('.').at(-1).toLowerCase()) && row.includes(':'));
      if (!line) return '';
      const value = line.slice(line.indexOf(':')+1);
      if (format === 1 && value.startsWith('<')) return '';
      if (format === 1 && value.startsWith(':')) {
        return new TextDecoder('utf-8', {fatal:true}).decode(Uint8Array.from(atob(value.slice(1).trim()), char => char.charCodeAt(0))).trim();
      }
      return (format === 2 ? value.replace(/\\([nN,;\\])/g, (_, char) => /n/i.test(char) ? ' ' : char) : value).trim();
    };
    try {
      return blocks.filter(block => !/^version:\s*\d+$/i.test(block.trim())).map(block => [
        field(block,['fn','cn','displayname']) || field(block,['n']).split(';').slice(0, 2).reverse().filter(Boolean).join(' '),
        field(block,['mail','email']),field(block,['telephonenumber','tel'])
      ]);
    } catch { return null; }
  }
  function mount(id,body,api) {
    const L=(zh,en,ko)=>api.lang==='zh'?zh:api.lang==='ko'?ko:en;
    const fs=api.state.arke.fs;
    const contacts=fs.Contacts??=[];
    const doc=body.ownerDocument;
    const host=doc.createElement('section');
    host.className='sv-wab';
    body.replaceChildren(host);
    const add=(parent,tag,text='',className='')=>{
      const el=doc.createElement(tag);
      el.textContent=text;el.className=className;parent.append(el);return el;
    };
    const button=(parent,label,fn,action,className='')=>{
      const b=add(parent,'button',label,className);
      b.type='button';b.dataset.wabAction=action;b.addEventListener('click',fn);return b;
    };
    const showContacts=fileId=>{api.close();api.open('wab',fileId?{fileId}:{});};
    const formats=[L('CSV (以逗号分隔)','CSV (Comma Separated Values)','CSV (쉼표로 구분된 값)'),'LDIF (LDAP Data Interchange Format)','vCard (VCF)',L('Windows 通讯簿文件 (Outlook Express 联系人)','Windows Address Book (Outlook Express Contacts)','Windows 주소록 (Outlook Express 연락처)')];
    const examples=[
      'Name,Email,Phone\nSV09,sv09@example.invalid,1001',
      'dn: cn=SV09\ncn: SV09\nmail: sv09@example.invalid\ntelephoneNumber: 1001',
      'BEGIN:VCARD\nVERSION:3.0\nFN:SV09\nEMAIL:sv09@example.invalid\nTEL:1001\nEND:VCARD'
    ];
    const folder=L('打开联系人文件夹','Open Contacts folder','연락처 폴더 열기');
    const cancel=L('关闭','Close','닫기'),go=L('导入','Import','가져오기');
    const back=L('上一步','Back','이전');
    const columns=[L('姓名','Name','이름'),L('电子邮件','Email','이메일'),L('电话','Phone','전화')];
    const drafts=new Map();
    let escapeStep=api.close;
    function step(name,title,description=''){
      host.replaceChildren();host.dataset.wabStep=name;
      const header=add(host,'header','','wab-header');
      const icon=add(header,'span','','wab-icon');
      icon.innerHTML=api.icon?.('wab')||'◇';
      icon.setAttribute('aria-hidden','true');
      const heading=add(header,'div');
      add(heading,'h2',title);
      if(description)add(heading,'p',description);
      return add(host,'div','','wab-content');
    }
    function message(parent){
      const status=add(parent,'p','','wab-message');
      status.setAttribute('role','status');
      return status;
    }
    function choose(){
      escapeStep=api.close;
      const content=step('format',L('导入联系人','Import contacts','연락처 가져오기'),L('选择文本格式。联系人将保存到本次会话的 Contacts 文件夹。','Choose a text format. Contacts are saved in the session’s Contacts folder.','텍스트 형식을 선택하세요. 연락처는 이 세션의 Contacts 폴더에 저장됩니다.'));
      const list=add(content,'select');list.size=formats.length;
      list.setAttribute('aria-label',L('文件格式','File format','파일 형식'));
      formats.forEach((title,i)=>{add(list,'option',title).value=i;});
      list.selectedIndex=lastFormat.get(api.state)??-1;
      const status=message(content);
      const row=add(host,'footer');
      button(row,folder,()=>showContacts(),'folder','wab-link');
      const next=button(row,L('下一步','Next','다음'),()=>edit(list.selectedIndex),'next','wab-primary');
      button(row,cancel,api.close,'close');
      function update(){
        lastFormat.set(api.state,list.selectedIndex);
        next.disabled=list.selectedIndex<0||list.selectedIndex===3;
        status.textContent=list.selectedIndex===3 ? L('请先将 .wab 通讯簿导出为 CSV 或 vCard。','Export your .wab address book as CSV or vCard first.','.wab 주소록을 먼저 CSV 또는 vCard로 내보내세요.') : '';
      }
      update();
      list.addEventListener('change',update);
      list.addEventListener('dblclick',()=>next.click());
      list.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();next.click();}});
      list.focus();
    }
    function edit(format){
      escapeStep=choose;
      const content=step('paste',formats[format],L('粘贴联系人文本，每次最多 100 条。','Paste contact text. Up to 100 contacts per import.','연락처 텍스트를 붙여넣으세요. 한 번에 최대 100개까지 가져올 수 있습니다.'));
      const text=add(content,'textarea');
      text.maxLength=32000;text.spellcheck=false;text.placeholder=examples[format];
      text.value=drafts.get(format)||'';
      text.setAttribute('aria-label',formats[format]);
      const msg=message(content);
      const row=add(host,'footer');
      function update(){drafts.set(format,text.value);msg.textContent='';}
      text.addEventListener('input',update);
      button(row,L('填入示例','Use example','예제 사용'),()=>{text.value=examples[format];update();text.focus();},'example','wab-link');
      button(row,back,choose,'back');
      button(row,L('预览','Preview','미리 보기'),()=>{
        update();
        const parsed=parse(text.value,format);
        if(!parsed){
          msg.textContent=L('文本格式有误。请检查记录边界和引号。','The format is invalid. Check record boundaries and quotation marks.','형식이 잘못되었습니다. 레코드 경계와 따옴표를 확인하세요.');return;
        }
        const values=parsed.filter(r=>r.some(c=>c?.trim()));
        if (!values.length || values.length>100 || values.some(([name])=>!name?.trim())) {
          msg.textContent=L('请输入 1 至 100 条含姓名的联系人。','Enter 1 to 100 named contacts.','이름이 있는 연락처를 1~100개 입력하세요.');return;
        }
        preview(values,format);
      },'preview','wab-primary');
      text.focus();
    }
    function preview(values,format){
      escapeStep=()=>edit(format);
      const content=step('preview',L('确认联系人','Review contacts','연락처 확인'),L('导入条数','Contacts to import','가져올 연락처')+' · '+values.length);
      const table=add(add(content,'div','','wab-preview'),'table');
      const head=add(add(table,'thead'),'tr');
      for(const label of columns)add(head,'th',label).scope='col';
      const rows=add(table,'tbody');
      for(const r of values){
        const row=add(rows,'tr');
        for(let index=0;index<columns.length;index++)add(row,'td',r[index]||'—');
      }
      const msg=message(content);
      const row=add(host,'footer');
      button(row,back,escapeStep,'back').focus();
      const commit=button(row,go,()=>{
        if(!api.files.writable('Contacts')){
          msg.textContent=L('联系人文件夹为只读。','The Contacts folder is read-only.','연락처 폴더가 읽기 전용입니다.');return;
        }
        commit.disabled=true;
        let seq=serials.get(api.state)||0;
        let firstId;
        const names=new Set(contacts.map(item=>item.name.toLowerCase()));
        for(const [name,email='',phone=''] of values){
          const stem=Array.from(name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/[. ]+$/,'')).slice(0,86).join('')||'Contact';
          const safe=/^(?:CON|PRN|AUX|NUL|COM[0-9¹²³]|LPT[0-9¹²³])(?:\.|$)/i.test(stem)?'_'+stem:stem;
          let filename=safe+'.contact';
          for(let copy=2;names.has(filename.toLowerCase());copy++)filename=safe+' ('+copy+').contact';
          names.add(filename.toLowerCase());
          let id;
          do{id='wab_'+(++seq);}while(api.files.get(id));
          firstId??=id;
          contacts.push({id,name:filename,icon:'doc',typeKey:'contact',size:'1 KB',svContact:{name,email,phone}});
        }
        serials.set(api.state,seq);
        api.refresh();showContacts(firstId);
        api.notify(L('已导入联系人','Contacts imported','연락처 가져옴'),String(values.length));
      },'import','wab-primary');
    }
    const current=api.options?.contactId&&api.files.get(api.options.contactId);
    const card=current?.svContact;
    if(card){
      const content=step('contact',card.name,current.name);
      const details=add(content,'dl','','wab-details');
      [card.email,card.phone].forEach((value,index)=>{add(details,'dt',columns[index+1]);add(details,'dd',value||'—');});
      const row=add(host,'footer');
      button(row,folder,()=>showContacts(current.id),'folder','wab-link');
      button(row,go,choose,'new-import','wab-primary');
      button(row,cancel,api.close,'close');
    } else choose();
    host.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();escapeStep();}});
  }
  window.SV09Contacts={mount};
})();
