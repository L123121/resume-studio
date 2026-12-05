/* 左侧编辑面板：基本信息 / 模块列表（拖拽排序、显示隐藏）/ 条目表单 / 样式 */
(function () {
  var RS = (window.RS = window.RS || {});
  var U = RS.util, esc = U.esc;
  var S = (RS.state = RS.state || { data: null, selMod: 0, tab: 'form', imgPath: null });

  /* 18 个预设模块（MiniWho 的「固定模块」思路） */
  var PRESETS = [
    { key: 'internship', title: '实习经历', icon: 'briefcase', type: 'entry' },
    { key: 'work', title: '工作经历', icon: 'briefcase', type: 'entry' },
    { key: 'project', title: '项目经历', icon: 'code', type: 'project' },
    { key: 'education', title: '教育背景', icon: 'cap', type: 'entry' },
    { key: 'campus', title: '在校经历', icon: 'users', type: 'entry' },
    { key: 'skills', title: '个人技能', icon: 'spark', type: 'tags' },
    { key: 'awards', title: '获奖情况', icon: 'award', type: 'text' },
    { key: 'certs', title: '资格证书', icon: 'cert', type: 'text' },
    { key: 'papers', title: '论文发表', icon: 'book', type: 'text' },
    { key: 'competition', title: '竞赛经历', icon: 'trophy', type: 'entry' },
    { key: 'research', title: '科研经历', icon: 'book', type: 'project' },
    { key: 'opensource', title: '开源贡献', icon: 'globe', type: 'project' },
    { key: 'portfolio', title: '作品集', icon: 'link', type: 'project' },
    { key: 'languages', title: '语言能力', icon: 'chat', type: 'tags' },
    { key: 'union', title: '社团与学生工作', icon: 'users', type: 'entry' },
    { key: 'self', title: '自我评价', icon: 'user', type: 'text' },
    { key: 'hobby', title: '兴趣爱好', icon: 'heart', type: 'tags' },
    { key: 'custom', title: '自定义模块', icon: 'dot', type: 'text' }
  ];

  var THEMES = [
    { key: 'blue', name: '经典蓝', sw: '#2458B8' },
    { key: 'ink', name: '墨黑', sw: '#1F2937' },
    { key: 'green', name: '墨绿', sw: '#1E6B54' },
    { key: 'graphite', name: '石墨灰', sw: '#4B5563' }
  ];

  function preset(key) {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].key === key) return PRESETS[i];
    return PRESETS[PRESETS.length - 1];
  }

  var TYPES = [['entry', '经历条目'], ['project', '项目块'], ['tags', '技能标签'], ['text', '纯要点']];
  function typeOptions(cur) {
    return TYPES.map(function (t) {
      return '<option value="' + t[0] + '"' + (cur === t[0] ? ' selected' : '') + '>' + RS.i18n.t(t[1]) + '</option>';
    }).join('');
  }
  function typeLabel(v) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0] === v) return TYPES[i][1];
    return v;
  }

  function move(arr, from, to) {
    if (to < 0 || to >= arr.length || from === to) return false;
    var it = arr.splice(from, 1)[0];
    arr.splice(to, 0, it);
    return true;
  }

  /* ---------- 片段 ---------- */
  function field(label, path, val) {
    return '<label class="f"><span>' + esc(label) + '</span>' +
      '<input type="text" data-bind="' + path + '" value="' + esc(val == null ? '' : val) + '"></label>';
  }

  /* 长文本字段（如求职意向）用多行，避免在窄屏/输入框里被截断看不见 */
  function areaField(label, path, val, rows) {
    return '<label class="f"><span>' + esc(label) + '</span>' +
      '<textarea rows="' + (rows || 2) + '" data-bind="' + path + '">' + esc(val == null ? '' : val) + '</textarea></label>';
  }

  function pointsField(path, points) {
    return '<label class="f"><span>要点（每行一条；「前缀：正文」自动加粗前缀）</span>' +
      '<textarea rows="5" data-bind="' + path + '">' + esc(RS.md.pointsText(points)) + '</textarea></label>';
  }

  function logoRow(base, it) {
    return '<div class="f-row"><span class="f-label">Logo</span>' +
      (it.logo ? '<img class="thumb sm" src="' + esc(it.logo) + '" alt="">' : '') +
      '<button type="button" class="mini" data-act="logo" data-path="' + base + '.logo">选择图片</button>' +
      (it.logo ? '<button type="button" class="mini" data-act="logo-clear" data-path="' + base + '.logo">清除</button>' : '') +
      '<span class="hint">留空则用公司首字做徽标</span></div>';
  }

  function detailHTML(mod, mi) {
    var h = '<section class="card"><h3>' + esc(mod.title || RS.i18n.t('模块')) + ' · ' + RS.i18n.t('条目') +
      '<select class="type-sel" data-type="' + mi + '" title="' + RS.i18n.t('切换模块类型') + '">' + typeOptions(mod.type) + '</select>' +
      '<button type="button" class="mini" data-act="add-item">' + RS.i18n.t('+ 条目') + '</button></h3>';
    var items = mod.items || [];
    if (!items.length) h += '<p class="empty">还没有条目，点右上角「+ 条目」添加。</p>';

    items.forEach(function (it, ii) {
      var base = 'modules.' + mi + '.items.' + ii;
      h += '<div class="item" data-item="' + ii + '">' +
        '<div class="item-head"><span class="idx">' + (ii + 1) + '</span>' +
        '<button type="button" class="mini" data-act="item-up" title="上移">↑</button>' +
        '<button type="button" class="mini" data-act="item-down" title="下移">↓</button>' +
        '<button type="button" class="mini danger" data-act="item-del" title="删除">✕</button></div>';

      if (mod.type === 'project') {
        h += field('项目名', base + '.name', it.name);
        h += field('中文标签 / 一句话', base + '.tag', it.tag);
        h += field('时间', base + '.period', it.period);
        h += field('副标题', base + '.sub', it.sub);
        h += pointsField(base + '.points', it.points);
      } else if (mod.type === 'tags') {
        h += field('标签', base + '.k', it.k);
        h += field('内容（用 / 分隔）', base + '.v', (it.v || []).join(' / '));
      } else if (mod.type === 'text') {
        h += pointsField(base + '.points', it.points);
      } else {
        h += field('公司 / 机构', base + '.org', it.org);
        h += field('职位 / 专业', base + '.role', it.role);
        h += field('时间', base + '.period', it.period);
        h += logoRow(base, it);
        h += pointsField(base + '.points', it.points);
      }
      h += '</div>';
    });
    return h + '</section>';
  }

  function formHTML() {
    var d = S.data, b = d.basics || {};
    var h = '<section class="card"><h3>基本信息</h3>';
    h += field('姓名', 'basics.name', b.name);
    h += areaField('求职意向', 'basics.target', b.target, 2);
    h += '<label class="f"><span>联系方式（每行一条）</span>' +
      '<textarea rows="3" data-bind="basics.contactsText">' + esc((b.contacts || []).join('\n')) + '</textarea></label>';
    h += '<div class="f-row"><span class="f-label">证件照</span>' +
      (b.photo ? '<img class="thumb" src="' + esc(b.photo) + '" alt="">' : '') +
      '<button type="button" class="mini" data-act="photo">选择图片</button>' +
      (b.photo ? '<button type="button" class="mini" data-act="photo-clear">清除</button>' : '') +
      '</div></section>';

    h += '<section class="card"><h3>模块<span class="h-note">拖动排序 · 点一行编辑条目</span></h3><ul class="mod-list" id="mod-list">';
    (d.modules || []).forEach(function (m, i) {
      h += '<li class="mod' + (i === S.selMod ? ' on' : '') + '" draggable="true" data-mod="' + i + '" data-act="select-mod">' +
        '<span class="grip" title="拖动排序">⋮⋮</span>' +
        '<span class="mod-ico">' + (RS.ICONS[m.icon] || RS.ICONS.dot) + '</span>' +
        '<input class="mod-title" data-bind="modules.' + i + '.title" value="' + esc(m.title || '') + '">' +
        '<label class="vis" title="显示 / 隐藏"><input type="checkbox" data-bind="modules.' + i + '.visible"' +
        (m.visible === false ? '' : ' checked') + '></label>' +
        '<button type="button" class="mini" data-act="mod-up" title="上移">↑</button>' +
        '<button type="button" class="mini" data-act="mod-down" title="下移">↓</button>' +
        '<button type="button" class="mini danger" data-act="mod-del" title="删除">✕</button>' +
        '</li>';
    });
    h += '</ul><details class="add-mod"><summary>添加模块</summary><div class="preset-grid">';
    PRESETS.forEach(function (p) {
      h += '<button type="button" data-act="add-mod" data-preset="' + p.key + '">' + esc(p.title) + '</button>';
    });
    h += '</div></details></section>';

    h += '<div id="mod-detail"></div>';
    return h;
  }

  function styleHTML() {
    var st = (S.data && S.data.style) || {};
    var h = '<section class="card"><h3>主题</h3><div class="theme-grid">';
    THEMES.forEach(function (t) {
      var on = (st.theme || 'blue') === t.key;
      h += '<button type="button" class="theme' + (on ? ' on' : '') + '" data-act="theme" data-theme="' + t.key + '">' +
        '<i class="sw" style="background:' + t.sw + '"></i>' + t.name + '</button>';
    });
    h += '</div></section><section class="card"><h3>排版</h3>';
    h += range('正文字号 (px)', 'style.fontSize', st.fontSize || 12.4, 11, 14, 0.1);
    h += range('行距', 'style.lineHeight', st.lineHeight || 1.62, 1.4, 1.9, 0.02);
    h += range('上下页边距 (mm)', 'style.margin', st.margin || 12, 8, 18, 1);
    h += '<label class="f check"><input type="checkbox" data-bind="style.pageNumber"' +
      (st.pageNumber === false ? '' : ' checked') + '><span>显示页码</span></label>';
    h += '</section>';

    h += '<section class="card"><h3>最近快照<span class="h-note">每 15 秒最多留一份，共 5 份</span></h3>';
    var snaps = (RS.history && RS.history.snapshots) ? RS.history.snapshots(S.data.id) : [];
    if (!snaps.length) {
      h += '<p class="empty">还没有快照，改点内容就会自动留。</p>';
    } else {
      snaps.forEach(function (s, i) {
        h += '<div class="snap"><span class="snap-time">' + new Date(s.t).toLocaleString() + '</span>' +
          '<button type="button" class="mini" data-act="snap-restore" data-idx="' + i + '">恢复</button></div>';
      });
    }
    h += '</section>';
    return h;
  }

  function range(label, path, val, min, max, step) {
    return '<label class="f"><span>' + esc(label) + '：<b class="rv">' + val + '</b></span>' +
      '<input type="range" data-bind="' + path + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>';
  }

  /* ---------- 渲染 ---------- */
  function renderDetail() {
    var box = document.getElementById('mod-detail');
    if (!box) return;
    var mod = (S.data.modules || [])[S.selMod];
    box.innerHTML = mod
      ? detailHTML(mod, S.selMod)
      : '<section class="card"><p class="empty">还没有模块，用上面的「添加模块」加一个。</p></section>';
  }

  function renderForm() {
    document.getElementById('tab-form').innerHTML = formHTML();
    renderDetail();
    RS.i18n.apply(document.getElementById('tab-form'));
  }

  function renderStyle() {
    document.getElementById('tab-style').innerHTML = styleHTML();
    RS.i18n.apply(document.getElementById('tab-style'));
  }

  function render() { renderForm(); renderStyle(); }

  function markSel() {
    var list = document.getElementById('mod-list');
    if (!list) return;
    Array.prototype.forEach.call(list.querySelectorAll('.mod'), function (li) {
      li.classList.toggle('on', Number(li.getAttribute('data-mod')) === S.selMod);
    });
  }

  /* ---------- 事件 ---------- */
  function applyBind(el) {
    var path = el.getAttribute('data-bind');
    var val;
    if (el.type === 'checkbox') val = el.checked;
    else if (el.type === 'range' || el.type === 'number') val = Number(el.value);
    else val = el.value;

    var d = S.data;
    if (path === 'basics.contactsText') {
      U.setPath(d, 'basics.contacts', String(val).split('\n').map(function (s) { return s.trim(); }).filter(Boolean));
    } else if (/\.points$/.test(path)) {
      U.setPath(d, path, RS.md.parsePoints(val));
    } else if (/\.v$/.test(path)) {
      U.setPath(d, path, String(val).split('/').map(function (s) { return s.trim(); }).filter(Boolean));
    } else {
      U.setPath(d, path, val);
    }

    if (el.type === 'range') {
      var rv = el.parentElement.querySelector('.rv');
      if (rv) rv.textContent = el.value;
    }
  }

  function onInput(e) {
    var el = e.target;
    if (!el.getAttribute || !el.getAttribute('data-bind')) return;
    applyBind(el);
    RS.app.changed();
  }

  function onClick(e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');
    var d = S.data, mods = d.modules;
    var modEl = btn.closest('.mod');
    var mi = modEl ? Number(modEl.getAttribute('data-mod')) : S.selMod;
    var itemEl = btn.closest('.item');
    var ii = itemEl ? Number(itemEl.getAttribute('data-item')) : -1;
    var mod = mods[S.selMod];

    switch (act) {
      case 'select-mod':
        if (mi !== S.selMod) { S.selMod = mi; markSel(); renderDetail(); }
        return;
      case 'mod-up': if (move(mods, mi, mi - 1)) S.selMod = mi - 1; break;
      case 'mod-down': if (move(mods, mi, mi + 1)) S.selMod = mi + 1; break;
      case 'mod-del':
        if (!window.confirm(RS.i18n.t('删除模块「{title}」？', { title: mods[mi].title || '' }))) return;
        mods.splice(mi, 1);
        S.selMod = Math.max(0, Math.min(S.selMod, mods.length - 1));
        break;
      case 'add-mod':
        var p = preset(btn.getAttribute('data-preset'));
        mods.push({ id: RS.md.uid(), icon: p.icon, title: p.title, type: p.type, visible: true, items: [RS.md.newItem(p.type)] });
        S.selMod = mods.length - 1;
        break;
      case 'add-item':
        if (!mod) return;
        mod.items.push(RS.md.newItem(mod.type));
        break;
      case 'item-up': if (mod) move(mod.items, ii, ii - 1); break;
      case 'item-down': if (mod) move(mod.items, ii, ii + 1); break;
      case 'item-del': if (mod) mod.items.splice(ii, 1); break;
      case 'photo': RS.app.pickImage('basics.photo'); return;
      case 'photo-clear': d.basics.photo = ''; break;
      case 'logo': RS.app.pickImage(btn.getAttribute('data-path')); return;
      case 'logo-clear': U.setPath(d, btn.getAttribute('data-path'), ''); break;
      case 'theme':
        d.style.theme = btn.getAttribute('data-theme');
        renderStyle();
        RS.app.changed();
        return;
      default: return;
    }
    RS.app.structural();
  }

  /* 拖拽排序 */
  var dragIdx = -1;
  function clearDrag(host) {
    dragIdx = -1;
    Array.prototype.forEach.call(host.querySelectorAll('.mod'), function (li) {
      li.classList.remove('dragging', 'drop');
    });
  }

  function bindDrag(host) {
    host.addEventListener('mousedown', function (e) {
      var li = e.target.closest('.mod');
      if (li && e.target.closest('input,textarea,select,button')) li.setAttribute('draggable', 'false');
    });
    host.addEventListener('mouseup', function () {
      Array.prototype.forEach.call(host.querySelectorAll('.mod'), function (li) {
        li.setAttribute('draggable', 'true');
      });
    });
    host.addEventListener('dragstart', function (e) {
      var li = e.target.closest('.mod');
      if (!li) return;
      dragIdx = Number(li.getAttribute('data-mod'));
      li.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', String(dragIdx)); } catch (err) {}
    });
    host.addEventListener('dragover', function (e) {
      if (dragIdx < 0) return;
      e.preventDefault();
      Array.prototype.forEach.call(host.querySelectorAll('.mod'), function (n) { n.classList.remove('drop'); });
      var li = e.target.closest('.mod');
      if (li) li.classList.add('drop');
    });
    host.addEventListener('drop', function (e) {
      e.preventDefault();
      var li = e.target.closest('.mod');
      var from = dragIdx;
      clearDrag(host);
      if (!li || from < 0) return;
      var to = Number(li.getAttribute('data-mod'));
      if (to === from) return;
      if (move(S.data.modules, from, to)) {
        S.selMod = to;
        RS.app.structural();
      }
    });
    host.addEventListener('dragend', function () { clearDrag(host); });
  }

  /* 模块类型互转（会重组条目结构，先确认） */
  function onTypeChange(e) {
    var el = e.target;
    if (!el.getAttribute || !el.getAttribute('data-type')) return;
    var mi = Number(el.getAttribute('data-type'));
    var mod = S.data.modules[mi];
    if (!mod) return;
    var next = el.value;
    if (next === mod.type) return;
    if (!window.confirm(RS.i18n.t('切换为「{type}」会重组这个模块的条目结构（多条会合并为一条），继续？', { type: typeLabel(next) }))) {
      el.value = mod.type;
      return;
    }
    RS.md.convertModuleType(mod, next);
    RS.app.structural();
  }

  function bind() {
    var form = document.getElementById('tab-form');
    var style = document.getElementById('tab-style');
    form.addEventListener('input', onInput);
    form.addEventListener('change', onInput);
    form.addEventListener('change', onTypeChange);
    form.addEventListener('click', onClick);
    bindDrag(form);
    style.addEventListener('input', onInput);
    style.addEventListener('change', onInput);
    style.addEventListener('click', onClick);
  }

  RS.editor = { render: render, renderForm: renderForm, renderStyle: renderStyle, renderDetail: renderDetail, bind: bind, PRESETS: PRESETS };
})();
