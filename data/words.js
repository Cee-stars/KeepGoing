/* =============================================================
   KeepGoing — 単語データ
   1 件の形式（docs/CONTRACT.md と同じ）:

     fine  /ˈfaɪn/  罰金
     Example: I got a parking fine.
     Meaning: 駐車違反の罰金を取られた。
     Pattern: I got N.
     Meaning: Nを取られた。

   青いハイライトはデータに書かない。表示側が自動で当てる。
   ============================================================= */
window.WORDS = [
  {
    id: 1,
    term: "run",
    ipa: "/rʌn/",
    meaning: "経営する（他動詞）",
    example: {
      en: "He runs a café.",
      ja: "彼はカフェを経営している。"
    },
    pattern: {
      en: "S runs N.",
      ja: "SはNを経営している。"
    }
  },
  {
    id: 2,
    term: "park",
    ipa: "/pɑːrk/",
    meaning: "駐車する（他動詞・自動詞）",
    example: {
      en: "Where can I park?",
      ja: "どこに停められる？"
    },
    pattern: {
      en: "Where can I V?",
      ja: "どこで〜できる？"
    }
  },
  {
    id: 3,
    term: "miss",
    ipa: "/mɪs/",
    meaning: "いなくて寂しく思う（他動詞）",
    example: {
      en: "I miss you.",
      ja: "会いたいよ。"
    },
    pattern: {
      en: "I miss N.",
      ja: "Nがいなくて寂しい。"
    }
  },
  {
    id: 4,
    term: "matter",
    ipa: "/ˈmætər/",
    meaning: "重要である（自動詞）",
    example: {
      en: "It doesn’t matter what you wear.",
      ja: "何を着ても関係ないよ。"
    },
    pattern: {
      en: "It doesn’t matter what S V.",
      ja: "Sが何をVしても関係ない。"
    }
  },
  {
    id: 5,
    term: "last",
    ipa: "/læst/",
    meaning: "長持ちする、続く（自動詞）",
    example: {
      en: "The battery lasts two days.",
      ja: "バッテリーは2日もつ。"
    },
    pattern: {
      en: "S lasts 期間.",
      ja: "Sは〜の間もつ。"
    }
  },
  {
    id: 6,
    term: "stand",
    ipa: "/stænd/",
    meaning: "我慢する（他動詞）",
    example: {
      en: "I can’t stand him.",
      ja: "あいつには耐えられない。"
    },
    pattern: {
      en: "I can’t stand N.",
      ja: "Nには耐えられない。"
    }
  },
  {
    id: 7,
    term: "face",
    ipa: "/feɪs/",
    meaning: "直面する、向き合う（他動詞）",
    example: {
      en: "You have to face it.",
      ja: "それと向き合わないと。"
    },
    pattern: {
      en: "You have to face N.",
      ja: "Nと向き合わないといけない。"
    }
  },
  {
    id: 8,
    term: "handle",
    ipa: "/ˈhændl/",
    meaning: "対処する（他動詞）",
    example: {
      en: "I can handle it.",
      ja: "自分でなんとかできる。"
    },
    pattern: {
      en: "I can handle N.",
      ja: "Nはなんとかできる。"
    }
  },
  {
    id: 9,
    term: "cover",
    ipa: "/ˈkʌvər/",
    meaning: "奢る、代わりに払う（他動詞）",
    example: {
      en: "I’ll cover lunch.",
      ja: "ランチは奢るよ。"
    },
    pattern: {
      en: "I’ll cover N.",
      ja: "Nは私が払うよ。"
    }
  },
  {
    id: 10,
    term: "head",
    ipa: "/hed/",
    meaning: "向かう（自動詞）",
    example: {
      en: "I’m heading home.",
      ja: "今から帰る。"
    },
    pattern: {
      en: "I’m heading to 場所.",
      ja: "〜に向かっている。"
    }
  },
  {
    id: 11,
    term: "kid",
    ipa: "/kɪd/",
    meaning: "冗談を言う（自動詞・他動詞）",
    example: {
      en: "I was just kidding about the trip.",
      ja: "旅行の話は冗談だったんだよ。"
    },
    pattern: {
      en: "I was just kidding about N.",
      ja: "Nは冗談だったんだよ。"
    }
  },
  {
    id: 12,
    term: "figure",
    ipa: "/ˈfɪɡjər/",
    meaning: "思う、考える（他動詞）",
    example: {
      en: "I figured you’d be late.",
      ja: "遅れると思ってた。"
    },
    pattern: {
      en: "I figured (that) S V.",
      ja: "SがVすると思ってた。"
    }
  },
  {
    id: 13,
    term: "save",
    ipa: "/seɪv/",
    meaning: "取っておく（他動詞）",
    example: {
      en: "Save me a seat.",
      ja: "席取っといて。"
    },
    pattern: {
      en: "Save me N.",
      ja: "Nを取っておいて。"
    }
  },
  {
    id: 14,
    term: "fire",
    ipa: "/faɪər/",
    meaning: "クビにする（他動詞）",
    example: {
      en: "He got fired from his job.",
      ja: "彼は仕事をクビになった。"
    },
    pattern: {
      en: "S got fired from N.",
      ja: "SはNをクビになった。"
    }
  },
  {
    id: 15,
    term: "hand",
    ipa: "/hænd/",
    meaning: "手渡す（他動詞）",
    example: {
      en: "Can you hand me that?",
      ja: "それ取ってくれる？"
    },
    pattern: {
      en: "Can you hand me N?",
      ja: "Nを取ってくれる？"
    }
  },
  {
    id: 16,
    term: "fine",
    ipa: "/faɪn/",
    meaning: "罰金（名詞）",
    example: {
      en: "I got a parking fine.",
      ja: "駐車違反の罰金を取られた。"
    },
    pattern: {
      en: "I got N.",
      ja: "Nを取られた。"
    }
  },
  {
    id: 17,
    term: "change",
    ipa: "/tʃeɪndʒ/",
    meaning: "おつり、小銭（名詞）",
    example: {
      en: "Do you have change for 1,000 yen?",
      ja: "千円崩せる？"
    },
    pattern: {
      en: "Do you have change for 金額?",
      ja: "〜を崩せる？"
    }
  },
  {
    id: 18,
    term: "check",
    ipa: "/tʃek/",
    meaning: "お会計（名詞）",
    example: {
      en: "Could we get the check, please?",
      ja: "お会計お願いできますか？"
    },
    pattern: {
      en: "Could we get N, please?",
      ja: "Nをお願いできますか？"
    }
  },
  {
    id: 19,
    term: "bill",
    ipa: "/bɪl/",
    meaning: "お札（名詞）",
    example: {
      en: "I only have a 10,000-yen bill.",
      ja: "1万円札しか持ってない。"
    },
    pattern: {
      en: "I only have N.",
      ja: "Nしか持っていない。"
    }
  },
  {
    id: 20,
    term: "kind",
    ipa: "/kaɪnd/",
    meaning: "種類（名詞）",
    example: {
      en: "What kind of music do you like?",
      ja: "どんな音楽が好き？"
    },
    pattern: {
      en: "What kind of N do you like?",
      ja: "どんなNが好き？"
    }
  },
  {
    id: 21,
    term: "company",
    ipa: "/ˈkʌmpəni/",
    meaning: "一緒にいること（名詞）",
    example: {
      en: "I enjoyed your company.",
      ja: "一緒にいて楽しかった。"
    },
    pattern: {
      en: "I enjoyed N.",
      ja: "Nを楽しんだ。"
    }
  },
  {
    id: 22,
    term: "treat",
    ipa: "/triːt/",
    meaning: "奢り、ごちそう（名詞）",
    example: {
      en: "Dinner is my treat.",
      ja: "夕食は私の奢りね。"
    },
    pattern: {
      en: "N is my treat.",
      ja: "Nは私の奢り。"
    }
  },
  {
    id: 23,
    term: "room",
    ipa: "/ruːm/",
    meaning: "余地、スペース（名詞）",
    example: {
      en: "I have no room for dessert.",
      ja: "デザートが入る余地がない。"
    },
    pattern: {
      en: "I have no room for N.",
      ja: "Nの入る余地がない。"
    }
  },
  {
    id: 24,
    term: "tip",
    ipa: "/tɪp/",
    meaning: "コツ、アドバイス（名詞）",
    example: {
      en: "Any tips for learning English?",
      ja: "英語学習のコツある？"
    },
    pattern: {
      en: "Any tips for V-ing?",
      ja: "〜するコツある？"
    }
  },
  {
    id: 25,
    term: "second",
    ipa: "/ˈsekənd/",
    meaning: "秒、ちょっとの間（名詞）",
    example: {
      en: "Give me a second to check.",
      ja: "ちょっと確認するから待って。"
    },
    pattern: {
      en: "Give me a second to V.",
      ja: "〜するからちょっと待って。"
    }
  },
  {
    id: 26,
    term: "mean",
    ipa: "/miːn/",
    meaning: "意地悪な（形容詞）",
    example: {
      en: "It’s mean to laugh at him.",
      ja: "彼を笑うのは意地悪だよ。"
    },
    pattern: {
      en: "It’s mean to V.",
      ja: "〜するのは意地悪だ。"
    }
  },
  {
    id: 27,
    term: "present",
    ipa: "/ˈpreznt/",
    meaning: "出席している（形容詞）",
    example: {
      en: "Everyone was present at the meeting.",
      ja: "全員が会議に出席していた。"
    },
    pattern: {
      en: "S is present at N.",
      ja: "SはNに出席している。"
    }
  },
  {
    id: 28,
    term: "pretty",
    ipa: "/ˈprɪti/",
    meaning: "かなり（副詞）",
    example: {
      en: "It’s pretty good.",
      ja: "かなりいいね。"
    },
    pattern: {
      en: "It’s pretty adj.",
      ja: "かなり〜だ。"
    }
  },
  {
    id: 29,
    term: "sharp",
    ipa: "/ʃɑːrp/",
    meaning: "（時間）ちょうど（副詞）",
    example: {
      en: "Let’s meet at 3 sharp.",
      ja: "3時ちょうどに会おう。"
    },
    pattern: {
      en: "Let’s meet at 時刻 sharp.",
      ja: "〜時ちょうどに会おう。"
    }
  },
  {
    id: 30,
    term: "game",
    ipa: "/ɡeɪm/",
    meaning: "乗り気で（形容詞）",
    example: {
      en: "I’m game for karaoke.",
      ja: "カラオケ、乗った。"
    },
    pattern: {
      en: "I’m game for N.",
      ja: "Nに乗った、Nやる気ある。"
    }
  }
];
