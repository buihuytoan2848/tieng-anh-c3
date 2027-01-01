// Du lieu Luyen Nhan Trong Am THCS (8 Quy tac + Tu vung chia am tiet + Trac nghiem)
var STRESS_RULES = [
  {
    "id": 1,
    "title": "Quy tắc 1: Danh từ & Tính từ 2 âm tiết",
    "desc": "Đa số danh từ và tính từ có 2 âm tiết nhận trọng âm ở ÂM TIẾT THỨ 1.",
    "examples": [
      "TEA-cher (n)",
      "STU-dent (n)",
      "HAP-py (adj)",
      "QUI-et (adj)",
      "CON-test (n)"
    ]
  },
  {
    "id": 2,
    "title": "Quy tắc 2: Động từ & Giới từ 2 âm tiết",
    "desc": "Đa số động từ và giới từ có 2 âm tiết nhận trọng âm ở ÂM TIẾT THỨ 2.",
    "examples": [
      "en-JOY (v)",
      "pre-SERVE (v)",
      "col-LECT (v)",
      "be-TWEEN (prep)",
      "a-MONG (prep)"
    ]
  },
  {
    "id": 3,
    "title": "Quy tắc 3: Hậu tố -tion, -sion, -ic, -ical, -ial",
    "desc": "Trọng âm rơi vào ÂM TIẾT ĐỨNG NGAY TRƯỚC các hậu tố này.",
    "examples": [
      "tra-DI-tion",
      "pol-LU-tion",
      "his-TOR-ic",
      "e-co-NOM-ic",
      "in-DUS-tri-al"
    ]
  },
  {
    "id": 4,
    "title": "Quy tắc 4: Hậu tố -ee, -eer, -ese, -ette, -oo, -aire",
    "desc": "Trọng âm rơi vào CHÍNH ÂM TIẾT CHỨA HẬU TỐ đó.",
    "examples": [
      "en-gi-NEER",
      "vol-un-TEER",
      "Vi-et-na-MESE",
      "bam-BOO",
      "ques-tion-NAIRE"
    ]
  },
  {
    "id": 5,
    "title": "Quy tắc 5: Hậu tố -logy, -graphy, -metry, -ity, -cy",
    "desc": "Trọng âm rơi vào ÂM TIẾT THỨ 3 TỪ DƯỚI LÊN (cách hậu tố 1 âm tiết).",
    "examples": [
      "bi-OL-o-gy",
      "ge-OG-ra-phy",
      "com-MU-ni-ty",
      "ac-TIV-i-ty",
      "de-MOC-ra-cy"
    ]
  },
  {
    "id": 6,
    "title": "Quy tắc 6: Tiền tố & Hậu tố không làm đổi trọng âm",
    "desc": "Các tiền tố (un-, im-, dis-, re-) và hậu tố (-ful, -less, -ly, -ment, -ness, -er) thường KHÔNG làm thay đổi trọng âm từ gốc.",
    "examples": [
      "un-HAP-py",
      "im-POR-tant",
      "en-VI-ron-ment",
      "CARE-ful-ly",
      "de-VEL-op-ment"
    ]
  }
];

