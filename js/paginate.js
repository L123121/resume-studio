/* A4 真实分页（MiniWho 的核心：屏幕上怎么断，PDF 就怎么断）。
 *
 * 三条规则：
 *  1. 整块放不下时，先尝试在条目内部拆要点——能放下几条就留几条，剩下的续到下一页，
 *     并在续块上标「（续）」。这样不会出现"上一页留白、下一页只放一节"。
 *  2. 分不开的块（只有一条要点 / 没有要点）整块挪到下一页，
 *     并把紧邻的分区标题一起带走，避免标题孤立在页尾。
 *  3. 整页只有一个块仍然溢出（单条要点比一整页还长）时记入 issues，
 *     由上层提示并阻止"以为导出成功其实被裁切"。
 */
(function () {
  var RS = (window.RS = window.RS || {});

  function overflow(body) {
    return body.scrollHeight > body.clientHeight + 1;
  }

  function split(block, body) {
    var ul = block.querySelector ? block.querySelector('ul.pts') : null;
    if (!ul || ul.children.length < 2) return null;

    var moved = [];
    while (overflow(body) && ul.children.length > 1) {
      var last = ul.lastElementChild;
      ul.removeChild(last);
      moved.unshift(last);
    }
    // 一条都没拆出来，或头部本身就超页 → 复原，交给整块搬页逻辑
    if (!moved.length || overflow(body)) {
      moved.forEach(function (li) { ul.appendChild(li); });
      return null;
    }

    var cont = block.cloneNode(true);
    var cul = cont.querySelector('ul.pts');
    while (cul.firstChild) cul.removeChild(cul.firstChild);
    moved.forEach(function (li) { cul.appendChild(li); });
    cont.classList.add('is-cont');

    var anchor = cont.querySelector('.role') || cont.querySelector('.proj-tag') ||
                 cont.querySelector('.org') || cont.querySelector('.proj-name');
    if (anchor) {
      var mark = document.createElement('span');
      mark.className = 'cont-mark';
      mark.textContent = '（续）';
      anchor.parentNode.insertBefore(mark, anchor.nextSibling);
    }
    return cont;
  }

  RS.paginate = function (flowEl, pagesEl) {
    var blocks = Array.prototype.slice.call(flowEl.children);
    pagesEl.innerHTML = '';
    var sheets = [];
    var issues = [];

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
    var queue = blocks.slice();
    var needNewPage = false;

    while (queue.length) {
      if (needNewPage) {
        if (body.children.length) body = newSheet();
        needNewPage = false;
      }

      var b = queue.shift();
      body.appendChild(b);
      if (!overflow(body)) continue;

      // 1) 条目内拆要点
      var cont = split(b, body);
      if (cont) {
        needNewPage = true;
        queue.unshift(cont);
        continue;
      }

      // 2) 整块搬到下一页
      body.removeChild(b);
      var head = null;
      var prev = body.lastElementChild;
      if (prev && prev.classList.contains('section-head')) {
        head = prev;
        body.removeChild(prev);
      }
      if (body.children.length > 0) {
        body = newSheet();
        if (head) body.appendChild(head);
      } else if (head) {
        body.appendChild(head);
      }
      body.appendChild(b);

      // 3) 已经是新页仍溢出 → 这块注定被裁切，记问题
      //    （页上可能只有这一块，也可能是「分区标题 + 这一块」）
      if (overflow(body)) {
        var kids = body.children;
        var onlyBlock = kids.length === 1;
        var headPlusBlock = kids.length === 2 && kids[0].classList.contains('section-head');
        if (onlyBlock || headPlusBlock) {
          b.classList.add('over-full');
          issues.push(String(b.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 28));
        }
      }
    }

    var total = sheets.length;
    sheets.forEach(function (s, i) {
      s.querySelector('.pg').textContent = total > 1 ? '第 ' + (i + 1) + ' 页 · 共 ' + total + ' 页' : '';
    });

    return { pages: total, issues: issues };
  };
})();
