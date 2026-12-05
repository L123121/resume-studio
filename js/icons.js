/* 图标资源表（对应 CyC2018 的「独立图标资源」思路）。
 * 运行时用这份内联表，单文件导出 HTML 时也无需外部资源。
 * 同一批 SVG 也放在 assets/icons/ 下，方便单独复用或替换。 */
(function () {
  var s = function (d) {
    return '<svg viewBox="0 0 24 24">' + d + '</svg>';
  };
  window.RS = window.RS || {};
  window.RS.ICONS = {
    briefcase: s('<path d="M4 8h16v12H4z"/><path d="M9 8V6h6v2"/><path d="M4 13h16"/>'),
    code: s('<path d="m9 8-4 4 4 4"/><path d="m15 8 4 4-4 4"/>'),
    cap: s('<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/>'),
    users: s('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.6a3 3 0 0 1 0 5.4"/><path d="M18 14.6c1.9.8 3 2.6 3 5.4"/>'),
    spark: s('<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M6.5 6.5 9 9M15 15l2.5 2.5M17.5 6.5 15 9M9 15l-2.5 2.5"/>'),
    award: s('<circle cx="12" cy="9" r="5"/><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"/>'),
    cert: s('<path d="M5 4h14v12H5z"/><path d="M9 9h6"/><path d="M9 12h4"/>'),
    book: s('<path d="M4 5c3-1.2 6-1.2 8 0 2-1.2 5-1.2 8 0v13c-3-1.2-6-1.2-8 0-2-1.2-5-1.2-8 0z"/><path d="M12 5v13"/>'),
    trophy: s('<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M12 14v3"/><path d="M8 20h8"/><path d="M7 6H4v2a3 3 0 0 0 3 3"/><path d="M17 6h3v2a3 3 0 0 1-3 3"/>'),
    globe: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 3 2.6 15 0 18"/><path d="M12 3c-2.6 3-2.6 15 0 18"/>'),
    link: s('<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>'),
    chat: s('<path d="M4 5h16v11H9l-5 4z"/>'),
    user: s('<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>'),
    heart: s('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>'),
    dot: s('<circle cx="12" cy="12" r="4"/>')
  };
  window.RS.ICON_NAMES = Object.keys(window.RS.ICONS);
})();
