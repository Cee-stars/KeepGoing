/* ==========================================================================
   KeepGoing — 今日の利用時間
     ・アプリを開いている間だけ時間を足す
     ・日付が変わったら 0 に戻る（その日の分しか保存しない）
     ・何も操作がないまま放置された分は数えない
   公開するグローバルは window.Usage だけ。保存先は localStorage。
   ========================================================================== */
(function () {
  'use strict';

  var LS_KEY = 'keepgoing.usage.v1';

  var TICK_MS = 5000;        // 5 秒ごとに加算する
  var MAX_STEP_MS = 15000;   // 1 回で足す上限。スリープ復帰などで飛ぶのを防ぐ
  var IDLE_MS = 120000;      // 2 分さわらなければ「見ていない」とみなす

  var state = { d: '', s: 0 };   // d = 日付(YYYY-MM-DD) / s = その日の秒数
  var lastTick = 0;
  var lastActive = 0;
  var timer = null;
  var el = null;

  /* ---------- 日付 ------------------------------------------------------ */

  // 端末のローカル日付。UTC を使うと日本では朝 9 時に切り替わってしまう。
  function today() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  /* ---------- 保存 ------------------------------------------------------ */

  function load() {
    var raw = null;
    try { raw = window.localStorage.getItem(LS_KEY); } catch (e) { raw = null; }
    var o = null;
    if (raw) { try { o = JSON.parse(raw); } catch (e) { o = null; } }

    var t = today();
    if (o && typeof o === 'object' && o.d === t && typeof o.s === 'number' && isFinite(o.s)) {
      state = { d: t, s: Math.max(0, o.s) };
    } else {
      // 日付が違う（＝日をまたいだ）／壊れている → 0 から
      state = { d: t, s: 0 };
    }
  }

  function save() {
    try { window.localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- 表示 ------------------------------------------------------ */

  function label(sec) {
    var min = Math.floor(sec / 60);
    if (min < 60) return min + '分';
    var h = Math.floor(min / 60);
    var m = min % 60;
    return m === 0 ? h + '時間' : h + '時間' + m + '分';
  }

  function paint() {
    if (!el) return;
    el.textContent = '今日 ' + label(state.s);
    el.hidden = false;
    el.setAttribute('title', 'このアプリを今日見ていた時間（日付が変わると 0 に戻ります）');
  }

  /* ---------- 計測 ------------------------------------------------------ */

  function visible() {
    return document.visibilityState !== 'hidden';
  }

  function markActive() {
    lastActive = Date.now();
  }

  function tick() {
    var now = Date.now();
    var step = now - lastTick;
    lastTick = now;

    // 日付が変わったらその場で 0 に戻す（開きっぱなしで日をまたいだ場合）
    var t = today();
    if (t !== state.d) {
      state = { d: t, s: 0 };
      save();
      paint();
      return;
    }

    if (!visible()) return;                       // 裏に回っている
    if (now - lastActive > IDLE_MS) return;       // 放置されている
    if (step <= 0 || step > MAX_STEP_MS) return;  // スリープ復帰などの飛び

    state.s += step / 1000;
    paint();
    save();
  }

  function start() {
    if (timer) return;
    lastTick = Date.now();
    timer = window.setInterval(tick, TICK_MS);
  }

  function stop() {
    if (!timer) return;
    window.clearInterval(timer);
    timer = null;
    save();
  }

  /* ---------- 起動 ------------------------------------------------------ */

  function init() {
    load();

    el = document.getElementById('usage');
    if (!el) {
      // 置き場所が無ければヘッダーに作る
      var bar = document.getElementById('app-bar');
      if (bar) {
        el = document.createElement('span');
        el.className = 'usage';
        el.id = 'usage';
        bar.appendChild(el);
      }
    }

    markActive();
    paint();
    start();

    // 操作があったら「見ている」とみなす
    var evs = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'];
    for (var i = 0; i < evs.length; i++) {
      window.addEventListener(evs[i], markActive, { passive: true });
    }

    document.addEventListener('visibilitychange', function () {
      if (visible()) {
        // 戻ってきた分を一気に足さないよう、計測の起点を引き直す
        lastTick = Date.now();
        markActive();
        load();      // 裏にいる間に日付が変わっていた場合に備える
        paint();
        start();
      } else {
        stop();
      }
    });

    // 閉じる・バックグラウンドへ回るときに取りこぼさない
    window.addEventListener('pagehide', stop);
    window.addEventListener('beforeunload', stop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* ---------- 公開 API --------------------------------------------------- */

  window.Usage = {
    seconds: function () { return Math.floor(state.s); },
    minutes: function () { return Math.floor(state.s / 60); },
    text: function () { return label(state.s); },
    date: function () { return state.d; },
    reset: function () { state = { d: today(), s: 0 }; save(); paint(); }
  };
})();
