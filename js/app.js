/* =============================================================
   KeepGoing — 単語帳ビュー
   ・window.WORDS からカードを描画
   ・検索（部分一致・デバウンス）、タブ切替、window.App の公開
   ES Modules は使わない。グローバルには window.App だけを足す。
   ============================================================= */
(function () {
  'use strict';

  var WORDS = [];
  var cardIndex = [];     // { id, el, haystack } の配列
  var ready = false;      // 描画完了フラグ
  var readyQueue = [];    // onReady で積まれたコールバック
  var searchTimer = null;
  var currentQuery = '';
  var playlistIds = null;   // null = すべて表示 / 配列 = その id だけ表示
  var flashTimer = null;

  var els = {};

  /* ---------- 小物 ---------------------------------------------------- */

  // 正規表現のメタ文字を無効化する
  function escapeRe(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // 検索・ハイライト用に正規化（大文字小文字を無視）
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase();
  }

  /* ---------- ハイライト ------------------------------------------------
     text の中の marks（複数可・大小無視）を <mark class="hl"> で包む。
     innerHTML は一切使わず、テキストノードと要素を組み立てて返す。
     ------------------------------------------------------------------- */
  function buildHighlighted(text, marks) {
    var frag = document.createDocumentFragment();
    text = String(text == null ? '' : text);
    if (!marks || !marks.length) {
      frag.appendChild(document.createTextNode(text));
      return frag;
    }

    // 全マークの出現位置を集める
    var ranges = [];
    for (var i = 0; i < marks.length; i++) {
      var m = String(marks[i] == null ? '' : marks[i]);
      if (!m) continue;
      var re = new RegExp(escapeRe(m), 'gi');
      var hit;
      while ((hit = re.exec(text)) !== null) {
        if (hit[0].length === 0) { re.lastIndex++; continue; }
        ranges.push({ start: hit.index, end: hit.index + hit[0].length });
      }
    }
    if (!ranges.length) {
      frag.appendChild(document.createTextNode(text));
      return frag;
    }

    // 位置順に並べて重なりを統合する
    ranges.sort(function (a, b) { return a.start - b.start || b.end - a.end; });
    var merged = [];
    for (var j = 0; j < ranges.length; j++) {
      var last = merged[merged.length - 1];
      if (last && ranges[j].start <= last.end) {
        if (ranges[j].end > last.end) last.end = ranges[j].end;
      } else {
        merged.push({ start: ranges[j].start, end: ranges[j].end });
      }
    }

    // テキストと mark を交互に積む（元の表記はそのまま残す）
    var pos = 0;
    for (var k = 0; k < merged.length; k++) {
      var r = merged[k];
      if (r.start > pos) {
        frag.appendChild(document.createTextNode(text.slice(pos, r.start)));
      }
      var mk = document.createElement('mark');
      mk.className = 'hl';
      mk.textContent = text.slice(r.start, r.end);
      frag.appendChild(mk);
      pos = r.end;
    }
    if (pos < text.length) {
      frag.appendChild(document.createTextNode(text.slice(pos)));
    }
    return frag;
  }

  /* ---------- 描画 ---------------------------------------------------- */

  /* ---------- 自動ハイライト ------------------------------------------
     データにハイライト指定は書かない。ここで機械的に決める。
     -------------------------------------------------------------------- */

  /* Pattern の英文：N / V / S / O / C、Adj / Adv、V-ing、
     それに 期間・場所・金額 のような日本語のプレースホルダ。
     代名詞の I は対象外。 */
  var PH_EN = /\bV-(?:ing|ed)\b|\b[Aa]dj\b|\b[Aa]dv\b|\b(?:N|V|O|S|C)[0-9]?\b|[぀-ヿ一-鿿]+/g;
  /* Pattern の和訳：日本語の中に混ざる S / N / V だけ（日本語自体は塗らない） */
  var PH_JA = /\b[Aa]dj\b|\b[Aa]dv\b|\b(?:N|V|O|S|C)[0-9]?\b/g;

  function buildByRegex(text, re) {
    var frag = document.createDocumentFragment();
    var src = String(text == null ? '' : text);
    var pos = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(src)) !== null) {
      if (m[0] === '') { re.lastIndex++; continue; }
      if (m.index > pos) frag.appendChild(document.createTextNode(src.slice(pos, m.index)));
      var mk = document.createElement('mark');
      mk.className = 'hl';
      mk.textContent = m[0];
      frag.appendChild(mk);
      pos = m.index + m[0].length;
    }
    if (pos < src.length) frag.appendChild(document.createTextNode(src.slice(pos)));
    return frag;
  }

  /* Example の英文：見出し語と、その語尾が変化した形まで
     （run → runs、head → heading、kid → kidding） */
  function buildTerm(text, term) {
    var t = String(term == null ? '' : term).trim();
    if (!t) return document.createTextNode(String(text == null ? '' : text));
    var re;
    try {
      re = new RegExp('\\b' + escapeRe(t).replace(/\s+/g, '\\s+') + '\\w*', 'gi');
    } catch (e) {
      return document.createTextNode(String(text == null ? '' : text));
    }
    return buildByRegex(text, re);
  }

  /* Example の和訳：意味がそのまま出ていれば塗る。
     「おつり、小銭」のように複数あるときは読点で分け、
     「経営する（他動詞）」の品詞表記は外してから探す。 */
  function meaningMarks(meaning) {
    var m = String(meaning == null ? '' : meaning).replace(/（[^）]*）/g, '');
    var parts = m.split(/[、,]/);
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i].trim();
      if (w.length >= 2) out.push(w);   // 1 文字は誤爆しやすいので除く
    }
    return out;
  }

  function fillBlock(card, role, en, ja, enNode, jaNode) {
    var box = card.querySelector('[data-role="' + role + '"]');
    if (!box) return;
    var elEn = box.querySelector('.example__en');
    var elJa = box.querySelector('.example__ja');
    if (elEn) elEn.appendChild(enNode);
    if (elJa) elJa.appendChild(jaNode);
  }

  function buildCard(word, tplCard) {
    var card = tplCard.content.firstElementChild.cloneNode(true);
    card.setAttribute('data-id', String(word.id));

    var no = card.querySelector('.word-no');
    if (no) no.textContent = String(word.id);

    var ipa = card.querySelector('.word-ipa');
    if (ipa) ipa.textContent = word.ipa || '';

    var term = card.querySelector('.word-term');
    if (term) term.textContent = word.term || '';

    var meaning = card.querySelector('.word-meaning');
    if (meaning) meaning.textContent = word.meaning || '';

    // ハイライトはデータに書かず自動で当てる。
    //   Example の英文 … 見出し語がそのまま出ていれば青く
    //   Example の和訳 … 単語の意味がそのまま出ていれば青く
    //   Pattern の英文 … N / V などのプレースホルダを青く

    var ex = word.example || {};
    var pt = word.pattern || {};
    fillBlock(card, 'example', ex.en, ex.ja,
              buildTerm(ex.en, word.term),
              buildHighlighted(ex.ja, meaningMarks(word.meaning)));
    fillBlock(card, 'pattern', pt.en, pt.ja,
              buildByRegex(pt.en, PH_EN),
              buildByRegex(pt.ja, PH_JA));

    // 検索対象（見出し語・意味・発音記号・例文・パターン）
    var parts = [word.term, word.meaning, word.ipa, ex.en, ex.ja, pt.en, pt.ja];

    return { el: card, haystack: norm(parts.join(' \u0001 ')) };
  }

  function render() {
    var tplCard = document.getElementById('tpl-word-card');
    if (!els.list || !tplCard) return;

    // DocumentFragment にまとめて 1 回で挿入する
    var frag = document.createDocumentFragment();
    cardIndex = [];
    for (var i = 0; i < WORDS.length; i++) {
      var w = WORDS[i];
      if (!w || typeof w !== 'object') continue;
      var built = buildCard(w, tplCard);
      frag.appendChild(built.el);
      cardIndex.push({ id: w.id, el: built.el, haystack: built.haystack });
    }
    els.list.textContent = '';
    els.list.appendChild(frag);
  }

  /* ---------- 検索 ---------------------------------------------------- */

  function applyFilter(raw) {
    var q = norm(raw).trim();
    currentQuery = q;
    var shown = 0;

    // プレイリストの id を引きやすいように集合化する
    var inList = null;
    if (playlistIds) {
      inList = {};
      for (var k = 0; k < playlistIds.length; k++) inList[playlistIds[k]] = true;
    }

    for (var i = 0; i < cardIndex.length; i++) {
      var item = cardIndex[i];
      var hit = (!inList || inList[item.id] === true) &&
                (!q || item.haystack.indexOf(q) !== -1);
      if (hit) {
        item.el.hidden = false;
        shown++;
      } else {
        item.el.hidden = true;
      }
    }

    if (els.count) {
      els.count.textContent = (q || playlistIds)
        ? shown + ' / ' + cardIndex.length + '語'
        : cardIndex.length + '語';
    }
    if (els.empty) els.empty.hidden = shown !== 0;
  }

  /* プレイリストによる絞り込み（playlists.js から呼ばれる）
     ids に配列を渡すとその単語だけ、null を渡すとすべて表示する */
  function setPlaylistFilter(ids) {
    playlistIds = (Object.prototype.toString.call(ids) === '[object Array]') ? ids.slice() : null;
    applyFilter(els.search ? els.search.value : '');
  }

  function onSearchInput() {
    var value = els.search ? els.search.value : '';
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      searchTimer = null;
      applyFilter(value);
    }, 120);
  }

  function clearSearch() {
    if (searchTimer) { clearTimeout(searchTimer); searchTimer = null; }
    if (els.search) els.search.value = '';
    applyFilter('');
  }

  /* ---------- ビュー切替（タブ制御は app.js の責務） --------------------- */

  function showView(name) {
    var views = document.querySelectorAll('.view');
    var tabs = document.querySelectorAll('.tab[data-view]');
    var target = 'study';          // ビューは単語帳だけ

    for (var i = 0; i < views.length; i++) {
      var v = views[i];
      var isTarget = v.id === 'view-' + target;
      v.hidden = !isTarget;
      if (isTarget) v.classList.add('is-active');
      else v.classList.remove('is-active');
    }
    for (var j = 0; j < tabs.length; j++) {
      var t = tabs[j];
      var on = t.getAttribute('data-view') === target;
      if (on) t.classList.add('is-active');
      else t.classList.remove('is-active');
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    return target;
  }

  function bindTabs() {
    var tabs = document.querySelectorAll('.tab[data-view]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function (e) {
        showView(e.currentTarget.getAttribute('data-view'));
      });
    }
  }

  /* ---------- スクロール ------------------------------------------------ */

  function findCard(id) {
    var key = String(id);
    for (var i = 0; i < cardIndex.length; i++) {
      if (String(cardIndex[i].id) === key) return cardIndex[i].el;
    }
    return null;
  }

  function scrollToWord(id) {
    showView('study');
    // 絞り込み中は対象が隠れている可能性があるので検索を解除する
    if (currentQuery) clearSearch();

    var card = findCard(id);
    if (!card) return false;

    // プレイリストで絞り込み中に、その外の単語へ飛ぶ場合は「すべて」に戻す
    if (card.hidden) {
      if (window.Playlists && typeof window.Playlists.setActive === 'function') {
        window.Playlists.setActive('all');
      } else {
        setPlaylistFilter(null);
      }
    }

    // sticky なヘッダーに隠れないよう余白を確保する
    var bar = document.getElementById('app-bar');
    var offset = (bar ? bar.offsetHeight : 0) + 12;
    card.style.scrollMarginTop = offset + 'px';

    try {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      card.scrollIntoView();
    }

    // 一瞬ハイライト（1.4 秒）
    if (flashTimer) clearTimeout(flashTimer);
    var prev = document.querySelectorAll('.word-card.is-flash');
    for (var i = 0; i < prev.length; i++) prev[i].classList.remove('is-flash');
    card.classList.add('is-flash');
    flashTimer = setTimeout(function () {
      flashTimer = null;
      card.classList.remove('is-flash');
    }, 1400);

    return true;
  }

  /* ---------- 起動 ------------------------------------------------------ */

  function init() {
    els.list = document.getElementById('word-list');
    els.search = document.getElementById('study-search');
    els.count = document.getElementById('study-count');
    els.empty = document.getElementById('study-empty');

    WORDS = Array.isArray(window.WORDS) ? window.WORDS : [];

    render();
    bindTabs();
    applyFilter('');

    if (els.search) {
      els.search.addEventListener('input', onSearchInput);
      // 検索欄での Esc は入力をクリアする
      els.search.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') clearSearch();
      });
    }

    ready = true;
    var queue = readyQueue;
    readyQueue = [];
    for (var i = 0; i < queue.length; i++) {
      try { queue[i](); } catch (err) { console.error(err); }
    }
  }

  /* ---------- 公開 API -------------------------------------------------- */

  window.App = {
    words: function () {
      return WORDS;
    },
    byId: function (id) {
      var key = String(id);
      for (var i = 0; i < WORDS.length; i++) {
        if (String(WORDS[i].id) === key) return WORDS[i];
      }
      return undefined;
    },
    scrollToWord: scrollToWord,
    showView: showView,
    setPlaylistFilter: setPlaylistFilter,
    cardFor: findCard,
    onReady: function (fn) {
      if (typeof fn !== 'function') return;
      if (ready) fn();
      else readyQueue.push(fn);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
