// Du lieu 24 Unit English Grammar in Use (THCS Edition - 12 Thi + 12 Chuyen de Ngu phap)
var GRAMMAR_UNITS = [
  {
    "id": 1,
    "group": "tenses",
    "level": "6-7",
    "title": "Unit 1: Present Simple (Thì Hiện Tại Đơn)",
    "formula": "(+) S + V(s/es) / am-is-are\n(-) S + don't/doesn't + V-inf / am-is-are + not\n(?) Do/Does + S + V-inf? / Am-Is-Are + S?",
    "usage": "Diễn tả thói quen lặp đi lặp lại, sự thật hiển nhiên, chân lý hoặc lịch trình cố định.",
    "signals": "always, usually, often, sometimes, seldom, rarely, never, every day/week/month, once/twice a week",
    "examples": [
      {
        "en": "She usually goes to school by bicycle at 6:30 a.m.",
        "vi": "Bạn ấy thường đi học bằng xe đạp lúc 6 giờ 30 sáng."
      },
      {
        "en": "The Earth revolves around the Sun.",
        "vi": "Trái Đất quay quanh Mặt Trời."
      }
    ],
    "exercises": [
      {
        "q": "My brother ______ football with his friends every afternoon.",
        "opts": [
          "A. play",
          "B. plays",
          "C. is playing",
          "D. played"
        ],
        "ans": 1,
        "exp": "Chủ ngữ số ít 'My brother' + 'every afternoon' -> chia Hiện tại đơn thêm 's' (plays)."
      },
      {
        "q": "What time ______ the train to Hai Phong leave?",
        "opts": [
          "A. do",
          "B. is",
          "C. does",
          "D. are"
        ],
        "ans": 2,
        "exp": "Chủ ngữ 'the train' số ít, động từ thường 'leave' -> mượn trợ động từ 'does'."
      },
      {
        "q": "Water ______ at 100 degrees Celsius.",
        "opts": [
          "A. boils",
          "B. boil",
          "C. is boiling",
          "D. boiled"
        ],
        "ans": 0,
        "exp": "Sự thật khoa học hiển nhiên -> dùng thì Hiện tại đơn: 'boils'."
      }
    ]
  },
  {
    "id": 2,
    "group": "tenses",
    "level": "6-7",
    "title": "Unit 2: Present Continuous (Thì Hiện Tại Tiếp Diễn)",
    "formula": "(+) S + am / is / are + V-ing\n(-) S + am / is / are + not + V-ing\n(?) Am / Is / Are + S + V-ing?",
    "usage": "Diễn tả hành động đang xảy ra ngay lúc nói, hành động tạm thời hoặc kế hoạch chắc chắn trong tương lai gần.",
    "signals": "now, right now, at the moment, at present, Look!, Listen!, Keep silent!, today, this week",
    "examples": [
      {
        "en": "Listen! Someone is knocking at the front door.",
        "vi": "Nghe kìa! Ai đó đang gõ cửa trước."
      },
      {
        "en": "We are visiting Ha Long Bay this weekend.",
        "vi": "Cuối tuần này chúng tôi sẽ đi thăm Vịnh Hạ Long."
      }
    ],
    "exercises": [
      {
        "q": "Be quiet! The students ______ their English test right now.",
        "opts": [
          "A. take",
          "B. takes",
          "C. are taking",
          "D. took"
        ],
        "ans": 2,
        "exp": "Dấu hiệu 'Be quiet!' và 'right now' -> thì Hiện tại tiếp diễn: 'are taking'."
      },
      {
        "q": "Where is Lan? – She ______ dinner with her mother in the kitchen.",
        "opts": [
          "A. cooks",
          "B. is cooking",
          "C. cooked",
          "D. cook"
        ],
        "ans": 1,
        "exp": "Hành động đang diễn ra tại thời điểm hỏi -> 'is cooking'."
      },
      {
        "q": "Look! It ______ heavily outside. Take an umbrella!",
        "opts": [
          "A. rains",
          "B. rained",
          "C. is raining",
          "D. rain"
        ],
        "ans": 2,
        "exp": "Câu cảm thán 'Look!' báo hiệu hành động đang xảy ra -> 'is raining'."
      }
    ]
  },
  {
    "id": 3,
    "group": "tenses",
    "level": "8-9",
    "title": "Unit 3: Present Perfect (Thì Hiện Tại Hoàn Thành)",
    "formula": "(+) S + have / has + V3/ed\n(-) S + haven't / hasn't + V3/ed\n(?) Have / Has + S + V3/ed?",
    "usage": "Diễn tả hành động bắt đầu trong quá khứ kéo dài đến hiện tại, hành động vừa mới xảy ra hoặc trải nghiệm trong đời.",
    "signals": "just, already, yet, ever, never, recently, lately, since + mốc thời gian, for + khoảng thời gian, so far",
    "examples": [
      {
        "en": "I have lived in this neighbourhood for ten years.",
        "vi": "Tôi đã sống ở khu phố này được mười năm rồi."
      },
      {
        "en": "Have you ever tried snorkeling near a coral reef?",
        "vi": "Bạn đã bao giờ thử lặn ngắm san hô chưa?"
      }
    ],
    "exercises": [
      {
        "q": "We ______ each other since we were in Grade 6.",
        "opts": [
          "A. know",
          "B. knew",
          "C. have known",
          "D. are knowing"
        ],
        "ans": 2,
        "exp": "Dấu hiệu 'since + mốc quá khứ' -> chia thì Hiện tại hoàn thành: 'have known'."
      },
      {
        "q": "She hasn't finished her science project ______.",
        "opts": [
          "A. already",
          "B. just",
          "C. yet",
          "D. ever"
        ],
        "ans": 2,
        "exp": "'yet' (chưa) đứng ở cuối câu phủ định và nghi vấn của thì Hiện tại hoàn thành."
      },
      {
        "q": "This is the most exciting book I ______.",
        "opts": [
          "A. ever read",
          "B. have ever read",
          "C. am reading",
          "D. was reading"
        ],
        "ans": 1,
        "exp": "Cấu trúc so sánh nhất + 'ever' dùng thì Hiện tại hoàn thành: 'have ever read'."
      }
    ]
  },
  {
    "id": 4,
    "group": "tenses",
    "level": "8-9",
    "title": "Unit 4: Present Perfect Continuous (Hiện Tại Hoàn Thành Tiếp Diễn)",
    "formula": "(+) S + have / has + been + V-ing\n(-) S + haven't / hasn't + been + V-ing\n(?) Have / Has + S + been + V-ing?",
    "usage": "Nhấn mạnh tính liên tục của hành động bắt đầu trong quá khứ và vẫn đang tiếp tục ở hiện tại.",
    "signals": "all day, all morning, for hours, since + mốc thời gian, how long",
    "examples": [
      {
        "en": "It has been raining continuously since early this morning.",
        "vi": "Trời đã mưa liên tục từ sáng sớm nay đến giờ."
      },
      {
        "en": "How long have you been learning English?",
        "vi": "Bạn đã học tiếng Anh liên tục được bao lâu rồi?"
      }
    ],
    "exercises": [
      {
        "q": "Nam looks very tired because he ______ for his exam all night.",
        "opts": [
          "A. studies",
          "B. has been studying",
          "C. studied",
          "D. is studying"
        ],
        "ans": 1,
        "exp": "Học liên tục suốt đêm ('all night') để lại kết quả mệt mỏi ở hiện tại -> 'has been studying'."
      },
      {
        "q": "They ______ for the bus for over forty minutes.",
        "opts": [
          "A. have been waiting",
          "B. waited",
          "C. wait",
          "D. are waiting"
        ],
        "ans": 0,
        "exp": "Nhấn mạnh sự chờ đợi kéo dài liên tục ('for over forty minutes') -> 'have been waiting'."
      }
    ]
  },
  {
    "id": 5,
    "group": "tenses",
    "level": "6-7",
    "title": "Unit 5: Past Simple (Thì Quá Khứ Đơn)",
    "formula": "(+) S + V2/ed / was-were\n(-) S + didn't + V-inf / wasn't-weren't\n(?) Did + S + V-inf? / Was-Were + S?",
    "usage": "Diễn tả hành động đã xảy ra và chấm dứt hoàn toàn tại một thời điểm xác định trong quá khứ.",
    "signals": "yesterday, last night/week/month/year, ... ago, in + năm quá khứ (in 2020), when I was a child",
    "examples": [
      {
        "en": "Our class visited the Temple of Literature last Sunday.",
        "vi": "Lớp chúng tôi đã đi thăm Văn Miếu vào Chủ nhật tuần trước."
      },
      {
        "en": "Did you watch the documentary on TV yesterday evening?",
        "vi": "Tối qua bạn có xem bộ phim tài liệu trên ti vi không?"
      }
    ],
    "exercises": [
      {
        "q": "My family ______ to Da Nang for summer vacation two years ago.",
        "opts": [
          "A. go",
          "B. goes",
          "C. went",
          "D. have gone"
        ],
        "ans": 2,
        "exp": "Dấu hiệu 'two years ago' -> dùng Quá khứ đơn 'went'."
      },
      {
        "q": "She ______ at school yesterday because she had a fever.",
        "opts": [
          "A. wasn't",
          "B. weren't",
          "C. didn't",
          "D. isn't"
        ],
        "ans": 0,
        "exp": "Chủ ngữ 'She' số ít ở quá khứ với trạng ngữ chỉ nơi chốn -> 'wasn't'."
      },
      {
        "q": "What ______ you do during the community service day last week?",
        "opts": [
          "A. do",
          "B. did",
          "C. were",
          "D. have"
        ],
        "ans": 1,
        "exp": "Câu hỏi quá khứ đơn với động từ thường 'do' -> mượn trợ động từ 'did'."
      }
    ]
  },
  {
    "id": 6,
    "group": "tenses",
    "level": "8-9",
    "title": "Unit 6: Past Continuous (Thì Quá Khứ Tiếp Diễn)",
    "formula": "(+) S + was / were + V-ing\n(-) S + wasn't / weren't + V-ing\n(?) Was / Were + S + V-ing?",
    "usage": "Diễn tả hành động đang xảy ra tại thời điểm cụ thể trong quá khứ; hoặc hành động đang diễn ra thì hành động khác xen vào.",
    "signals": "at 8 p.m. yesterday, at this time last week, when, while",
    "examples": [
      {
        "en": "I was doing my homework when the earthquake happened.",
        "vi": "Tôi đang làm bài tập về nhà thì trận động đất xảy ra."
      },
      {
        "en": "At 9 o'clock last night, we were watching a football match.",
        "vi": "Vào lúc 9 giờ tối qua, chúng tôi đang xem một trận bóng đá."
      }
    ],
    "exercises": [
      {
        "q": "While my mother ______ dinner, the phone rang.",
        "opts": [
          "A. cooked",
          "B. was cooking",
          "C. is cooking",
          "D. cooks"
        ],
        "ans": 1,
        "exp": "Hành động đang diễn ra ('was cooking') thì hành động ngắn xen vào ('rang')."
      },
      {
        "q": "What ______ you doing at 7 p.m. yesterday?",
        "opts": [
          "A. was",
          "B. did",
          "C. were",
          "D. are"
        ],
        "ans": 2,
        "exp": "Có giờ cụ thể trong quá khứ ('at 7 p.m. yesterday') + chủ ngữ 'you' -> 'were'."
      }
    ]
  },
  {
    "id": 7,
    "group": "tenses",
    "level": "8-9",
    "title": "Unit 7: Past Perfect (Thì Quá Khứ Hoàn Thành)",
    "formula": "(+) S + had + V3/ed\n(-) S + hadn't + V3/ed\n(?) Had + S + V3/ed?",
    "usage": "Diễn tả một hành động đã xảy ra và hoàn thành TRƯỚC một hành động khác hoặc một thời điểm khác trong quá khứ.",
    "signals": "before, after, by the time, when, as soon as, by + mốc thời gian quá khứ",
    "examples": [
      {
        "en": "By the time we arrived at the station, the train had already left.",
        "vi": "Vào lúc chúng tôi tới nhà ga thì đoàn tàu đã rời đi rồi."
      },
      {
        "en": "After she had finished her homework, she went to bed.",
        "vi": "Sau khi bạn ấy làm xong bài tập về nhà, bạn ấy đi ngủ."
      }
    ],
    "exercises": [
      {
        "q": "When I got to the cinema, the film ______ for 15 minutes.",
        "opts": [
          "A. started",
          "B. has started",
          "C. had started",
          "D. was starting"
        ],
        "ans": 2,
        "exp": "Phim bắt đầu trước khi tôi tới -> dùng Quá khứ hoàn thành 'had started'."
      },
      {
        "q": "Before 2010, many villagers ______ a modern computer.",
        "opts": [
          "A. never saw",
          "B. had never seen",
          "C. have never seen",
          "D. never see"
        ],
        "ans": 1,
        "exp": "Dấu hiệu 'Before + năm quá khứ (2010)' -> 'had never seen'."
      }
    ]
  },
  {
    "id": 8,
    "group": "tenses",
    "level": "8-9",
    "title": "Unit 8: Past Perfect Continuous (Quá Khứ Hoàn Thành Tiếp Diễn)",
    "formula": "(+) S + had + been + V-ing\n(-) S + hadn't + been + V-ing\n(?) Had + S + been + V-ing?",
    "usage": "Nhấn mạnh quá trình kéo dài liên tục của một hành động trước khi một hành động quá khứ khác xảy ra.",
    "signals": "for + khoảng thời gian + before/when + quá khứ đơn, until then",
    "examples": [
      {
        "en": "They had been walking for two hours before they found the campsite.",
        "vi": "Họ đã đi bộ liên tục suốt hai tiếng đồng hồ trước khi tìm thấy khu cắm trại."
      }
    ],
    "exercises": [
      {
        "q": "She was out of breath because she ______ for thirty minutes.",
        "opts": [
          "A. ran",
          "B. had been running",
          "C. has run",
          "D. runs"
        ],
        "ans": 1,
        "exp": "Nhấn mạnh quá trình chạy liên tục trước thời điểm quá khứ 'was out of breath' -> 'had been running'."
      }
    ]
  },
  {
    "id": 9,
    "group": "tenses",
    "level": "6-7",
    "title": "Unit 9: Future Simple (Thì Tương Lai Đơn)",
    "formula": "(+) S + will + V-inf\n(-) S + won't (will not) + V-inf\n(?) Will + S + V-inf?",
    "usage": "Diễn tả quyết định nảy sinh ngay lúc nói, lời hứa, lời đề nghị giúp đỡ hoặc dự đoán không có căn cứ rõ ràng.",
    "signals": "tomorrow, next week/month/year, in the future, soon, I think, I hope, perhaps, probably",
    "examples": [
      {
        "en": "I think robots will help us do housework in the future.",
        "vi": "Tôi nghĩ người máy sẽ giúp chúng ta làm việc nhà trong tương lai."
      },
      {
        "en": "Don't worry! I will help you carry those heavy books.",
        "vi": "Đừng lo! Tớ sẽ giúp cậu mang chồng sách nặng đó."
      }
    ],
    "exercises": [
      {
        "q": "I hope our school team ______ the championship next month.",
        "opts": [
          "A. wins",
          "B. won",
          "C. will win",
          "D. is winning"
        ],
        "ans": 2,
        "exp": "'I hope' + 'next month' -> dự đoán tương lai: 'will win'."
      },
      {
        "q": "It's cold in here. – Okay, I ______ the window for you.",
        "opts": [
          "A. close",
          "B. will close",
          "C. closed",
          "D. am closing"
        ],
        "ans": 1,
        "exp": "Quyết định tức thì ngay tại thời điểm nói -> dùng 'will close'."
      }
    ]
  },
  {
    "id": 10,
    "group": "tenses",
    "level": "6-7",
    "title": "Unit 10: Near Future (Tương Lai Gần với Be Going To)",
    "formula": "(+) S + am / is / are + going to + V-inf\n(-) S + am / is / are + not + going to + V-inf\n(?) Am / Is / Are + S + going to + V-inf?",
    "usage": "Diễn tả dự định đã có kế hoạch từ trước hoặc dự đoán có căn cứ, dấu hiệu rõ ràng ở hiện tại.",
    "signals": "Look at those dark clouds!, plan, intend, this weekend, tonight",
    "examples": [
      {
        "en": "Look at those black clouds! It is going to rain soon.",
        "vi": "Nhìn những đám mây đen kìa! Trời sắp mưa rồi."
      },
      {
        "en": "We are going to plant 50 trees in the schoolyard tomorrow.",
        "vi": "Ngày mai chúng tôi dự định trồng 50 cây xanh ở sân trường."
      }
    ],
    "exercises": [
      {
        "q": "Look at the dark clouds in the sky! It ______.",
        "opts": [
          "A. will rain",
          "B. is going to rain",
          "C. rains",
          "D. rained"
        ],
        "ans": 1,
        "exp": "Có bằng chứng rõ ràng ngay trước mắt ('dark clouds') -> dùng 'is going to rain'."
      }
    ]
  },
  {
    "id": 11,
    "group": "tenses",
    "level": "8-9",
    "title": "Unit 11: Future Continuous (Thì Tương Lai Tiếp Diễn)",
    "formula": "(+) S + will + be + V-ing\n(-) S + won't + be + V-ing\n(?) Will + S + be + V-ing?",
    "usage": "Diễn tả một hành động sẽ đang diễn ra tại một thời điểm xác định trong tương lai.",
    "signals": "at this time tomorrow, at 8 a.m. next Monday, when + hiện tại đơn",
    "examples": [
      {
        "en": "At this time tomorrow, we will be flying to Da Nang.",
        "vi": "Vào giờ này ngày mai, chúng tôi sẽ đang bay tới Đà Nẵng."
      }
    ],
    "exercises": [
      {
        "q": "Don't call me at 8 p.m. tonight because I ______ an online class.",
        "opts": [
          "A. attend",
          "B. will attend",
          "C. will be attending",
          "D. attended"
        ],
        "ans": 2,
        "exp": "Hành động sẽ đang diễn ra tại một giờ cụ thể trong tương lai ('at 8 p.m. tonight') -> 'will be attending'."
      }
    ]
  },
  {
    "id": 12,
    "group": "tenses",
    "level": "8-9",
    "title": "Unit 12: Future Perfect (Thì Tương Lai Hoàn Thành)",
    "formula": "(+) S + will + have + V3/ed\n(-) S + won't + have + V3/ed\n(?) Will + S + have + V3/ed?",
    "usage": "Diễn tả một hành động sẽ được hoàn thành TRƯỚC một thời điểm hoặc một hành động khác trong tương lai.",
    "signals": "by + mốc thời gian tương lai (by 2030, by next month), by the time + hiện tại đơn",
    "examples": [
      {
        "en": "By the end of this year, we will have completed all 12 units.",
        "vi": "Trước cuối năm nay, chúng tôi sẽ hoàn thành xong cả 12 bài học."
      }
    ],
    "exercises": [
      {
        "q": "By 2030, scientists ______ many new renewable energy sources.",
        "opts": [
          "A. develop",
          "B. will develop",
          "C. will have developed",
          "D. developed"
        ],
        "ans": 2,
        "exp": "Dấu hiệu 'By + năm tương lai (2030)' -> dùng Tương lai hoàn thành 'will have developed'."
      }
    ]
  },
  {
    "id": 13,
    "group": "grammar",
    "level": "8-9",
    "title": "Unit 13: Passive Voice (Câu Bị Động)",
    "formula": "Chủ động: S + V + O\nBị động: S(O) + be (chia theo thì) + V3/ed + (by O)",
    "usage": "Dùng khi muốn nhấn mạnh đối tượng chịu tác động của hành động hoặc không rõ ai là người thực hiện.",
    "signals": "Chủ ngữ là vật/sự việc không tự thực hiện hành động + by ...",
    "examples": [
      {
        "en": "Traditional pottery is made by skilled artisans in Bat Trang.",
        "vi": "Đồ gốm truyền thống được làm bởi các nghệ nhân tài hoa ở Bát Tràng."
      },
      {
        "en": "The Temple of Literature was built in 1070.",
        "vi": "Văn Miếu được xây dựng vào năm 1070."
      }
    ],
    "exercises": [
      {
        "q": "English ______ as an official language in over 50 countries.",
        "opts": [
          "A. speaks",
          "B. is spoken",
          "C. spoke",
          "D. has spoken"
        ],
        "ans": 1,
        "exp": "Tiếng Anh 'được nói' -> bị động thì Hiện tại đơn: 'is spoken'."
      },
      {
        "q": "A new metro line ______ in our city next year.",
        "opts": [
          "A. will build",
          "B. builds",
          "C. will be built",
          "D. was built"
        ],
        "ans": 2,
        "exp": "Tuyến tàu điện ngầm 'sẽ được xây dựng' vào năm tới -> 'will be built'."
      }
    ]
  },
  {
    "id": 14,
    "group": "grammar",
    "level": "8-9",
    "title": "Unit 14: Conditional Sentences Type 1 & 2 (Câu Điều Kiện Loại 1 & 2)",
    "formula": "Loại 1: If + S + V(s/es), S + will/can/should + V-inf\nLoại 2: If + S + V2/ed (were), S + would/could + V-inf",
    "usage": "Loại 1 diễn tả giả thiết có thể xảy ra. Loại 2 diễn tả giả thiết trái với thực tế ở hiện tại (dùng 'were' cho mọi ngôi).",
    "signals": "If, Unless (= If ... not)",
    "examples": [
      {
        "en": "If we plant more trees, the air will become fresher.",
        "vi": "Nếu chúng ta trồng nhiều cây hơn, không khí sẽ trở nên trong lành hơn."
      },
      {
        "en": "If I were you, I would talk to the school counselor.",
        "vi": "Nếu tôi là bạn, tôi sẽ nói chuyện với cố vấn tâm lý học đường."
      }
    ],
    "exercises": [
      {
        "q": "If she ______ hard, she will pass the entrance exam easily.",
        "opts": [
          "A. study",
          "B. studies",
          "C. studied",
          "D. will study"
        ],
        "ans": 1,
        "exp": "Mệnh đề chính có 'will pass' -> Điều kiện loại 1, mệnh đề If chia 'studies'."
      },
      {
        "q": "If I ______ a bird, I would fly all over the world.",
        "opts": [
          "A. am",
          "B. was",
          "C. were",
          "D. will be"
        ],
        "ans": 2,
        "exp": "Giả thiết không có thật ở hiện tại -> Điều kiện loại 2 dùng 'were'."
      }
    ]
  },
  {
    "id": 15,
    "group": "grammar",
    "level": "8-9",
    "title": "Unit 15: Wish Sentences (Câu Ao Ước ở Hiện Tại)",
    "formula": "S + wish(es) + S + V2/ed (could + V-inf / were)",
    "usage": "Diễn tả mong ước một điều gì đó trái ngược với thực tế đang diễn ra ở hiện tại.",
    "signals": "I wish, She wishes",
    "examples": [
      {
        "en": "I wish I could speak English as fluently as a native speaker.",
        "vi": "Tôi ước gì mình có thể nói tiếng Anh trôi chảy như người bản ngữ."
      },
      {
        "en": "Nam wishes he lived closer to his school.",
        "vi": "Nam ước gì bạn ấy sống gần trường hơn."
      }
    ],
    "exercises": [
      {
        "q": "I wish I ______ enough money to buy a new laptop.",
        "opts": [
          "A. have",
          "B. had",
          "C. will have",
          "D. am having"
        ],
        "ans": 1,
        "exp": "Sau 'wish' ước cho hiện tại phải lùi về Quá khứ đơn -> 'had'."
      },
      {
        "q": "They wish the weather ______ so hot today.",
        "opts": [
          "A. isn't",
          "B. wasn't",
          "C. weren't",
          "D. won't be"
        ],
        "ans": 2,
        "exp": "Câu ước với động từ 'to be' ở hiện tại dùng 'weren't'."
      }
    ]
  },
  {
    "id": 16,
    "group": "grammar",
    "level": "8-9",
    "title": "Unit 16: Relative Clauses (Mệnh Đề Quan Hệ)",
    "formula": "Who (người, S/O) | Whom (người, O) | Which (vật)\nWhose (sở hữu) | Where (nơi chốn) | That (thay cho who/whom/which)",
    "usage": "Dùng để nối hai câu và bổ sung ý nghĩa cho danh từ đứng ngay phía trước.",
    "signals": "Danh từ chỉ người/vật/nơi chốn đứng trước chỗ trống",
    "examples": [
      {
        "en": "The artisan who made this ceramic vase is my grandfather.",
        "vi": "Người nghệ nhân đã làm chiếc bình gốm này là ông nội của tôi."
      },
      {
        "en": "Ha Long Bay, which is in Quang Ninh, is a World Heritage Site.",
        "vi": "Vịnh Hạ Long, nơi nằm ở Quảng Ninh, là một Di sản Thế giới."
      }
    ],
    "exercises": [
      {
        "q": "The girl ______ won the first prize in the English contest is my classmate.",
        "opts": [
          "A. which",
          "B. who",
          "C. whose",
          "D. where"
        ],
        "ans": 1,
        "exp": "Danh từ chỉ người 'The girl' + động từ 'won' -> dùng 'who'."
      },
      {
        "q": "Do you know the village ______ traditional conical hats are made?",
        "opts": [
          "A. which",
          "B. who",
          "C. where",
          "D. whose"
        ],
        "ans": 2,
        "exp": "Chỉ nơi chốn ('the village' = in which) -> dùng 'where'."
      }
    ]
  },
  {
    "id": 17,
    "group": "grammar",
    "level": "8-9",
    "title": "Unit 17: Reported Speech (Câu Tường Thuật)",
    "formula": "S + said (that) / told + O + (that) + S + V(lùi 1 thì)\nnow -> then, today -> that day, tomorrow -> the next day, here -> there",
    "usage": "Thuật lại lời nói của người khác (lùi thì động từ về quá khứ: Hiện tại đơn -> Quá khứ đơn, Will -> Would, Can -> Could).",
    "signals": "said that, told me that, asked if/whether",
    "examples": [
      {
        "en": "She said that she was studying for her final exam then.",
        "vi": "Bạn ấy nói rằng lúc đó bạn ấy đang ôn thi cuối kỳ."
      },
      {
        "en": "The teacher asked me if I liked learning online.",
        "vi": "Cô giáo hỏi tôi rằng tôi có thích học trực tuyến không."
      }
    ],
    "exercises": [
      {
        "q": "Minh said that he ______ to Ho Chi Minh City the following week.",
        "opts": [
          "A. will travel",
          "B. would travel",
          "C. travels",
          "D. is travelling"
        ],
        "ans": 1,
        "exp": "Câu tường thuật lùi thì 'will' -> 'would travel'."
      },
      {
        "q": "Lan asked me where I ______ from.",
        "opts": [
          "A. come",
          "B. came",
          "C. am coming",
          "D. will come"
        ],
        "ans": 1,
        "exp": "Câu hỏi tường thuật có từ để hỏi 'where' + lùi thì 'came'."
      }
    ]
  },
  {
    "id": 18,
    "group": "grammar",
    "level": "6-7",
    "title": "Unit 18: Gerunds & Infinitives (V-ing và To-V)",
    "formula": "enjoy, love, like, fancy, detest, avoid, finish, suggest + V-ing\nwant, decide, plan, hope, promise, agree, refuse + To-V",
    "usage": "Ghi nhớ nhóm động từ theo sau bởi danh động từ (V-ing) và nhóm theo sau bởi động từ nguyên mẫu có 'to' (To-V).",
    "signals": "enjoy, fancy, detest, suggest, decide, plan, want",
    "examples": [
      {
        "en": "Teenagers fancy hanging out with their friends after school.",
        "vi": "Thanh thiếu niên thích đi chơi cùng bạn bè sau giờ học."
      },
      {
        "en": "We decided to organize a charity book fair this month.",
        "vi": "Chúng tôi đã quyết định tổ chức hội sách từ thiện trong tháng này."
      }
    ],
    "exercises": [
      {
        "q": "My grandfather enjoys ______ in the garden every morning.",
        "opts": [
          "A. work",
          "B. to work",
          "C. working",
          "D. worked"
        ],
        "ans": 2,
        "exp": "Sau động từ 'enjoy' luôn cộng với V-ing -> 'working'."
      },
      {
        "q": "She promised ______ me with my English pronunciation.",
        "opts": [
          "A. help",
          "B. to help",
          "C. helping",
          "D. helped"
        ],
        "ans": 1,
        "exp": "Sau động từ 'promise' dùng To-V -> 'to help'."
      }
    ]
  },
  {
    "id": 19,
    "group": "grammar",
    "level": "6-7",
    "title": "Unit 19: Comparatives & Superlatives (So Sánh Hơn & Nhất)",
    "formula": "So sánh hơn: adj/adv-er + than | more + adj/adv + than\nSo sánh nhất: the + adj/adv-est | the most + adj/adv\nSo sánh kép: The + so sánh hơn + S + V, the + so sánh hơn + S + V",
    "usage": "So sánh giữa 2 đối tượng (so sánh hơn), từ 3 đối tượng trở lên (so sánh nhất), và cấu trúc 'càng... càng...'.",
    "signals": "than, the ... in/of, much/far + so sánh hơn",
    "examples": [
      {
        "en": "Life in the countryside is more peaceful than life in the city.",
        "vi": "Cuộc sống ở nông thôn thanh bình hơn cuộc sống ở thành phố."
      },
      {
        "en": "The more crowded the city gets, the worse traffic jams become.",
        "vi": "Thành phố càng đông đúc, tình trạng kẹt xe càng trở nên tệ hơn."
      }
    ],
    "exercises": [
      {
        "q": "Mount Fansipan is ______ mountain in Indochina.",
        "opts": [
          "A. high",
          "B. higher",
          "C. the highest",
          "D. most high"
        ],
        "ans": 2,
        "exp": "So sánh nhất trong phạm vi Đông Dương -> 'the highest'."
      },
      {
        "q": "Farmers work ______ during harvest time than usual.",
        "opts": [
          "A. hard",
          "B. harder",
          "C. hardest",
          "D. more hard"
        ],
        "ans": 1,
        "exp": "Có từ 'than' + trạng từ ngắn 'hard' -> 'harder'."
      }
    ]
  },
  {
    "id": 20,
    "group": "grammar",
    "level": "6-7",
    "title": "Unit 20: Modal Verbs (Động Từ Khuyết Thiếu)",
    "formula": "S + can / could / should / must / have to / may / might + V-inf",
    "usage": "can/could (khả năng), should/shouldn't (lời khuyên), must (bắt buộc), mustn't (cấm đoán), don't have to (không cần thiết).",
    "signals": "Khuyên bảo, nội quy giao thông, khả năng bản thân",
    "examples": [
      {
        "en": "Pedestrians must cross the street at the zebra crossing.",
        "vi": "Người đi bộ bắt buộc phải sang đường tại vạch kẻ dành cho người đi bộ."
      },
      {
        "en": "You shouldn't stay up too late before an exam.",
        "vi": "Bạn không nên thức quá khuya trước kỳ thi."
      }
    ],
    "exercises": [
      {
        "q": "Drivers ______ stop when the traffic light turns red.",
        "opts": [
          "A. must",
          "B. mustn't",
          "C. shouldn't",
          "D. might"
        ],
        "ans": 0,
        "exp": "Quy định bắt buộc của luật giao thông -> dùng 'must'."
      },
      {
        "q": "You ______ bring an umbrella because the weather forecast says it's sunny.",
        "opts": [
          "A. mustn't",
          "B. don't have to",
          "C. can't",
          "D. shouldn't"
        ],
        "ans": 1,
        "exp": "Không cần thiết phải làm gì -> dùng 'don't have to'."
      }
    ]
  },
  {
    "id": 21,
    "group": "grammar",
    "level": "8-9",
    "title": "Unit 21: Tag Questions (Câu Hỏi Đuôi)",
    "formula": "Vế trước khẳng định (+), đuôi phủ định (-)?\nVế trước phủ định (-), đuôi khẳng định (+)?",
    "usage": "Dùng ở cuối câu để xác nhận thông tin (I am -> aren't I?; Let's -> shall we?; Nobody -> ... they?).",
    "signals": "Dấu phẩy và dấu chấm hỏi ở cuối câu",
    "examples": [
      {
        "en": "You have finished your English homework, haven't you?",
        "vi": "Bạn đã làm xong bài tập tiếng Anh rồi phải không?"
      },
      {
        "en": "Let's go to the art gallery this Sunday, shall we?",
        "vi": "Chủ nhật này chúng mình đi phòng tranh nhé?"
      }
    ],
    "exercises": [
      {
        "q": "She speaks English very fluently, ______?",
        "opts": [
          "A. does she",
          "B. doesn't she",
          "C. isn't she",
          "D. hasn't she"
        ],
        "ans": 1,
        "exp": "Vế trước khẳng định Hiện tại đơn động từ thường -> đuôi phủ định 'doesn't she'."
      },
      {
        "q": "Nobody was late for the meeting yesterday, ______?",
        "opts": [
          "A. wasn't he",
          "B. was he",
          "C. were they",
          "D. weren't they"
        ],
        "ans": 2,
        "exp": "'Nobody' mang nghĩa phủ định + đại từ 'they' -> 'were they'."
      }
    ]
  },
  {
    "id": 22,
    "group": "grammar",
    "level": "6-7",
    "title": "Unit 22: Articles a / an / the (Mạo Từ)",
    "formula": "a + phụ âm (phát âm) | an + nguyên âm (u, e, o, a, i phát âm)\nthe + vật duy nhất / đã xác định / so sánh nhất / tên nhạc cụ",
    "usage": "Dùng 'a/an' khi nhắc đến danh từ đếm được số ít lần đầu; dùng 'the' khi đối tượng đã xác định rõ.",
    "signals": "an hour, a uniform, the Sun, play the guitar",
    "examples": [
      {
        "en": "Students in our school wear a uniform on Mondays.",
        "vi": "Học sinh trường chúng tôi mặc đồng phục vào các ngày thứ Hai."
      },
      {
        "en": "My sister can play the piano very well.",
        "vi": "Chị gái tôi có thể chơi đàn dương cầm rất giỏi."
      }
    ],
    "exercises": [
      {
        "q": "It takes me half ______ hour to cycle to school every morning.",
        "opts": [
          "A. a",
          "B. an",
          "C. the",
          "D. no article"
        ],
        "ans": 1,
        "exp": "'hour' có âm 'h' câm, bắt đầu bằng nguyên âm -> 'an hour'."
      },
      {
        "q": "He is ______ most creative student in our class.",
        "opts": [
          "A. a",
          "B. an",
          "C. the",
          "D. no article"
        ],
        "ans": 2,
        "exp": "Trước cấu trúc so sánh nhất luôn dùng mạo từ 'the'."
      }
    ]
  },
  {
    "id": 23,
    "group": "grammar",
    "level": "6-7",
    "title": "Unit 23: Prepositions of Time & Place (Giới Từ in / on / at)",
    "formula": "IN: tháng, năm, mùa, buổi (in May, in 2026, in the morning), nước/thành phố\nON: ngày trong tuần, ngày tháng cụ thể (on Monday, on May 1st)\nAT: giờ cụ thể (at 7 a.m.), at night, at weekend, at home/school",
    "usage": "Phân biệt chính xác bộ ba giới từ in / on / at trong các bài tập trắc nghiệm ngữ pháp THCS.",
    "signals": "Giờ, thứ, ngày tháng, năm, địa điểm cụ thể",
    "examples": [
      {
        "en": "Our English club meets at 2:30 p.m. on Friday afternoons.",
        "vi": "Câu lạc bộ Tiếng Anh họp lúc 2 giờ 30 chiều thứ Sáu."
      },
      {
        "en": "People celebrate Tet in January or February.",
        "vi": "Mọi người đón Tết vào tháng Một hoặc tháng Hai."
      }
    ],
    "exercises": [
      {
        "q": "Vietnamese Teachers' Day is celebrated ______ November 20th.",
        "opts": [
          "A. in",
          "B. on",
          "C. at",
          "D. for"
        ],
        "ans": 1,
        "exp": "Có ngày cụ thể ('November 20th') -> dùng giới từ 'on'."
      },
      {
        "q": "My father usually reads the newspaper ______ the morning.",
        "opts": [
          "A. in",
          "B. on",
          "C. at",
          "D. to"
        ],
        "ans": 0,
        "exp": "Các buổi trong ngày ('the morning') dùng 'in'."
      }
    ]
  },
  {
    "id": 24,
    "group": "grammar",
    "level": "8-9",
    "title": "Unit 24: Conjunctions & Clauses of Concession (Liên Từ & Nhượng Bộ)",
    "formula": "Although / Though / Even though + S + V, S + V\nDespite / In spite of + N / V-ing, S + V\nBecause + S + V = Because of + N / V-ing",
    "usage": "Chuyên đề biến đổi câu kinh điển trong đề kiểm tra học kỳ và đề thi tuyển sinh vào lớp 10.",
    "signals": "although, despite, in spite of, because, because of, however, therefore",
    "examples": [
      {
        "en": "Although the traffic was heavy, we arrived at the airport on time.",
        "vi": "Mặc dù giao thông đông đúc, chúng tôi vẫn đến sân bay đúng giờ."
      },
      {
        "en": "Despite feeling tired, she completed all her assignments before the deadline.",
        "vi": "Mặc dù cảm thấy mệt, bạn ấy vẫn hoàn thành hết bài tập trước hạn chót."
      }
    ],
    "exercises": [
      {
        "q": "______ it rained heavily, they still went on their volunteer trip.",
        "opts": [
          "A. Despite",
          "B. In spite of",
          "C. Although",
          "D. Because of"
        ],
        "ans": 2,
        "exp": "Phía sau là mệnh đề đầy đủ (S + V: 'it rained heavily') -> dùng 'Although'."
      },
      {
        "q": "We stayed at home ______ the bad weather.",
        "opts": [
          "A. because",
          "B. because of",
          "C. although",
          "D. however"
        ],
        "ans": 1,
        "exp": "Phía sau là cụm danh từ ('the bad weather') -> dùng 'because of'."
      }
    ]
  }
];
