/* 撤销 / 重做 + 自动快照
 * - 内存里维护状态栈（Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y）
 * - 隔 15 秒往 localStorage 留一份快照，每份简历保留最近 5 份，误操作可回退
 */
(function () {
  var RS = (window.RS = window.RS || {});
  var MAX_UNDO = 60;
  var MAX_SNAP = 5;
  var SNAP_KEY = 'resume-studio:snapshots';
  var SNAP_GAP = 15000;

  var undoStack = [];
  var redoStack = [];
  var lastKey = '';

  function clone(d) { return JSON.parse(JSON.stringify(d)); }

  function key(d) {
    var c = clone(d);
    delete c.updatedAt;
    delete c.title;
    return JSON.stringify(c);
  }

  function readSnaps() {
    try { return JSON.parse(localStorage.getItem(SNAP_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }

  function writeSnaps(all) {
    try { localStorage.setItem(SNAP_KEY, JSON.stringify(all)); return true; }
    catch (e) { return false; }
  }

  function saveSnapshot(d, force) {
    var all = readSnaps();
    var arr = all[d.id] || [];
    if (!force && arr[0] && Date.now() - arr[0].t < SNAP_GAP) return;
    if (!force && arr[0] && key(arr[0].data) === key(d)) return;
    arr.unshift({ t: Date.now(), data: clone(d) });
    all[d.id] = arr.slice(0, MAX_SNAP);
    if (!writeSnaps(all)) {
      // 存不下就砍掉最旧的再试一次
      all[d.id] = all[d.id].slice(0, 2);
      writeSnaps(all);
    }
  }

  function reset(d) {
    undoStack = [clone(d)];
    redoStack = [];
    lastKey = key(d);
    saveSnapshot(d, true);
  }

  function push(d) {
    var k = key(d);
    if (k === lastKey) return false;
    if (undoStack.length >= MAX_UNDO) undoStack.shift();
    undoStack.push(clone(d));
    lastKey = k;
    redoStack = [];
    saveSnapshot(d);
    return true;
  }

  function undo() {
    if (undoStack.length < 2) return null;
    redoStack.push(undoStack.pop());
    var prev = undoStack[undoStack.length - 1];
    lastKey = key(prev);
    return clone(prev);
  }

  function redo() {
    if (!redoStack.length) return null;
    var next = redoStack.pop();
    undoStack.push(next);
    lastKey = key(next);
    return clone(next);
  }

  function snapshots(id) {
    return (readSnaps()[id] || []).slice();
  }

  function canUndo() { return undoStack.length > 1; }
  function canRedo() { return redoStack.length > 0; }

  RS.history = {
    reset: reset,
    push: push,
    undo: undo,
    redo: redo,
    canUndo: canUndo,
    canRedo: canRedo,
    snapshots: snapshots,
    saveSnapshot: saveSnapshot,
    clone: clone
  };
})();
