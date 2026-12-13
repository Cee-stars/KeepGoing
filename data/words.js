/* =============================================================
   KeepGoing — 単語データ
   1 件の形式（docs/CONTRACT.md と同じ）:

     fine  /ˈfaɪn/  罰金
     Example: I got a parking fine.
     Meaning: 駐車違反の罰金を取られた
     Pattern: I got N.
     Meaning: 〜を取られた。

   青いハイライトはデータに書かない。表示側が自動で当てる。
     Example の英文 … 見出し語がそのまま出ていれば青く
     Example の和訳 … 意味がそのまま出ていれば青く
     Pattern の英文 … N / V / O / S / C などのプレースホルダを青く
   ============================================================= */
window.WORDS = [
  {
    id: 1,
    term: "fine",
    ipa: "/ˈfaɪn/",
    meaning: "罰金",
    example: {
      en: "I got a parking fine.",
      ja: "駐車違反の罰金を取られた"
    },
    pattern: {
      en: "I got N.",
      ja: "〜を取られた。"
    }
  }
];
