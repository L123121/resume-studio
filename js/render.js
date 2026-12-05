/* 结构化数据 → 简历 DOM 块（不负责分页，分页见 paginate.js） */
(function () {
  var RS = (window.RS = window.RS || {});
  var esc = RS.util.esc, make = RS.util.make;

  /* 先转义再处理 `行内 code`，避免把用户输入当 HTML */
  function rich(s) {
    return esc(s).replace(/`([^`\n]+)`/g, '<code>$1</code>');
  }

  function chip(icon) {
    return '<span class="chip">' + (RS.ICONS[icon] || RS.ICONS.dot) + '</span>';
  }

  function headerBlock(d) {
    var b = d.basics || {};
    var contacts = (b.contacts || []).map(esc).join('<span class="sep">|</span>');
    var photo = b.photo ? '<img class="rh-photo" src="' + esc(b.photo) + '" alt="">' : '';
    return make('div', 'rh',
      '<div class="rh-main">' +
        '<div class="rh-name">' + esc(b.name) + '</div>' +
        (contacts ? '<div class="rh-contacts">' + contacts + '</div>' : '') +
        (b.target ? '<div class="rh-target">' + esc(b.target) + '</div>' : '') +
      '</div>' + photo);
  }

  function pointsBlock(points) {
    var ul = make('ul', 'pts');
    (points || []).forEach(function (p) {
      var lead = '', text = '';
      if (Array.isArray(p)) { lead = p[0] || ''; text = p[1] || ''; }
      else if (typeof p === 'string') { text = p; }
      else if (p) { lead = p.lead || ''; text = p.text || ''; }
      var li = make('li');
      if (lead) li.innerHTML = '<b>' + rich(lead) + '</b>　' + rich(text);
      else li.innerHTML = rich(text);
      ul.appendChild(li);
    });
    return ul;
  }

  function logoHTML(it) {
    if (it.logo) return '<img class="logo" src="' + esc(it.logo) + '" alt="">';
    var first = String(it.org || it.name || '·').trim().charAt(0);
    return '<span class="logo-fb">' + esc(first) + '</span>';
  }

  function entryBlock(it) {
    var wrap = make('div', 'entry');
    wrap.appendChild(make('div', 'bar',
      logoHTML(it) +
      '<span class="org">' + esc(it.org) + '</span>' +
      (it.role ? '<span class="role">' + esc(it.role) + '</span>' : '') +
      (it.period ? '<span class="period">' + esc(it.period) + '</span>' : '')));
    wrap.appendChild(pointsBlock(it.points));
    return wrap;
  }

  function projectBlock(it) {
    var wrap = make('div', 'proj');
    wrap.appendChild(make('div', 'proj-head',
      '<span class="proj-name">' + rich(it.name) + '</span>' +
      (it.tag ? '<span class="proj-tag">' + rich(it.tag) + '</span>' : '') +
      (it.period ? '<span class="period">' + esc(it.period) + '</span>' : '')));
    if (it.sub) wrap.appendChild(make('div', 'proj-sub', rich(it.sub)));
    wrap.appendChild(pointsBlock(it.points));
    return wrap;
  }

  function tagsBlock(items) {
    var wrap = make('div', 'tag-list');
    items.forEach(function (row) {
      var chips = (row.v || []).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('');
      wrap.appendChild(make('div', 'kv', '<span class="k">' + esc(row.k) + '</span><span class="v">' + chips + '</span>'));
    });
    return wrap;
  }

  function textBlock(it) {
    var wrap = make('div', 'entry');
    wrap.appendChild(pointsBlock(it.points));
    return wrap;
  }

  function buildFlow(d, flow) {
    flow.innerHTML = '';
    flow.appendChild(headerBlock(d));
    (d.modules || []).forEach(function (mod) {
      if (mod.visible === false) return;
      flow.appendChild(make('div', 'section-head', chip(mod.icon) + '<h2>' + esc(mod.title || '') + '</h2><span class="rule"></span>'));
      var items = mod.items || [];
      if (mod.type === 'project') items.forEach(function (it) { flow.appendChild(projectBlock(it)); });
      else if (mod.type === 'tags') { if (items.length) flow.appendChild(tagsBlock(items)); }
      else if (mod.type === 'text') items.forEach(function (it) { flow.appendChild(textBlock(it)); });
      else items.forEach(function (it) { flow.appendChild(entryBlock(it)); });
    });
  }

  /* 把 style 写成 CSS 变量，作用在纸张的祖先上（预览与离屏测量容器共用） */
  function applyStyle(d, pagesEl, flowSheetEl) {
    var st = d.style || {};
    [pagesEl, flowSheetEl].forEach(function (el) {
      if (!el) return;
      el.style.setProperty('--fs', (st.fontSize || 12.4) + 'px');
      el.style.setProperty('--lh', st.lineHeight || 1.62);
      el.style.setProperty('--pm', (st.margin || 12) + 'mm');
    });
    document.body.setAttribute('data-theme', st.theme || 'blue');
    if (st.pageNumber === false) pagesEl.classList.add('no-pg');
    else pagesEl.classList.remove('no-pg');
  }

  RS.render = { buildFlow: buildFlow, applyStyle: applyStyle };
})();
