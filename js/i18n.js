/* 界面中英切换
 * 思路：中文原文直接当 key，渲染完把 DOM 里的文本节点按整串精确匹配替换成英文。
 * - 只处理界面文案，绝不碰用户数据（简历内容在 #pages 里，直接跳过）
 * - 带变量的句子在代码里用 t('{n} 页', {n: 3}) 调用
 */
(function () {
  var RS = (window.RS = window.RS || {});
  var KEY = 'resume-studio:lang';

  var EN = {
    /* 顶栏 */
    '简历工坊': 'Resume Studio',
    'Resume Studio · 本地运行 · 无水印': 'Resume Studio · local only · no watermark',
    '新建': 'New',
    '复制': 'Duplicate',
    '载入示例': 'Load sample',
    '删除': 'Delete',
    '导出 PDF': 'Export PDF',
    '导出 HTML': 'Export HTML',
    '导出 Markdown': 'Export Markdown',
    '导出 JSON': 'Export JSON',
    '导入 JSON': 'Import JSON',
    '备份全部': 'Backup all',
    '编辑': 'Edit',
    '预览': 'Preview',
    '切换简历': 'Switch resume',
    '撤销（Ctrl+Z）': 'Undo (Ctrl+Z)',
    '重做（Ctrl+Shift+Z）': 'Redo (Ctrl+Shift+Z)',

    /* 标签页与卡片 */
    '表单': 'Form',
    '样式': 'Style',
    '基本信息': 'Basics',
    '姓名': 'Name',
    '求职意向': 'Objective',
    '联系方式（每行一条）': 'Contacts (one per line)',
    '证件照': 'Photo',
    '选择图片': 'Choose image',
    '清除': 'Clear',
    '模块': 'Sections',
    '拖动排序 · 点一行编辑条目': 'Drag to sort · click a row to edit',
    '添加模块': 'Add section',
    '条目': 'Entries',
    '经历条目': 'Experience',
    '项目块': 'Project',
    '技能标签': 'Skill tags',
    '纯要点': 'Plain points',
    '+ 条目': '+ Entry',
    '切换模块类型': 'Change section type',
    '公司 / 机构': 'Company / School',
    '职位 / 专业': 'Role / Major',
    '时间': 'Period',
    '项目名': 'Project',
    '中文标签 / 一句话': 'Short label',
    '副标题': 'Subtitle',
    '标签': 'Label',
    '内容（用 / 分隔）': 'Values (separated by /)',
    'Logo': 'Logo',
    '留空则用公司首字做徽标': 'Leave empty to use the first character',
    '要点（每行一条；「前缀：正文」自动加粗前缀）': 'Points (one per line; "lead: text" bolds the lead)',
    '还没有条目，点右上角「+ 条目」添加。': 'No entries yet — click "+ Entry".',
    '还没有模块，用上面的「添加模块」加一个。': 'No sections yet — use "Add section".',

    /* 预设模块名 */
    '实习经历': 'Internship',
    '工作经历': 'Work experience',
    '项目经历': 'Projects',
    '教育背景': 'Education',
    '在校经历': 'Campus activities',
    '个人技能': 'Skills',
    '获奖情况': 'Awards',
    '资格证书': 'Certificates',
    '论文发表': 'Publications',
    '竞赛经历': 'Competitions',
    '科研经历': 'Research',
    '开源贡献': 'Open source',
    '作品集': 'Portfolio',
    '语言能力': 'Languages',
    '社团与学生工作': 'Student work',
    '自我评价': 'About me',
    '兴趣爱好': 'Interests',
    '自定义模块': 'Custom section',

    /* 样式页 */
    '主题': 'Theme',
    '经典蓝': 'Classic blue',
    '墨黑': 'Ink',
    '墨绿': 'Pine',
    '石墨灰': 'Graphite',
    '排版': 'Layout',
    '显示页码': 'Show page numbers',
    '最近快照': 'Recent snapshots',
    '每 15 秒最多留一份，共 5 份': 'up to 5, at most one every 15s',
    '恢复': 'Restore',
    '还没有快照，改点内容就会自动留。': 'No snapshots yet — edit anything and one appears.',
    '正文字号 (px)：': 'Body size (px): ',
    '行距：': 'Line height: ',
    '上下页边距 (mm)：': 'Vertical margin (mm): ',

    /* Markdown 页 */
    '语法': 'Syntax',
    '改动即时生效，': 'Changes apply instantly. ',
    '撤销、': 'Undo with ',
    '重做': 'Redo',

    /* 预览栏 */
    'Ctrl / ⌘ + P 导出：边距「无」· 缩放 100% · 勾选「背景图形」':
      'Ctrl / ⌘ + P → margins "None" · scale 100% · enable "Background graphics"',

    /* 提示与确认 */
    '{n} 页 · A4 210 × 297 mm': '{n} page(s) · A4 210 × 297 mm',
    '⚠ {n} 个条目超过一页，导出会被裁切': '⚠ {n} item(s) taller than one page — will be clipped',
    '有 {n} 个条目超过一页高度，导出会被裁切：': '{n} item(s) are taller than one page and will be clipped:',
    '仍然继续？': 'Continue anyway?',
    '没有更多可撤销的操作': 'Nothing left to undo',
    '没有可重做的操作': 'Nothing to redo',
    '已新建空白简历': 'Created a blank resume',
    '已复制': 'Duplicated',
    '已载入示例简历': 'Sample resume loaded',
    '已删除': 'Deleted',
    '图片已插入': 'Image inserted',
    '已恢复到所选快照': 'Snapshot restored',
    '已备份全部简历': 'All resumes backed up',
    '已导出 JSON': 'JSON exported',
    '已导出 Markdown': 'Markdown exported',
    '已导出单文件 HTML（可直接双击打开或打印）': 'Single-file HTML exported',
    '在打印对话框里选「另存为 PDF」': 'Choose "Save as PDF" in the print dialog',
    '导入成功': 'Imported',
    '导入失败：': 'Import failed: ',
    '删除模块「{title}」？': 'Delete section "{title}"?',
    '删除「{title}」？此操作不可撤销。': 'Delete "{title}"? This cannot be undone.',
    '切换到「{type}」会重组这个模块的条目结构（多条会合并为一条），继续？':
      'Switching to "{type}" rebuilds this section\'s entries (multiple entries merge into one). Continue?',
    '恢复到 {time} 的快照？当前内容会被替换（Ctrl+Z 可撤销）。':
      'Restore the snapshot from {time}? Current content will be replaced (Ctrl+Z to undo).',
    '读取图片失败': 'Failed to read the image',
    '这不是简历 JSON 文件': 'Not a resume JSON file',
    '文件里没有 resumes 字段': 'No "resumes" field in the file',
    '未命名简历': 'Untitled resume',
    '的简历': ' — Resume'
  };

  var BLOCK = {
    mdTip: '<b>Syntax</b>' +
      '<code># Name | Objective</code> header · ' +
      '<code>&gt; phone | email | GitHub</code> contacts · ' +
      '<code>## Title @icon {type}</code> section (entry / project / tags / text)<br>' +
      '<code>### A | B | C</code> entry (company | role | period) · ' +
      '<code>#### Subtitle</code> · ' +
      '<code>![logo](path)</code> · ' +
      '<code>- lead: text</code> point (lead gets bold) · ' +
      '<code>`code`</code> inline chip<br>' +
      'Changes apply instantly · <code>Ctrl+Z</code> undo · <code>Ctrl+Shift+Z</code> redo'
  };

  var lang = 'zh';
  try { lang = localStorage.getItem(KEY) || 'zh'; } catch (e) {}

  function t(key, vars) {
    var s = lang === 'en' ? (EN[key] || key) : key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }

  var SKIP = '#pages, .flow-sheet, script, style, input, textarea, select, [data-no-i18n], [data-i18n-block]';

  function walk(root, toEn) {
    var nodes = [];
    var it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || (p.closest && p.closest(SKIP))) return NodeFilter.FILTER_REJECT;
        return n.nodeValue && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    while (it.nextNode()) nodes.push(it.currentNode);

    nodes.forEach(function (n) {
      if (toEn) {
        if (n.__zh == null) n.__zh = n.nodeValue;
        var raw = n.nodeValue;
        var key = raw.trim();
        var hit = EN[key];
        if (!hit) return;
        n.nodeValue = raw.slice(0, raw.indexOf(key)) + hit + raw.slice(raw.indexOf(key) + key.length);
      } else if (n.__zh != null) {
        n.nodeValue = n.__zh;
        n.__zh = null;
      }
    });

    if (root.querySelectorAll) {
      [].slice.call(root.querySelectorAll("[title]")).forEach(function (el) {
        if (el.closest && el.closest(SKIP)) return;
        if (toEn) {
          if (el.__zhTitle == null) el.__zhTitle = el.getAttribute("title");
          var v = el.getAttribute("title");
          if (EN[v]) el.setAttribute("title", EN[v]);
        } else if (el.__zhTitle != null) {
          el.setAttribute("title", el.__zhTitle);
          el.__zhTitle = null;
        }
      });
    }
  }

  function apply(root) {
    root = root || document.body;
    var toEn = (lang === "en");
    if (root.querySelectorAll) {
      [].slice.call(root.querySelectorAll("[data-i18n-block]")).forEach(function (el) {
        var k = el.getAttribute("data-i18n-block");
        if (toEn) {
          if (el.__zhHTML == null) el.__zhHTML = el.innerHTML;
          if (BLOCK[k]) el.innerHTML = BLOCK[k];
        } else if (el.__zhHTML != null) {
          el.innerHTML = el.__zhHTML;
          el.__zhHTML = null;
        }
      });
    }
    walk(root, toEn);
  }
  function set(l) {
    lang = l === 'en' ? 'en' : 'zh';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    document.documentElement.setAttribute('lang', lang === 'en' ? 'en' : 'zh-CN');
    return lang;
  }

  RS.i18n = { t: t, apply: apply, set: set, lang: function () { return lang; }, EN: EN };
})();
