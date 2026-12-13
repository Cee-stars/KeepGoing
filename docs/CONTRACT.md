# KeepGoing 単語帳アプリ — 実装契約

ビルド不要の静的サイト（HTML + CSS + 素の JS）。`index.html` をそのまま開いても動くこと。
**ES Modules は使わない**（file:// で壊れるため）。各スクリプトはグローバルに 1 つだけ公開する。

## ファイル所有権（他人のファイルは絶対に編集しない）

| ファイル | 所有者 |
|---|---|
| `index.html`, `css/tokens.css`, `docs/CONTRACT.md`, `manifest.webmanifest` | リード |
| `css/styles.css` | A：デザイナー |
| `data/words.js`, `js/app.js` | B：プログラマー（単語帳） |
| `css/playlists.css`, `js/playlists.js` | B：プログラマー（プレイリスト） |
| `js/usage.js` | B：プログラマー（利用時間） |

## 色・形

`css/tokens.css` の CSS 変数のみを使う。色を直書きしない。

## データ形式 — `data/words.js`

1 件はこの形で書く。

```
fine  /ˈfaɪn/  罰金
Example: I got a parking fine.
Meaning: 駐車違反の罰金を取られた
Pattern: I got N.
Meaning: 〜を取られた。
```

データとしてはこうなる。

```js
window.WORDS = [
  {
    id: 1,                                   // 1 始まりの連番。表示される番号
    term: "fine",                            // 見出し語
    ipa: "/ˈfaɪn/",                          // 発音記号（IPA、第一強勢 ˈ を必ず入れる）
    meaning: "罰金",                          // 単語の意味
    example: {
      en: "I got a parking fine.",           // Example
      ja: "駐車違反の罰金を取られた"            // その Meaning
    },
    pattern: {
      en: "I got N.",                        // Pattern（N / V / O / S / C を使う）
      ja: "〜を取られた。"                     // その Meaning
    }
  }
];
```

- `example` と `pattern` は**どちらも必須**。それぞれ `en` と `ja` を持つ。
- **ハイライト用のフィールドは書かない。** 表示側が自動で当てる。
  - Example の英文 … `term` がそのまま出ていれば青く
  - Example の和訳 … `meaning` がそのまま出ていれば青く
  - Pattern の英文 … `N` `V` `O` `S` `C` `Adj` `Adv`（末尾に数字可）を青く。`I` は対象外
- 旧形式の `examples`（配列）は使わない。残っていると `node tools/check.js` が落ちる。

## `js/app.js` が公開する API

```js
window.App = {
  words(),                 // => window.WORDS（配列そのもの）
  byId(id),                // => word | undefined
  scrollToWord(id),        // その単語までスクロール＋一瞬ハイライト
  showView("study"),       // ビュー切替（単語帳のみ）
  onReady(fn)              // DOM 構築後に fn() を呼ぶ
};
```

`App.showView()` は `.view` の `hidden` 属性と `.is-active` クラスを切り替える。

## マークアップ契約

`index.html` の `<template id="tpl-word-card">` と `<template id="tpl-example">` が唯一の正。
app.js はこれを `cloneNode(true)` して、以下のクラスに値を入れる：

- `.word-card[data-id]` — カード本体
- `.word-no` — 番号（白文字・丸いグレー背景）
- `.word-ipa` / `.word-term` / `.word-meaning`
- `.example-list` に `.example` を追加、`.example__en` / `.example__ja`
- ハイライトは `<mark class="hl">…</mark>` で包む

デザイナーはこのクラス名だけを前提にする。**新しい要素が必要なら必ずリードに言う**（勝手に
index.html を書き換えない）。

## 写真の再現ポイント（デザイナー向け）

1. カード上部：左端に細い縦のグレーの線（`.word-card__rail`）→ グレーの角丸四角アイコン
   （中にオレンジの山型カーブ）→ **その右に白文字＋丸いグレー背景の番号** → その右にテキスト群。
2. テキスト群は上から **発音記号（小・黒）**、**見出し語（特大・青・太字・イタリック）**、
   **日本語訳（大・黒・太字）**。
3. その下に `↓` の丸いグレーアイコン ＋ `example` のグレー文字 ＋ 右へ伸びる細い横罫線。
4. 例文カード：角丸・**薄い青の枠線**・ほぼ白の背景。中は英文（太字・黒、対象語だけ青）、
   **点線の区切り**、和訳（黒、対象語だけ青）。
5. 2 語目以降は同じカードが**下に続く**（縦スクロールの 1 カラム）。

## 動作確認

`node tools/check.js`（リードが用意）と、Playwright でのスクリーンショットで確認する。

## `js/usage.js`（今日の利用時間）

- 画面を開いている間だけ秒数を足し、ヘッダー右の `#usage` に `今日 N分` と出す。
- 保存は `localStorage` の `keepgoing.usage.v1` に `{ d: "YYYY-MM-DD", s: 秒数 }` の 1 件だけ。
  日付が今日と違えば 0 から始めるので、日付が変わると自動でリセットされる。
- 端末のローカル日付を使う（UTC だと日本では朝 9 時に日が変わってしまう）。
- 裏に回っている間（`visibilitychange`）と、2 分間まったく操作が無いときは数えない。
- 公開 API … `Usage.seconds()` / `Usage.minutes()` / `Usage.text()` / `Usage.date()` / `Usage.reset()`