var STRESS_WORDS = [
  {
    "word": "uniform",
    "syllables": [
      "U",
      "ni",
      "form"
    ],
    "stress": 1,
    "ipa": "/ˈjuːnɪfɔːm/",
    "vi": "đồng phục",
    "level": "6-7",
    "rule": "Danh từ 3 âm tiết, nhấn âm 1"
  },
  {
    "word": "compass",
    "syllables": [
      "COM",
      "pass"
    ],
    "stress": 1,
    "ipa": "/ˈkʌmpəs/",
    "vi": "com-pa",
    "level": "6-7",
    "rule": "Danh từ 2 âm tiết, nhấn âm 1"
  },
  {
    "word": "exciting",
    "syllables": [
      "ex",
      "CI",
      "ting"
    ],
    "stress": 2,
    "ipa": "/ɪkˈsaɪtɪŋ/",
    "vi": "thú vị, hào hứng",
    "level": "6-7",
    "rule": "Tiền tố ex- nhẹ, nhấn âm 2"
  },
  {
    "word": "confident",
    "syllables": [
      "CON",
      "fi",
      "dent"
    ],
    "stress": 1,
    "ipa": "/ˈkɒnfɪdənt/",
    "vi": "tự tin",
    "level": "6-7",
    "rule": "Tính từ 3 âm tiết, nhấn âm 1"
  },
  {
    "word": "creative",
    "syllables": [
      "cre",
      "A",
      "tive"
    ],
    "stress": 2,
    "ipa": "/kriˈeɪtɪv/",
    "vi": "sáng tạo",
    "level": "6-7",
    "rule": "Tính từ đuôi -ative nhấn âm 2"
  },
  {
    "word": "cathedral",
    "syllables": [
      "ca",
      "THE",
      "dral"
    ],
    "stress": 2,
    "ipa": "/kəˈθiːdrəl/",
    "vi": "nhà thờ lớn",
    "level": "6-7",
    "rule": "Âm đầu /ə/ yếu, nhấn âm 2"
  },
  {
    "word": "waterfall",
    "syllables": [
      "WA",
      "ter",
      "fall"
    ],
    "stress": 1,
    "ipa": "/ˈwɔːtəfɔːl/",
    "vi": "thác nước",
    "level": "6-7",
    "rule": "Danh từ ghép nhấn âm 1"
  },
  {
    "word": "decorate",
    "syllables": [
      "DEC",
      "o",
      "rate"
    ],
    "stress": 1,
    "ipa": "/ˈdekəreɪt/",
    "vi": "trang trí",
    "level": "6-7",
    "rule": "Động từ đuôi -ate nhấn âm 3 từ cuối lên (âm 1)"
  },
  {
    "word": "celebrate",
    "syllables": [
      "CEL",
      "e",
      "brate"
    ],
    "stress": 1,
    "ipa": "/ˈselɪbreɪt/",
    "vi": "tổ chức kỷ niệm",
    "level": "6-7",
    "rule": "Động từ đuôi -ate nhấn âm 1"
  },
  {
    "word": "champion",
    "syllables": [
      "CHAM",
      "pi",
      "on"
    ],
    "stress": 1,
    "ipa": "/ˈtʃæmpiən/",
    "vi": "nhà vô địch",
    "level": "6-7",
    "rule": "Danh từ nhấn âm 1"
  },
  {
    "word": "appliance",
    "syllables": [
      "ap",
      "PLI",
      "ance"
    ],
    "stress": 2,
    "ipa": "/əˈplaɪəns/",
    "vi": "thiết bị gia dụng",
    "level": "6-7",
    "rule": "Âm đầu /ə/ nhẹ, nhấn âm 2"
  },
  {
    "word": "gardening",
    "syllables": [
      "GAR",
      "den",
      "ing"
    ],
    "stress": 1,
    "ipa": "/ˈɡɑːdnɪŋ/",
    "vi": "làm vườn",
    "level": "6-7",
    "rule": "Từ gốc GAR-den thêm -ing giữ nguyên âm 1"
  },
  {
    "word": "volunteer",
    "syllables": [
      "vol",
      "un",
      "TEER"
    ],
    "stress": 3,
    "ipa": "/ˌvɒlənˈtɪə/",
    "vi": "tình nguyện viên",
    "level": "6-7",
    "rule": "Hậu tố -eer nhận trọng âm chính (âm 3)"
  },
  {
    "word": "donate",
    "syllables": [
      "do",
      "NATE"
    ],
    "stress": 2,
    "ipa": "/dəʊˈneɪt/",
    "vi": "quyên góp",
    "level": "6-7",
    "rule": "Động từ 2 âm tiết nhấn âm 2"
  },
  {
    "word": "composer",
    "syllables": [
      "com",
      "PO",
      "ser"
    ],
    "stress": 2,
    "ipa": "/kəmˈpəʊzə/",
    "vi": "nhà soạn nhạc",
    "level": "6-7",
    "rule": "Động từ com-POSE thêm -er giữ âm 2"
  },
  {
    "word": "exhibition",
    "syllables": [
      "ex",
      "hi",
      "BI",
      "tion"
    ],
    "stress": 3,
    "ipa": "/ˌeksɪˈbɪʃn/",
    "vi": "cuộc triển lãm",
    "level": "6-7",
    "rule": "Hậu tố -tion nhấn âm ngay trước nó (âm 3)"
  },
  {
    "word": "ingredient",
    "syllables": [
      "in",
      "GRE",
      "di",
      "ent"
    ],
    "stress": 2,
    "ipa": "/ɪnˈɡriːdiənt/",
    "vi": "nguyên liệu",
    "level": "6-7",
    "rule": "Nhấn âm tiết thứ 2"
  },
  {
    "word": "pedestrian",
    "syllables": [
      "pe",
      "DES",
      "tri",
      "an"
    ],
    "stress": 2,
    "ipa": "/pəˈdestriən/",
    "vi": "người đi bộ",
    "level": "6-7",
    "rule": "Âm đầu /pə/ yếu, nhấn âm 2"
  },
  {
    "word": "documentary",
    "syllables": [
      "doc",
      "u",
      "MEN",
      "ta",
      "ry"
    ],
    "stress": 3,
    "ipa": "/ˌdɒkjuˈmentri/",
    "vi": "phim tài liệu",
    "level": "6-7",
    "rule": "Nhấn âm tiết thứ 3"
  },
  {
    "word": "renewable",
    "syllables": [
      "re",
      "NEW",
      "a",
      "ble"
    ],
    "stress": 2,
    "ipa": "/rɪˈnjuːəbl/",
    "vi": "có thể tái tạo",
    "level": "6-7",
    "rule": "Tiền tố re- và hậu tố -able không đổi trọng âm gốc NEW"
  },
  {
    "word": "origami",
    "syllables": [
      "or",
      "i",
      "GA",
      "mi"
    ],
    "stress": 3,
    "ipa": "/ˌɒrɪˈɡɑːmi/",
    "vi": "nghệ thuật gấp giấy",
    "level": "8-9",
    "rule": "Từ mượn tiếng Nhật nhấn âm 3"
  },
  {
    "word": "picturesque",
    "syllables": [
      "pic",
      "tur",
      "ESQUE"
    ],
    "stress": 3,
    "ipa": "/ˌpɪktʃəˈresk/",
    "vi": "đẹp như tranh vẽ",
    "level": "8-9",
    "rule": "Hậu tố -esque nhận trọng âm chính (âm 3)"
  },
  {
    "word": "hospitality",
    "syllables": [
      "hos",
      "pi",
      "TAL",
      "i",
      "ty"
    ],
    "stress": 3,
    "ipa": "/ˌhɒspɪˈtæləti/",
    "vi": "lòng mến khách",
    "level": "8-9",
    "rule": "Hậu tố -ity nhấn âm ngay trước nó (âm 3)"
  },
  {
    "word": "concentrate",
    "syllables": [
      "CON",
      "cen",
      "trate"
    ],
    "stress": 1,
    "ipa": "/ˈkɒnsntreɪt/",
    "vi": "tập trung",
    "level": "8-9",
    "rule": "Động từ 3 âm tiết đuôi -ate nhấn âm 1"
  },
  {
    "word": "minority",
    "syllables": [
      "mi",
      "NOR",
      "i",
      "ty"
    ],
    "stress": 2,
    "ipa": "/maɪˈnɒrəti/",
    "vi": "dân tộc thiểu số",
    "level": "8-9",
    "rule": "Hậu tố -ity nhấn âm ngay trước nó (âm 2)"
  },
  {
    "word": "ceremony",
    "syllables": [
      "CER",
      "e",
      "mo",
      "ny"
    ],
    "stress": 1,
    "ipa": "/ˈserəməni/",
    "vi": "nghi lễ",
    "level": "8-9",
    "rule": "Danh từ 4 âm tiết nhấn âm 1"
  },
  {
    "word": "nomadic",
    "syllables": [
      "no",
      "MAD",
      "ic"
    ],
    "stress": 2,
    "ipa": "/nəʊˈmædɪk/",
    "vi": "thuộc du mục",
    "level": "8-9",
    "rule": "Hậu tố -ic nhấn âm ngay trước nó (âm 2)"
  },
  {
    "word": "ecosystem",
    "syllables": [
      "E",
      "co",
      "sys",
      "tem"
    ],
    "stress": 1,
    "ipa": "/ˈiːkəʊsɪstəm/",
    "vi": "hệ sinh thái",
    "level": "8-9",
    "rule": "Danh từ ghép nhấn âm 1"
  },
  {
    "word": "environment",
    "syllables": [
      "en",
      "VI",
      "ron",
      "ment"
    ],
    "stress": 2,
    "ipa": "/ɪnˈvaɪrənmənt/",
    "vi": "môi trường",
    "level": "8-9",
    "rule": "Hậu tố -ment không đổi trọng âm, nhấn âm 2"
  },
  {
    "word": "evacuate",
    "syllables": [
      "e",
      "VAC",
      "u",
      "ate"
    ],
    "stress": 2,
    "ipa": "/ɪˈvækjueɪt/",
    "vi": "sơ tán",
    "level": "8-9",
    "rule": "Động từ đuôi -ate nhấn âm 3 từ cuối lên (âm 2)"
  },
  {
    "word": "telepathy",
    "syllables": [
      "te",
      "LEP",
      "a",
      "thy"
    ],
    "stress": 2,
    "ipa": "/təˈlepəθi/",
    "vi": "thần giao cách cảm",
    "level": "8-9",
    "rule": "Đuôi -pathy nhấn âm ngay trước nó (âm 2)"
  },
  {
    "word": "technology",
    "syllables": [
      "tech",
      "NOL",
      "o",
      "gy"
    ],
    "stress": 2,
    "ipa": "/tekˈnɒlədʒi/",
    "vi": "công nghệ",
    "level": "8-9",
    "rule": "Hậu tố -logy nhấn âm ngay trước nó (âm 2)"
  },
  {
    "word": "artisan",
    "syllables": [
      "AR",
      "ti",
      "san"
    ],
    "stress": 1,
    "ipa": "/ˈɑːtɪzæn/",
    "vi": "nghệ nhân",
    "level": "8-9",
    "rule": "Danh từ 3 âm tiết nhấn âm 1"
  },
  {
    "word": "preserve",
    "syllables": [
      "pre",
      "SERVE"
    ],
    "stress": 2,
    "ipa": "/prɪˈzɜːv/",
    "vi": "bảo tồn",
    "level": "8-9",
    "rule": "Động từ 2 âm tiết nhấn âm 2"
  },
  {
    "word": "congested",
    "syllables": [
      "con",
      "GES",
      "ted"
    ],
    "stress": 2,
    "ipa": "/kənˈdʒestɪd/",
    "vi": "tắc nghẽn",
    "level": "8-9",
    "rule": "Tiền tố con- nhẹ, nhấn âm 2"
  },
  {
    "word": "counselor",
    "syllables": [
      "COUN",
      "se",
      "lor"
    ],
    "stress": 1,
    "ipa": "/ˈkaʊnsələ/",
    "vi": "cố vấn tâm lý",
    "level": "8-9",
    "rule": "Danh từ 3 âm tiết nhấn âm 1"
  },
  {
    "word": "generation",
    "syllables": [
      "gen",
      "er",
      "A",
      "tion"
    ],
    "stress": 3,
    "ipa": "/ˌdʒenəˈreɪʃn/",
    "vi": "thế hệ",
    "level": "8-9",
    "rule": "Hậu tố -tion nhấn âm ngay trước nó (âm 3)"
  },
  {
    "word": "exhilarating",
    "syllables": [
      "ex",
      "HIL",
      "a",
      "ra",
      "ting"
    ],
    "stress": 2,
    "ipa": "/ɪɡˈzɪləreɪtɪŋ/",
    "vi": "đầy phấn khích",
    "level": "8-9",
    "rule": "Nhấn âm tiết thứ 2"
  },
  {
    "word": "biodiversity",
    "syllables": [
      "bi",
      "o",
      "di",
      "VER",
      "si",
      "ty"
    ],
    "stress": 4,
    "ipa": "/ˌbaɪəʊdaɪˈvɜːsəti/",
    "vi": "đa dạng sinh học",
    "level": "8-9",
    "rule": "Hậu tố -ity nhấn âm ngay trước nó (âm 4)"
  },
  {
    "word": "bilingual",
    "syllables": [
      "bi",
      "LIN",
      "gual"
    ],
    "stress": 2,
    "ipa": "/ˌbaɪˈlɪŋɡwəl/",
    "vi": "song ngữ",
    "level": "8-9",
    "rule": "Tính từ nhấn âm tiết thứ 2"
  }
];

