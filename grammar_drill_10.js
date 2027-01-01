(function() {
  var POOLS = {
    present: [
      { q: "My father ______ coffee every morning before going to work.", opts: ["A. drink", "B. drinks", "C. is drinking", "D. drank"], ans: 1, exp: "Thói quen hàng ngày ('every morning') với chủ ngữ số ít 'My father' -> chia Hiện tại đơn 'drinks'." },
      { q: "Listen! The birds ______ beautifully in the school garden.", opts: ["A. sing", "B. sings", "C. are singing", "D. sang"], ans: 2, exp: "Dấu hiệu 'Listen!' diễn tả hành động đang xảy ra -> Hiện tại tiếp diễn 'are singing'." },
      { q: "Water ______ at 100 degrees Celsius under normal pressure.", opts: ["A. boil", "B. boils", "C. is boiling", "D. boiled"], ans: 1, exp: "Sự thật hiển nhiên -> chia Hiện tại đơn 'boils'." },
      { q: "Look! Nam and Phong ______ badminton on the playground right now.", opts: ["A. play", "B. plays", "C. are playing", "D. played"], ans: 2, exp: "Dấu hiệu 'Look!' và 'right now' -> Hiện tại tiếp diễn 'are playing'." },
      { q: "How often ______ your sister ______ to the library?", opts: ["A. do / go", "B. does / go", "C. is / going", "D. did / go"], ans: 1, exp: "Câu hỏi tần suất ('How often') với chủ ngữ số ít 'your sister' -> 'does / go'." },
      { q: "The English lesson ______ at 7:30 a.m. every Monday.", opts: ["A. start", "B. starts", "C. is starting", "D. started"], ans: 1, exp: "Lịch trình cố định -> chia Hiện tại đơn 'starts'." },
      { q: "Be quiet! The baby ______ in the next room.", opts: ["A. sleeps", "B. sleep", "C. is sleeping", "D. slept"], ans: 2, exp: "Mệnh lệnh 'Be quiet!' -> hành động đang diễn ra 'is sleeping'." },
      { q: "They ______ television at the moment; they are doing their homework.", opts: ["A. don't watch", "B. doesn't watch", "C. aren't watching", "D. didn't watch"], ans: 2, exp: "Dấu hiệu 'at the moment' -> phủ định Hiện tại tiếp diễn 'aren't watching'." }
    ],
    past: [
      { q: "We ______ Bat Trang pottery village with our class last weekend.", opts: ["A. visit", "B. visited", "C. were visiting", "D. have visited"], ans: 1, exp: "Dấu hiệu 'last weekend' -> chia Quá khứ đơn 'visited'." },
      { q: "While my mother ______ dinner, the phone rang loudly.", opts: ["A. cooks", "B. cooked", "C. was cooking", "D. has cooked"], ans: 2, exp: "Hành động đang diễn ra trong quá khứ ('while') -> Quá khứ tiếp diễn 'was cooking'." },
      { q: "She ______ her homework before she went to bed last night.", opts: ["A. finishes", "B. finished", "C. was finishing", "D. finish"], ans: 1, exp: "Hành động đã kết thúc trong quá khứ ('last night') -> 'finished'." },
      { q: "At 8 p.m. yesterday, my brother ______ an English documentary.", opts: ["A. watched", "B. was watching", "C. watches", "D. is watching"], ans: 1, exp: "Thời điểm xác định trong quá khứ ('At 8 p.m. yesterday') -> Quá khứ tiếp diễn 'was watching'." },
      { q: "______ you ______ to the school music festival two days ago?", opts: ["A. Do / go", "B. Did / go", "C. Were / going", "D. Have / gone"], ans: 1, exp: "Dấu hiệu 'two days ago' -> câu hỏi Quá khứ đơn 'Did / go'." },
      { q: "When the teacher entered the classroom, the students ______ happily.", opts: ["A. talk", "B. talked", "C. were talking", "D. are talking"], ans: 2, exp: "Hành động đang diễn ra ('were talking') thì hành động khác xen vào ('entered')." },
      { q: "He ______ a new bicycle for his birthday last month.", opts: ["A. buys", "B. bought", "C. was buying", "D. buy"], ans: 1, exp: "Động từ bất quy tắc của 'buy' ở Quá khứ đơn là 'bought'." },
      { q: "They ______ at home yesterday afternoon because they went to the zoo.", opts: ["A. wasn't", "B. weren't", "C. didn't", "D. aren't"], ans: 1, exp: "Chủ ngữ số nhiều 'They' ở Quá khứ đơn với 'be' -> 'weren't'." }
    ],
    perfect: [
      { q: "I ______ Ha Long Bay three times with my family.", opts: ["A. visit", "B. visited", "C. have visited", "D. am visiting"], ans: 2, exp: "Trải nghiệm lặp lại nhiều lần ('three times') -> Hiện tại hoàn thành 'have visited'." },
      { q: "Lan ______ English since she was six years old.", opts: ["A. learns", "B. learned", "C. has learned", "D. is learning"], ans: 2, exp: "Dấu hiệu 'since + mốc quá khứ' -> Hiện tại hoàn thành 'has learned'." },
      { q: "______ you ever ______ traditional Vietnamese conical hats?", opts: ["A. Did / make", "B. Have / made", "C. Do / make", "D. Are / making"], ans: 1, exp: "Câu hỏi trải nghiệm với 'ever' -> 'Have / made'." },
      { q: "We ______ in this peaceful village for more than ten years.", opts: ["A. live", "B. lived", "C. have lived", "D. are living"], ans: 2, exp: "Dấu hiệu 'for + khoảng thời gian' -> Hiện tại hoàn thành 'have lived'." },
      { q: "She hasn't finished her science project ______.", opts: ["A. already", "B. just", "C. yet", "D. ever"], ans: 2, exp: "'yet' đứng cuối câu phủ định ở thì Hiện tại hoàn thành." },
      { q: "My brother has ______ returned from his volunteer trip in Cao Bang.", opts: ["A. just", "B. yet", "C. since", "D. for"], ans: 0, exp: "'just' (vừa mới) đứng giữa 'has' và phân từ 2 'returned'." },
      { q: "This is the most interesting book I ______.", opts: ["A. ever read", "B. have ever read", "C. am reading", "D. will read"], ans: 1, exp: "Cấu trúc so sánh nhất + Hiện tại hoàn thành ('have ever read')." },
      { q: "How long ______ Mr. Hung ______ at our secondary school?", opts: ["A. did / teach", "B. has / taught", "C. does / teach", "D. is / teaching"], ans: 1, exp: "Hỏi khoảng thời gian kéo dài đến hiện tại ('How long') -> 'has / taught'." }
    ],
    conditional: [
      { q: "If we ______ more trees, the air in our city will be much fresher.", opts: ["A. plant", "B. planted", "C. will plant", "D. had planted"], ans: 0, exp: "Câu điều kiện loại 1: If + S + V(HTĐ) ('plant'), S + will + V-inf." },
      { q: "Unless you ______ hard, you won't pass the entrance exam to grade 10.", opts: ["A. study", "B. studied", "C. will study", "D. don't study"], ans: 0, exp: "Unless (= If... not) + động từ khẳng định ở Hiện tại đơn ('study')." },
      { q: "If I ______ you, I would make a weekly study schedule.", opts: ["A. am", "B. was", "C. were", "D. will be"], ans: 2, exp: "Câu điều kiện loại 2 giả định không có thật ở hiện tại: 'If I were you'." },
      { q: "What ______ you do if you found a wallet on the street?", opts: ["A. will", "B. would", "C. can", "D. did"], ans: 1, exp: "Điều kiện loại 2 (mệnh đề If chia QKĐ 'found') -> mệnh đề chính dùng 'would'." },
      { q: "If she ______ enough time tomorrow, she will help us decorate the classroom.", opts: ["A. has", "B. have", "C. had", "D. will have"], ans: 0, exp: "Điều kiện loại 1 với chủ ngữ số ít 'she' -> 'has'." },
      { q: "If people ______ plastic bags, ocean pollution would decrease significantly.", opts: ["A. stop using", "B. stopped using", "C. will stop using", "D. stops using"], ans: 1, exp: "Điều kiện loại 2 (mệnh đề chính có 'would decrease') -> mệnh đề If chia QKĐ 'stopped using'." },
      { q: "You will miss the morning bus ______ you hurry up right now.", opts: ["A. if", "B. unless", "C. because", "D. although"], ans: 1, exp: "'unless' = trừ khi / nếu không." },
      { q: "If he ______ taller, he could join the school basketball team.", opts: ["A. is", "B. were", "C. will be", "D. has been"], ans: 1, exp: "Điều kiện loại 2 trái với thực tế hiện tại -> 'were'." }
    ],
    passive: [
      { q: "English ______ as an international language all over the world.", opts: ["A. speaks", "B. is spoken", "C. spoke", "D. was speaking"], ans: 1, exp: "Câu bị động Hiện tại đơn: is/am/are + V3/ed ('is spoken')." },
      { q: "The Temple of Literature ______ in 1070 under King Ly Thanh Tong.", opts: ["A. builds", "B. built", "C. was built", "D. is built"], ans: 2, exp: "Bị động Quá khứ đơn với mốc năm 1070 -> 'was built'." },
      { q: "Millions of plastic bottles ______ every day around the globe.", opts: ["A. throw away", "B. are thrown away", "C. threw away", "D. were throwing"], ans: 1, exp: "Chủ ngữ vật số nhiều + 'every day' -> bị động HTĐ 'are thrown away'." },
      { q: "A new solar power station ______ in our province next year.", opts: ["A. will build", "B. will be built", "C. is built", "D. built"], ans: 1, exp: "Bị động Tương lai đơn ('next year') -> 'will be built'." },
      { q: "These beautiful silk scarves ______ by skilled artisans in Van Phuc village.", opts: ["A. weave", "B. are woven", "C. wove", "D. is woven"], ans: 1, exp: "Chủ ngữ số nhiều 'scarves' -> bị động 'are woven'." },
      { q: "The classroom ______ cleanly by the students every afternoon.", opts: ["A. cleans", "B. is cleaned", "C. cleaned", "D. was cleaning"], ans: 1, exp: "Bị động Hiện tại đơn -> 'is cleaned'." },
      { q: "Old newspapers should ______ to protect forest resources.", opts: ["A. recycle", "B. be recycled", "C. recycled", "D. recycling"], ans: 1, exp: "Bị động với động từ khuyết thiếu: should + be + V3/ed ('be recycled')." },
      { q: "This historic bridge ______ more than one hundred years ago.", opts: ["A. constructed", "B. was constructed", "C. is constructed", "D. constructs"], ans: 1, exp: "Bị động Quá khứ đơn ('ago') -> 'was constructed'." }
    ],
    general: [
      { q: "I don't mind ______ you with your English presentation this afternoon.", opts: ["A. help", "B. to help", "C. helping", "D. helped"], ans: 2, exp: "Cấu trúc: mind + V-ing ('helping')." },
      { q: "The artisan ______ made this lacquer painting won a national prize.", opts: ["A. which", "B. who", "C. whom", "D. whose"], ans: 1, exp: "Đại từ quan hệ thay cho danh từ chỉ người 'The artisan' làm chủ ngữ -> 'who'." },
      { q: "She asked me ______ I liked learning English through songs.", opts: ["A. if", "B. what", "C. who", "D. where"], ans: 0, exp: "Câu tường thuật dạng Yes/No dùng 'if' hoặc 'whether'." },
      { q: "This electronic dictionary is much ______ than the old paper one.", opts: ["A. useful", "B. more useful", "C. most useful", "D. as useful"], ans: 1, exp: "So sánh hơn với tính từ dài 'useful' -> 'more useful than'." },
      { q: "They didn't know ______ to get to the nearest metro station.", opts: ["A. what", "B. how", "C. who", "D. which"], ans: 1, exp: "Wh-word + to V-inf: 'how to get' (cách đi đến)." },
      { q: "______ the weather was rainy, the students still joined the tree-planting event.", opts: ["A. Because", "B. Although", "C. Despite", "D. However"], ans: 1, exp: "'Although + mệnh đề' diễn tả sự tương phản (Mặc dù trời mưa...)." },
      { q: "Remember to ______ the lights and fans before leaving the classroom.", opts: ["A. turn on", "B. turn off", "C. look for", "D. pass down"], ans: 1, exp: "turn off: tắt thiết bị điện." },
      { q: "We are looking forward to ______ our grandparents during the summer holiday.", opts: ["A. visit", "B. visiting", "C. visited", "D. visits"], ans: 1, exp: "Cấu trúc: look forward to + V-ing ('visiting')." },
      { q: "It was ______ an interesting documentary that everyone watched it until the end.", opts: ["A. so", "B. such", "C. too", "D. very"], ans: 1, exp: "Cấu trúc: such + a/an + adj + N + that." },
      { q: "Students should spend at least thirty minutes ______ physical exercise every day.", opts: ["A. do", "B. to do", "C. doing", "D. did"], ans: 2, exp: "spend + thời gian + V-ing ('doing')." }
    ]
  };

  function getPool(title) {
    var s = String(title || '').toLowerCase();
    if (/hiện tại|present/.test(s)) return POOLS.present;
    if (/quá khứ|past/.test(s)) return POOLS.past;
    if (/hoàn thành|perfect/.test(s)) return POOLS.perfect;
    if (/điều kiện|conditional|wish/.test(s)) return POOLS.conditional;
    if (/bị động|passive/.test(s)) return POOLS.passive;
    return POOLS.general;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  window.expandAllGrammarUnits = function(reshuffle) {
    if (typeof GRAMMAR_UNITS === 'undefined' || !Array.isArray(GRAMMAR_UNITS)) return;
    GRAMMAR_UNITS.forEach(function(u) {
      if (!u._origEx) u._origEx = Array.isArray(u.exercises) ? u.exercises.slice() : [];
      var extra = shuffle(getPool(u.title)).concat(shuffle(POOLS.general));
      var seen = {}, merged = u._origEx.slice();
      merged.forEach(function(x) { if (x && x.q) seen[x.q] = true; });
      extra.forEach(function(x) {
        if (merged.length < 10 && x && x.q && !seen[x.q]) {
          seen[x.q] = true;
          merged.push(x);
        }
      });
      if (reshuffle) {
        var head = merged.slice(0, u._origEx.length);
        var tail = shuffle(merged.slice(u._origEx.length));
        merged = head.concat(tail);
      }
      u.exercises = merged;
    });
  };

  window.expandAllGrammarUnits(false);
})();
