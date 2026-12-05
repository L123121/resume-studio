/* Markdown ⇄ 结构化数据（CyC2018 的「改 md 就行」+ MiniWho 的「结构化模块」）。
 *
 * 语法：
 *   # 姓名 | 求职意向
 *   > 电话 | 邮箱 | GitHub            （联系方式，| 分隔）
 *   ![photo](路径)                    （证件照）
 *   ## 模块标题 @icon {类型}          （类型：entry / project / tags / text，缺省 entry）
 *   ### A | B | C                     （entry：公司 | 职位 | 时间；project：项目名 | 标签 | 时间）
 *   #### 副标题
 *   ![logo](路径)                     （条目 logo，紧跟在 ### 之后）
 *   - 前缀：正文                      （要点；前缀 ≤18 字时自动加粗）
 *   - 标签：值 / 值 / 值              （tags 模块）
 */
(function () {
  var RS = (window.RS = window.RS || {});

  function trim(s) { return String(s == null ? '' : s).trim(); }

  function uid() {
    return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* 「前缀：正文」→ {lead, text} */
  function splitPoint(line) {
    var m = line.match(/^([^：:]{1,18})[：:]\s*(.+)$/);
    if (m) return { lead: trim(m[1]), text: trim(m[2]) };
    return { lead: '', text: trim(line) };
  }

  function joinPoint(p) {
    if (!p) return '';
    if (typeof p === 'string') return p;
    return p.lead ? p.lead + '：' + p.text : p.text;
  }

  function parsePoints(text) {
    return String(text || '')
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map(trim)
      .filter(Boolean)
      .map(splitPoint);
  }

  function pointsText(points) {
    return (points || []).map(joinPoint).join('\n');
  }

  function newItem(type) {
    if (type === 'project') return { name: '', tag: '', period: '', sub: '', points: [] };
    if (type === 'tags') return { k: '', v: [] };
    if (type === 'text') return { points: [] };
    return { logo: '', org: '', role: '', period: '', points: [] };
  }

  /* 没写 {类型} 时按标题猜：项目/开源/科研 → project，技能/语言/兴趣 → tags，获奖/证书/论文/自我评价 → text */
  function guessType(title) {
    if (/项目|开源|作品|科研|课题/.test(title)) return 'project';
    if (/技能|语言|兴趣|爱好|工具|技术栈/.test(title)) return 'tags';
    if (/获奖|奖项|荣誉|证书|资格|论文|评价/.test(title)) return 'text';
    return 'entry';
  }

  /* entry → project（遇到 #### 副标题时升级） */
  function upgradeToProject(mod) {
    if (mod.type !== 'entry') return;
    mod.type = 'project';
    mod.items.forEach(function (it) {
      it.name = it.org || it.name || '';
      it.tag = it.role || it.tag || '';
      delete it.org;
      delete it.role;
      delete it.logo;
      if (!it.sub) it.sub = '';
    });
  }

  function parse(text) {
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    var data = {
      basics: { name: '', target: '', contacts: [], photo: '' },
      modules: [],
      style: {}
    };
    var cur = null, item = null, m;

    for (var i = 0; i < lines.length; i++) {
      var line = trim(lines[i]);
      if (!line) continue;

      if ((m = line.match(/^#\s+(.+)$/))) {
        var head = m[1].split('|').map(trim);
        data.basics.name = head[0] || '';
        data.basics.target = head[1] || '';
        continue;
      }
      if ((m = line.match(/^>\s*(.*)$/))) {
        m[1].split('|').map(trim).forEach(function (c) {
          if (c) data.basics.contacts.push(c);
        });
        continue;
      }
      if ((m = line.match(/^!\[(photo|logo)\]\((.*)\)\s*$/))) {
        if (m[1] === 'photo') data.basics.photo = m[2].trim();
        else if (item) item.logo = m[2].trim();
        continue;
      }
      if ((m = line.match(/^##\s+(.+)$/))) {
        var t = m[1], icon = 'dot', type = null;
        var tm = t.match(/\{(entry|project|tags|text)\}\s*$/);
        if (tm) { type = tm[1]; t = t.slice(0, tm.index).trim(); }
        var im = t.match(/@([a-zA-Z]+)\s*$/);
        if (im) { icon = im[1]; t = t.slice(0, im.index).trim(); }
        if (!type) type = guessType(t);
        cur = { id: uid(), icon: icon, title: t, type: type, visible: true, items: [] };
        data.modules.push(cur);
        item = null;
        continue;
      }
      if ((m = line.match(/^###\s+(.+)$/))) {
        if (!cur) continue;
        var p = m[1].split('|').map(trim);
        item = newItem(cur.type);
        if (cur.type === 'project') { item.name = p[0] || ''; item.tag = p[1] || ''; item.period = p[2] || ''; }
        else if (cur.type !== 'tags' && cur.type !== 'text') { item.org = p[0] || ''; item.role = p[1] || ''; item.period = p[2] || ''; }
        cur.items.push(item);
        continue;
      }
      if ((m = line.match(/^####\s+(.+)$/))) {
        if (!item) continue;
        if (cur.type === 'entry') upgradeToProject(cur);
        item.sub = trim(m[1]);
        continue;
      }
      if ((m = line.match(/^[-*]\s+(.+)$/))) {
        var body = trim(m[1]);
        if (!cur) continue;
        if (cur.type === 'tags') {
          if (!item || item.k) { item = newItem('tags'); cur.items.push(item); }
          var km = body.match(/^([^：:]{1,20})[：:]\s*(.+)$/);
          if (km) {
            item.k = trim(km[1]);
            item.v = km[2].split('/').map(trim).filter(Boolean);
          } else {
            item.k = body;
            item.v = [];
          }
          continue;
        }
        if (!item) { item = newItem(cur.type); cur.items.push(item); }
        if (!item.points) item.points = [];
        item.points.push(splitPoint(body));
        continue;
      }
    }
    return data;
  }

  function stringify(d) {
    var out = [];
    var b = d.basics || {};
    out.push('# ' + (b.name || '') + (b.target ? ' | ' + b.target : ''));
    if (b.contacts && b.contacts.length) out.push('> ' + b.contacts.join(' | '));
    if (b.photo) out.push('![photo](' + b.photo + ')');
    out.push('');

    (d.modules || []).forEach(function (mod) {
      var head = '## ' + (mod.title || '未命名模块');
      if (mod.icon && mod.icon !== 'dot') head += ' @' + mod.icon;
      if (mod.type && mod.type !== 'entry') head += ' {' + mod.type + '}';
      out.push(head);
      out.push('');

      (mod.items || []).forEach(function (it) {
        if (mod.type === 'tags') {
          out.push('- ' + (it.k || '') + '：' + (it.v || []).join(' / '));
          return;
        }
        if (mod.type === 'text') {
          (it.points || []).forEach(function (p) { out.push('- ' + joinPoint(p)); });
          out.push('');
          return;
        }
        if (mod.type === 'project') {
          out.push('### ' + [it.name, it.tag, it.period].filter(Boolean).join(' | '));
          if (it.sub) out.push('#### ' + it.sub);
        } else {
          out.push('### ' + [it.org, it.role, it.period].filter(Boolean).join(' | '));
          if (it.logo) out.push('![logo](' + it.logo + ')');
        }
        (it.points || []).forEach(function (p) { out.push('- ' + joinPoint(p)); });
        out.push('');
      });
      out.push('');
    });

    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }

  /* 模块类型互转：把任意类型摊平成要点，再按目标类型的形状重组 */
  function toPoints(mod) {
    var out = [];
    (mod.items || []).forEach(function (it) {
      if (mod.type === 'tags') {
        out.push({ lead: it.k || '', text: (it.v || []).join(' / ') });
      } else {
        (it.points || []).forEach(function (p) {
          out.push({ lead: (p && p.lead) || '', text: (p && p.text) || '' });
        });
      }
    });
    return out;
  }

  function convertModuleType(mod, type) {
    if (!mod || mod.type === type) return mod;
    var pts = toPoints(mod);
    var first = (mod.items || [])[0] || {};
    var name = first.name || first.org || '';
    var tag = first.tag || first.role || '';
    var period = first.period || '';
    var sub = first.sub || '';
    var logo = first.logo || '';

    if (type === 'text') {
      mod.items = [{ points: pts }];
    } else if (type === 'tags') {
      mod.items = pts.length
        ? pts.map(function (p) { return { k: p.lead || '标签', v: p.text ? [p.text] : [] }; })
        : [{ k: '', v: [] }];
      if (!mod.icon || mod.icon === 'dot') mod.icon = 'spark';
    } else if (type === 'project') {
      mod.items = [{ name: name, tag: tag, period: period, sub: sub, points: pts }];
    } else {
      mod.items = [{ logo: logo, org: name, role: tag, period: period, points: pts }];
    }
    mod.type = type;
    return mod;
  }

  RS.md = {
    parse: parse,
    stringify: stringify,
    parsePoints: parsePoints,
    pointsText: pointsText,
    splitPoint: splitPoint,
    joinPoint: joinPoint,
    newItem: newItem,
    convertModuleType: convertModuleType,
    uid: uid
  };
})();
