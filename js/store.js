/* 多份简历的本地存储（Xichun123 的本地管理 + MiniWho 的「数据归你」）。
 * 全部数据放在浏览器 localStorage，不上传任何服务器。 */
(function () {
  var RS = (window.RS = window.RS || {});
  var KEY = 'resume-studio:v1';
  var state = null;

  var DEFAULT_STYLE = { theme: 'blue', fontSize: 12.4, lineHeight: 1.62, margin: 12, pageNumber: true };
  var SCHEMA = 1;

  /* 版本迁移：JSON 里没有 v 的旧文件按 v0 处理（字段形状与 v1 一致，只补版本号） */
  function migrate(d) {
    if (!d || typeof d !== 'object') return d;
    var v = Number(d.v) || 0;
    if (v > SCHEMA) throw new Error('这份数据来自更新版本（v' + v + '），当前只支持 v' + SCHEMA);
    if (v < 1) d.v = 1;
    return d;
  }

  function uid() {
    return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function blank() {
    return { v: 1, activeId: '', resumes: {} };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      state = raw ? migrate(JSON.parse(raw)) : blank();
    } catch (e) {
      if (e && e.message && e.message.indexOf('更新版本') >= 0) console.warn('[resume-studio]', e.message);
      state = blank();
    }
    if (!state || typeof state !== 'object' || !state.resumes) state = blank();
    return state;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.warn('[resume-studio] 保存失败（可能是图片过大超出本地存储限额）', e);
      if (window.RS.app && RS.app.toast) RS.app.toast('保存失败：图片过大，请压缩后再试');
      return false;
    }
  }

  function normalize(data) {
    var d = migrate(data || {});
    d.id = d.id || uid();
    d.basics = d.basics || { name: '', target: '', contacts: [], photo: '' };
    if (!d.basics.contacts) d.basics.contacts = [];
    d.modules = d.modules || [];
    d.modules.forEach(function (m) {
      m.id = m.id || RS.md.uid();
      m.items = m.items || [];
      if (m.visible === undefined) m.visible = true;
      // 容错：要点允许写成 ["前缀","正文"] 数组或纯字符串，统一成 {lead,text}
      m.items.forEach(function (it) {
        if (!it || !it.points) return;
        it.points = it.points.map(function (p) {
          if (Array.isArray(p)) return { lead: p[0] || '', text: p[1] || '' };
          if (typeof p === 'string') return { lead: '', text: p };
          return { lead: (p && p.lead) || '', text: (p && p.text) || '' };
        });
      });
    });
    var st = d.style || {};
    d.style = {
      theme: st.theme || DEFAULT_STYLE.theme,
      fontSize: Number(st.fontSize) || DEFAULT_STYLE.fontSize,
      lineHeight: Number(st.lineHeight) || DEFAULT_STYLE.lineHeight,
      margin: Number(st.margin) || DEFAULT_STYLE.margin,
      pageNumber: st.pageNumber !== false
    };
    d.updatedAt = d.updatedAt || Date.now();
    d.title = titleOf(d);
    return d;
  }

  function titleOf(d) {
    var n = d && d.basics && d.basics.name;
    return n ? n + ' 的简历' : '未命名简历';
  }

  function list() {
    return Object.keys(state.resumes)
      .map(function (id) { return state.resumes[id]; })
      .sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
  }

  function active() {
    if (state.activeId && state.resumes[state.activeId]) return state.resumes[state.activeId];
    var all = list();
    if (!all.length) return null;
    state.activeId = all[0].id;
    return all[0];
  }

  function add(data) {
    var d = normalize(JSON.parse(JSON.stringify(data)));
    state.resumes[d.id] = d;
    state.activeId = d.id;
    return d;
  }

  function createBlank() {
    return add({
      basics: { name: '', target: '', contacts: [], photo: '' },
      modules: [
        { icon: 'briefcase', title: '实习经历', type: 'entry', items: [RS.md.newItem('entry')] },
        { icon: 'code', title: '项目经历', type: 'project', items: [RS.md.newItem('project')] },
        { icon: 'cap', title: '教育背景', type: 'entry', items: [RS.md.newItem('entry')] },
        { icon: 'spark', title: '个人技能', type: 'tags', items: [{ k: '编程语言', v: [] }] }
      ],
      style: {}
    });
  }

  function duplicate(id) {
    var src = state.resumes[id];
    if (!src) return null;
    var copy = JSON.parse(JSON.stringify(src));
    copy.id = uid();
    copy.updatedAt = Date.now();
    copy.title = titleOf(copy) + '（副本）';
    state.resumes[copy.id] = copy;
    state.activeId = copy.id;
    return copy;
  }

  function remove(id) {
    delete state.resumes[id];
    if (state.activeId === id) {
      var all = list();
      state.activeId = all.length ? all[0].id : '';
    }
  }

  function setActive(id) {
    if (state.resumes[id]) state.activeId = id;
  }

  function exportAll() {
    return JSON.stringify({ v: 1, app: 'resume-studio', exportedAt: new Date().toISOString(), resumes: state.resumes }, null, 2);
  }

  function importAll(obj) {
    if (!obj || !obj.resumes) throw new Error('文件里没有 resumes 字段');
    Object.keys(obj.resumes).forEach(function (id) {
      var d = normalize(obj.resumes[id]);
      state.resumes[d.id] = d;
    });
    active();
  }

  function touch(d) {
    d.updatedAt = Date.now();
    d.title = titleOf(d);
  }

  RS.store = {
    load: load,
    save: save,
    list: list,
    active: active,
    add: add,
    createBlank: createBlank,
    duplicate: duplicate,
    remove: remove,
    setActive: setActive,
    exportAll: exportAll,
    importAll: importAll,
    touch: touch,
    titleOf: titleOf,
    migrate: migrate,
    SCHEMA: SCHEMA,
    uid: uid
  };
})();
