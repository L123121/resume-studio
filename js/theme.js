/* 简历纸张样式（主题变量 + 排版 + 打印）。
 * 以字符串形式持有，这样「导出单文件 HTML」可以把同一份 CSS 内联进去，
 * 不依赖 fetch / 外部样式表，双击 index.html 也能完整工作。 */
(function () {
  var css = [
    ':root{--accent:#2458B8;--accent-soft:#3D5A8A;--ink:#1F2A44;--text:#1F2937;--sub:#5B6B84;--line:#DCE3F0;--bar:#F3F6FB;--bar-line:#E7EEF9;--fs:12.4px;--lh:1.62;--pm:12mm}',
    '[data-theme="ink"] .sheet{--accent:#1F2937;--accent-soft:#374151;--ink:#111827;--line:#E5E7EB;--bar:#F5F6F8;--bar-line:#E9EBEF}',
    '[data-theme="green"] .sheet{--accent:#1E6B54;--accent-soft:#2F6F5C;--ink:#17352C;--line:#D9E6E1;--bar:#F2F8F5;--bar-line:#E2EFEA}',
    '[data-theme="graphite"] .sheet{--accent:#4B5563;--accent-soft:#4B5563;--ink:#1F2937;--line:#E5E7EB;--bar:#F6F7F9;--bar-line:#EAECEF}',

    '.sheet{width:210mm;height:297mm;padding:var(--pm) 11mm;background:#fff;position:relative;overflow:hidden;margin:0 auto 16px;box-shadow:0 2px 16px rgba(23,45,84,.13);font-size:var(--fs);line-height:var(--lh);color:var(--text);font-family:"Microsoft YaHei","PingFang SC","Hiragino Sans GB",SimHei,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}',
    '.sheet .body{width:188mm;height:calc(297mm - var(--pm)*2 - 6mm);overflow:hidden}',
    '.sheet .flow{height:auto;overflow:visible}',
    '.sheet .pg{position:absolute;left:0;right:0;bottom:5mm;text-align:center;font-size:9.5px;color:#A6B1C2;letter-spacing:.4px}',
    '.no-pg .pg{display:none}',
    '.cont-mark{font-size:calc(var(--fs) - 1.6px);color:#9CA3AF;font-weight:400;margin-left:6px}',
    '@media screen{.over-full{outline:1px dashed #C2410C;outline-offset:2px}}',

    /* 抬头 */
    '.rh{display:flex;align-items:center;justify-content:space-between;gap:8mm;border-bottom:2px solid var(--ink);padding-bottom:6px;margin-bottom:2px}',
    '.rh-name{font-size:24px;font-weight:700;letter-spacing:1.2px;color:#111827;line-height:1.15}',
    '.rh-target{margin-top:3px;font-size:12.2px;font-weight:600;color:var(--ink);letter-spacing:.2px;line-height:1.45}',
    '.rh-contacts{margin-top:3px;font-size:11.8px;color:#3F4D63;line-height:1.5}',
    '.rh-contacts .sep{color:#C6CEDC;margin:0 5px}',
    '.rh-photo{width:18mm;height:24mm;object-fit:cover;border-radius:3px;flex:none}',

    /* 分区标题：小图标 + 粗体 + 细线 */
    '.section-head{display:flex;align-items:center;gap:7px;margin:12px 0 7px}',
    '.section-head h2{margin:0;font-size:16px;font-weight:700;color:var(--ink);letter-spacing:.6px;line-height:1}',
    '.section-head .rule{flex:1;height:1px;background:linear-gradient(90deg,var(--line) 0%,var(--line) 82%,rgba(0,0,0,0) 100%)}',
    '.chip{width:20px;height:20px;border-radius:5px;background:var(--accent);display:inline-grid;place-items:center;flex:none}',
    '.chip svg{width:12px;height:12px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',

    /* 公司条：logo 徽标栏 */
    '.entry{margin:0 0 8px}',
    '.entry:last-child{margin-bottom:2px}',
    '.bar{display:flex;align-items:center;gap:8px;background:var(--bar);border:1px solid var(--bar-line);border-radius:6px;padding:5px 9px;margin-bottom:5px}',
    '.logo{width:22px;height:22px;border-radius:4px;object-fit:contain;flex:none;background:#fff}',
    '.logo-fb{display:inline-grid;place-items:center;flex:none;width:22px;height:22px;border-radius:4px;background:rgba(36,88,184,.12);color:var(--accent);font-weight:700;font-size:11px}',
    '.org{font-size:calc(var(--fs) + .1px);font-weight:600;color:var(--accent-soft);white-space:nowrap}',
    '.role{font-size:calc(var(--fs) + .1px);font-weight:700;color:#111827}',
    '.period{margin-left:auto;font-size:calc(var(--fs) - .9px);color:#4B5563;font-variant-numeric:tabular-nums;white-space:nowrap}',

    /* 项目块 */
    '.proj{margin:0 0 8px}',
    '.proj-head{display:flex;align-items:baseline;gap:10px;border-bottom:1px solid var(--line);padding-bottom:3px;margin-bottom:4px}',
    '.proj-name{font-size:calc(var(--fs) + .4px);font-weight:700;color:var(--accent);white-space:nowrap}',
    '.proj-tag{font-size:calc(var(--fs) + .1px);font-weight:700;color:#111827}',
    '.proj-sub{font-size:calc(var(--fs) + .1px);font-weight:700;color:#111827;margin:3px 0 0}',

    /* 要点 */
    '.pts{list-style:none;margin:3px 0 0;padding:0}',
    '.entry .pts,.proj .pts{margin-left:2px}',
    '.pts li{position:relative;padding-left:11px;margin:0.5px 0;text-align:justify}',
    '.pts li::before{content:"";position:absolute;left:1px;top:.64em;width:4px;height:4px;border-radius:1px;background:var(--accent);opacity:.45}',
    '.pts li b{font-weight:700;color:#111827}',
    '.pts code,.proj-sub code{font-family:"JetBrains Mono",Consolas,"Cascadia Mono",monospace;font-size:calc(var(--fs) - 1px);color:#4B5563;background:var(--bar);border:1px solid var(--bar-line);border-radius:3px;padding:0 3px}',

    /* 技能行 */
    '.tag-list{margin:2px 0 0}',
    '.kv{display:flex;gap:8px;margin:3px 0}',
    '.kv .k{flex:none;width:6.2em;font-weight:700;color:#111827}',
    '.kv .v{color:var(--text)}',
    '.tag{display:inline-block;background:var(--bar);border:1px solid var(--bar-line);border-radius:4px;padding:0 6px;margin:1px 4px 1px 0;font-size:calc(var(--fs) - .6px);color:#334155}',

    /* 打印：纸张即页面 */
    '@page{size:A4;margin:0}',
    '@media print{.sheet{margin:0;box-shadow:none;break-after:page;page-break-after:always}.sheet:last-child{break-after:auto;page-break-after:auto}}'
  ].join('\n');

  window.RS = window.RS || {};
  window.RS.RESUME_CSS = css;

  var st = document.createElement('style');
  st.id = 'resume-style';
  st.textContent = css;
  document.head.appendChild(st);
})();
