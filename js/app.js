/* 编排：预览 / 分页 / 自动保存 / 标签页 / 导出 / 导入 */
(function () {
  var RS = window.RS, U = RS.util, S = RS.state;

  var flow, pages, flowSheet, mdEditor, toastEl, toastTimer;

  /* ---------- 预览 ---------- */
  function repaginate() {
    var res = RS.paginate(flow, pages);
    RS.lastIssues = res.issues || [];
    document.getElementById('pv-info').textContent = RS.i18n.t('{n} 页 · A4 210 × 297 mm', { n: res.pages });
    showWarn(RS.lastIssues);
    fit();
  }

  function showWarn(issues) {
    var el = document.getElementById('pv-warn');
    if (!el) return;
    if (!issues || !issues.length) { el.textContent = ''; el.removeAttribute('title'); return; }
    el.textContent = RS.i18n.t('⚠ {n} 个条目超过一页，导出会被裁切', { n: issues.length });
    el.title = issues.join('\n');
  }

  function guardOverflow() {
    if (!RS.lastIssues || !RS.lastIssues.length) return true;
    return window.confirm(RS.i18n.t('有 {n} 个条目超过一页高度，导出会被裁切：', { n: RS.lastIssues.length }) +
      '\n\n· ' + RS.lastIssues.join('\n· ') + '\n\n' + RS.i18n.t('仍然继续？'));
  }

  function refresh() {
    RS.render.buildFlow(S.data, flow);
    RS.render.applyStyle(S.data, pages, flowSheet);

    // 图片（logo / 证件照）异步解码后会改变高度，解码完再算一次分页
    var pending = 0;
    function done() { if (--pending <= 0) repaginate(); }
    Array.prototype.forEach.call(flow.querySelectorAll('img'), function (img) {
      if (!img.complete) {
        pending++;
        img.addEventListener('load', done);
        img.addEventListener('error', done);
      }
    });
    repaginate();
  }

  // 老 Firefox 不支持 zoom，用 transform 回退（并手动修正居中）
  var CAN_ZOOM = !!(window.CSS && window.CSS.supports && window.CSS.supports('zoom', '1'));

  function fit() {
    var sc = document.getElementById('pv-scroll');
    var el = document.getElementById('pv-scale');
    var avail = sc.clientWidth - 44;
    var s = Math.min(1, avail / 794); // 210mm ≈ 794px
    if (s < 1 && CAN_ZOOM) {
      el.style.zoom = String(s);
      el.style.transform = '';
      el.style.marginLeft = '';
      el.style.marginBottom = '';
    } else if (s < 1) {
      el.style.zoom = '';
      el.style.transformOrigin = 'top left';
      el.style.transform = 'scale(' + s + ')';
      el.style.marginLeft = Math.round((avail + 44 - 794) / 2) + 'px';
      el.style.marginBottom = -(1 - s) * el.scrollHeight + 'px';
    } else {
      el.style.zoom = '';
      el.style.transform = '';
      el.style.marginLeft = '';
      el.style.marginBottom = '';
    }
  }

  var refreshSoon = U.debounce(refresh, 120);

  /* ---------- 保存 ---------- */
  function renderSelect() {
    var sel = document.getElementById('resume-select');
    var all = RS.store.list();
    sel.innerHTML = all.map(function (r) {
      return '<option value="' + U.esc(r.id) + '"' + (S.data && r.id === S.data.id ? ' selected' : '') + '>' +
        U.esc(r.title || RS.i18n.t('未命名简历')) + '</option>';
    }).join('');
  }

  function saveNow() {
    RS.store.touch(S.data);
    RS.store.save();
    renderSelect();
  }
  var saveSoon = U.debounce(saveNow, 300);

  function changed() {
    RS.history.push(S.data);
    syncHistoryButtons();
    refreshSoon();
    saveSoon();
  }

  function structural() {
    RS.history.push(S.data);
    syncHistoryButtons();
    RS.editor.render();
    if (S.tab === 'md') mdEditor.value = RS.md.stringify(S.data);
    refresh();
    saveNow();
  }

  function syncHistoryButtons() {
    var u = document.querySelector('[data-act=undo]');
    var r = document.querySelector('[data-act=redo]');
    if (u) u.disabled = !RS.history.canUndo();
    if (r) r.disabled = !RS.history.canRedo();
  }

  /* 撤销/重做/恢复快照都走这里：只替换数据，不再入栈 */
  function applyHistory(d, emptyTip) {
    if (!d) { toast(emptyTip || RS.i18n.t('没有更多可撤销的操作')); return; }
    S.data = d;
    RS.store.touch(S.data);
    RS.store.save();
    RS.editor.render();
    if (S.tab === 'md') mdEditor.value = RS.md.stringify(S.data);
    renderSelect();
    syncHistoryButtons();
    refresh();
  }

  function undo() { applyHistory(RS.history.undo(), RS.i18n.t('没有更多可撤销的操作')); }
  function redo() { applyHistory(RS.history.redo(), RS.i18n.t('没有可重做的操作')); }

  /* ---------- Markdown 标签页 ---------- */
  /* Markdown 回写时按「标题」对齐旧模块。
   * 绝不按数组下标兜底：删掉/插入一个模块会让后面的模块整体错位，
   * 隐藏状态和图标就会串到别的模块上。匹配不到就当新模块处理。 */
  function mergeInto(old, parsed) {
    var oldMods = old.modules || [];
    var used = {};
    parsed.modules.forEach(function (m) {
      var o = null, k;
      for (k = 0; k < oldMods.length; k++) {
        if (!used[k] && oldMods[k].title === m.title) { o = oldMods[k]; used[k] = true; break; }
      }
      if (o) {
        m.id = o.id;
        m.visible = o.visible;
        if (!m.icon || m.icon === 'dot') m.icon = o.icon;
      }
    });
    old.basics = parsed.basics;
    old.modules = parsed.modules;
  }

  var onMdInput = U.debounce(function () {
    mergeInto(S.data, RS.md.parse(mdEditor.value));
    refresh();
    saveSoon();
  }, 220);

  /* ---------- 标签页切换 ---------- */
  function setTab(name) {
    S.tab = name;
    ['form', 'md', 'style'].forEach(function (t) {
      document.getElementById('tab-' + t).hidden = t !== name;
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-tab') === name);
    });
    if (name === 'md') mdEditor.value = RS.md.stringify(S.data);
    if (name === 'form') RS.editor.renderForm();
    if (name === 'style') RS.editor.renderStyle();
  }

  /* ---------- 载入当前简历 ---------- */
  function loadActive() {
    S.data = RS.store.active();
    S.selMod = 0;
    RS.history.reset(S.data);
    RS.editor.render();
    if (S.tab === 'md') mdEditor.value = RS.md.stringify(S.data);
    renderSelect();
    syncHistoryButtons();
    refresh();
  }

  /* ---------- 提示 ---------- */
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------- 图片选择 ---------- */
  function pickImage(path) {
    S.imgPath = path;
    document.getElementById('img-input').click();
  }

  function onImgFile(file) {
    var path = S.imgPath;
    S.imgPath = null;
    if (!file || !path) return;
    var maxW = /photo$/.test(path) ? 420 : 240;
    U.readImage(file, maxW).then(function (url) {
      U.setPath(S.data, path, url);
      RS.editor.render();
      refresh();
      saveNow();
      toast(RS.i18n.t('图片已插入'));
    }).catch(function () { alert(RS.i18n.t('读取图片失败')); });
  }

  /* ---------- 导出 ---------- */
  function fileBase() {
    var n = S.data.basics && S.data.basics.name;
    return n ? n + '-简历' : 'resume';
  }

  function exportHTML() {
    if (!guardOverflow()) return;
    var st = S.data.style || {};
    var wrap = '--fs:' + (st.fontSize || 12.4) + 'px;--lh:' + (st.lineHeight || 1.62) + ';--pm:' + (st.margin || 12) + 'mm';
    var css = RS.RESUME_CSS + '\nbody{margin:0;background:#EDF1F6;padding:18px 0}' +
      '\n@media print{body{background:#fff;padding:0}}';
    var html = '<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n' +
      '<title>' + U.esc(S.data.basics.name || '简历') + ' - 简历</title>\n' +
      '<style>\n' + css + '\n</style>\n</head>\n' +
      '<body data-theme="' + U.esc(st.theme || 'blue') + '">\n' +
      '<div style="' + wrap + '">\n' + pages.innerHTML + '\n</div>\n</body>\n</html>';
    U.download(fileBase() + '.html', html, 'text/html;charset=utf-8');
    toast(RS.i18n.t('已导出单文件 HTML（可直接双击打开或打印）'));
  }

  function exportMD() {
    U.download(fileBase() + '.md', RS.md.stringify(S.data), 'text/markdown;charset=utf-8');
    toast(RS.i18n.t('已导出 Markdown'));
  }

  function exportJSON() {
    U.download(fileBase() + '.json', JSON.stringify(S.data, null, 2), 'application/json');
    toast(RS.i18n.t('已导出 JSON'));
  }

  function backupAll() {
    U.download('resume-studio-backup.json', RS.store.exportAll(), 'application/json');
    toast(RS.i18n.t('已备份全部简历'));
  }

  function onImportFile(file) {
    if (!file) return;
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var obj = JSON.parse(fr.result);
        if (obj && obj.resumes) RS.store.importAll(obj);
        else if (obj && obj.basics) RS.store.add(obj);
        else throw new Error('不是简历 JSON 文件');
        RS.store.save();
        loadActive();
        toast(RS.i18n.t('导入成功'));
      } catch (err) {
        alert(RS.i18n.t('导入失败：') + err.message);
      }
    };
    fr.readAsText(file);
  }

  /* ---------- 顶栏 ---------- */
  function onToolbar(e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');

    switch (act) {
      case 'lang': {
        var next = RS.i18n.lang() === 'en' ? 'zh' : 'en';
        RS.i18n.set(next);
        var langBtn = document.getElementById('lang-btn');
        if (langBtn) langBtn.textContent = next === 'en' ? '中' : 'EN';
        RS.editor.render();
        RS.i18n.apply(document.querySelector('.topbar'));
        RS.i18n.apply(document.querySelector('.pv-bar'));
        RS.i18n.apply(document.querySelector('.panel'));
        refresh();
        break;
      }
      case 'undo': undo(); break;
      case 'redo': redo(); break;
      case 'view-edit':
      case 'view-preview': {
        var isEdit = act === 'view-edit';
        document.body.classList.toggle('view-edit', isEdit);
        document.body.classList.toggle('view-preview', !isEdit);
        Array.prototype.forEach.call(document.querySelectorAll('.mswitch button'), function (x) {
          x.classList.toggle('on', x.getAttribute('data-act') === act);
        });
        if (!isEdit) setTimeout(fit, 40);   // 预览此时才有宽度，重新算缩放
        break;
      }
      case 'snap-restore': {
        var idx = Number(b.getAttribute('data-idx'));
        var snaps = RS.history.snapshots(S.data.id);
        var snap = snaps[idx];
        if (!snap) return;
        if (!window.confirm(RS.i18n.t('恢复到 {time} 的快照？当前内容会被替换（Ctrl+Z 可撤销）。', { time: new Date(snap.t).toLocaleString() }))) return;
        RS.history.push(S.data);
        var restored = RS.history.clone(snap.data);
        RS.history.push(restored);
        applyHistory(restored);
        toast(RS.i18n.t('已恢复到所选快照'));
        break;
      }
      case 'new':
        RS.store.createBlank();
        RS.store.save();
        loadActive();
        toast(RS.i18n.t('已新建空白简历'));
        break;
      case 'dup':
        RS.store.duplicate(S.data.id);
        RS.store.save();
        loadActive();
        toast(RS.i18n.t('已复制'));
        break;
      case 'sample':
        RS.store.add(RS.md.parse(RS.SAMPLE_MD));
        RS.store.save();
        loadActive();
        toast(RS.i18n.t('已载入示例简历'));
        break;
      case 'del':
        if (!window.confirm(RS.i18n.t('删除「{title}」？此操作不可撤销。', { title: S.data.title || '' }))) return;
        RS.store.remove(S.data.id);
        if (!RS.store.list().length) RS.store.createBlank();
        RS.store.save();
        loadActive();
        toast(RS.i18n.t('已删除'));
        break;
      case 'print':
        refresh();
        if (!guardOverflow()) break;
        toast(RS.i18n.t('在打印对话框里选「另存为 PDF」'));
        setTimeout(function () { window.print(); }, 60);
        break;
      case 'html': refresh(); exportHTML(); break;
      case 'md': exportMD(); break;
      case 'json': exportJSON(); break;
      case 'backup': backupAll(); break;
      case 'import':
        document.getElementById('file-input').click();
        break;
    }
  }

  /* ---------- 启动 ---------- */
  function init() {
    flow = document.getElementById('flow-body');
    pages = document.getElementById('pages');
    flowSheet = document.getElementById('flow-sheet');
    mdEditor = document.getElementById('md-editor');
    toastEl = document.getElementById('toast');

    RS.store.load();
    if (!RS.store.list().length) {
      RS.store.add(RS.md.parse(RS.SAMPLE_MD));
      RS.store.save();
    }

    RS.editor.bind();
    document.querySelector('.topbar').addEventListener('click', onToolbar);
    document.getElementById('resume-select').addEventListener('change', function () {
      RS.store.setActive(this.value);
      RS.store.save();
      loadActive();
    });
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) {
      b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
    });
    mdEditor.addEventListener('input', onMdInput);

    document.getElementById('file-input').addEventListener('change', function () {
      onImportFile(this.files[0]);
      this.value = '';
    });
    document.getElementById('img-input').addEventListener('change', function () {
      onImgFile(this.files[0]);
      this.value = '';
    });

    window.addEventListener('resize', U.debounce(function () {
      // 回到宽屏就撤掉窄屏的「编辑/预览」互斥，两个区域都显示
      if (window.innerWidth > 900) document.body.classList.remove('view-edit', 'view-preview');
      fit();
    }, 150));
    window.addEventListener('load', refresh);

    if (window.innerWidth <= 900) document.body.classList.add('view-edit');

    var langBtn2 = document.getElementById('lang-btn');
    if (langBtn2) langBtn2.textContent = RS.i18n.lang() === 'en' ? '中' : 'EN';
    document.documentElement.setAttribute('lang', RS.i18n.lang() === 'en' ? 'en' : 'zh-CN');
    RS.i18n.apply(document.querySelector('.topbar'));
    RS.i18n.apply(document.querySelector('.pv-bar'));
        RS.i18n.apply(document.querySelector('.panel'));

    document.addEventListener('keydown', function (e) {
      if (!(e.ctrlKey || e.metaKey)) return;
      var k = (e.key || '').toLowerCase();
      var inField = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');
      if (k === 'z' && !e.shiftKey) {
        // 输入框内交给浏览器原生撤销，避免抢掉用户正在打的字
        if (inField) return;
        e.preventDefault();
        undo();
      } else if ((k === 'z' && e.shiftKey) || k === 'y') {
        if (inField) return;
        e.preventDefault();
        redo();
      }
    });

    loadActive();
  }

  RS.app = {
    changed: changed,
    structural: structural,
    refresh: refresh,
    pickImage: pickImage,
    toast: toast,
    saveNow: saveNow,
    undo: undo,
    redo: redo
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
