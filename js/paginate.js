/* A4 真实分页（MiniWho 的核心：屏幕上怎么断，PDF 就怎么断）。
 * 做法：把内容块先渲染进离屏的同宽容器，再逐块塞进纸张，
 * 一旦溢出就换纸；分区标题若被留在页尾，会跟着第一个条目一起挪走。 */
(function () {
  var RS = (window.RS = window.RS || {});

  function paginate(flowEl, pagesEl) {
    var blocks = Array.prototype.slice.call(flowEl.children);
    pagesEl.innerHTML = '';
    var sheets = [];

    function newSheet() {
      var sheet = document.createElement('div');
      sheet.className = 'sheet';
      var body = document.createElement('div');
      body.className = 'body';
      var pg = document.createElement('div');
      pg.className = 'pg';
      sheet.appendChild(body);
      sheet.appendChild(pg);
      pagesEl.appendChild(sheet);
      sheets.push(sheet);
      return body;
    }

    var body = newSheet();

    blocks.forEach(function (b) {
      body.appendChild(b);
      var overflow = body.scrollHeight > body.clientHeight + 1;
      if (overflow && body.children.length > 1) {
        body.removeChild(b);
        var head = null;
        var prev = body.lastElementChild;
        if (prev && prev.classList.contains('section-head')) {
          head = prev;
          body.removeChild(prev);
        }
        body = newSheet();
        if (head) body.appendChild(head);
        body.appendChild(b);
        if (body.scrollHeight > body.clientHeight + 1) {
          console.warn('[resume-studio] 单个条目高于一页，内容会被裁切：', b.textContent.slice(0, 24));
        }
      }
    });

    var total = sheets.length;
    sheets.forEach(function (s, i) {
      s.querySelector('.pg').textContent = total > 1 ? '第 ' + (i + 1) + ' 页 · 共 ' + total + ' 页' : '';
    });
    return total;
  }

  RS.paginate = paginate;
})();
