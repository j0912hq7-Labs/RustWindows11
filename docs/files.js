/* File operations in the in-page Arke demonstration. */
(() => {
  'use strict';

  const shelf = 'shelf';
  const places = ['desktop', 'downloads', 'documents', 'pictures', 'music', 'videos'];
  const virtual = new Set(['home', 'profile', 'thispc', 'network']);
  const parents = { driveC: 'thispc', windows: 'thispc', source: 'thispc', thispc: 'home', profile: 'home', recycle: 'home', shelf: 'home', network: 'home' };
  const keys = ['home', 'profile', 'thispc', ...places, 'shelf', 'recycle', 'network', 'folder', 'invalid', 'blocked', 'moved', 'copied', 'trashed', 'restored', 'imported', 'created'];
  const labels = {
    zh: ['主页','Administrator','此电脑','桌面','下载','文档','图片','音乐','视频','暂存架','回收站','网络','新建文件夹','文件名无效或已存在','无法放到这个位置','已移动','已复制','已移至回收站','已还原','已加入文件信息','已新建文件夹'],
    en: ['Home','Administrator','This PC','Desktop','Downloads','Documents','Pictures','Music','Videos','Shelf','Recycle Bin','Network','New folder','Invalid or duplicate name','This location does not accept these items','Moved','Copied','Moved to Recycle Bin','Restored','File details added','Folder created'],
    ko: ['홈','Administrator','내 PC','바탕 화면','다운로드','문서','사진','음악','동영상','임시 보관함','휴지통','네트워크','새 폴더','잘못되었거나 이미 사용 중인 이름','이 위치로 옮길 수 없습니다','이동됨','복사됨','휴지통으로 이동됨','복원됨','파일 정보가 추가되었습니다','폴더가 생성되었습니다']
  };
  const copy = Object.fromEntries(Object.entries(labels).map(([locale, values]) => [locale,
    Object.fromEntries(keys.map((key, i) => [key, values[i]]))]));

  function create(state, callbacks = {}) {
    const { fs } = state;
    let sequence = 0;
    const words = () => copy[callbacks.locale?.()?.slice(0, 2)] || copy.en;
    const has = (path) => typeof path === 'string' && Object.hasOwn(fs, path) && Array.isArray(fs[path]);
    const list = (path) => has(path) ? fs[path] : [];
    const nextId = () => 'web_item_' + ++sequence;
    const where = (id) => {
      if (typeof id !== 'string') return null;
      for (const [parent, entries] of Object.entries(fs)) {
        const item = entries.find((entry) => entry.id === id);
        if (item) return { parent, item };
      }
      return null;
    };
    const get = (id) => where(id)?.item || null;
    const owner = (path) => {
      if (!has(path)) return null;
      for (const [parent, entries] of Object.entries(fs)) {
        const item = entries.find((entry) => entry.path === path && (!entry.fixed || entry.svSystem));
        if (item) return { parent, item };
      }
      return null;
    };
    const parent = (path) => owner(path)?.parent || (path === 'home' || !has(path) ? null : parents[path] || 'profile');
    const name = (path) => has(path) ? words()[path] || owner(path)?.item.name
      || ({ driveC: 'C:', windows: 'C:\\Windows', source: 'source\\Arke' })[path] || path : '';
    const itemName = (item) => item.labelKey ? words()[item.labelKey] : item.name;
    const pathOf = (item) => item.path || item.targetPath || null;
    const ancestors = (path) => {
      const result = new Set();
      for (let current = path; current && !result.has(current); current = parent(current)) result.add(current);
      return result;
    };
    const writable = (path) => has(path) && !virtual.has(path) && !ancestors(path).has('recycle');
    const accepts = (path) => writable(path) || path === 'recycle';

    function notify(key, count) {
      callbacks.toast?.(count ? words()[key] + ' · ' + count : words()[key]);
      if (count) callbacks.changed?.();
    }
    function fail(key = 'blocked') {
      notify(key);
      return false;
    }
    const entry = (id, fileName, typeKey, icon, extra = {}) => ({ id, name: fileName, typeKey, icon, size: '—', ...extra });
    const link = (path) => entry('place_' + path, copy.en[path], 'folder', path === 'recycle' ? 'trash' : 'folder', {
      fixed: true, path, labelKey: path
    });
    for (const path of [...places, shelf, 'network']) if (!has(path)) fs[path] = [];
    fs.home = ['profile', 'thispc', shelf, 'network', 'recycle'].map(link);
    fs.profile = places.map(link);
    if (has('Contacts')) fs.profile.push(entry('place_Contacts', 'Contacts', 'folder', 'folder',
      { path: 'Contacts', fixed: true, svSystem: true }));
    for (const item of fs.thispc) {
      if (item.targetPath) {
        item.path = item.targetPath;
        item.fixed = true;
      }
    }
    if (!fs.desktop.length) fs.desktop.push(entry('d_note', 'SV09-Checklist.txt', 'text', 'doc', { size: '2.1 KB' }));
    if (!fs.documents.length) fs.documents.push(entry('sample_readme', 'SV09-Readme.md', 'text', 'doc', { size: '3.4 KB' }));
    if (!fs.pictures.length) {
      // Coordinates in the 1 s frame of the published SV09 Arke recording.
      const pictures = ['彩带','湖边清晨','蓝花','流体','气泡','日落','沙丘','湖畔'];
      pictures.forEach((fileName,i) => {
        const frame = [903 + (i % 3) * 260, 243 + Math.floor(i / 3) * 252];
        fs.pictures.push(entry('sample_frame_' + i, fileName + '.jpg', 'image', 'image',
          { frame, size: i === 1 ? '1.1 MB' : '—', meta: 'SV09 · Arke' }));
      });
    }
    for (const item of fs.recycle) if (!item.originalPath) item.originalPath = 'windows';

    function validName(raw) {
      const clean = String(raw ?? '').trim();
      if (!clean || clean.length > 180 || /[<>:"/\\|?*\u0000-\u001f]/.test(clean) || clean.endsWith('.')) return '';
      if (/^(?:CON|PRN|AUX|NUL|COM[0-9¹²³]|LPT[0-9¹²³])(?:\.|$)/i.test(clean)) return '';
      return clean;
    }
    const collides = (path, candidate, ignoreId) => list(path).some((item) =>
      item.id !== ignoreId && itemName(item).toLowerCase() === candidate.toLowerCase());
    function uniqueName(path, fileName, kind) {
      if (!collides(path, fileName)) return fileName;
      const dot = kind === 'folder' ? -1 : fileName.lastIndexOf('.');
      const stem = dot > 0 ? fileName.slice(0, dot) : fileName;
      const suffix = dot > 0 ? fileName.slice(dot) : '';
      let number = 2;
      let candidate;
      do {
        const tail = ' (' + number++ + ')' + suffix;
        candidate = stem.slice(0, 180 - tail.length) + tail;
      } while (collides(path, candidate));
      return candidate;
    }

    function mkdir(path, rawName = words().folder) {
      if (!writable(path)) { fail(); return null; }
      const fileName = validName(rawName);
      if (!fileName) { fail('invalid'); return null; }
      const id = nextId();
      const item = entry(id, uniqueName(path, fileName, 'folder'), 'folder', 'folder', { path: 'dir_' + id });
      fs[item.path] = [];
      list(path).unshift(item);
      notify('created', 1);
      return item;
    }
    function rename(id, rawName) {
      const row = where(id);
      if (!row || row.item.fixed || !writable(row.parent)) return fail();
      const candidate = validName(rawName);
      if (!candidate || collides(row.parent, candidate, id)) return fail('invalid');
      row.item.name = candidate;
      callbacks.changed?.();
      return true;
    }
    function editableLocations(ids, allowRecycled = false) {
      if (!Array.isArray(ids)) return [];
      const selectedFolders = new Set(ids.map((id) => get(id)).filter((item) => item?.path && !item.fixed).map((item) => item.path));
      return [...new Set(ids)].map(where).filter((row) => row && !row.item.fixed
        && (writable(row.parent) || allowRecycled && row.parent === 'recycle')
        && ![...ancestors(row.parent)].some((path) => selectedFolders.has(path)));
    }
    function detach(row) {
      const entries = list(row.parent);
      const index = entries.indexOf(row.item);
      if (index >= 0) entries.splice(index, 1);
    }
    function cloneEntry(item) {
      const id = nextId();
      const clone = { ...item, id };
      delete clone.originalPath;
      if (item.path) {
        clone.path = 'dir_' + id;
        fs[clone.path] = list(item.path).map(cloneEntry);
      }
      return clone;
    }
    function remove(ids) {
      const rows = editableLocations(ids);
      if (!rows.length) return fail();
      for (const row of rows) {
        detach(row);
        row.item.originalPath = row.parent;
        fs.recycle.push(row.item);
      }
      notify('trashed', rows.length);
      return true;
    }
    function restore(ids) {
      const rows = editableLocations(ids, true).filter((row) => row.parent === 'recycle');
      if (!rows.length) return fail();
      for (const row of rows) {
        const item = row.item;
        const dest = writable(item.originalPath) ? item.originalPath : 'desktop';
        detach(row);
        item.name = uniqueName(dest, item.name, item.typeKey);
        list(dest).push(item);
        delete item.originalPath;
      }
      notify('restored', rows.length);
      return true;
    }
    function move(ids, dest, copyItems = false) {
      if (dest === 'recycle') return remove(ids);
      if (!writable(dest)) return fail();
      const rows = editableLocations(ids, true);
      const lineage = ancestors(dest);
      if (!rows.length || rows.some(({ item }) => item.path && lineage.has(item.path))) return fail();
      let count = 0;
      for (const row of rows) {
        if (!copyItems && row.parent === dest) continue;
        const item = copyItems ? cloneEntry(row.item) : row.item;
        if (!copyItems) detach(row);
        item.name = uniqueName(dest, item.name, item.typeKey);
        delete item.originalPath;
        list(dest).push(item);
        count++;
      }
      if (!count) return false;
      notify(copyItems ? 'copied' : 'moved', count);
      return true;
    }
    function importFiles(fileList, dest) {
      if (!writable(dest)) return fail();
      let count = 0;
      // Store metadata only. The File and FileList objects are never retained.
      for (const file of Array.from(fileList || []).slice(0, 200)) {
        const fileName = validName(file.name);
        if (!fileName || !Number.isFinite(file.size) || file.size < 0) continue;
        const isImage = typeof file.type === 'string' && file.type.startsWith('image/');
        const size = file.size < 1024 ? file.size + ' B' : (file.size / 1024).toFixed(1) + ' KB';
        const item = entry(nextId(), uniqueName(dest, fileName, 'file'), isImage ? 'image' : 'file', isImage ? 'image' : 'doc', { size });
        list(dest).push(item);
        count++;
      }
      if (!count) return false;
      notify('imported', count);
      return true;
    }
    return { list, get, has, name, itemName, pathOf, parent, writable, accepts, mkdir, rename, move, remove, restore, importFiles };
  }

  window.RWFiles = { create };
})();
