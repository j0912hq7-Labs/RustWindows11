(() => {
  'use strict';
  const serials = new WeakMap();

  // Read only explicitly pasted contact text. No host files or external requests.
  function readCSV(text) {
    const rows = [];
    let row = [], value = '', quoted = false;
    for (let i=0; i<text.length; i++) {
      const ch=text[i];
      if (ch === '"') {
        if (quoted && text[i+1] === '"') { value+='"'; i++; }
        else quoted=!quoted;
      } else if (!quoted && (ch === ',' || ch === '\n')) {
        row.push(value.trim()); value='';
        if (ch === '\n') { rows.push(row); row=[]; }
      } else value+=ch;
    }
    if (quoted) return [];
    if (row.length || value) { row.push(value.trim()); rows.push(row); }
    const headers=(rows[0]||[]).map(x=>x.toLowerCase());
    const column=keys=>headers.findIndex(title=>keys.includes(title));
    const name=column(['name','姓名','名称','이름','full name','display name']);
    if(name<0)return rows;
    const mail=column(['email','mail','e-mail','电子邮件','邮箱','이메일','email address']);
    const phone=column(['phone','tel','telephone','mobile','电话','手机','전화','연락처']);
    rows.shift();
    return rows.map(r=>[r[name]||'',r[mail]||'',r[phone]||'']);
  }
  function parse(text, format) {
    const clean=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    if (!format) return readCSV(clean);
    const blocks = format === 1 ? clean.split(/\n\s*\n/) : clean.split(/END:VCARD/i);
    const field = (block,names) => {
      const line=block.split('\n').find(row => names.includes(row.split(/[:;]/)[0].toLowerCase()) && row.includes(':'));
      return line ? line.slice(line.indexOf(':')+1).trim() : '';
    };
    return blocks.map(block => [field(block,['fn','cn','displayname']),field(block,['mail','email']),field(block,['telephonenumber','tel'])]);
  }
  function mount(id,body,api) {
    const L=(zh,en,ko)=>api.lang==='ko'?ko:api.lang==='en'?en:zh;
    const fs=api.state.arke.fs;
    const contacts=fs.Contacts??=[];
    const host=document.createElement('div');
    host.className='sv-wab';
    body.replaceChildren(host);
    const add=(parent,tag,text='',className='')=>{
      const el=document.createElement(tag);
      el.textContent=text;el.className=className;parent.append(el);return el;
    };
    const button=(parent,label,fn)=>{
      const b=add(parent,'button',label);b.type='button';b.onclick=fn;return b;
    };
    const showContacts=()=>{api.close();api.open('wab');};
    const formats=[L('CSV (以逗号分隔)','CSV (Comma Separated Values)','CSV (쉼표로 구분된 값)'),'LDIF (LDAP Data Interchange Format)','vCard (VCF)',L('Windows 通讯簿文件 (Outlook Express 联系人)','Windows Address Book (Outlook Express Contacts)','Windows 주소록 (Outlook Express 연락처)')];
    const examples=[
      'Name,Email,Phone\nSV09,sv09@example.invalid,1001',
      'dn: cn=SV09\ncn: SV09\nmail: sv09@example.invalid\ntelephoneNumber: 1001',
      'BEGIN:VCARD\nVERSION:3.0\nFN:SV09\nEMAIL:sv09@example.invalid\nTEL:1001\nEND:VCARD'
    ];
    const folder=L('打开联系人文件夹','Open Contacts folder','연락처 폴더 열기');
    const cancel=L('关闭','Close','닫기'),go=L('导入','Import','가져오기');
    function choose(){
      delete api.options.contactId;
      host.replaceChildren();
      add(host,'p',L('选择要导入的联系人文件格式。联系人将保存在网页桌面的 Contacts 文件夹中。','Choose the data format. Contacts are saved in the web desktop’s Contacts folder.','가져올 형식을 선택하세요. 이 웹 데스크톱의 Contacts 폴더에 저장됩니다.'));
      const list=add(host,'select');list.size=6;
      list.setAttribute('aria-label',L('文件格式','File format','파일 형식'));
      formats.forEach((title,i)=>{add(list,'option',title).value=i;});
      list.selectedIndex=-1;
      const message=add(host,'p','','wab-message');
      const row=add(host,'footer');
      button(row,folder,showContacts);
      const next=button(row,go,()=>{if(list.selectedIndex>=0&&list.selectedIndex<3)edit(list.selectedIndex);});
      button(row,cancel,api.close);
      next.disabled=true;
      list.onchange=()=>{
        next.disabled=list.selectedIndex<0||list.selectedIndex===3;
        message.textContent=list.selectedIndex===3 ? L('网页不解析二进制 .wab，请先导出为 CSV 或 vCard。','Export the binary address book as CSV or vCard first.','주소록을 CSV 또는 vCard로 내보낸 후 가져오세요.') : '';
      };
      list.ondblclick=()=>next.click();
      list.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();next.click();}};
      list.focus();
    }
    function edit(format){
      host.replaceChildren();
      add(host,'b',formats[format]);
      add(host,'p',L('粘贴示例数据。最多 100 条，仅留在本次网页会话。','Paste sample data. Up to 100 entries in this session only.','이 세션에 최대 100개까지 저장됩니다.'));
      const text=add(host,'textarea');
      text.maxLength=32000;text.spellcheck=false;text.placeholder=examples[format];
      text.setAttribute('aria-label',formats[format]);
      const msg=add(host,'p','','wab-message');
      msg.setAttribute('role','status');
      const row=add(host,'footer');
      button(row,L('填入示例','Use example','예제 사용'),()=>{text.value=examples[format];text.focus();});
      button(row,L('上一步','Back','이전'),choose);
      button(row,go,()=>{
        const values=parse(text.value,format).filter(r=>r.some(c=>c?.trim()));
        const missing=values.filter(r=>!r[0]?.trim()).length;
        if(missing){
          msg.textContent=L('缺少姓名，请修正后再导入','Missing names. Correct entries before importing','누락된 이름을 수정한 후 다시 가져오세요')+' ('+missing+')';
          return;
        }
        if (!values.length || values.length>100) {
          msg.textContent=L('请输入 1 至 100 条含姓名的联系人。','Enter 1 to 100 named contacts.','이름이 있는 연락처를 1~100개 입력하세요.');return;
        }
        let seq=serials.get(api.state)||0;
        for(const [name,email='',phone=''] of values){
          const safe=name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,90);
          let base=safe,n=1;
          while(contacts.some(item=>item.name.toLowerCase()===(base+'.contact').toLowerCase())) base=safe+' ('+(++n)+')';
          contacts.push({id:'wab_'+(++seq),name:base+'.contact',icon:'doc',typeKey:'contact',size:'1 KB',svContact:{name,email,phone}});
        }
        serials.set(api.state,seq);
        api.refresh();showContacts();
        api.notify(L('已导入联系人','Contacts imported','연락처 가져옴'),String(values.length));
      });
      text.focus();
    }
    const card=api.options.contactId && api.files.get(api.options.contactId)?.svContact;
    if (card) {
      add(host,'h2',card.name);
      add(host,'p',L('电子邮件','Email','이메일')+'　'+(card.email||'—'));
      add(host,'p',L('电话','Phone','전화')+'　'+(card.phone||'—'));
      const row=add(host,'footer');
      button(row,folder,showContacts);button(row,go,choose);button(row,cancel,api.close);
    } else choose();
    host.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();api.close();}};
  }
  window.SV09Contacts={mount};
})();