var STRESS_QUIZ = [
  {
    "level": "6-7",
    "opts": [
      "A. uniform",
      "B. compass",
      "C. exciting",
      "D. textbook"
    ],
    "ans": 2,
    "exp": "C. exciting (âm 2); các từ A, B, D đều nhấn âm 1."
  },
  {
    "level": "6-7",
    "opts": [
      "A. confident",
      "B. creative",
      "C. hard-working",
      "D. cathedral"
    ],
    "ans": 0,
    "exp": "A. confident (âm 1); các từ B, C, D nhấn âm 2."
  },
  {
    "level": "6-7",
    "opts": [
      "A. waterfall",
      "B. decorate",
      "C. celebrate",
      "D. appliance"
    ],
    "ans": 3,
    "exp": "D. appliance (âm 2); các từ A, B, C nhấn âm 1."
  },
  {
    "level": "6-7",
    "opts": [
      "A. engineer",
      "B. volunteer",
      "C. Vietnamese",
      "D. gardening"
    ],
    "ans": 3,
    "exp": "D. gardening (âm 1); các từ A, B, C có hậu tố -eer/-ese nhấn âm 3."
  },
  {
    "level": "6-7",
    "opts": [
      "A. donate",
      "B. enjoy",
      "C. collect",
      "D. champion"
    ],
    "ans": 3,
    "exp": "D. champion (âm 1); các động từ A, B, C nhấn âm 2."
  },
  {
    "level": "6-7",
    "opts": [
      "A. composer",
      "B. pedestrian",
      "C. renewable",
      "D. marathon"
    ],
    "ans": 3,
    "exp": "D. marathon (âm 1); các từ A, B, C nhấn âm 2."
  },
  {
    "level": "6-7",
    "opts": [
      "A. exhibition",
      "B. documentary",
      "C. competition",
      "D. ingredient"
    ],
    "ans": 3,
    "exp": "D. ingredient (âm 2); các từ A, B, C nhấn âm 3."
  },
  {
    "level": "6-7",
    "opts": [
      "A. teacher",
      "B. student",
      "C. between",
      "D. happy"
    ],
    "ans": 2,
    "exp": "C. between (giới từ 2 âm tiết nhấn âm 2); A, B, D nhấn âm 1."
  },
  {
    "level": "8-9",
    "opts": [
      "A. artisan",
      "B. counselor",
      "C. preserve",
      "D. heritage"
    ],
    "ans": 2,
    "exp": "C. preserve (động từ 2 âm tiết nhấn âm 2); A, B, D nhấn âm 1."
  },
  {
    "level": "8-9",
    "opts": [
      "A. picturesque",
      "B. origami",
      "C. generation",
      "D. environment"
    ],
    "ans": 3,
    "exp": "D. environment (âm 2); các từ A, B, C đều nhấn âm 3."
  },
  {
    "level": "8-9",
    "opts": [
      "A. hospitality",
      "B. technology",
      "C. minority",
      "D. telepathy"
    ],
    "ans": 0,
    "exp": "A. hospitality (âm 3); các từ B, C, D đều nhấn âm 2."
  },
  {
    "level": "8-9",
    "opts": [
      "A. ecosystem",
      "B. ceremony",
      "C. concentrate",
      "D. nomadic"
    ],
    "ans": 3,
    "exp": "D. nomadic (đuôi -ic nhấn âm 2); các từ A, B, C nhấn âm 1."
  },
  {
    "level": "8-9",
    "opts": [
      "A. congested",
      "B. bilingual",
      "C. evacuate",
      "D. handicraft"
    ],
    "ans": 3,
    "exp": "D. handicraft (âm 1); các từ A, B, C nhấn âm 2."
  },
  {
    "level": "8-9",
    "opts": [
      "A. pollution",
      "B. tradition",
      "C. historic",
      "D. architect"
    ],
    "ans": 3,
    "exp": "D. architect (âm 1); các từ A, B, C có đuôi -tion/-ic nhấn âm 2."
  },
  {
    "level": "8-9",
    "opts": [
      "A. biology",
      "B. geography",
      "C. community",
      "D. bamboo"
    ],
    "ans": 3,
    "exp": "D. bamboo (đuôi -oo nhấn âm 2); các từ A, B, C nhấn âm 2/3 nhưng khác vị trí (bi-OL-o-gy âm 2, bam-BOO âm cuối)."
  },
  {
    "level": "8-9",
    "opts": [
      "A. exhilarating",
      "B. biodiversity",
      "C. communication",
      "D. qualification"
    ],
    "ans": 0,
    "exp": "A. exhilarating (âm 2); B nhấn âm 4, C và D nhấn âm 4."
  }
];
