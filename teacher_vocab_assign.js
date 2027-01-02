// ============================================================================
// TEACHER VOCABULARY ASSIGNMENT & 5-PART STUDENT ROOM (v90)
// - Clean 2 Independent Sub-Tabs (2A: Unit SGK | 2B: Pure English Custom Input)
// - Embedded Textbook Examples (Layer 1) + 3-Layer Moderated API Engine (Layer 2)
// - School Safety Filter + POS Priority + POS-Matched Natural Fallbacks
// - Focus Mode + Strict Latin Scramble + Locked Replay Button + Inflected Check
// - Full 5-Part Detailed A4 PDF Report (Thang 10 + XP + Smart Multi-Page)
// ============================================================================
(function() {
  var POS_LABELS = {
    'n': 'Danh từ (n.)',
    'v': 'Động từ (v.)',
    'adj': 'Tính từ (adj.)',
    'adv': 'Trạng từ (adv.)',
    'phr': 'Cụm từ (phr.)',
    'phr.v': 'Cụm động từ (phr.v.)',
    'prep': 'Giới từ (prep.)',
    'conj': 'Liên từ (conj.)',
    'n.phr': 'Cụm danh từ (n.phr.)',
    'v.phr': 'Cụm động từ (v.phr.)',
    'idiom': 'Thành ngữ (idiom)'
  };

  // Rich built-in offline dictionary with real natural context sentences
  var BUILTIN_DICT = {
    'trend': { pos: 'n', ipa: '/trend/', vi: 'xu hướng', ex: 'Short video lessons are a growing trend in modern education.' },
    'accessory': { pos: 'n', ipa: '/əkˈsesəri/', vi: 'phụ kiện', ex: 'A stylish watch is her favourite daily accessory.' },
    'software engineer': { pos: 'n', ipa: '/ˈsɒftweər ˌendʒɪˈnɪər/', vi: 'kỹ sư phần mềm', ex: 'My older brother works as a software engineer at a tech company.' },
    'fashion designer': { pos: 'n', ipa: '/ˈfæʃn dɪˈzaɪnər/', vi: 'nhà thiết kế thời trang', ex: 'She dreams of becoming a famous fashion designer in Paris.' },
    'destroy': { pos: 'v', ipa: '/dɪˈstrɔɪ/', vi: 'phá hủy, tàn phá', ex: 'Strong storms can destroy old houses near the coast.' },
    'artisan': { pos: 'n', ipa: '/ˌɑːtɪˈzæn/', vi: 'nghệ nhân', ex: 'The skilled artisan spends hours shaping every clay vase.' },
    'community helper': { pos: 'n', ipa: '/kəˈmjuːnəti ˈhelpər/', vi: 'người giúp đỡ cộng đồng', ex: 'Firefighters and nurses are brave community helpers.' },
    'heritage': { pos: 'n', ipa: '/ˈherɪtɪdʒ/', vi: 'di sản', ex: 'Ha Long Bay is a famous world natural heritage site.' },
    'preserve': { pos: 'v', ipa: '/prɪˈzɜːv/', vi: 'bảo tồn, giữ gìn', ex: 'We must preserve traditional crafts for future generations.' },
    'pottery': { pos: 'n', ipa: '/ˈpɒtəri/', vi: 'đồ gốm', ex: 'Bat Trang village is well known for handmade pottery.' },
    'volunteer': { pos: 'n', ipa: '/ˌvɒlənˈtɪər/', vi: 'tình nguyện viên', ex: 'Each volunteer planted five young trees in the park.' },
    'environment': { pos: 'n', ipa: '/ɪnˈvaɪrənmənt/', vi: 'môi trường', ex: 'Recycling plastic helps keep the environment clean.' },
    'pollution': { pos: 'n', ipa: '/pəˈluːʃn/', vi: 'sự ô nhiễm', ex: 'Air pollution is a serious problem in crowded cities.' },
    'sustainable': { pos: 'adj', ipa: '/səˈsteɪnəbl/', vi: 'bền vững', ex: 'Solar panels provide a clean and sustainable source of energy.' },
    'scholarship': { pos: 'n', ipa: '/ˈskɒləʃɪp/', vi: 'học bổng', ex: 'Minh won a full scholarship to study abroad.' },
    'fluent': { pos: 'adj', ipa: '/ˈfluːənt/', vi: 'trôi chảy, lưu loát', ex: 'Practising every day helps you become fluent in English.' },
    'confidence': { pos: 'n', ipa: '/ˈkɒnfɪdəns/', vi: 'sự tự tin', ex: 'Speaking in front of class builds strong confidence.' },
    'technology': { pos: 'n', ipa: '/tekˈnɒlədʒi/', vi: 'công nghệ', ex: 'Modern technology makes online learning much easier.' },
    'innovation': { pos: 'n', ipa: '/ˌɪnəˈveɪʃn/', vi: 'sự đổi mới, sáng tạo', ex: 'Innovation helps young students solve real-life problems.' },
    'opportunity': { pos: 'n', ipa: '/ˌɒpəˈtjuːnəti/', vi: 'cơ hội', ex: 'The summer camp gave us a great opportunity to make friends.' },
    'responsibility': { pos: 'n', ipa: '/rɪˌspɒnsəˈbɪləti/', vi: 'trách nhiệm', ex: 'Protecting wildlife is everyone\'s shared responsibility.' },
    'communication': { pos: 'n', ipa: '/kəˌmjuːnɪˈkeɪʃn/', vi: 'sự giao tiếp', ex: 'Clear communication makes teamwork much more effective.' },
    'recycle': { pos: 'v', ipa: '/ˌriːˈsaɪkl/', vi: 'tái chế', ex: 'Our school encourages students to recycle paper and bottles.' },
    'protect': { pos: 'v', ipa: '/prəˈtekt/', vi: 'bảo vệ', ex: 'Always wear a helmet to protect your head on the road.' },
    'improve': { pos: 'v', ipa: '/ɪmˈpruːv/', vi: 'cải thiện', ex: 'Reading English stories will quickly improve your vocabulary.' },
    'develop': { pos: 'v', ipa: '/dɪˈveləp/', vi: 'phát triển', ex: 'Good habits help teenagers develop independent study skills.' },
    'achieve': { pos: 'v', ipa: '/əˈtʃiːv/', vi: 'đạt được', ex: 'She worked hard to achieve the highest score in her class.' },
    'encourage': { pos: 'v', ipa: '/ɪnˈkʌrɪdʒ/', vi: 'khuyến khích', ex: 'Parents always encourage their children to read more books.' },
    'creative': { pos: 'adj', ipa: '/kriˈeɪtɪv/', vi: 'sáng tạo', ex: 'Our group presented a creative poster about green energy.' },
    'convenient': { pos: 'adj', ipa: '/kənˈviːniənt/', vi: 'tiện lợi', ex: 'Public buses are very convenient for students going to school.' },
    'traditional': { pos: 'adj', ipa: '/trəˈdɪʃənl/', vi: 'truyền thống', ex: 'Ao dai is the elegant traditional dress of Viet Nam.' },
    'put off': { pos: 'phr.v', ipa: '/pʊt ɒf/', vi: 'trì hoãn', ex: 'Never put off your homework until the next morning.' },
    'look up': { pos: 'phr.v', ipa: '/lʊk ʌp/', vi: 'tra cứu', ex: 'You can look up new English words in this dictionary.' },
    'carry out': { pos: 'phr.v', ipa: '/ˈkæri aʊt/', vi: 'tiến hành, thực hiện', ex: 'Students will carry out a survey on healthy eating.' },
    'take care of': { pos: 'phr.v', ipa: '/teɪk keər əv/', vi: 'chăm sóc', ex: 'She helps take care of her little brother after school.' },
    'give up': { pos: 'phr.v', ipa: '/ɡɪv ʌp/', vi: 'từ bỏ', ex: 'Keep practising every day and never give up on your goals.' },
    'cut down on': { pos: 'phr.v', ipa: '/kʌt daʊn ɒn/', vi: 'cắt giảm', ex: 'We should cut down on single-use plastic bags.' },
    'find out': { pos: 'phr.v', ipa: '/faɪnd aʊt/', vi: 'tìm ra, khám phá', ex: 'Read the passage carefully to find out the main idea.' },
    // High-frequency student adjectives (prevent wrong noun meaning such as 'kind' = type!)
    'kind': { pos: 'adj', ipa: '/kaɪnd/', vi: 'tốt bụng, tử tế', ex: 'My grandmother is very kind; she always helps poor people in our neighborhood.', hintVi: 'Bà của tôi rất ______; bà luôn giúp đỡ những người nghèo trong khu phố.' },
    'shy': { pos: 'adj', ipa: '/ʃaɪ/', vi: 'nhút nhát, ngại ngùng', ex: 'Hoa is a bit shy when she meets new friends for the first time.', hintVi: 'Hoa hơi ______ khi lần đầu tiên gặp những người bạn mới.' },
    'lazy': { pos: 'adj', ipa: '/ˈleɪzi/', vi: 'lười biếng', ex: 'Don\'t be lazy! You should finish your homework before watching TV.', hintVi: 'Đừng ______ nữa! Em nên làm xong bài tập về nhà trước khi xem TV.' },
    'boring': { pos: 'adj', ipa: '/ˈbɔːrɪŋ/', vi: 'nhàm chán', ex: 'This film is so boring that almost everyone fell asleep.', hintVi: 'Bộ phim này ______ đến nỗi hầu hết mọi người đều ngủ gật.' },
    'tidy': { pos: 'adj', ipa: '/ˈtaɪdi/', vi: 'gọn gàng, ngăn nắp', ex: 'Nam always puts his books on the shelf to keep his desk tidy.', hintVi: 'Nam luôn xếp sách lên kệ để giữ bàn học của mình ______.' },
    'neighbourhood': { pos: 'n', ipa: '/ˈneɪbəhʊd/', vi: 'khu dân cư, khu phố', ex: 'Everyone in my neighbourhood is very friendly and always helps each other.', hintVi: 'Mọi người trong ______ của tôi đều rất thân thiện và luôn giúp đỡ lẫn nhau.' },
    'neighborhood': { pos: 'n', ipa: '/ˈneɪbəhʊd/', vi: 'khu dân cư, khu phố', ex: 'Everyone in my neighborhood is very friendly and always helps each other.', hintVi: 'Mọi người trong ______ của tôi đều rất thân thiện và luôn giúp đỡ lẫn nhau.' },
    'bright': { pos: 'adj', ipa: '/braɪt/', vi: 'sáng sủa', ex: 'Our classroom has big windows, so it is always warm and bright.', hintVi: 'Lớp học của chúng tôi có cửa sổ lớn nên luôn ấm áp và ______.' },
    'quiet': { pos: 'adj', ipa: '/ˈkwaɪət/', vi: 'yên tĩnh', ex: 'Everyone reads books silently in the library, so it is very quiet.', hintVi: 'Mọi người đọc sách im lặng trong thư viện nên ở đó rất ______.' },
    // Core natural student meanings & closed-context clues (v117 POS-locked)
    'castle': { pos: 'n', ipa: '/ˈkɑːsl/', vi: 'lâu đài, thành trì', ex: 'The king and queen lived in a magnificent stone castle on top of the hill.', hintVi: 'Nhà vua và hoàng hậu sống trong một tòa ______ bằng đá tráng lệ trên đỉnh đồi.' },
    'pollute': { pos: 'v', ipa: '/pəˈluːt/', vi: 'gây ô nhiễm', ex: 'Factories must not pollute rivers and the air with toxic waste.', hintVi: 'Các nhà máy không được ______ sông ngòi và không khí bằng chất thải độc hại.' },
    'nightmare': { pos: 'n', ipa: '/ˈnaɪtmeər/', vi: 'cơn ác mộng', ex: 'After watching that scary horror film, I had a terrible nightmare last night.', hintVi: 'Sau khi xem bộ phim kinh dị đáng sợ đó, tối qua tôi đã gặp một ______ khủng khiếp.' },
    'damage': { pos: 'v', ipa: '/ˈdæmɪdʒ/', vi: 'làm hư hại, gây thiệt hại', ex: 'Strong storms and heavy rain can seriously damage crops and houses.', hintVi: 'Những cơn bão mạnh và mưa lớn có thể ______ nghiêm trọng mùa màng và nhà cửa.' },
    'storm': { pos: 'n', ipa: '/stɔːm/', vi: 'cơn bão', ex: 'All fishing boats returned safely to the harbour before the tropical storm arrived.', hintVi: 'Tất cả tàu cá đã trở về cảng an toàn trước khi ______ nhiệt đới đổ bộ.' },
    'emission': { pos: 'n', ipa: '/ɪˈmɪʃn/', vi: 'khí thải, sự phát thải', ex: 'Switching to electric buses helps cut down carbon emission in crowded cities.', hintVi: 'Chuyển sang xe buýt điện giúp cắt giảm ______ carbon tại các thành phố đông đúc.' },
    'custom': { pos: 'n', ipa: '/ˈkʌstəm/', vi: 'phong tục, tập quán', ex: 'Giving lucky money in red envelopes is a beloved Tet custom in Viet Nam.', hintVi: 'Tặng tiền lì xì trong phong bao đỏ là một ______ ngày Tết được yêu thích ở Việt Nam.' },
    'tradition': { pos: 'n', ipa: '/trəˈdɪʃn/', vi: 'truyền thống', ex: 'Wrapping banh chung together is a meaningful family tradition during Tet.', hintVi: 'Cùng nhau gói bánh chưng là một ______ gia đình ý nghĩa trong dịp Tết.' },
    'citadel': { pos: 'n', ipa: '/ˈsɪtədəl/', vi: 'thành cổ, kinh thành', ex: 'Thousands of visitors explore the Imperial Citadel of Thang Long every year.', hintVi: 'Hàng nghìn du khách tham quan ______ Thăng Long mỗi năm.' },
    'monument': { pos: 'n', ipa: '/ˈmɒnjumənt/', vi: 'tượng đài, di tích', ex: 'The city built a stone monument to honour the national heroes.', hintVi: 'Thành phố đã xây dựng một ______ bằng đá để tưởng niệm các anh hùng dân tộc.' },
    'palace': { pos: 'n', ipa: '/ˈpæləs/', vi: 'cung điện', ex: 'The ancient royal palace is surrounded by lotus ponds and tall trees.', hintVi: '______ hoàng gia cổ kính được bao quanh bởi hồ sen và những hàng cây cao.' },
    'temple': { pos: 'n', ipa: '/ˈtempl/', vi: 'ngôi đền, miếu', ex: 'Students visit the Temple of Literature to pray for good exam results.', hintVi: 'Học sinh đến thăm ______ Văn Miếu để cầu chúc kết quả thi tốt đẹp.' },
    'ancient': { pos: 'adj', ipa: '/ˈeɪnʃənt/', vi: 'cổ đại, cổ kính', ex: 'Hoi An is famous for its ancient yellow houses and glowing lanterns.', hintVi: 'Hội An nổi tiếng với những ngôi nhà màu vàng ______ và đèn lồng rực rỡ.' },
    'magnificent': { pos: 'adj', ipa: '/mæɡˈnɪfɪsnt/', vi: 'tráng lệ, hùng vĩ', ex: 'Tourists were amazed by the magnificent view of Ha Long Bay at sunrise.', hintVi: 'Du khách ngỡ ngàng trước khung cảnh ______ của Vịnh Hạ Long lúc bình minh.' },
    'flood': { pos: 'n', ipa: '/flʌd/', vi: 'lũ lụt', ex: 'Three days of heavy rainfall caused a severe flood in the low valley.', hintVi: 'Ba ngày mưa lớn liên tục đã gây ra trận ______ nghiêm trọng ở vùng thung lũng.' },
    'drought': { pos: 'n', ipa: '/draʊt/', vi: 'hạn hán', ex: 'Farmers lost many rice crops because of the long summer drought.', hintVi: 'Nông dân bị mất nhiều mùa lúa vì đợt ______ kéo dài vào mùa hè.' },
    'earthquake': { pos: 'n', ipa: '/ˈɜːθkweɪk/', vi: 'trận động đất', ex: 'Students practise hiding under sturdy desks during an earthquake drill.', hintVi: 'Học sinh tập trú ẩn dưới gầm bàn chắc chắn trong buổi diễn tập ______.' },
    'rescue': { pos: 'v', ipa: '/ˈreskjuː/', vi: 'giải cứu, cứu hộ', ex: 'Brave firefighters worked all night to rescue villagers from the flood.', hintVi: 'Các chiến sĩ cứu hỏa dũng cảm làm việc suốt đêm để ______ người dân khỏi vùng lũ.' },
    'ecosystem': { pos: 'n', ipa: '/ˈiːkəʊsɪstəm/', vi: 'hệ sinh thái', ex: 'Coral reefs support a rich marine ecosystem with thousands of fish species.', hintVi: 'Các rạn san hô nuôi dưỡng một ______ biển phong phú với hàng nghìn loài cá.' },
    'biodiversity': { pos: 'n', ipa: '/ˌbaɪəʊdaɪˈvɜːsəti/', vi: 'đa dạng sinh học', ex: 'National parks play a key role in protecting tropical forest biodiversity.', hintVi: 'Các vườn quốc gia đóng vai trò then chốt trong việc bảo vệ ______ rừng nhiệt đới.' },
    'deforestation': { pos: 'n', ipa: '/ˌdiːˌfɒrɪˈsteɪʃn/', vi: 'nạn phá rừng', ex: 'Illegal logging causes rapid deforestation and destroys wildlife habitats.', hintVi: 'Khai thác gỗ trái phép gây ra ______ nhanh chóng và phá hủy môi trường sống hoang dã.' },
    'renewable': { pos: 'adj', ipa: '/rɪˈnjuːəbl/', vi: 'có thể tái tạo', ex: 'Wind and sunlight are clean renewable energy sources for the future.', hintVi: 'Gió và ánh sáng mặt trời là những nguồn năng lượng ______ sạch cho tương lai.' },
    'toxic': { pos: 'adj', ipa: '/ˈtɒksɪk/', vi: 'độc hại', ex: 'Factories must treat toxic chemical waste before releasing it into rivers.', hintVi: 'Các nhà máy phải xử lý chất thải hóa học ______ trước khi xả ra sông.' },
    'explore': { pos: 'v', ipa: '/ɪkˈsplɔːr/', vi: 'khám phá, thám hiểm', ex: 'Our science club plans to explore Phong Nha Cave next summer.', hintVi: 'Câu lạc bộ khoa học của chúng tôi dự định ______ Động Phong Nha vào mùa hè tới.' },
    'discover': { pos: 'v', ipa: '/dɪˈskʌvər/', vi: 'phát hiện, khám phá', ex: 'Scientists hope to discover new medicines from rare rainforest plants.', hintVi: 'Các nhà khoa học hy vọng sẽ ______ ra các loại thuốc mới từ thực vật rừng mưa quý hiếm.' },
    'celebrate': { pos: 'v', ipa: '/ˈselɪbreɪt/', vi: 'ăn mừng, kỷ niệm', ex: 'Vietnamese families gather together to celebrate Lunar New Year every spring.', hintVi: 'Các gia đình Việt Nam sum họp cùng nhau để ______ Tết Nguyên Đán mỗi độ xuân về.' },
    'decorate': { pos: 'v', ipa: '/ˈdekəreɪt/', vi: 'trang trí', ex: 'We decorate our living room with peach blossoms and red lanterns.', hintVi: 'Chúng tôi ______ phòng khách bằng hoa đào và đèn lồng đỏ.' },
    'concentrate': { pos: 'v', ipa: '/ˈkɒnsntreɪt/', vi: 'tập trung', ex: 'Turn off phone notifications so you can concentrate on your homework.', hintVi: 'Hãy tắt thông báo điện thoại để em có thể ______ vào bài tập về nhà.' },
    'communicate': { pos: 'v', ipa: '/kəˈmjuːnɪkeɪt/', vi: 'giao tiếp', ex: 'Learning English helps young people communicate with friends worldwide.', hintVi: 'Học tiếng Anh giúp người trẻ ______ với bạn bè trên khắp thế giới.' },
    'independent': { pos: 'adj', ipa: '/ˌɪndɪˈpendənt/', vi: 'độc lập, tự lập', ex: 'Cooking your own meals helps you become more independent.', hintVi: 'Tự nấu bữa ăn của mình giúp em trở nên ______ hơn.' },
    'donate': { pos: 'v', ipa: '/dəʊˈneɪt/', vi: 'quyên góp, hiến tặng', ex: 'Students donate warm clothes and storybooks to children in remote areas.', hintVi: 'Học sinh ______ quần áo ấm và truyện tranh cho trẻ em vùng sâu vùng xa.' },
    'charity': { pos: 'n', ipa: '/ˈtʃærəti/', vi: 'tổ chức từ thiện, lòng từ thiện', ex: 'Our class raised five million dong for a local children charity.', hintVi: 'Lớp chúng tôi đã quyên góp năm triệu đồng cho một tổ chức ______ địa phương.' },
    'wildlife': { pos: 'n', ipa: '/ˈwaɪldlaɪf/', vi: 'động vật hoang dã', ex: 'Strict laws are needed to protect endangered wildlife from poachers.', hintVi: 'Cần có luật nghiêm khắc để bảo vệ ______ có nguy cơ tuyệt chủng khỏi nạn săn trộm.' },
    'habitat': { pos: 'n', ipa: '/ˈhæbɪtæt/', vi: 'môi trường sống tự nhiên', ex: 'Melting ice threatens the natural habitat of polar bears.', hintVi: 'Băng tan đe dọa ______ tự nhiên của loài gấu Bắc Cực.' }
  };

  // Curated natural Vietnamese overrides (replaces archaic machine translations like 'thành quách')
  var VI_MEANING_OVERRIDES = {
    'castle': 'lâu đài, thành trì',
    'pollute': 'gây ô nhiễm',
    'nightmare': 'cơn ác mộng',
    'damage': 'làm hư hại, gây thiệt hại',
    'storm': 'cơn bão',
    'emission': 'khí thải, sự phát thải',
    'custom': 'phong tục, tập quán',
    'citadel': 'thành cổ, kinh thành',
    'palace': 'cung điện',
    'monument': 'tượng đài, di tích',
    'heritage': 'di sản',
    'preserve': 'bảo tồn, giữ gìn'
  };

  var COMMON_VERB_MAP = {};
  (
    'pollute damage destroy preserve protect conserve recycle reduce reuse save waste rescue donate explore discover celebrate decorate concentrate communicate improve develop achieve encourage support inspire admire respect invent create imagine expect recommend apologize complain promise decide prepare organize participate contribute solve produce consume emit absorb adapt affect cause prevent avoid enjoy suggest require provide allow attract combine compare connect contain continue control deliver depend describe design discuss divide educate enable establish examine exchange exist expand explain express focus follow gather generate handle identify ignore include increase indicate influence inform introduce invest involve maintain manage measure mention notice observe obtain occur offer operate perform permit persuade predict promote propose prove publish pursue react realize receive recognize record recover reflect refuse regard register relate release rely remain remind remove repair replace reply report represent respond restore result retain reveal review select separate serve settle share shift supply survive sustain threaten transform translate transport treat warn weigh surround'
  ).split(/\s+/).forEach(function(w) { if (w) COMMON_VERB_MAP[w] = 1; });

  var COMMON_NOUN_MAP = {};
  (
    'castle nightmare storm emission custom tradition heritage citadel monument palace temple pagoda village city country forest river ocean mountain island desert valley cave waterfall planet climate weather flood drought earthquake volcano disaster pollution rubbish garbage plastic energy factory vehicle traffic transport hospital library museum theatre stadium airport station market bridge tower statue garden park school college university subject lesson homework exam scholarship certificate career salary company customer product service budget economy society culture festival ceremony costume lantern recipe ingredient nutrition vitamin disease medicine symptom exercise hobby talent memory dream future history science nature wildlife habitat ecosystem atmosphere oxygen carbon fuel device gadget robot network internet website software hardware algorithm data privacy security media journalist article headline audience advertisement charity shelter victim teenager pressure'
  ).split(/\s+/).forEach(function(w) { if (w) COMMON_NOUN_MAP[w] = 1; });

  function normalizeStudentMeaning(word, rawVi) {
    var lk = String(word || '').toLowerCase().trim();
    if (VI_MEANING_OVERRIDES[lk]) return VI_MEANING_OVERRIDES[lk];
    var v = String(rawVi || '').trim();
    if (lk === 'castle' && /thành quách|lâu đài/i.test(v)) return 'lâu đài, thành trì';
    return v;
  }

  // School safety filter: block inappropriate/sensitive words from external API sentences
  var BANNED_SENSITIVE_RX = /\b(tobacco|cigarettes?|alcohol|beer|wine|drugs?|murder(?:s|ed|ing)?|kill(?:s|ed|ing)?|weapons?|sex(?:ual)?|blood(?:y)?)\b/i;

  // Common student adjectives where APIs sometimes list noun/verb senses first
  var COMMON_ADJ_MAP = {
    'kind': 1, 'shy': 1, 'lazy': 1, 'boring': 1, 'tidy': 1, 'neat': 1, 'nice': 1,
    'good': 1, 'bad': 1, 'happy': 1, 'sad': 1, 'tall': 1, 'short': 1, 'big': 1, 'small': 1,
    'quiet': 1, 'loud': 1, 'clean': 1, 'dirty': 1, 'smart': 1, 'clever': 1, 'brave': 1,
    'calm': 1, 'polite': 1, 'rude': 1, 'strict': 1, 'warm': 1, 'cool': 1, 'cold': 1, 'hot': 1,
    'rich': 1, 'poor': 1, 'safe': 1, 'hard': 1, 'soft': 1, 'fast': 1, 'slow': 1, 'busy': 1,
    'free': 1, 'easy': 1, 'sweet': 1, 'sour': 1, 'fresh': 1, 'fair': 1, 'honest': 1, 'proud': 1,
    'tired': 1, 'bored': 1, 'excited': 1, 'hungry': 1, 'thirsty': 1, 'strong': 1, 'weak': 1,
    'bright': 1, 'dark': 1, 'sharp': 1, 'thick': 1, 'thin': 1, 'wide': 1, 'deep': 1, 'high': 1,
    'low': 1, 'new': 1, 'old': 1, 'young': 1, 'long': 1, 'heavy': 1, 'light': 1, 'funny': 1,
    'friendly': 1, 'caring': 1, 'confident': 1, 'creative': 1, 'active': 1, 'patient': 1,
    'loving': 1, 'selfish': 1, 'talkative': 1, 'reliable': 1, 'generous': 1, 'cheerful': 1,
    'helpful': 1, 'careful': 1, 'careless': 1, 'hard-working': 1, 'slim': 1, 'curly': 1,
    'noisy': 1, 'modern': 1, 'convenient': 1, 'peaceful': 1, 'crowded': 1, 'narrow': 1,
    'healthy': 1, 'lucky': 1, 'angry': 1, 'messy': 1, 'dusty': 1, 'rainy': 1, 'windy': 1,
    'sunny': 1, 'cloudy': 1, 'snowy': 1, 'empty': 1, 'pretty': 1, 'ancient': 1, 'popular': 1
  };

  var EXTRA_MEANING_POOL = [
    'bảo vệ môi trường', 'tình nguyện viên', 'giao thông đông đúc', 'lưu loát, trôi chảy',
    'học bổng du học', 'kỹ năng làm việc nhóm', 'nguồn năng lượng sạch', 'phương tiện công cộng',
    'thói quen lành mạnh', 'nhân vật lịch sử', 'phương pháp học tập', 'sự phát triển bền vững',
    'cuộc thi sáng tạo', 'nền văn hóa đặc sắc', 'thiết bị thông minh', 'bài kiểm tra định kỳ',
    'kỳ nghỉ mùa hè', 'sự thay đổi khí hậu', 'cộng đồng địa phương', 'lòng hiếu khách'
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function normW(w) { return String(w || '').toLowerCase().replace(/[^a-z0-9'\s-]/g, '').trim(); }
  function stripNonAlnum(w) { return String(w || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

  function mapPosFromApi(apiPos) {
    var p = String(apiPos || '').toLowerCase();
    if (p.indexOf('verb') !== -1 && p.indexOf('adverb') === -1) return 'v';
    if (p.indexOf('adjective') !== -1) return 'adj';
    if (p.indexOf('adverb') !== -1) return 'adv';
    if (p.indexOf('preposition') !== -1) return 'prep';
    if (p.indexOf('conjunction') !== -1) return 'conj';
    return 'n';
  }

  function guessPos(word, vi) {
    var w = word.trim().toLowerCase(), v = (vi || '').toLowerCase();
    if (BUILTIN_DICT[w]) return BUILTIN_DICT[w].pos;
    if (COMMON_ADJ_MAP[w]) return 'adj';
    if (COMMON_VERB_MAP[w]) return 'v';
    if (COMMON_NOUN_MAP[w]) return 'n';
    if (w.indexOf(' ') !== -1) {
      if (/^(look|put|turn|get|come|run|carry|take|give|keep|break|cut|pick|find|set|make|bring|hold)\b/.test(w)) return 'phr.v';
      if (/(engineer|designer|teacher|doctor|helper|worker|manager|student|station|center|centre|park|bag|book|school|phone|room|castle|storm|emission)$/.test(w)) return 'n';
      return 'phr';
    }
    if (/(ly)$/.test(w) && w.length > 4) return 'adv';
    if (/(tion|sion|ment|ness|ity|ship|ence|ance|ism|er|or|ist|ory|ary)$/.test(w)) return 'n';
    if (/(ful|less|ous|ive|able|ible|al|ic|ing|ed)$/.test(w) && w.length > 4 && !/^(bring|thing|morning|evening|bed|red)$/.test(w)) return 'adj';
    if (/(ate|ize|ise|ify|stroy|duce|tain|fect|pect|lute)$/.test(w)) return 'v';
    if (/^(đi|làm|ăn|uống|xem|nghe|đọc|viết|học|chơi|giúp|bảo vệ|bảo tồn|gây ô nhiễm|giảm|tăng|phá|xây|tạo|mua|bán|sử dụng|thực hiện|tìm|khám phá|trang trí|quyên góp|giải cứu)/.test(v)) return 'v';
    if (/(tốt bụng|nhút nhát|lười|nhàm chán|gọn gàng|ngăn nắp|rất|đẹp|xanh|sạch|lớn|nhỏ|nhanh|chậm|cao|thấp|tốt|xấu|mới|cũ|bền vững|trôi chảy|thân thiện|quan trọng|vui tính|chăm chỉ|sáng tạo|tự tin|độc hại|cổ kính|tráng lệ)/.test(v)) return 'adj';
    return 'n';
  }

  // Strict POS-to-Slot grammatical validator (blocks verb in adj/noun slot & noun after 'how to' / modals!)
  function isSentenceMatchingPos(maskedSent, posKey) {
    var s = String(maskedSent || '');
    var idx = s.indexOf('______');
    if (idx === -1) return false;
    var before = s.slice(0, idx).trim().toLowerCase();
    var p = String(posKey || 'n').toLowerCase().replace(/\.$/, '');
    if (p === 'n' || p === 'n.phr' || p === 'phr') {
      // NEVER put a noun directly after 'how to', modals, 'must not', 'do not', 'very', 'so'
      if (/\b(how to|decided to|want to|wants to|try to|need to|must|must not|should|should not|can|cannot|could|will|would|may|might|do not|does not|did not|very|so|too|really|quite|extremely)$/.test(before)) return false;
      return true;
    }
    if (p === 'v' || p === 'phr.v' || p === 'v.phr') {
      // NEVER put a verb directly after articles/possessives/adjectives-intensifiers ('a', 'an', 'the', 'my', 'very', 'so')
      if (/\b(a|an|the|this|that|these|those|my|your|his|her|our|their|very|so|too|quite|extremely|magnificent|ancient|local|new|good|bad|big|small|stone|beautiful)$/.test(before)) return false;
      return true;
    }
    if (p === 'adj') {
      // NEVER put an adjective after 'how to', modals, 'must not'
      if (/\b(how to|must|must not|should|can|will|would|did not|do not)$/.test(before)) return false;
      return true;
    }
    return true;
  }

  function fullPosLabel(code) {
    var k = String(code || 'n').toLowerCase().replace(/\.$/, '');
    return POS_LABELS[k] || POS_LABELS[code] || 'Danh từ (n.)';
  }

  // Strip numbering, Vietnamese tails, bullets — keep ONLY clean English word/phrase!
  function extractCleanEnglishWord(rawLine) {
    var s = String(rawLine || '').trim();
    if (!s) return '';
    // If pipe-delimited, take first segment
    if (s.indexOf('|') !== -1) s = s.split('|')[0];
    // Strip leading bullets/numbers like "1. ", "2) ", "- ", "• "
    s = s.replace(/^\s*(?:\d+[\.\)\-\:]|[\-\•\*])\s+/, '').trim();
    // Strip trailing " - Vietnamese", " : Vietnamese", " (Vietnamese)"
    s = s.replace(/\s+[\-–—:]\s+.*$/, '').replace(/\s*\([^)]*[\u00C0-\u1EF9][^)]*\).*$/, '').trim();
    // Keep only Latin letters, spaces, apostrophes, hyphens
    s = s.replace(/[^a-zA-Z\s'\-]/g, ' ').replace(/\s+/g, ' ').trim();
    return s;
  }

  // Safe regex mask replacing keyword (and simple inflections) with ______
  function maskWordInSentence(sent, word) {
    var w = String(word || '').trim();
    if (!sent || !w) return '';
    var escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var rx = new RegExp('\\b' + escaped + '(?:s|es|ed|ing)?\\b', 'i');
    if (rx.test(sent)) return sent.replace(rx, '______');
    return '';
  }

  function makeNaturalExampleSent(item) {
    var lk = String(item.w || '').toLowerCase().trim();
    if (BUILTIN_DICT[lk] && BUILTIN_DICT[lk].ex) return BUILTIN_DICT[lk].ex;
    var w = item.w, pos = (item.pos || guessPos(w, item.vi) || 'n').toLowerCase().replace(/\.$/, '');
    if (item.ex && !BANNED_SENSITIVE_RX.test(item.ex)) {
      var maskedChk = item.ex.indexOf('______') !== -1 ? item.ex : maskWordInSentence(item.ex, w);
      if (!maskedChk || isSentenceMatchingPos(maskedChk, pos)) {
        return item.ex.indexOf('______') !== -1 ? item.ex.replace(/______/g, w) : item.ex;
      }
    }
    if (pos === 'v') return 'People should learn how to ' + w + ' responsibly in daily life.';
    if (pos === 'phr.v' || pos === 'v.phr') return 'Our team decided to ' + w + ' that plan before the weekend.';
    if (pos === 'adj') return 'Everyone agrees that this place looks truly ' + w + ' in real life.';
    if (pos === 'adv') return 'She answered every question in the speaking test very ' + w + '.';
    return 'Our class saw a clear example of a ' + w + ' in today\'s textbook lesson.';
  }

  // Strict textbook-quality + school-safety validator for dictionaryapi.dev examples (6–16 words, full sentence)
  function isValidTextbookSentence(sent) {
    var s = String(sent || '').trim();
    if (!/^[A-Z]/.test(s) || !/[.!?]$/.test(s)) return false;
    if (/\.\.\.|[\/\(\)]/.test(s)) return false;
    if (BANNED_SENSITIVE_RX.test(s)) return false;
    var wc = s.split(/\s+/).filter(Boolean).length;
    return wc >= 6 && wc <= 16;
  }

  // Pedagogical Context-Clue Bank (1 Word = 1 Natural Textbook Sentence + Vietnamese hint!)
  var CONTEXT_CLUES_DB = {
    // Core personality & classroom adjectives (exact textbook context clues)
    'kind': { s: 'My grandmother is very ______; she always helps poor people in our neighborhood.', h: 'Bà của tôi rất ______; bà luôn giúp đỡ những người nghèo trong khu phố.' },
    'shy': { s: 'Hoa is a bit ______ when she meets new friends for the first time.', h: 'Hoa hơi ______ khi lần đầu tiên gặp những người bạn mới.' },
    'lazy': { s: 'Don\'t be ______! You should finish your homework before watching TV.', h: 'Đừng ______ nữa! Em nên làm xong bài tập về nhà trước khi xem TV.' },
    'boring': { s: 'This film is so ______ that almost everyone fell asleep.', h: 'Bộ phim này ______ đến nỗi hầu hết mọi người đều ngủ gật.' },
    'tidy': { s: 'Nam always puts his books on the shelf to keep his desk ______.', h: 'Nam luôn xếp sách lên kệ để giữ bàn học của mình ______.' },
    'neighbourhood': { s: 'Everyone in my ______ is very friendly and always helps each other.', h: 'Mọi người trong ______ của tôi đều rất thân thiện và luôn giúp đỡ lẫn nhau.' },
    'neighborhood': { s: 'Everyone in my ______ is very friendly and always helps each other.', h: 'Mọi người trong ______ của tôi đều rất thân thiện và luôn giúp đỡ lẫn nhau.' },
    'bright': { s: 'Our classroom has big windows, so it is always warm and ______.', h: 'Lớp học của chúng tôi có cửa sổ lớn nên luôn ấm áp và ______.' },
    'quiet': { s: 'Everyone reads books silently in the library, so it is very ______.', h: 'Mọi người đọc sách im lặng trong thư viện nên ở đó rất ______.' },
    // Grade 6 Unit 1 & core school vocabulary
    'compass': { s: 'We use a ______ to find directions when we are lost in the forest.', h: 'Chúng ta dùng một chiếc ______ để tìm phương hướng khi bị lạc trong rừng.' },
    'uniform': { s: 'Students at my school wear a white shirt and dark blue trousers as their ______.', h: 'Học sinh trường tôi mặc áo sơ mi trắng và quần xanh đậm làm ______ của mình.' },
    'canteen': { s: 'At break time, we often go to the school ______ to buy snacks and drinks.', h: 'Vào giờ ra chơi, chúng tôi thường xuống ______ trường để mua đồ ăn nhẹ và nước uống.' },
    'creative': { s: 'Lan is very ______; she loves drawing pictures and making handmade gifts.', h: 'Lan rất ______; bạn ấy thích vẽ tranh và tự làm những món quà thủ công.' },
    'clever': { s: 'Nam is a ______ student who can solve difficult math problems very quickly.', h: 'Nam là một học sinh ______ có thể giải các bài toán khó rất nhanh.' },
    'calculator': { s: 'I need a ______ to check these large numbers during the math test.', h: 'Tôi cần một chiếc ______ để kiểm tra các con số lớn trong bài kiểm tra Toán.' },
    'subject': { s: 'English is my favourite ______ because I enjoy listening to songs and speaking.', h: 'Tiếng Anh là ______ yêu thích của tôi vì tôi thích nghe nhạc và luyện nói.' },
    'classmate': { s: 'Hung is my new ______ who sits next to me in room 6A1.', h: 'Hùng là ______ mới ngồi ngay cạnh tôi ở phòng học lớp 6A1.' },
    'boarding school': { s: 'Students at a ______ study, eat, and sleep on campus from Monday to Friday.', h: 'Học sinh ở một ______ học tập, ăn và ở ngay trong trường từ thứ Hai đến thứ Sáu.' },
    'library': { s: 'We keep quiet and borrow storybooks from the school ______ every Friday.', h: 'Chúng tôi giữ yên lặng và mượn truyện tại ______ trường vào mỗi thứ Sáu.' },
    'playground': { s: 'After lunch, children run and play badminton together in the sunny ______.', h: 'Sau bữa trưa, các em chạy nhảy và đánh cầu lông cùng nhau trên ______ đầy nắng.' },
    'notebook': { s: 'Please open your ______ and write down the new grammar rules neatly.', h: 'Các em hãy mở ______ và ghi chép lại các quy tắc ngữ pháp mới thật sạch sẽ.' },
    'surround': { s: 'Tall green trees and colourful flower beds ______ our peaceful village school.', h: 'Những hàng cây xanh cao và bồn hoa rực rỡ ______ ngôi trường làng yên bình.' },
    'pencil sharpener': { s: 'My pencil tip broke, so I borrowed a ______ from my deskmate.', h: 'Đầu bút chì bị gãy nên tôi mượn bạn cùng bàn một chiếc ______.' },
    'rubber': { s: 'Use your ______ to erase the wrong spelling before rewriting the sentence.', h: 'Hãy dùng chiếc ______ để tẩy lỗi chính tả sai trước khi viết lại câu.' },
    'school bag': { s: 'Mai packs her textbooks, pencil case, and water bottle inside her heavy ______.', h: 'Mai xếp sách giáo khoa, hộp bút và bình nước vào trong chiếc ______ nặng.' },
    'bicycle': { s: 'My house is close to school, so I ride my ______ there every morning.', h: 'Nhà tôi gần trường nên mỗi sáng tôi đều đi ______ đến lớp.' },
    // Custom popular vocabulary
    'trend': { s: 'Wearing oversized T-shirts is a popular fashion ______ among teenagers this year.', h: 'Mặc áo phông dáng rộng là một ______ thời trang phổ biến ở giới trẻ năm nay.' },
    'accessory': { s: 'A silver watch or small bracelet is a nice ______ to match your outfit.', h: 'Chiếc đồng hồ bạc hay vòng tay nhỏ là một ______ đẹp để phối với trang phục.' },
    'software engineer': { s: 'My cousin works as a ______ who builds useful mobile apps for hospitals.', h: 'Anh họ tôi làm nghề ______ chuyên xây dựng ứng dụng di động hữu ích cho bệnh viện.' },
    'fashion designer': { s: 'She wants to become a ______ and create modern dresses for international shows.', h: 'Cô ấy muốn trở thành một ______ và sáng tạo những mẫu váy hiện đại cho sàn diễn quốc tế.' },
    'destroy': { s: 'Heavy storms and strong winds can ______ weak wooden houses near the sea.', h: 'Những cơn bão lớn và gió mạnh có thể ______ những ngôi nhà gỗ yếu ven biển.' },
    'artisan': { s: 'The skilled ______ carefully paints traditional flowers onto each ceramic bowl.', h: 'Người ______ khéo léo vẽ tỉ mỉ hoa văn truyền thống lên từng chiếc bát gốm.' },
    'community helper': { s: 'A firefighter is a brave ______ who rescues people during emergencies.', h: 'Lính cứu hỏa là một ______ dũng cảm luôn cứu người trong tình huống khẩn cấp.' },
    'heritage': { s: 'Tourists visit Hue Imperial City to admire Viet Nam\'s rich cultural ______.', h: 'Du khách thăm Cố đô Huế để chiêm ngưỡng ______ văn hóa phong phú của Việt Nam.' },
    'preserve': { s: 'Local people work together to ______ ancient temples and traditional festivals.', h: 'Người dân địa phương chung tay ______ các ngôi đền cổ và lễ hội truyền thống.' },
    'pottery': { s: 'Visitors to Bat Trang village can try shaping clay into beautiful ______.', h: 'Khách đến làng Bát Tràng có thể thử nặn đất sét thành đồ ______ đẹp mắt.' },
    'volunteer': { s: 'Every Sunday, she works as a ______ teaching English to younger children.', h: 'Chủ nhật hàng tuần, bạn ấy làm ______ dạy tiếng Anh cho các em nhỏ.' },
    'environment': { s: 'Planting more trees and saving electricity help protect our living ______.', h: 'Trồng thêm cây xanh và tiết kiệm điện giúp bảo vệ ______ sống của chúng ta.' },
    'pollution': { s: 'Too many cars and factories cause serious air ______ in crowded cities.', h: 'Quá nhiều xe cộ và nhà máy gây ra tình trạng ______ không khí nghiêm trọng.' },
    'sustainable': { s: 'Solar and wind power are ______ energy sources that do not harm nature.', h: 'Năng lượng mặt trời và gió là nguồn năng lượng ______ không gây hại cho thiên nhiên.' },
    'scholarship': { s: 'Thanks to her top grades, Linh received a full ______ to study in Singapore.', h: 'Nhờ thành tích học tập xuất sắc, Linh nhận được ______ toàn phần du học tại Singapore.' },
    'fluent': { s: 'Practising speaking every day helps students become ______ in English.', h: 'Luyện nói mỗi ngày giúp học sinh trở nên ______ khi giao tiếp tiếng Anh.' },
    'confidence': { s: 'Presenting in front of the class regularly helps build your ______.', h: 'Thường xuyên thuyết trình trước lớp giúp rèn luyện sự ______ của em.' },
    'technology': { s: 'Smartphones and laptops are examples of modern ______ used in online classes.', h: 'Điện thoại thông minh và laptop là ví dụ của ______ hiện đại trong lớp học trực tuyến.' },
    'recycle': { s: 'We should sort and ______ plastic bottles, cans, and old newspapers at home.', h: 'Chúng ta nên phân loại và ______ chai nhựa, vỏ lon và báo cũ ở nhà.' },
    'protect': { s: 'Always wear a helmet and seatbelt to ______ yourself while travelling.', h: 'Luôn đội mũ bảo hiểm và thắt dây an toàn để ______ bản thân khi di chuyển.' },
    'improve': { s: 'Reading ten pages every night will quickly ______ your English vocabulary.', h: 'Đọc mười trang sách mỗi tối sẽ giúp ______ vốn từ vựng tiếng Anh rất nhanh.' },
    'put off': { s: 'Never ______ your homework until midnight or you will feel exhausted.', h: 'Đừng bao giờ ______ bài tập về nhà đến tận nửa đêm kẻo bị mệt mỏi.' },
    'look up': { s: 'If you forget a word\'s meaning, just ______ it in an English dictionary.', h: 'Nếu quên nghĩa một từ, em hãy ______ từ đó trong từ điển tiếng Anh.' },
    'carry out': { s: 'Our class will ______ a clean-up campaign along the canal this weekend.', h: 'Lớp chúng ta sẽ ______ chiến dịch dọn vệ sinh dọc con kênh vào cuối tuần này.' },
    'take care of': { s: 'Minh stays home to ______ his baby sister while his parents are working.', h: 'Minh ở nhà để ______ em gái nhỏ trong lúc bố mẹ đi làm.' },
    'give up': { s: 'Keep trying after mistakes and never ______ on your learning goals.', h: 'Hãy tiếp tục cố gắng sau lỗi sai và đừng bao giờ ______ mục tiêu học tập.' },
    'cut down on': { s: 'Doctors advise teenagers to ______ sugary drinks and fast food.', h: 'Bác sĩ khuyên tuổi teen nên ______ nước ngọt có đường và đồ ăn nhanh.' },
    'find out': { s: 'Read the notice carefully to ______ when the school festival begins.', h: 'Hãy đọc kỹ thông báo để ______ khi nào lễ hội trường bắt đầu.' },
    'castle': { s: 'The king and queen lived in a magnificent stone ______ on top of the hill.', h: 'Nhà vua và hoàng hậu sống trong một tòa ______ bằng đá tráng lệ trên đỉnh đồi.' },
    'pollute': { s: 'Factories must not ______ rivers and the air with toxic waste.', h: 'Các nhà máy không được ______ sông ngòi và không khí bằng chất thải độc hại.' },
    'nightmare': { s: 'After watching that scary horror film, I had a terrible ______ last night.', h: 'Sau khi xem bộ phim kinh dị đáng sợ đó, tối qua tôi đã gặp một ______ khủng khiếp.' },
    'damage': { s: 'Strong storms and heavy rain can seriously ______ crops and houses.', h: 'Những cơn bão mạnh và mưa lớn có thể ______ nghiêm trọng mùa màng và nhà cửa.' },
    'storm': { s: 'All fishing boats returned safely to the harbour before the tropical ______ arrived.', h: 'Tất cả tàu cá đã trở về cảng an toàn trước khi ______ nhiệt đới đổ bộ.' },
    'emission': { s: 'Switching to electric buses helps cut down carbon ______ in crowded cities.', h: 'Chuyển sang xe buýt điện giúp cắt giảm ______ carbon tại các thành phố đông đúc.' },
    'custom': { s: 'Giving lucky money in red envelopes is a beloved Tet ______ in Viet Nam.', h: 'Tặng tiền lì xì trong phong bao đỏ là một ______ ngày Tết được yêu thích ở Việt Nam.' },
    'tradition': { s: 'Wrapping banh chung together is a meaningful family ______ during Tet.', h: 'Cùng nhau gói bánh chưng là một ______ gia đình ý nghĩa trong dịp Tết.' },
    'citadel': { s: 'Thousands of visitors explore the Imperial ______ of Thang Long every year.', h: 'Hàng nghìn du khách tham quan ______ Thăng Long mỗi năm.' },
    'monument': { s: 'The city built a stone ______ to honour the national heroes.', h: 'Thành phố đã xây dựng một ______ bằng đá để tưởng niệm các anh hùng dân tộc.' },
    'palace': { s: 'The ancient royal ______ is surrounded by lotus ponds and tall trees.', h: '______ hoàng gia cổ kính được bao quanh bởi hồ sen và những hàng cây cao.' },
    'temple': { s: 'Students visit the ______ of Literature to pray for good exam results.', h: 'Học sinh đến thăm ______ Văn Miếu để cầu chúc kết quả thi tốt đẹp.' },
    'ancient': { s: 'Hoi An is famous for its ______ yellow houses and glowing lanterns.', h: 'Hội An nổi tiếng với những ngôi nhà màu vàng ______ và đèn lồng rực rỡ.' },
    'magnificent': { s: 'Tourists were amazed by the ______ view of Ha Long Bay at sunrise.', h: 'Du khách ngỡ ngàng trước khung cảnh ______ của Vịnh Hạ Long lúc bình minh.' },
    'flood': { s: 'Three days of heavy rainfall caused a severe ______ in the low valley.', h: 'Ba ngày mưa lớn liên tục đã gây ra trận ______ nghiêm trọng ở vùng thung lũng.' },
    'drought': { s: 'Farmers lost many rice crops because of the long summer ______.', h: 'Nông dân bị mất nhiều mùa lúa vì đợt ______ kéo dài vào mùa hè.' },
    'earthquake': { s: 'Students practise hiding under sturdy desks during an ______ drill.', h: 'Học sinh tập trú ẩn dưới gầm bàn chắc chắn trong buổi diễn tập ______.' },
    'rescue': { s: 'Brave firefighters worked all night to ______ villagers from the flood.', h: 'Các chiến sĩ cứu hỏa dũng cảm làm việc suốt đêm để ______ người dân khỏi vùng lũ.' },
    'ecosystem': { s: 'Coral reefs support a rich marine ______ with thousands of fish species.', h: 'Các rạn san hô nuôi dưỡng một ______ biển phong phú với hàng nghìn loài cá.' },
    'biodiversity': { s: 'National parks play a key role in protecting tropical forest ______.', h: 'Các vườn quốc gia đóng vai trò then chốt trong việc bảo vệ ______ rừng nhiệt đới.' },
    'deforestation': { s: 'Illegal logging causes rapid ______ and destroys wildlife habitats.', h: 'Khai thác gỗ trái phép gây ra ______ nhanh chóng và phá hủy môi trường sống hoang dã.' },
    'renewable': { s: 'Wind and sunlight are clean ______ energy sources for the future.', h: 'Gió và ánh sáng mặt trời là những nguồn năng lượng ______ sạch cho tương lai.' },
    'toxic': { s: 'Factories must treat ______ chemical waste before releasing it into rivers.', h: 'Các nhà máy phải xử lý chất thải hóa học ______ trước khi xả ra sông.' },
    'explore': { s: 'Our science club plans to ______ Phong Nha Cave next summer.', h: 'Câu lạc bộ khoa học của chúng tôi dự định ______ Động Phong Nha vào mùa hè tới.' },
    'discover': { s: 'Scientists hope to ______ new medicines from rare rainforest plants.', h: 'Các nhà khoa học hy vọng sẽ ______ ra các loại thuốc mới từ thực vật rừng mưa quý hiếm.' },
    'celebrate': { s: 'Vietnamese families gather together to ______ Lunar New Year every spring.', h: 'Các gia đình Việt Nam sum họp cùng nhau để ______ Tết Nguyên Đán mỗi độ xuân về.' },
    'decorate': { s: 'We ______ our living room with peach blossoms and red lanterns.', h: 'Chúng tôi ______ phòng khách bằng hoa đào và đèn lồng đỏ.' },
    'concentrate': { s: 'Turn off phone notifications so you can ______ on your homework.', h: 'Hãy tắt thông báo điện thoại để em có thể ______ vào bài tập về nhà.' },
    'communicate': { s: 'Learning English helps young people ______ with friends worldwide.', h: 'Học tiếng Anh giúp người trẻ ______ với bạn bè trên khắp thế giới.' },
    'independent': { s: 'Cooking your own meals helps you become more ______.', h: 'Tự nấu bữa ăn của mình giúp em trở nên ______ hơn.' },
    'donate': { s: 'Students ______ warm clothes and storybooks to children in remote areas.', h: 'Học sinh ______ quần áo ấm và truyện tranh cho trẻ em vùng sâu vùng xa.' },
    'charity': { s: 'Our class raised five million dong for a local children ______.', h: 'Lớp chúng tôi đã quyên góp năm triệu đồng cho một tổ chức ______ địa phương.' },
    'wildlife': { s: 'Strict laws are needed to protect endangered ______ from poachers.', h: 'Cần có luật nghiêm khắc để bảo vệ ______ có nguy cơ tuyệt chủng khỏi nạn săn trộm.' },
    'habitat': { s: 'Melting ice threatens the natural ______ of polar bears.', h: 'Băng tan đe dọa ______ tự nhiên của loài gấu Bắc Cực.' }
  };

  function detectSemanticGroup(w, vi, pos) {
    var lw = String(w || '').toLowerCase(), lv = String(vi || '').toLowerCase();
    if (/(engineer|designer|teacher|doctor|helper|worker|manager|artisan|volunteer|nurse|pilot|chef|driver|artist|scientist)/.test(lw) || /(người|nghệ nhân|kỹ sư|bác sĩ|giáo viên|nhà thiết kế|công nhân|tình nguyện viên)/.test(lv)) return 'job';
    if (/(school|library|canteen|playground|park|museum|hospital|station|shop|market|village|city|room|hall|office)/.test(lw) || /(trường|thư viện|căng tin|sân chơi|công viên|bảo tàng|bệnh viện|làng|phòng|chợ)/.test(lv)) return 'place';
    if (/(compass|calculator|notebook|bag|pen|pencil|watch|phone|camera|bicycle|shirt|hat|accessory|rubber|sharpener|pottery|uniform)/.test(lw) || /(chiếc|cái|quần|áo|đồng phục|máy tính|bút|sách|vở|phụ kiện|đồ gốm|xe đạp)/.test(lv)) return 'object';
    if (pos === 'adj' || pos === 'adv') return 'trait';
    if (pos === 'v' || pos === 'phr.v') return 'action';
    return 'concept';
  }

  // POS-matched natural fallback pools (strictly aligned with grammar slot, ZERO filler!)
  var POS_FALLBACK_POOL = {
    'adj': [
      { s: 'Everyone likes Mai because she is always ______ to other people.', h: 'Mọi người đều quý Mai vì bạn ấy luôn ______ với người khác ({vi}).' },
      { s: 'The teacher praised him for being so ______ in class.', h: 'Thầy giáo khen ngợi bạn ấy vì đã rất ______ trong lớp ({vi}).' },
      { s: 'My classmates think this story is really ______.', h: 'Các bạn cùng lớp nghĩ rằng câu chuyện này thật sự ______ ({vi}).' },
      { s: 'Try to stay ______ when working in a group project.', h: 'Hãy cố gắng giữ sự ______ khi làm việc nhóm nhé ({vi}).' }
    ],
    'v': [
      { s: 'Students should learn how to ______ properly in real-life situations.', h: 'Học sinh nên học cách ______ đúng đắn trong tình huống thực tế ({vi}).' },
      { s: 'Good habits help teenagers ______ better every single day.', h: 'Thói quen tốt giúp tuổi teen ______ tốt hơn mỗi ngày ({vi}).' },
      { s: 'Our teacher showed us how to ______ carefully during the lesson.', h: 'Cô giáo hướng dẫn chúng tôi cách ______ cẩn thận trong giờ học ({vi}).' }
    ],
    'phr.v': [
      { s: 'Our team decided to ______ that plan before the weekend.', h: 'Nhóm chúng tôi quyết định ______ kế hoạch đó trước cuối tuần ({vi}).' },
      { s: 'Good learners know when to ______ while doing group work.', h: 'Học sinh giỏi biết khi nào cần ______ lúc làm việc nhóm ({vi}).' }
    ],
    'adv': [
      { s: 'She answered every question in the speaking test very ______.', h: 'Bạn ấy trả lời mọi câu hỏi phần thi nói rất ______ ({vi}).' },
      { s: 'Please listen ______ so you understand all the instructions.', h: 'Hãy lắng nghe ______ để hiểu rõ tất cả hướng dẫn nhé ({vi}).' }
    ],
    'n': [
      { s: 'We learned about the importance of a good ______ in today\'s lesson.', h: 'Chúng tôi học về tầm quan trọng của một ______ tốt trong bài hôm nay ({vi}).' },
      { s: 'Our class wrote a short paragraph about this ______ this morning.', h: 'Lớp tôi đã viết một đoạn văn ngắn về ______ này sáng nay ({vi}).' },
      { s: 'The teacher showed a clear picture of a ______ on the screen.', h: 'Cô giáo chiếu hình ảnh rõ nét về một ______ trên màn hình ({vi}).' }
    ]
  };

  // 1 Word = 1 Natural Pedagogical Context-Clue Sentence (Strict POS Lock + Closed Context!)
  function buildContextCloze(words) {
    var usedCounters = {};
    return words.map(function(wd) {
      var lk = String(wd.w || '').toLowerCase().trim();
      var lockedPos = BUILTIN_DICT[lk] ? BUILTIN_DICT[lk].pos
        : (COMMON_ADJ_MAP[lk] ? 'adj'
        : (COMMON_VERB_MAP[lk] ? 'v'
        : (COMMON_NOUN_MAP[lk] ? 'n'
        : String(wd.pos || guessPos(wd.w, wd.vi) || 'n').toLowerCase().replace(/\.$/, ''))));
      var posKey = lockedPos;
      if (posKey === 'phr' || posKey === 'n.phr') posKey = 'n';
      if (posKey === 'v.phr') posKey = 'phr.v';
      var cleanVi = normalizeStudentMeaning(wd.w, wd.vi);

      // 1. Exact textbook context-clue bank FIRST (100% closed-context, POS-verified!)
      if (CONTEXT_CLUES_DB[lk]) {
        return { sent: CONTEXT_CLUES_DB[lk].s, hintVi: CONTEXT_CLUES_DB[lk].h, ans: wd.w, vi: cleanVi, pos: posKey };
      }
      // 2. Embedded unit-specific textbook example (already contains ______) — verify school safety AND strict POS slot!
      if (wd.ex && wd.ex.indexOf('______') !== -1 && !BANNED_SENSITIVE_RX.test(wd.ex) && isSentenceMatchingPos(wd.ex, posKey)) {
        return {
          sent: wd.ex,
          hintVi: wd.hintVi || ('Gợi ý: Câu nói về "' + cleanVi + '" (' + fullPosLabel(posKey) + ').'),
          ans: wd.w, vi: cleanVi, pos: posKey
        };
      }
      // 3. Validated, moderated external dictionary example sentence (6–16 words, safe, POS-locked!)
      if (wd.ex && isValidTextbookSentence(wd.ex)) {
        var masked = maskWordInSentence(wd.ex, wd.w);
        if (masked && masked !== wd.ex && isSentenceMatchingPos(masked, posKey)) {
          return { sent: masked, hintVi: wd.hintVi || ('Gợi ý: Câu nói về "' + cleanVi + '" (' + fullPosLabel(posKey) + ').'), ans: wd.w, vi: cleanVi, pos: posKey };
        }
      }
      // 4. Semantic override ONLY for clear job/place/object NOUNS (never triggers for verbs/adjectives!)
      if (posKey === 'n') {
        var grp = detectSemanticGroup(wd.w, cleanVi, posKey);
        if (grp === 'job') {
          return { sent: 'After graduating from university, she plans to work as a ______.', hintVi: 'Sau khi tốt nghiệp đại học, cô ấy dự định làm nghề ______ (' + cleanVi + ').', ans: wd.w, vi: cleanVi, pos: posKey };
        }
        if (grp === 'place') {
          return { sent: 'We arranged to meet our classmates at the local ______ after school.', hintVi: 'Chúng tôi hẹn gặp các bạn cùng lớp tại ______ (' + cleanVi + ') sau giờ học.', ans: wd.w, vi: cleanVi, pos: posKey };
        }
        if (grp === 'object') {
          return { sent: 'Before leaving home, Mai put her new ______ neatly inside her bag.', hintVi: 'Trước khi ra khỏi nhà, Mai cất gọn ______ (' + cleanVi + ') vào trong túi.', ans: wd.w, vi: cleanVi, pos: posKey };
        }
      }
      // 5. Strict POS-matched grammatical fallback pool
      var pool = POS_FALLBACK_POOL[posKey] || POS_FALLBACK_POOL['n'];
      var cIdx = (usedCounters[posKey] || 0);
      usedCounters[posKey] = cIdx + 1;
      var chosen = pool[cIdx % pool.length];
      return { sent: chosen.s, hintVi: chosen.h.replace('{vi}', cleanVi), ans: wd.w, vi: cleanVi, pos: posKey };
    });
  }

  // Base64URL UTF-8 helpers
  function encodeTask(obj) {
    var json = JSON.stringify(obj);
    var bytes = new TextEncoder().encode(json);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decodeTask(str) {
    var b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  window.tvRecUrls = {};

  function findInSgkPools(w) {
    var nk = stripNonAlnum(w);
    var lk = String(w || '').toLowerCase().trim();
    var pools = [
      window.G6_UNITS_12, window.G7_UNITS_12, window.G8_UNITS_12, window.G9_UNITS_12, window.G10_TRACK_15,
      window.THPT10_UNITS_10, window.THPT11_UNITS_10, window.THPT12_UNITS_10, window.DAIHOC_TOPICS_10, window.DAIHOC_EXAMS_10,
      window.IELTS_MASTER && window.IELTS_MASTER.topics,
      window.VSTEP_MASTER && window.VSTEP_MASTER.topics,
      window.SAT_MASTER && window.SAT_MASTER.topics,
      window.TOEIC_MASTER && window.TOEIC_MASTER.parts
    ];
    for (var p = 0; p < pools.length; p++) {
      var arr = pools[p];
      if (!Array.isArray(arr)) continue;
      for (var i = 0; i < arr.length; i++) {
        var vc = arr[i].vocab || [];
        var exMap = arr[i].vocab_examples || {};
        for (var j = 0; j < vc.length; j++) {
          if (stripNonAlnum(vc[j][0]) === nk) {
            var foundEx = exMap[lk] || exMap[String(vc[j][0] || '').toLowerCase().trim()] || null;
            var sgkLk = String(vc[j][0] || '').toLowerCase().trim();
            var lockedSgkPos = BUILTIN_DICT[sgkLk] ? BUILTIN_DICT[sgkLk].pos
              : (COMMON_ADJ_MAP[sgkLk] ? 'adj'
              : (COMMON_VERB_MAP[sgkLk] ? 'v'
              : (COMMON_NOUN_MAP[sgkLk] ? 'n'
              : (vc[j][3] ? String(vc[j][3]).replace(/\.$/, '') : guessPos(vc[j][0], vc[j][2])))));
            return {
              w: vc[j][0],
              pos: lockedSgkPos,
              ipa: (BUILTIN_DICT[sgkLk] && BUILTIN_DICT[sgkLk].ipa) || vc[j][1],
              vi: normalizeStudentMeaning(vc[j][0], vc[j][2]),
              ex: (BUILTIN_DICT[sgkLk] && BUILTIN_DICT[sgkLk].ex) || (foundEx ? (foundEx.example || '') : ''),
              hintVi: (BUILTIN_DICT[sgkLk] && BUILTIN_DICT[sgkLk].hintVi) || (foundEx ? (foundEx.hint || '') : '')
            };
          }
        }
      }
    }
    return null;
  }

  function fetchWithTimeout(url, ms) {
    return new Promise(function(resolve, reject) {
      var done = false;
      var t = setTimeout(function() { if (!done) { done = true; reject(new Error('timeout')); } }, ms || 3500);
      fetch(url).then(function(r) {
        if (!done) {
          done = true; clearTimeout(t);
          if (!r.ok) reject(new Error('http ' + r.status));
          else r.json().then(resolve).catch(reject);
        }
      }).catch(function(e) { if (!done) { done = true; clearTimeout(t); reject(e); } });
    });
  }

  // Auto-enrich ONE pure English word/phrase via Built-in -> SGK -> 3-Layer Moderated APIs (dictionaryapi.dev + datamuse.com + MyMemory)
  function pickBestMeaningAndSafeExample(entries, word, preferPos) {
    var bestPos = '', bestSafeEx = '';
    var candidates = [];
    for (var ei = 0; ei < entries.length; ei++) {
      var ms = (entries[ei] && Array.isArray(entries[ei].meanings)) ? entries[ei].meanings : [];
      for (var mi = 0; mi < ms.length; mi++) {
        if (ms[mi]) candidates.push(ms[mi]);
      }
    }
    // Preserve dictionaryapi.dev's primary dictionary sense unless a strict preferPos is known!
    if (preferPos) {
      candidates.sort(function(a, b) {
        var pa = String(a.partOfSpeech || '').toLowerCase() === preferPos ? 0 : 1;
        var pb = String(b.partOfSpeech || '').toLowerCase() === preferPos ? 0 : 1;
        return pa - pb;
      });
    }
    if (candidates.length) {
      bestPos = preferPos ? mapPosFromApi(preferPos) : mapPosFromApi(candidates[0].partOfSpeech);
      for (var ci = 0; ci < candidates.length; ci++) {
        var curPos = mapPosFromApi(candidates[ci].partOfSpeech);
        if (curPos !== bestPos) continue; // STRICT POS LOCK: never pick an example from a different POS!
        var defs = Array.isArray(candidates[ci].definitions) ? candidates[ci].definitions : [];
        for (var di = 0; di < defs.length; di++) {
          var rawEx = defs[di] && defs[di].example ? String(defs[di].example).trim() : '';
          var masked = rawEx ? maskWordInSentence(rawEx, word) : '';
          if (rawEx && isValidTextbookSentence(rawEx) && masked && isSentenceMatchingPos(masked, bestPos)) {
            bestSafeEx = rawEx;
            return { pos: bestPos, ex: bestSafeEx };
          }
        }
      }
    }
    return { pos: bestPos, ex: '' };
  }

  // British-to-American spelling fallback for dictionaryapi.dev lookups (e.g. neighbourhood -> neighborhood)
  function toUsSpelling(w) {
    return String(w || '').toLowerCase()
      .replace(/our(hood|ite|s|ful|ing)?$/, 'or$1')
      .replace(/neighbourhood/, 'neighborhood')
      .replace(/neighbour/, 'neighbor')
      .replace(/colour/, 'color')
      .replace(/favourite/, 'favorite')
      .replace(/centre$/, 'center')
      .replace(/theatre$/, 'theater')
      .replace(/programme$/, 'program')
      .replace(/travelling/, 'traveling');
  }

  function enrichEnglishWord(rawLine) {
    var w = extractCleanEnglishWord(rawLine);
    if (!w) return Promise.resolve(null);
    var lk = w.toLowerCase();

    // 1. Built-in high-precision dictionary (prioritizes student meanings like kind = adj 'tốt bụng')
    if (BUILTIN_DICT[lk]) {
      var d = BUILTIN_DICT[lk];
      return Promise.resolve({ w: w, pos: d.pos, ipa: d.ipa, vi: d.vi, ex: d.ex, hintVi: d.hintVi || '' });
    }
    // 2. SGK pools (Grades 6–10) with embedded textbook examples
    var sgk = findInSgkPools(w);
    if (sgk) {
      return Promise.resolve(sgk);
    }

    // 3. Free public dictionary (dictionaryapi.dev, with UK->US spelling retry) + POS helper (datamuse.com) + Vietnamese translation (MyMemory)
    var guessedPos = guessPos(w, '');
    var lockedFullPos = COMMON_ADJ_MAP[lk] ? 'adjective' : (COMMON_VERB_MAP[lk] ? 'verb' : (COMMON_NOUN_MAP[lk] ? 'noun' : ''));
    var res = { w: w, pos: guessedPos, ipa: '/' + lk + '/', vi: '', ex: '', hintVi: '' };

    function applyDictJson(json) {
      if (Array.isArray(json) && json[0]) {
        var e = json[0];
        if (e.phonetic) res.ipa = e.phonetic;
        else if (Array.isArray(e.phonetics)) {
          for (var i = 0; i < e.phonetics.length; i++) {
            if (e.phonetics[i] && e.phonetics[i].text) { res.ipa = e.phonetics[i].text; break; }
          }
        }
        var picked = pickBestMeaningAndSafeExample(json, w, lockedFullPos);
        if (picked.pos && !lockedFullPos) res.pos = picked.pos;
        if (picked.ex) res.ex = picked.ex;
        return true;
      }
      return false;
    }

    var pDict = (w.indexOf(' ') === -1)
      ? fetchWithTimeout('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(lk), 3200)
          .then(applyDictJson)
          .catch(function() {
            var us = toUsSpelling(lk);
            if (us && us !== lk) {
              return fetchWithTimeout('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(us), 3000)
                .then(applyDictJson)
                .catch(function() {});
            }
          })
      : Promise.resolve();

    // Datamuse POS check (only when dictionaryapi.dev lacks entry and POS not locked)
    var pDm = (w.indexOf(' ') === -1 && !lockedFullPos)
      ? fetchWithTimeout('https://api.datamuse.com/words?sp=' + encodeURIComponent(lk) + '&md=p&max=1', 2800).then(function(dm) {
          if (Array.isArray(dm) && dm[0] && Array.isArray(dm[0].tags) && dm[0].tags.length) {
            var tag = String(dm[0].tags[0]).toLowerCase();
            if (!res.pos) {
              if (tag === 'adj') res.pos = 'adj';
              else if (tag === 'v') res.pos = 'v';
              else if (tag === 'adv') res.pos = 'adv';
              else if (tag === 'n') res.pos = 'n';
            }
          }
        }).catch(function() {})
      : Promise.resolve();

    var pVi = fetchWithTimeout('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(lk) + '&langpair=en|vi', 3200).then(function(json) {
      var tr = json && json.responseData && json.responseData.translatedText ? String(json.responseData.translatedText).trim() : '';
      if (tr && tr.toLowerCase() !== lk) res.vi = normalizeStudentMeaning(w, tr.replace(/\.$/, ''));
    }).catch(function() {});

    return Promise.all([pDict, pDm, pVi]).then(function() {
      if (COMMON_ADJ_MAP[lk]) res.pos = 'adj';
      else if (COMMON_VERB_MAP[lk]) res.pos = 'v';
      else if (COMMON_NOUN_MAP[lk]) res.pos = 'n';
      res.vi = normalizeStudentMeaning(w, res.vi);
      if (!res.vi) res.vi = w + ' (từ vựng chủ đề)';
      // Final safety + POS check on any external example before returning
      var mEx = res.ex ? maskWordInSentence(res.ex, w) : '';
      if (res.ex && (BANNED_SENSITIVE_RX.test(res.ex) || !isValidTextbookSentence(res.ex) || (mEx && !isSentenceMatchingPos(mEx, res.pos)))) res.ex = '';
      return res;
    });
  }

  // ==================== 1. TEACHER CORNER: 2 CLEAN SUB-TABS (2A | 2B) ====================
  function tvGetGradeUnits(g) {
    g = String(g || '6');
    if (g === '10' && Array.isArray(window.G10_TRACK_15)) return window.G10_TRACK_15;
    if (typeof window._gGetUnits === 'function') return window._gGetUnits(g);
    return window.G6_UNITS_12 || [];
  }

  window.tvActiveSubTab = '2a';

  window.tvSwitchSubTab = function(which) {
    window.tvActiveSubTab = which;
    var b2a = document.getElementById('tv-box-2a');
    var b2b = document.getElementById('tv-box-2b');
    var btn2a = document.getElementById('tv-subtab-2a');
    var btn2b = document.getElementById('tv-subtab-2b');
    if (b2a) b2a.style.display = (which === '2a' ? 'block' : 'none');
    if (b2b) b2b.style.display = (which === '2b' ? 'block' : 'none');
    if (btn2a) {
      btn2a.style.background = (which === '2a' ? 'linear-gradient(180deg,#a78bfa,#7c3aed)' : '#f1f5f9');
      btn2a.style.color = (which === '2a' ? '#fff' : '#334155');
      btn2a.style.borderBottom = (which === '2a' ? '4px solid #5b21b6' : '3px solid #cbd5e1');
    }
    if (btn2b) {
      btn2b.style.background = (which === '2b' ? 'linear-gradient(180deg,#38bdf8,#0284c7)' : '#f1f5f9');
      btn2b.style.color = (which === '2b' ? '#fff' : '#334155');
      btn2b.style.borderBottom = (which === '2b' ? '4px solid #0369a1' : '3px solid #cbd5e1');
    }
  };

  window.tvSwitchTcTab = function(tabNum) {
    var t1 = document.getElementById('tc-panel-exam');
    var t2 = document.getElementById('tc-panel-vocab');
    var b1 = document.getElementById('tc-tab-btn-1');
    var b2 = document.getElementById('tc-tab-btn-2');
    if (t1) t1.style.display = (tabNum === 1 ? 'block' : 'none');
    if (t2) t2.style.display = (tabNum === 2 ? 'block' : 'none');
    if (b1) {
      b1.style.background = (tabNum === 1 ? 'linear-gradient(180deg,#38bdf8,#0ea5e9)' : '#f1f5f9');
      b1.style.color = (tabNum === 1 ? '#fff' : '#334155');
      b1.style.borderBottomColor = (tabNum === 1 ? '#0369a1' : '#cbd5e1');
    }
    if (b2) {
      b2.style.background = (tabNum === 2 ? 'linear-gradient(180deg,#a78bfa,#8b5cf6)' : '#f1f5f9');
      b2.style.color = (tabNum === 2 ? '#fff' : '#334155');
      b2.style.borderBottomColor = (tabNum === 2 ? '#6d28d9' : '#cbd5e1');
    }
    if (tabNum === 2) {
      window.tvLoadGradeForVocab(document.getElementById('tv-g-sel')?.value || '6');
      window.tvSwitchSubTab(window.tvActiveSubTab || '2a');
    }
  };

  window.tvLoadGradeForVocab = function(g) {
    g = String(g || '6');
    var uSel = document.getElementById('tv-u-sel');
    if (!uSel) return;
    if (typeof window._gIsDataReady === 'function' && !window._gIsDataReady(g)) {
      uSel.innerHTML = '<option>Đang tải...</option>';
      window.ensureGradeDataLoaded(g, function() { window.tvLoadGradeForVocab(g); });
      return;
    }
    var units = tvGetGradeUnits(g);
    uSel.innerHTML = units.map(function(u, i) {
      return '<option value="' + i + '">' + esc(u.name || u.short) + '</option>';
    }).join('');
    window.tvLoadUnitWords();
  };

  window.tvUpdateSelWordCount = function() {
    var all = document.querySelectorAll('.tv-src-wchk');
    var chked = document.querySelectorAll('.tv-src-wchk:checked').length;
    var el = document.getElementById('tv-sel-word-cnt');
    if (el) {
      el.textContent = 'Đã chọn: ' + chked + ' / ' + all.length + ' từ (tối đa 20 từ/bài)';
      el.style.color = chked > 20 ? '#dc2626' : '#5b21b6';
    }
  };
  window.tvQuickPickWords = function(limit) {
    var cbs = document.querySelectorAll('.tv-src-wchk');
    cbs.forEach(function(c, i) { c.checked = (limit > 0 && i < limit); });
    window.tvUpdateSelWordCount();
  };
  window.tvLoadUnitWords = function() {
    var g = document.getElementById('tv-g-sel')?.value || '6';
    var uIdx = parseInt(document.getElementById('tv-u-sel')?.value || '0', 10) || 0;
    var box = document.getElementById('tv-unit-words-box');
    if (!box) return;
    var units = tvGetGradeUnits(g);
    var u = units[uIdx];
    if (!u || !Array.isArray(u.vocab) || !u.vocab.length) { box.innerHTML = '<i>Chưa có từ vựng trong mục này</i>'; window.tvUpdateSelWordCount(); return; }
    var exMap = u.vocab_examples || {};
    var defPick = Math.min(10, u.vocab.length);
    box.innerHTML = u.vocab.map(function(v, idx) {
      var rawPos = v[3] ? String(v[3]).trim() : '';
      var pos = rawPos ? rawPos.replace(/\.$/, '') : guessPos(v[0], v[2]);
      var exObj = exMap[String(v[0] || '').toLowerCase().trim()] || {};
      return '<label style="display:flex;align-items:center;gap:5px;padding:5px 7px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer;">' +
        '<input type="checkbox" class="tv-src-wchk" onchange="window.tvUpdateSelWordCount()" data-w="' + esc(v[0]) + '" data-pos="' + esc(pos) + '" data-ipa="' + esc(v[1]) + '" data-vi="' + esc(v[2]) + '" data-ex="' + esc(exObj.example || v[5] || '') + '" data-hint="' + esc(exObj.hint || '') + '"' + (idx < defPick ? ' checked' : '') + '/> ' +
        '<span><b>' + esc(v[0]) + '</b>' + (rawPos ? (' <i style="color:#7c3aed;font-size:11px;">(' + esc(rawPos) + ')</i>') : '') + ' <small style="color:#64748b;">' + esc(v[2]) + '</small></span></label>';
    }).join('');
    window.tvUpdateSelWordCount();
  };

  function collectWordsAsync() {
    if (window.tvActiveSubTab === '2b') {
      var raw = document.getElementById('tv-custom-ta')?.value || '';
      var lines = raw.split(/\r?\n/).map(function(x){ return x.trim(); }).filter(Boolean).slice(0, 20);
      if (!lines.length) return Promise.resolve([]);
      return Promise.all(lines.map(enrichEnglishWord)).then(function(arr) {
        return arr.filter(Boolean);
      });
    }
    var list = [];
    document.querySelectorAll('.tv-src-wchk:checked').forEach(function(c) {
      var it = {
        w: c.dataset.w,
        pos: c.dataset.pos,
        ipa: c.dataset.ipa,
        vi: c.dataset.vi,
        ex: c.dataset.ex || '',
        hintVi: c.dataset.hint || ''
      };
      list.push(it);
    });
    return Promise.resolve(list.slice(0, 20));
  }

  function tvBuildWorksheetHtml(cfg) {
    var partTitles = {
      1: 'PHẦN I. NGHE PHÁT ÂM & XẾP CHỮ CÁI',
      2: 'PHẦN II. LUYỆN ĐỌC PHÁT ÂM AI',
      3: 'PHẦN III. ĐIỀN TỪ MỚI VÀO CHỖ TRỐNG THEO NGỮ CẢNH',
      4: 'PHẦN IV. ĐẶT 1 CÂU TIẾNG ANH ỨNG DỤNG CHO MỖI TỪ',
      5: 'PHẦN V. TRẮC NGHIỆM KIỂM TRA NGHĨA NHANH'
    };
    var cloze = buildContextCloze(cfg.words);
    var html = '<div style="font-size:13px;">' +
      '<p style="text-align:center;font-size:16px;font-weight:bold;margin:2px 0;">PHIẾU GIAO TỪ MỚI &amp; CỤM TỪ MỚI — ' + esc(cfg.t.toUpperCase()) + '</p>' +
      '<p style="text-align:center;font-size:12px;margin:2px 0;"><i>Chuyên mục: ' + (typeof window.ltaTrackLabel === 'function' ? window.ltaTrackLabel(cfg.g) : ('Lớp ' + cfg.g)) + ' • Số lượng: ' + cfg.words.length + ' từ • Nhiệm vụ: ' + cfg.parts.map(function(p){ return 'Phần ' + ['I','II','III','IV','V'][p-1]; }).join(', ') + '</i></p>' +
      '<p style="border-bottom:1px dashed #64748b;padding-bottom:6px;"><b>Họ và tên:</b> .............................................. &nbsp;&nbsp; <b>Lớp:</b> ......... &nbsp;&nbsp; <b>Điểm:</b> ......... / 10</p>' +
      '<table border="1" cellspacing="0" cellpadding="5" style="width:100%;border-collapse:collapse;font-size:12px;margin:8px 0;"><tr><th>STT</th><th>Từ / Cụm từ</th><th>Từ loại</th><th>Phiên âm IPA</th><th>Nghĩa tiếng Việt</th></tr>' +
      cfg.words.map(function(it, i) {
        return '<tr><td align="center">' + (i+1) + '</td><td><b>' + esc(it.w) + '</b></td><td>' + esc(fullPosLabel(it.pos)) + '</td><td>' + esc(it.ipa) + '</td><td>' + esc(it.vi) + '</td></tr>';
      }).join('') + '</table>';
    cfg.parts.forEach(function(p) {
      html += '<h4 style="margin:10px 0 4px;color:#1e3a8a;border-bottom:1px solid #cbd5e1;">' + partTitles[p] + '</h4>';
      if (p === 1) html += '<p style="font-size:12px;">Học sinh sắp xếp các chữ cái bị xáo trộn thành từ/cụm từ đúng và đọc to 3 lần.</p>';
      if (p === 2) html += '<p style="font-size:12px;">Học sinh thu âm đọc từng từ bằng AI trên luyentienganh365.com và nghe lại giọng đối chiếu mẫu.</p>';
      if (p === 3) {
        html += '<p style="font-size:12px;"><b>Word bank:</b> ' + cfg.words.map(function(x){ return esc(x.w); }).join(' • ') + '</p>';
        cloze.forEach(function(c, i) {
          html += '<p style="font-size:12px;margin:3px 0;">' + (i+1) + '. ' + esc(c.sent) + '</p>';
        });
      }
      if (p === 4) {
        cfg.words.forEach(function(it, i) {
          html += '<p style="font-size:12px;margin:5px 0;">' + (i+1) + '. <b>' + esc(it.w) + '</b>: ....................................................................................................</p>';
        });
      }
      if (p === 5) {
        cfg.words.forEach(function(it, i) {
          html += '<p style="font-size:12px;margin:3px 0;">' + (i+1) + '. Nghĩa của <b>' + esc(it.w) + '</b> là: ........................................</p>';
        });
      }
    });
    return html + '</div>';
  }

  window.tvExport = function(mode) {
    var msg = document.getElementById('tv-export-msg');
    var title = (document.getElementById('tv-title-inp')?.value || 'Bài Tập Từ Mới & Cụm Từ Mới').trim();
    var g = document.getElementById('tv-g-sel')?.value || '6';
    var parts = [];
    [1, 2, 3, 4, 5].forEach(function(k) {
      var cb = document.getElementById('tv-part-chk-' + k);
      if (cb && cb.checked) parts.push(k);
    });
    if (!parts.length) {
      if (msg) { msg.style.color = '#dc2626'; msg.textContent = '⚠️ Vui lòng tích chọn ít nhất 1 nhiệm vụ (Phần I–V)!'; }
      return Promise.resolve(false);
    }
    if (msg) { msg.style.color = '#0284c7'; msg.textContent = '⏳ Đang tự động tra từ loại, IPA, nghĩa tiếng Việt & câu ngữ cảnh...'; }

    return collectWordsAsync().then(function(words) {
      if (!words.length) {
        if (msg) { msg.style.color = '#dc2626'; msg.textContent = '⚠️ Vui lòng chọn hoặc nhập ít nhất 1 từ tiếng Anh!'; }
        return false;
      }
      var cfg = { t: title, g: String(g), parts: parts, words: words };
      try { if (typeof window.gtag === 'function') window.gtag('event', 'teacher_assignment_created', { type: 'vocab', export_mode: String(mode || '') }); } catch (e) {}
      if (mode === 'zalo') {
        var token = encodeTask(cfg);
        var base = (location.protocol === 'file:' ? location.href.split('?')[0] : location.origin + location.pathname);
        var url = base + '?vtask=' + token;
        window._tvLastLink = url;
        window._tvLastCfg = cfg;
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).catch(function(){});
        if (msg) {
          msg.style.color = '#15803d';
          msg.innerHTML = '✅ Đã tra từ điển &amp; tạo link giao bài (' + cfg.words.length + ' từ • ' + cfg.parts.length + ' phần)!<br/>' +
            '<a href="' + url + '" style="color:#0284c7;text-decoration:underline;word-break:break-all;">' + esc(url.slice(0, 95)) + '...</a><br/>' +
            '<button type="button" id="tv-open-preview-btn" onclick="document.getElementById(\'g6-tc-modal\').style.display=\'none\';window.tvOpenStudentRoom(window._tvLastCfg);" style="margin-top:6px;background:#8b5cf6;color:#fff;border:none;border-bottom:3px solid #6d28d9;padding:6px 12px;border-radius:8px;font-weight:800;cursor:pointer;">👁️ Mở Thử Phòng Học Học Sinh</button>';
        }
        return true;
      }
      var sheetHtml = tvBuildWorksheetHtml(cfg);
      if (mode === 'pdf') {
        if (typeof window.openG6PdfReport === 'function') {
          window.openG6PdfReport('teacher_exam', sheetHtml, '📚 PHIẾU GIAO TỪ MỚI & CỤM TỪ MỚI');
        }
        if (msg) { msg.style.color = '#0369a1'; msg.textContent = '✅ Đã mở bản xem trước PDF A4 (' + cfg.words.length + ' từ)!'; }
        return true;
      }
      if (mode === 'word') {
        var wordDoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Phieu Tu Moi</title><style>@page{size:A4;margin:1.8cm;}body{font-family:"Times New Roman",serif;font-size:12pt;}table{border-collapse:collapse;}</style></head><body>' + sheetHtml + '</body></html>';
        try {
          var blob = new Blob(['\ufeff', wordDoc], { type: 'application/msword' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'Phieu_Tu_Moi_Lop' + cfg.g + '.doc';
          document.body.appendChild(a); a.click();
          setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
          if (msg) { msg.style.color = '#1d4ed8'; msg.textContent = '✅ Đã tải file Word: ' + a.download + '!'; }
        } catch (e) {}
        return true;
      }
      return true;
    });
  };

  function upgradeTeacherModalTo2Tabs() {
    var m = document.getElementById('g6-tc-modal');
    if (!m || m.dataset.tvUpgraded === '1') return;
    var inner = m.firstElementChild;
    if (!inner) return;
    m.dataset.tvUpgraded = '1';
    inner.style.maxWidth = '720px';

    var header = inner.children[0];
    if (header) {
      var titleEl = header.querySelector('strong');
      if (titleEl) titleEl.innerHTML = '👩‍🏫 Góc Giáo Viên — Giao Bài &amp; Từ Mới';
    }
    var examPanel = document.createElement('div');
    examPanel.id = 'tc-panel-exam';
    while (inner.children.length > 1) examPanel.appendChild(inner.children[1]);

    var tabBar = document.createElement('div');
    tabBar.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:11px;';
    tabBar.innerHTML =
      '<button type="button" id="tc-tab-btn-1" onclick="window.tvSwitchTcTab(1)" style="padding:9px 8px;border:none;border-bottom:4px solid #0369a1;border-radius:11px;background:linear-gradient(180deg,#38bdf8,#0ea5e9);color:#fff;font-weight:800;font-size:13px;cursor:pointer;">📝 Ra Đề Theo Unit</button>' +
      '<button type="button" id="tc-tab-btn-2" onclick="window.tvSwitchTcTab(2)" style="padding:9px 8px;border:none;border-bottom:4px solid #cbd5e1;border-radius:11px;background:#f1f5f9;color:#334155;font-weight:800;font-size:13px;cursor:pointer;">📚 Giao Từ Mới &amp; Cụm Từ Mới</button>';

    var hasThpt = !!document.querySelector('[data-grade="thpt10"], #gcard-thpt10') || typeof window.ensureIntlDataLoaded === 'function' || typeof window.THPT10_UNITS_10 !== 'undefined';
    var vocabPanel = document.createElement('div');
    vocabPanel.id = 'tc-panel-vocab';
    vocabPanel.style.display = 'none';
    vocabPanel.innerHTML =
      '<div style="display:grid;gap:9px;font-size:12.5px;">' +
        '<div><label style="font-weight:800;display:block;margin-bottom:3px;">1. Tiêu đề bài giao:</label>' +
          '<input id="tv-title-inp" value="Bài Tập Từ Mới Tuần Này" style="width:100%;box-sizing:border-box;padding:7px 9px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:700;"/></div>' +
        /* Independent 2A / 2B sub-tab bar */
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
          '<button type="button" id="tv-subtab-2a" onclick="window.tvSwitchSubTab(\'2a\')" style="padding:8px 8px;border:none;border-bottom:4px solid #5b21b6;border-radius:10px;background:linear-gradient(180deg,#a78bfa,#7c3aed);color:#fff;font-weight:800;font-size:12.5px;cursor:pointer;">📚 Từ Có Sẵn Theo Unit</button>' +
          '<button type="button" id="tv-subtab-2b" onclick="window.tvSwitchSubTab(\'2b\')" style="padding:8px 8px;border:none;border-bottom:3px solid #cbd5e1;border-radius:10px;background:#f1f5f9;color:#334155;font-weight:800;font-size:12.5px;cursor:pointer;">✍️ Từ Mới / Cụm Từ Tự Nhập</button>' +
        '</div>' +
        /* Sub-Tab 2A: SGK Unit Words */
        '<div id="tv-box-2a" style="background:#f5f3ff;border:1.5px solid #ddd6fe;border-radius:10px;padding:9px;">' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;">' +
            '<select id="tv-g-sel" onchange="window.tvLoadGradeForVocab(this.value)" style="padding:6px 8px;border:1.5px solid #c4b5fd;border-radius:7px;font-weight:800;">' +
              '<optgroup label="THCS &amp; Tuyển Sinh 10">' +
                '<option value="6">📘 Lớp 6</option><option value="7">📗 Lớp 7</option><option value="8">📙 Lớp 8</option><option value="9">📕 Lớp 9</option><option value="10">🎓 Ôn Thi Vào 10</option>' +
              '</optgroup>' +
              (hasThpt ? (
                '<optgroup label="THPT &amp; Tốt Nghiệp THPT">' +
                  '<option value="thpt10">🏛️ Lớp 10 (THPT)</option><option value="thpt11">🚀 Lớp 11 (THPT)</option><option value="thpt12">👑 Lớp 12 (THPT)</option><option value="daihoc">🎯 Luyện Thi Tốt Nghiệp THPT</option>' +
                '</optgroup>' +
                '<optgroup label="Chứng Chỉ Quốc Tế">' +
                  '<option value="ielts">🌍 Luyện Thi IELTS</option><option value="sat">📝 Digital SAT (RW)</option><option value="vstep">🎓 VSTEP (B1 – B2)</option><option value="toeic">💼 Luyện Thi TOEIC</option>' +
                '</optgroup>'
              ) : '') +
            '</select>' +
            '<select id="tv-u-sel" onchange="window.tvLoadUnitWords()" style="flex:1;min-width:160px;padding:6px 8px;border:1.5px solid #c4b5fd;border-radius:7px;font-weight:700;"></select>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:5px;margin-bottom:6px;">' +
            '<span id="tv-sel-word-cnt" style="font-size:11.5px;font-weight:800;color:#5b21b6;">Đã chọn: 0 từ</span>' +
            '<div style="display:flex;flex-wrap:wrap;gap:4px;">' +
              '<button type="button" onclick="window.tvQuickPickWords(8)" style="padding:3px 7px;border-radius:6px;border:1px solid #c4b5fd;background:#fff;color:#5b21b6;font-size:11px;font-weight:800;cursor:pointer;">Chọn 8 từ</button>' +
              '<button type="button" onclick="window.tvQuickPickWords(12)" style="padding:3px 7px;border-radius:6px;border:1px solid #c4b5fd;background:#fff;color:#5b21b6;font-size:11px;font-weight:800;cursor:pointer;">Chọn 12 từ</button>' +
              '<button type="button" onclick="window.tvQuickPickWords(20)" style="padding:3px 7px;border-radius:6px;border:1px solid #c4b5fd;background:#ede9fe;color:#5b21b6;font-size:11px;font-weight:800;cursor:pointer;">Tối đa 20 từ</button>' +
              '<button type="button" onclick="window.tvQuickPickWords(0)" style="padding:3px 7px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#475569;font-size:11px;font-weight:800;cursor:pointer;">Bỏ chọn</button>' +
            '</div>' +
          '</div>' +
          '<div id="tv-unit-words-box" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:5px;max-height:195px;overflow-y:auto;"></div>' +
        '</div>' +
        /* Sub-Tab 2B: Pure English Custom Words (auto-enriched!) */
        '<div id="tv-box-2b" style="display:none;background:#f0f9ff;border:1.5px solid #7dd3fc;border-radius:10px;padding:9px;">' +
          '<div style="font-weight:800;color:#0369a1;margin-bottom:4px;">Chỉ cần gõ / dán mỗi dòng 1 từ hoặc cụm từ tiếng Anh (tự động tra Từ loại, IPA, Nghĩa Việt &amp; Câu ví dụ):</div>' +
          '<textarea id="tv-custom-ta" rows="5" placeholder="trend\naccessory\nsoftware engineer\nfashion designer\ndestroy" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1.5px solid #38bdf8;border-radius:8px;font-family:inherit;font-size:13px;font-weight:700;"></textarea>' +
          '<div style="font-size:11px;color:#475569;margin-top:3px;">💡 Nếu thầy cô lỡ dán kèm số thứ tự hay nghĩa cũ, hệ thống tự bóc tách giữ đúng từ tiếng Anh.</div>' +
        '</div>' +
        '<div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:10px;padding:9px;">' +
          '<div style="font-weight:800;color:#15803d;margin-bottom:5px;">Tích chọn nhiệm vụ giao cho học sinh (5 Phần):</div>' +
          '<label style="display:flex;gap:6px;margin:3px 0;font-weight:700;"><input type="checkbox" id="tv-part-chk-1" checked/> Phần I. Nghe Phát Âm &amp; Xếp Chữ Cái Nhớ Mặt Từ</label>' +
          '<label style="display:flex;gap:6px;margin:3px 0;font-weight:700;"><input type="checkbox" id="tv-part-chk-2" checked/> Phần II. Luyện Đọc Phát Âm AI &amp; Nghe Lại Giọng Em</label>' +
          '<label style="display:flex;gap:6px;margin:3px 0;font-weight:700;"><input type="checkbox" id="tv-part-chk-3" checked/> Phần III. Điền Từ Mới Vào Chỗ Trống Theo Ngữ Cảnh (1 từ = 1 câu)</label>' +
          '<label style="display:flex;gap:6px;margin:3px 0;font-weight:700;"><input type="checkbox" id="tv-part-chk-4" checked/> Phần IV. Đặt 1 Câu Tiếng Anh Ứng Dụng Cho Mỗi Từ Mới</label>' +
          '<label style="display:flex;gap:6px;margin:3px 0;font-weight:700;"><input type="checkbox" id="tv-part-chk-5" checked/> Phần V. Trắc Nghiệm Kiểm Tra Nghĩa Nhanh</label>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:7px;">' +
          '<button type="button" id="tv-btn-zalo" onclick="window.tvExport(\'zalo\')" style="background:#22c55e;color:#fff;border:none;border-bottom:4px solid #15803d;padding:9px 13px;border-radius:10px;font-weight:800;font-size:12.5px;cursor:pointer;">🔗 Tạo Link Zalo</button>' +
          '<button type="button" id="tv-btn-pdf" onclick="window.tvExport(\'pdf\')" style="background:#ef4444;color:#fff;border:none;border-bottom:4px solid #b91c1c;padding:9px 13px;border-radius:10px;font-weight:800;font-size:12.5px;cursor:pointer;">📕 Xuất File PDF A4</button>' +
          '<button type="button" id="tv-btn-word" onclick="window.tvExport(\'word\')" style="background:#2563eb;color:#fff;border:none;border-bottom:4px solid #1d4ed8;padding:9px 13px;border-radius:10px;font-weight:800;font-size:12.5px;cursor:pointer;">📄 Tải File Word (.doc)</button>' +
        '</div>' +
        '<div id="tv-export-msg" style="font-size:12.5px;font-weight:800;word-break:break-all;"></div>' +
      '</div>';

    inner.appendChild(tabBar);
    inner.appendChild(examPanel);
    inner.appendChild(vocabPanel);
  }

  var origOpen = window.openG6TeacherUnitModal;
  window.openG6TeacherUnitModal = function() {
    if (typeof origOpen === 'function') origOpen();
    upgradeTeacherModalTo2Tabs();
    window.tvSwitchTcTab(1);
  };
  setTimeout(function() {
    if (typeof window.openG6TeacherUnitModal === 'function' && !window.openG6TeacherUnitModal._tvWrapped) {
      var prev = window.openG6TeacherUnitModal;
      window.openG6TeacherUnitModal = function() {
        prev();
        upgradeTeacherModalTo2Tabs();
      };
      window.openG6TeacherUnitModal._tvWrapped = true;
    }
  }, 600);

  // ==================== 2. STUDENT 5-PART VOCABULARY ROOM ====================
  window.tvState = null;

  function shuf(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // STRICT Latin letters only (a-z, A-Z) for Word Scramble!
  function buildScramble(word) {
    var letters = String(word || '').replace(/[^a-zA-Z]/g, '').split('');
    var s = shuf(letters);
    if (s.join('') === letters.join('') && s.length > 1) s.reverse();
    return s;
  }
  function formatPhraseProgress(word, pickedLetters) {
    var groups = String(word || '').trim().split(/\s+/);
    var pos = 0;
    return groups.map(function(gw) {
      var len = gw.replace(/[^a-zA-Z]/g, '').length;
      var chunk = pickedLetters.slice(pos, pos + len);
      pos += len;
      if (!chunk.length) return '_'.repeat(Math.min(len, 6));
      return chunk + (chunk.length < len ? '_'.repeat(Math.min(len - chunk.length, 4)) : '');
    }).join('   ');
  }

  window.tvPlayWord = function(w, rate) {
    if (typeof window._sayG6 === 'function') window._sayG6(w, rate || 0.92);
  };

  window.tvScPick = function(wi, ci) {
    var st = window.tvState.scramble[wi];
    if (!st || st.done || st.picked.indexOf(ci) !== -1) return;
    st.picked.push(ci);
    var built = st.picked.map(function(idx){ return st.pool[idx]; }).join('').toLowerCase();
    var target = window.tvState.cfg.words[wi].w.replace(/[^a-zA-Z]/g, '').toLowerCase();
    if (built.length === target.length) {
      st.done = (built === target);
      st.bad = !st.done;
      if (st.done) window.tvPlayWord(window.tvState.cfg.words[wi].w, 0.92);
    } else st.bad = false;
    window.tvRenderRoom();
  };
  window.tvScReset = function(wi) {
    var st = window.tvState.scramble[wi];
    if (!st) return;
    st.picked = []; st.done = false; st.bad = false;
    st.pool = buildScramble(window.tvState.cfg.words[wi].w);
    window.tvRenderRoom();
  };
  window.tvScHint = function(wi) {
    var st = window.tvState.scramble[wi];
    var target = window.tvState.cfg.words[wi].w.replace(/[^a-zA-Z]/g, '');
    var okPref = [];
    for (var i = 0; i < st.picked.length; i++) {
      if (st.pool[st.picked[i]].toLowerCase() === target[i].toLowerCase()) okPref.push(st.picked[i]);
      else break;
    }
    st.picked = okPref;
    if (st.picked.length < target.length) {
      var need = target[st.picked.length].toLowerCase();
      for (var j = 0; j < st.pool.length; j++) {
        if (st.pool[j].toLowerCase() === need && st.picked.indexOf(j) === -1) { st.picked.push(j); break; }
      }
    }
    var built = st.picked.map(function(idx){ return st.pool[idx]; }).join('').toLowerCase();
    st.done = (built === target.toLowerCase());
    st.bad = false;
    window.tvRenderRoom();
  };

  window.tvReplayOwnVoice = function(wi) {
    var url = window.tvRecUrls[wi];
    if (!url) return;
    try { new Audio(url).play(); } catch (e) {}
  };

  window.tvEvaluatePron = function(wi, spokenTxt) {
    var target = window.tvState.cfg.words[wi].w;
    var tNorm = normW(target), sNorm = normW(spokenTxt);
    var tWords = tNorm.split(/\s+/).filter(Boolean);
    var sWords = sNorm.split(/\s+/).filter(Boolean);
    var ok = 0, tokensHtml = [], wrongWords = [];
    tWords.forEach(function(tw) {
      if (sWords.indexOf(tw) !== -1) {
        ok++;
        tokensHtml.push('<span style="background:#dcfce7;color:#15803d;border:1px solid #86efac;padding:2px 8px;border-radius:7px;font-weight:800;">✅ ' + esc(tw) + '</span>');
      } else {
        wrongWords.push(tw);
        tokensHtml.push('<button type="button" onclick="window.tvPlayWord(\'' + esc(tw) + '\',0.68)" style="background:#fee2e2;color:#b91c1c;border:1px solid #f87171;padding:2px 8px;border-radius:7px;font-weight:800;cursor:pointer;text-decoration:underline wavy #dc2626;">❌ ' + esc(tw) + '</button>');
      }
    });
    var pct = Math.round((ok / Math.max(1, tWords.length)) * 100);
    var tip = wrongWords.length ? ('💡 Cần sửa: chạm từ màu đỏ để nghe chậm 0.68× rồi đọc lại rõ âm đầu & âm cuối!') : '🎉 Đọc rất chuẩn!';
    window.tvState.pron[wi] = {
      pct: pct, wrongWords: wrongWords, heard: spokenTxt,
      html: '<div style="margin-top:6px;padding:8px;background:#fff;border:1.5px solid #cbd5e1;border-radius:9px;">' +
        '<div style="font-size:12.5px;font-weight:800;margin-bottom:4px;">Điểm phát âm: <span style="color:' + (pct >= 80 ? '#15803d' : (pct >= 50 ? '#b45309' : '#dc2626')) + ';">' + pct + '%</span> • AI nghe: <i>"' + esc(spokenTxt || 'chưa rõ') + '"</i></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;">' + tokensHtml.join('') + '</div>' +
        '<div style="font-size:11.5px;font-weight:700;color:#92400e;margin-top:4px;">' + tip + '</div></div>'
    };
    window.tvRenderRoom();
  };

  window.tvRecordPron = function(wi) {
    var msg = document.getElementById('tv-rec-msg-' + wi);
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (msg) msg.textContent = '⚠️ Thiết bị/trình duyệt không hỗ trợ nhận diện giọng nói. Dùng Chrome để đọc chấm điểm AI nhé!';
      return;
    }
    var mediaRec = null, chunks = [];
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof window.MediaRecorder === 'function') {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
        try {
          mediaRec = new window.MediaRecorder(stream);
          chunks = [];
          mediaRec.ondataavailable = function(e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
          mediaRec.onstop = function() {
            if (chunks.length) {
              var blob = new Blob(chunks, { type: 'audio/webm' });
              if (window.tvRecUrls[wi]) try { URL.revokeObjectURL(window.tvRecUrls[wi]); } catch (e) {}
              window.tvRecUrls[wi] = URL.createObjectURL(blob);
              window.tvRenderRoom(); // Unlocks orange Replay Own Voice button!
            }
            stream.getTracks().forEach(function(t) { t.stop(); });
          };
          mediaRec.start();
        } catch (err) {}
      }).catch(function() {});
    }
    try {
      var rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = false;
      if (msg) msg.textContent = '🎙️ Đang nghe em đọc "' + window.tvState.cfg.words[wi].w + '"...';
      rec.onresult = function(ev) {
        var said = (ev.results && ev.results[0] && ev.results[0][0]) ? ev.results[0][0].transcript : '';
        if (mediaRec && mediaRec.state === 'recording') try { mediaRec.stop(); } catch (e) {}
        window.tvEvaluatePron(wi, said);
      };
      rec.onerror = function() {
        if (mediaRec && mediaRec.state === 'recording') try { mediaRec.stop(); } catch (e) {}
        if (msg) msg.textContent = '⚠️ Chưa nghe rõ giọng, em bấm thử lại nhé!';
      };
      rec.start();
    } catch (e) {
      if (msg) msg.textContent = '⚠️ Không thể khởi động Micro trên thiết bị này.';
    }
  };

  // ==================== PART IV: VIETLIISH + LANGUAGETOOL AUTO-REWRITE ENGINE (v94) ====================
  var VIET_ADJS = 'popular|famous|expensive|cheap|beautiful|nice|good|bad|big|small|new|old|modern|ancient|important|useful|helpful|interesting|boring|exciting|friendly|kind|shy|lazy|tidy|clean|dirty|noisy|quiet|bright|dark|crowded|peaceful|convenient|happy|sad|smart|clever|creative|active|confident|healthy|strong|weak|tall|short|long|wide|narrow|heavy|light|fresh|delicious|tasty|funny|amazing|wonderful|dangerous|safe|difficult|easy|hard|soft|warm|cold|hot|cool|young|rich|poor|busy|free|lucky|polite|rude|strict|calm|brave|special|traditional|sustainable|global|local|digital|smart|portable|comfortable|valuable|unique|rare|common|simple|natural|green|blue|red|white|black|yellow|pink|purple|orange';
  var VIET_NOUN_RX = '(?:software engineer|fashion designer|community helper|boarding school|town house|country house|living room|art gallery|railway station|floating market|space station|nursing home|concert hall|musical instrument|horror film|solar panel|wind turbine|school bag|pencil case|pencil sharpener|trend|accessory|video|movie|film|dress|shirt|book|school|house|home|room|desk|city|town|village|park|river|friend|student|teacher|doctor|engineer|designer|worker|job|career|game|sport|song|story|idea|plan|habit|food|dish|drink|lesson|class|test|exam|app|website|phone|laptop|robot|car|bus|bike|bicycle|bag|watch|hat|shoe|flower|tree|garden|beach|island|mountain|problem|solution|hobby|music|art|festival|energy|planet|animal|pet|library|canteen|playground|wardrobe|experiment|neighbourhood|neighborhood|rubbish|uniform|compass|calculator|notebook|classroom|subject|classmate|artisan|pottery|heritage|environment|pollution|scholarship|confidence|technology)';
  var COUNTABLE_SG_RX = '^(?:trend|accessory|software engineer|fashion designer|community helper|student|teacher|doctor|engineer|designer|worker|friend|classmate|school|house|home|room|desk|city|town|village|park|river|book|notebook|pen|pencil|bag|watch|phone|laptop|robot|car|bus|bike|bicycle|dress|shirt|hat|film|movie|video|game|sport|song|story|idea|plan|habit|lesson|problem|solution|hobby|festival|planet|animal|pet|library|canteen|playground|wardrobe|experiment|uniform|compass|calculator|classroom|subject|artisan|scholarship|job|career)$';

  function capitalizeAndPunctuate(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    s = s.replace(/\s+([.,!?;:])/g, '$1');
    // Capitalize first letter
    s = s.charAt(0).toUpperCase() + s.slice(1);
    // Ensure terminal punctuation
    if (!/[.!?]$/.test(s)) s += '.';
    return s;
  }

  // Step 1: Deterministic Vietlish grammar & word-order fixer
  function applyVietlishFixes(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    var reasons = [];
    if (!s) return { text: '', reasons: [] };

    // 1a. Social platforms & brand casing / preposition ("in Tiktok" -> "on TikTok")
    var p1 = s.replace(/\bin\s+(tiktok|facebook|youtube|instagram|zalo)\b/gi, function(_, plat) {
      var map = { tiktok: 'TikTok', facebook: 'Facebook', youtube: 'YouTube', instagram: 'Instagram', zalo: 'Zalo' };
      reasons.push('Dùng giới từ "on" cho mạng xã hội (on ' + map[plat.toLowerCase()] + ')');
      return 'on ' + map[plat.toLowerCase()];
    });
    if (p1 !== s) s = p1;
    s = s.replace(/\btiktok\b/gi, 'TikTok').replace(/\bfacebook\b/gi, 'Facebook').replace(/\byoutube\b/gi, 'YouTube').replace(/\binstagram\b/gi, 'Instagram').replace(/\bzalo\b/gi, 'Zalo');

    // 1b. Linking/desire verb missing "to" ("is become" -> "is to become", "want become" -> "want to become")
    var p2 = s.replace(/\b(is|was|are|were|want|wants|wanted|hope|hopes|decide|decided|try|tries|need|needs|plan|plans|learn|learns|like|likes|love|loves|would like|prefer)\s+(become|be|go|do|make|learn|study|buy|build|create|protect|preserve|help|work|live|travel|visit|play|read|write|speak|listen|watch|eat|drink|save|reduce|recycle|improve|develop|achieve|join|find|give|take|keep)\b/gi, function(_, v1, v2) {
      reasons.push('Thiếu "to" trước động từ nguyên mẫu (' + v1 + ' to ' + v2 + ')');
      return v1 + ' to ' + v2;
    });
    if (p2 !== s) s = p2;

    // 1c. Vietlish "has/have + very + noun + adj" -> "has/have a very + adj + noun"
    var rxVeryInv = new RegExp('\\b(very|really|quite|so)\\s+(' + VIET_NOUN_RX + ')\\s+(' + VIET_ADJS + ')\\b', 'gi');
    var p3 = s.replace(rxVeryInv, function(_, adv, noun, adj) {
      reasons.push('Lỗi đặt tính từ sau danh từ (' + adv + ' ' + adj + ' ' + noun + ')');
      return adv + ' ' + adj + ' ' + noun;
    });
    if (p3 !== s) s = p3;

    // 1d. Vietlish "noun + adj" inversion (e.g. "software engineer famous" -> "famous software engineer", "trend popular" -> "popular trend")
    var rxNounAdj = new RegExp('\\b(' + VIET_NOUN_RX + ')\\s+(' + VIET_ADJS + ')\\b', 'gi');
    var p4 = s.replace(rxNounAdj, function(full, noun, adj, offset, whole) {
      // Skip valid predicative structures like "The room is very..." (preceded by no noun issue)
      var before = whole.slice(0, offset).trim().toLowerCase();
      // Keep valid "make/keep/find/consider + noun + adj" (e.g. "keep his desk tidy", "make the room bright")
      if (/\b(make|makes|made|keep|keeps|kept|find|finds|found|feel|feels|consider|paint|painted|call|called)\s+(?:my|your|his|her|our|their|the|this|that|a|an)?$/.test(before)) {
        return full;
      }
      // Keep valid "to be + noun" not matching here; here noun is followed directly by standalone adjective
      // Also avoid flipping if followed by a preposition indicating valid complement like "famous for" / "good at" / "full of"
      var after = whole.slice(offset + full.length).trim().toLowerCase();
      if (/^(for|at|with|of|to|about|from|in)\b/.test(after) && /\b(famous|good|bad|interested|excited|proud|afraid|fond|keen|ready|full|different|similar|familiar|popular)\b/i.test(adj)) {
        // Still flip when immediately after article/linking verb like "a software engineer famous for..." -> "a famous software engineer for" only if clearly Vietlish? Keep simple: flip if no preposition OR preceded by is/has/a/an
        if (!/\b(a|an|is|was|are|were|very|really)\s*$/.test(before)) return full;
      }
      reasons.push('Lỗi đặt tính từ sau danh từ (' + adj + ' ' + noun + ')');
      return adj + ' ' + noun;
    });
    if (p4 !== s) s = p4;

    // 1e. Missing article "a/an" before singular countable (adj/adv+adj) + noun phrase
    var rxMissingArt = new RegExp('\\b(is|was|has|have|am|are|become|became|want to be|wants to be)\\s+((?:(?:very|really|quite)\\s+)?(?:' + VIET_ADJS + ')\\s+)?(' + VIET_NOUN_RX + ')\\b', 'gi');
    var p5 = s.replace(rxMissingArt, function(full, verb, mod, noun, offset, whole) {
      mod = mod || '';
      var nLow = noun.toLowerCase();
      if (!new RegExp(COUNTABLE_SG_RX, 'i').test(nLow)) return full;
      var beforeCheck = (mod + noun).trim().toLowerCase();
      var nextPart = whole.slice(offset + full.length);
      // Skip if pluralized noun immediately or followed by another noun modifier (e.g. "is trend video")
      if (/^s\b/i.test(nextPart)) return full;
      var firstWord = beforeCheck.split(/\s+/)[0];
      var art = /^[aeiou]/i.test(firstWord) ? 'an' : 'a';
      reasons.push('Thiếu mạo từ "' + art + '" trước cụm danh từ đếm được số ít');
      return verb + ' ' + art + ' ' + (mod + noun).trim();
    });
    if (p5 !== s) s = p5;

    // Avoid accidental double articles ("a a", "an a")
    s = s.replace(/\b(a|an|the)\s+(a|an)\b/gi, '$1');

    // Clean punctuation/capitalization
    var origTrim = String(raw || '').trim();
    s = capitalizeAndPunctuate(s);
    if (!reasons.length && origTrim && s !== origTrim) {
      if (!/^[A-Z]/.test(origTrim)) reasons.push('Viết hoa chữ cái đầu câu');
      if (!/[.!?]$/.test(origTrim)) reasons.push('Thiếu dấu chấm kết thúc câu');
    }
    return { text: s, reasons: reasons };
  }

  // Step 2: LanguageTool API (reverse-offset replacement so indices never drift!)
  function fetchLanguageToolFixes(text) {
    return new Promise(function(resolve) {
      var done = false;
      var timer = setTimeout(function() { if (!done) { done = true; resolve(null); } }, 3600);
      try {
        var body = 'text=' + encodeURIComponent(text) + '&language=en-US';
        fetch('https://api.languagetool.org/v2/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: body
        }).then(function(r) {
          if (!r.ok) throw new Error('lt ' + r.status);
          return r.json();
        }).then(function(json) {
          if (!done) { done = true; clearTimeout(timer); resolve(json); }
        }).catch(function() {
          if (!done) { done = true; clearTimeout(timer); resolve(null); }
        });
      } catch (e) {
        if (!done) { done = true; clearTimeout(timer); resolve(null); }
      }
    });
  }

  function applyLanguageToolMatches(text, ltJson) {
    if (!ltJson || !Array.isArray(ltJson.matches) || !ltJson.matches.length) {
      return { text: text, ltReasons: [] };
    }
    // Filter out noisy stylistic rules & sort DESCENDING by offset!
    var ignoredRules = {
      'WHITESPACE_RULE': 1,
      'EN_QUOTES': 1,
      'UPPERCASE_SENTENCE_START': 1,
      'MORFOLOGIK_RULE_EN_US': 0
    };
    var matches = ltJson.matches.filter(function(m) {
      if (!m || !Array.isArray(m.replacements) || !m.replacements[0] || typeof m.offset !== 'number') return false;
      var rid = m.rule && m.rule.id ? m.rule.id : '';
      if (ignoredRules[rid]) return false;
      // Don't corrupt brand names like TikTok/Viet Nam/Zalo or common VN names
      var frag = text.slice(m.offset, m.offset + m.length);
      if (/^(TikTok|Zalo|Viet|Nam|Mai|Lan|Hoa|Minh|Phong|Hanoi|Ha Noi|Da Nang|Pho|Ao dai)$/i.test(frag)) return false;
      return true;
    }).sort(function(a, b) { return b.offset - a.offset; });

    var out = text;
    var ltReasons = [];
    var lastEnd = out.length + 1;
    matches.forEach(function(m) {
      if (m.offset + m.length > lastEnd) return; // avoid overlapping edits
      var rep = String(m.replacements[0].value || '');
      if (!rep) return;
      var orig = out.slice(m.offset, m.offset + m.length);
      if (orig === rep) return;
      out = out.slice(0, m.offset) + rep + out.slice(m.offset + m.length);
      lastEnd = m.offset;
      ltReasons.push('Sửa "' + orig + '" → "' + rep + '"');
    });
    return { text: capitalizeAndPunctuate(out), ltReasons: ltReasons };
  }

  window.rewriteStudentSentence = function(sentence, targetWord) {
    var orig = String(sentence || '').trim();
    if (!orig) {
      return Promise.resolve({ original: '', rewritten: '', grammarOk: false, errorCount: 1, reasons: ['Chưa nhập câu'], issues: [], highlightedHtml: '', usedApi: false });
    }
    if (window.LtaGrammarEngineV4 && typeof window.LtaGrammarEngineV4.checkFullAsync === 'function') {
      return window.LtaGrammarEngineV4.checkFullAsync(orig);
    }
    var step1 = applyVietlishFixes(orig);
    var curText = step1.text;
    var allReasons = step1.reasons.slice();
    return fetchLanguageToolFixes(curText).then(function(ltJson) {
      var usedApi = !!ltJson;
      if (ltJson) {
        var step2 = applyLanguageToolMatches(curText, ltJson);
        if (step2.ltReasons.length) {
          curText = step2.text;
          step2.ltReasons.forEach(function(r) {
            if (allReasons.indexOf(r) === -1) allReasons.push(r);
          });
        }
      }
      var normOrig = orig.replace(/\s+/g, ' ').trim();
      var grammarOk = (allReasons.length === 0) && (curText === normOrig);
      return {
        original: orig,
        rewritten: curText,
        grammarOk: grammarOk,
        errorCount: allReasons.length,
        reasons: allReasons,
        issues: [],
        highlightedHtml: esc(normOrig),
        usedApi: usedApi
      };
    });
  };

  // Part IV: smart keyword matcher supporting simple inflections (-s/-es/-ed/-ing/-ies)
  function sentenceContainsInflected(sentence, word) {
    var sLow = String(sentence || '').toLowerCase();
    var wLow = String(word || '').toLowerCase().trim();
    if (!wLow) return false;
    if (sLow.indexOf(wLow) !== -1) return true;
    // Inflected single-word stem match
    if (wLow.indexOf(' ') === -1 && wLow.length >= 3) {
      var stem = wLow.replace(/(y|e)$/, '');
      var escStem = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var rx = new RegExp('\\b' + escStem + '(?:y|e|s|es|ies|ed|ied|ing)\\b', 'i');
      return rx.test(sLow);
    }
    return false;
  }

  function buildSentCheckObj(val, target, syncRes, fullRes) {
    var activeRes = fullRes || syncRes || null;
    var hasWord = sentenceContainsInflected(val, target);
    var capAndPunct = /^[A-Z]/.test(val) && /[.!?]$/.test(val);
    var wordCnt = val.split(/\s+/).filter(Boolean).length;
    var lenOk = wordCnt >= 5;
    var reasons = (activeRes && activeRes.reasons) ? activeRes.reasons.slice() : [];
    var issues = (activeRes && activeRes.issues) ? activeRes.issues.slice() : [];
    var rewritten = (activeRes && (activeRes.rewritten || activeRes.text)) || capitalizeAndPunctuate(val);
    var normVal = String(val || '').replace(/\s+/g, ' ').trim();
    var grammarOk = activeRes
      ? (typeof activeRes.grammarOk === 'boolean' ? activeRes.grammarOk : (reasons.length === 0 && rewritten === normVal))
      : false;
    var highlightedHtml = (activeRes && activeRes.highlightedHtml) ? activeRes.highlightedHtml : esc(normVal);
    // Strict 4-layer gate: ONLY pass when ALL 4 layers have 0 errors!
    var ok = hasWord && lenOk && capAndPunct && grammarOk && reasons.length === 0;
    return {
      text: val,
      hasWord: hasWord,
      capAndPunct: capAndPunct,
      lenOk: lenOk,
      wordCnt: wordCnt,
      grammarOk: grammarOk,
      errorCount: reasons.length,
      reasons: reasons,
      issues: issues,
      highlightedHtml: highlightedHtml,
      rewritten: rewritten,
      usedApi: !!(fullRes && fullRes.usedApi),
      apiChecking: !fullRes,
      ok: ok,
      checked: true
    };
  }

  function renderSentFeedbackHtml(wi, wd, sn) {
    if (!sn || !sn.checked) return '';
    if (!sn.text) {
      return '<div style="margin-top:6px;padding:7px 10px;background:#fef2f2;border:1.5px solid #fca5a5;border-radius:9px;font-size:12.5px;color:#b91c1c;font-weight:700;">⚠️ Em hãy nhập 1 câu tiếng Anh có chứa từ <b>"' + esc(wd.w) + '"</b> trước khi bấm Kiểm tra nhé!</div>';
    }
    var hasErr = !(sn.grammarOk && sn.hasWord && sn.lenOk && sn.capAndPunct && (!sn.reasons || sn.reasons.length === 0));
    var html = '<div style="margin-top:7px;">';
    if (!hasErr) {
      html += '<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:99px;background:#dcfce7;border:1.5px solid #22c55e;color:#15803d;font-size:12.2px;font-weight:900;">✅ Chuẩn ngữ pháp (Đạt 100%)</div>' +
        '<div style="font-size:12px;color:#166534;font-weight:700;margin-top:4px;">🎉 Tuyệt vời! Câu của em vượt qua cả 4 lớp kiểm tra ngữ pháp và dùng từ rất tự nhiên.</div>';
    } else {
      html += '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:5px;">' +
        '<span style="display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:99px;background:#fee2e2;border:1.5px solid #ef4444;color:#b91c1c;font-size:12px;font-weight:900;">❌ Cần sửa ngữ pháp (' + Math.max(1, sn.errorCount || (sn.reasons ? sn.reasons.length : 0)) + ' lỗi)</span>' +
        (sn.apiChecking ? '<span style="font-size:11px;color:#0284c7;font-weight:700;">⏳ Đang rà soát thêm với LanguageTool...</span>' : '') +
      '</div>';
      // Inline Error Highlighter preserving exact student sentence & marking exact wrong words in wavy red!
      html += '<div class="tv-inline-hl" style="margin-top:5px;padding:8px 11px;background:#fff5f5;border:1.5px solid #fca5a5;border-left:4px solid #dc2626;border-radius:9px;font-size:13.3px;line-height:1.65;color:#1e293b;">' +
        '<b style="color:#b91c1c;">Câu của em:</b> ' + (sn.highlightedHtml || esc(sn.text)) +
      '</div>';
      if (sn.reasons && sn.reasons.length) {
        html += '<ul style="margin:6px 0 0 18px;padding:0;font-size:12.2px;color:#991b1b;font-weight:700;line-height:1.55;">' +
          sn.reasons.map(function(r) { return '<li style="margin-bottom:2px;">' + esc(r) + '</li>'; }).join('') +
        '</ul>';
      }
      if (sn.rewritten) {
        html += '<div class="tv-rewrite-box" style="margin-top:7px;padding:8px 11px;background:linear-gradient(90deg,#ecfeff,#f0f9ff);border:2px solid #06b6d4;border-left:5px solid #0284c7;border-radius:10px;font-size:13px;color:#0f172a;">' +
          '<b style="color:#0369a1;">✨ Gợi ý viết lại chuẩn từ ý của em:</b> &ldquo;<b>' + esc(sn.rewritten) + '</b>&rdquo;' +
        '</div>';
      }
      html += '<div style="margin-top:6px;">' +
        '<button type="button" onclick="var el=document.getElementById(\'tv-ex-' + wi + '\');if(el)el.style.display=(el.style.display===\'none\'?\'block\':\'none\');" style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b;padding:4px 9px;border-radius:7px;font-weight:800;font-size:11.2px;cursor:pointer;">💡 Xem thêm câu mẫu tham khảo</button>' +
      '</div>';
    }
    html += '<div style="font-size:11.2px;font-weight:700;margin-top:6px;display:flex;flex-wrap:wrap;gap:8px;">' +
      '<span style="color:' + (sn.hasWord ? '#15803d' : '#dc2626') + ';">' + (sn.hasWord ? '✅' : '❌') + ' Chứa "' + esc(wd.w) + '" (kể cả dạng chia)</span>' +
      '<span style="color:' + (sn.capAndPunct ? '#15803d' : '#dc2626') + ';">' + (sn.capAndPunct ? '✅' : '❌') + ' Viết hoa đầu &amp; dấu cuối</span>' +
      '<span style="color:' + (sn.lenOk ? '#15803d' : '#dc2626') + ';">' + (sn.lenOk ? '✅' : '❌') + ' ≥5 từ (' + (sn.wordCnt || 0) + ' từ)</span>' +
    '</div></div>';
    return html;
  }

  function updateSentRowDomOnly(wi) {
    if (!window.tvState || !window.tvState.cfg) return;
    var wd = window.tvState.cfg.words[wi];
    var sn = window.tvState.sents[wi];
    var fb = document.getElementById('tv-sent-fb-' + wi);
    if (fb && wd) fb.innerHTML = renderSentFeedbackHtml(wi, wd, sn);
    var row = document.getElementById('tv-sent-row-' + wi);
    if (row && sn && sn.checked) {
      row.style.borderColor = sn.ok ? '#22c55e' : '#ef4444';
    }
  }

  window.tvSaveDraftSent = function(wi, rawVal) {
    if (!window.tvState) return;
    if (!window.tvState.sents[wi]) window.tvState.sents[wi] = {};
    window.tvState.sents[wi].text = String(rawVal || '');
  };

  function syncLiveSentInputs() {
    if (!window.tvState || !window.tvState.cfg || !Array.isArray(window.tvState.cfg.words)) return;
    window.tvState.cfg.words.forEach(function(_, wi) {
      var inp = document.getElementById('tv-sent-inp-' + wi);
      if (inp) {
        if (!window.tvState.sents[wi]) window.tvState.sents[wi] = {};
        window.tvState.sents[wi].text = inp.value;
      }
    });
  }

  window.tvCheckSent = function(wi) {
    var inp = document.getElementById('tv-sent-inp-' + wi);
    var rawVal = inp ? inp.value : ((window.tvState.sents[wi] && window.tvState.sents[wi].text) || '');
    var val = rawVal.trim();
    var target = window.tvState.cfg.words[wi].w;
    var syncRes = (window.LtaGrammarEngineV4 && typeof window.LtaGrammarEngineV4.checkSync === 'function')
      ? window.LtaGrammarEngineV4.checkSync(val)
      : applyVietlishFixes(val);

    // Immediate sync update of feedback box ONLY — NEVER clears or replaces <input>!
    window.tvState.sents[wi] = buildSentCheckObj(val, target, syncRes, null);
    window.tvState.sents[wi].text = rawVal;
    updateSentRowDomOnly(wi);
    if (!val) return Promise.resolve(window.tvState.sents[wi]);

    // Async Layer 4 (LanguageTool API) merge — updates ONLY feedback box if input unchanged!
    return window.rewriteStudentSentence(val, target).then(function(fullRes) {
      if (window.tvState && window.tvState.sents) {
        var curInp = document.getElementById('tv-sent-inp-' + wi);
        var curVal = curInp ? curInp.value.trim() : val;
        if (curVal === val) {
          window.tvState.sents[wi] = buildSentCheckObj(val, target, syncRes, fullRes);
          window.tvState.sents[wi].text = curInp ? curInp.value : rawVal;
          updateSentRowDomOnly(wi);
        }
        return window.tvState.sents[wi];
      }
      return fullRes;
    });
  };

  window.tvGradeCloze = function() {
    var st = window.tvState;
    st.clozeGraded = true;
    st.clozeScore = st.cloze.filter(function(c, i) { return (st.clozeAns[i] || '').trim().toLowerCase() === c.ans.toLowerCase(); }).length;
    window.tvRenderRoom();
  };

  window.tvGradeMcq = function() {
    var st = window.tvState;
    st.mcqGraded = true;
    st.mcqScore = st.mcq.filter(function(q, i) { return st.mcqAns[i] === q.ans; }).length;
    window.tvRenderRoom();
  };

  window.tvCompleteAll = function() {
    var st = window.tvState;
    if (st.completed) return;
    if (st.cfg.parts.indexOf(3) !== -1 && !st.clozeGraded) {
      st.clozeGraded = true;
      st.clozeScore = st.cloze.filter(function(c, i){ return (st.clozeAns[i]||'').trim().toLowerCase() === c.ans.toLowerCase(); }).length;
    }
    if (st.cfg.parts.indexOf(4) !== -1) {
      st.cfg.words.forEach(function(wd, wi) {
        var inp = document.getElementById('tv-sent-inp-' + wi);
        var val = (inp ? (inp.value || '').trim() : '') || (st.sents[wi] && st.sents[wi].text) || '';
        var syncRes = (window.LtaGrammarEngineV4 && typeof window.LtaGrammarEngineV4.checkSync === 'function')
          ? window.LtaGrammarEngineV4.checkSync(val)
          : applyVietlishFixes(val);
        st.sents[wi] = buildSentCheckObj(val, wd.w, syncRes, null);
        // Fire async Layer 4 LanguageTool polish updating ONLY feedback box!
        if (val) {
          (function(idx, v, target, sr) {
            window.rewriteStudentSentence(v, target).then(function(ltRes) {
              if (window.tvState && window.tvState.sents) {
                window.tvState.sents[idx] = buildSentCheckObj(v, target, sr, ltRes);
                updateSentRowDomOnly(idx);
              }
            });
          })(wi, val, wd.w, syncRes);
        }
      });
    }
    if (st.cfg.parts.indexOf(5) !== -1 && !st.mcqGraded) {
      st.mcqGraded = true;
      st.mcqScore = st.mcq.filter(function(q, i){ return st.mcqAns[i] === q.ans; }).length;
    }
    st.completed = true;
    var elapsed = Math.floor((Date.now() - st.startTime) / 1000);
    var capKey = 'tv_daily_cap_' + new Date().toDateString();
    var used = 0;
    try { used = parseInt(localStorage.getItem(capKey) || '0', 10) || 0; } catch (e) {}
    if (elapsed < 30) {
      st.rewardMsg = '⛔ Hoàn thành quá nhanh (' + elapsed + 's / tối thiểu 30s) — Không cộng điểm Đua Top.';
    } else if (used >= 3) {
      st.rewardMsg = 'ℹ️ Đã đủ 3 lượt cộng điểm Giao Từ Mới hôm nay (vẫn xuất PDF bình thường).';
    } else {
      try { localStorage.setItem(capKey, String(used + 1)); } catch (e) {}
      if (typeof window.awardThcsPoints === 'function') window.awardThcsPoints(25, 'Hoàn thành Giao Từ Mới');
      st.rewardMsg = '🏆 Tuyệt vời! Cộng +25 điểm Đua Top (Lượt ' + (used + 1) + '/3 hôm nay)!';
    }
    window.tvRenderRoom();
  };

  // Full 5-part detailed A4 PDF Report (preserves v86 enhancements!)
  window.tvExportPdfReport = function() {
    var st = window.tvState;
    var cfg = st.cfg;
    var gLbl = cfg.g === '10' ? 'Ôn Thi Vào 10' : ('Lớp ' + cfg.g);
    var defName = '', defCls = cfg.g === '10' ? '9A' : (cfg.g + 'A');
    try {
      var fbProf = JSON.parse(localStorage.getItem('fb_cur_profile_cache') || 'null');
      if (fbProf && fbProf.displayName) defName = fbProf.displayName;
      if (fbProf && fbProf.className) defCls = fbProf.className;
    } catch (e) {}
    try {
      if (!defName && typeof window.getActiveUser === 'function') {
        var u = window.getActiveUser();
        if (u && u.name) defName = u.name;
      }
      if (!defName) defName = localStorage.getItem('g' + cfg.g + '_student_name') || localStorage.getItem('tv_student_name') || '';
      if (!defCls) defCls = localStorage.getItem('g' + cfg.g + '_student_class') || (cfg.g + 'A');
    } catch (e) {}

    var partScores = [];
    var xpEarned = st.completed ? 25 : 0;
    var sc1 = cfg.words.filter(function(_, i){ return st.scramble[i] && st.scramble[i].done; }).length;
    if (cfg.parts.indexOf(1) !== -1) partScores.push((sc1 / Math.max(1, cfg.words.length)) * 10);

    var p2Sum = 0, p2ReadCnt = 0;
    cfg.words.forEach(function(_, i) {
      var pr = st.pron[i];
      if (pr && typeof pr.pct === 'number') { p2Sum += pr.pct; p2ReadCnt++; }
    });
    if (cfg.parts.indexOf(2) !== -1) partScores.push(p2ReadCnt ? (p2Sum / cfg.words.length) / 10 : 0);

    var clozeOk = st.cloze.filter(function(c, i) { return (st.clozeAns[i] || '').trim().toLowerCase() === c.ans.toLowerCase(); }).length;
    if (cfg.parts.indexOf(3) !== -1) partScores.push((clozeOk / Math.max(1, st.cloze.length)) * 10);

    var sentOk = cfg.words.filter(function(_, i){ return st.sents[i] && st.sents[i].ok; }).length;
    if (cfg.parts.indexOf(4) !== -1) partScores.push((sentOk / Math.max(1, cfg.words.length)) * 10);

    var mcqOk = st.mcq.filter(function(q, i){ return st.mcqAns[i] === q.ans; }).length;
    if (cfg.parts.indexOf(5) !== -1) partScores.push((mcqOk / Math.max(1, st.mcq.length)) * 10);

    var avg10 = partScores.length ? (partScores.reduce(function(a, b){ return a + b; }, 0) / partScores.length).toFixed(1) : '0.0';
    var totalXpNow = 0;
    try { totalXpNow = parseInt(localStorage.getItem('tath365_score') || localStorage.getItem('thcs_points') || '0', 10) || 0; } catch (e) {}

    var html =
      '<div class="g6-pdf-meta pdf-summary-box">' +
        '<div><b>👤 Học sinh:</b> <span id="g6-pdf-name-val">' + esc(defName || ('Học sinh ' + gLbl)) + '</span> &nbsp;|&nbsp; <b>🏫 Lớp:</b> <span id="g6-pdf-class-val">' + esc(defCls) + '</span></div>' +
        '<div><b>📘 Bài giao:</b> ' + esc(cfg.t) + ' &nbsp;|&nbsp; <b>Khối:</b> ' + gLbl + ' &nbsp;|&nbsp; <b>Thời gian:</b> ' + new Date().toLocaleString('vi-VN') + '</div>' +
        '<div style="margin-top:6px;padding:8px 10px;background:linear-gradient(90deg,#f0f9ff,#fefce8);border:2px solid #0ea5e9;border-radius:9px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">' +
          '<span style="font-size:14px;font-weight:900;color:#0369a1;">🏆 TỔNG KẾT ĐIỂM TRUNG BÌNH: <span style="color:#dc2626;font-size:18px;">' + avg10 + ' / 10</span></span>' +
          '<span style="font-size:12.5px;font-weight:800;color:#15803d;">⭐ Điểm Đua Top XP: ' + (xpEarned ? ('+' + xpEarned + ' XP • ') : '') + 'Tổng ' + totalXpNow + ' XP</span>' +
        '</div>' +
      '</div>';

    if (cfg.parts.indexOf(1) !== -1) {
      html += '<div class="pdf-section-block"><h4 style="margin:10px 0 4px;color:#0369a1;">🎧 PHẦN I. NGHE PHÁT ÂM &amp; XẾP CHỮ CÁI NHỚ MẶT TỪ (' + sc1 + '/' + cfg.words.length + ')</h4>' +
        '<table class="g6-pdf-tbl"><thead><tr><th style="width:42px;">STT</th><th>Từ / Cụm từ</th><th>Nghĩa tiếng Việt</th><th style="width:140px;">Trạng thái</th></tr></thead><tbody>' +
        cfg.words.map(function(wd, i) {
          var done = !!(st.scramble[i] && st.scramble[i].done);
          return '<tr style="background:' + (done ? '#f0fdf4' : '#fef2f2') + ';"><td align="center">' + (i + 1) + '</td><td><b>' + esc(wd.w) + '</b> <small>' + esc(wd.ipa || '') + '</small></td><td>' + esc(wd.vi) + '</td><td align="center" style="font-weight:800;color:' + (done ? '#15803d' : '#dc2626') + ';">' + (done ? '✅ Đã xếp đúng' : '❌ Chưa hoàn thành') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (cfg.parts.indexOf(2) !== -1) {
      html += '<div class="pdf-section-block"><h4 style="margin:10px 0 4px;color:#5b21b6;">🎤 PHẦN II. KẾT QUẢ LUYỆN ĐỌC PHÁT ÂM AI (' + p2ReadCnt + '/' + cfg.words.length + ' từ)</h4>' +
        '<table class="g6-pdf-tbl"><thead><tr><th>Từ mới</th><th style="width:95px;">Điểm (%)</th><th>Ghi chú lỗi</th></tr></thead><tbody>' +
        cfg.words.map(function(wd, i) {
          var pr = st.pron[i];
          return '<tr style="background:' + (!pr ? '#f8fafc' : (pr.pct >= 70 ? '#f0fdf4' : '#fef2f2')) + ';"><td><b>' + esc(wd.w) + '</b></td><td align="center">' + (pr ? pr.pct + '%' : 'Chưa đọc') + '</td><td>' + (pr ? esc(pr.wrongWords.length ? 'Cần sửa: ' + pr.wrongWords.join(', ') : 'Đọc chuẩn') : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (cfg.parts.indexOf(3) !== -1) {
      html += '<div class="pdf-section-block"><h4 style="margin:10px 0 4px;color:#92400e;">✏️ PHẦN III. ĐIỀN TỪ MỚI VÀO CHỖ TRỐNG THEO NGỮ CẢNH (' + clozeOk + '/' + st.cloze.length + ')</h4>' +
        '<table class="g6-pdf-tbl"><thead><tr><th style="width:38px;">Câu</th><th>Câu ngữ cảnh</th><th style="width:105px;">HS chọn</th><th style="width:105px;">Đáp án</th><th style="width:74px;">Kết quả</th></tr></thead><tbody>' +
        st.cloze.map(function(c, i) {
          var picked = (st.clozeAns[i] || '').trim();
          var ok = picked && picked.toLowerCase() === c.ans.toLowerCase();
          return '<tr style="background:' + (ok ? '#f0fdf4' : '#fef2f2') + ';"><td align="center">' + (i + 1) + '</td><td>' + esc(c.sent) + '</td><td>' + esc(picked || '(Chưa chọn)') + '</td><td style="font-weight:700;color:#15803d;">' + esc(c.ans) + '</td><td align="center" style="font-weight:800;color:' + (ok ? '#15803d' : '#dc2626') + ';">' + (ok ? '✅ Đúng' : '❌ Sai') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (cfg.parts.indexOf(4) !== -1) {
      html += '<div class="pdf-section-block"><h4 style="margin:10px 0 4px;color:#15803d;">✍️ PHẦN IV. CÁC CÂU TIẾNG ANH HỌC SINH TỰ ĐẶT (' + sentOk + '/' + cfg.words.length + ')</h4>' +
        '<table class="g6-pdf-tbl"><thead><tr><th style="width:120px;">Từ mới</th><th>Câu học sinh viết</th><th style="width:240px;">Đánh giá &amp; Gợi ý sửa</th></tr></thead><tbody>' +
        cfg.words.map(function(wd, i) {
          var sn = st.sents[i] || { text: '' };
          var statusCell = '';
          if (!sn.text) {
            statusCell = '<span style="color:#dc2626;font-weight:800;">❌ Chưa làm</span>';
          } else if (sn.grammarOk && sn.ok) {
            statusCell = '<span style="color:#15803d;font-weight:800;">✅ Chuẩn ngữ pháp (Đạt 100%)</span>';
          } else {
            statusCell = '<div style="color:#b45309;font-weight:800;">⚠️ Cần sửa ngữ pháp</div>' +
              (sn.reasons && sn.reasons.length ? '<div style="font-size:10.5px;color:#475569;">' + esc(sn.reasons.join(' • ')) + '</div>' : '') +
              (sn.rewritten ? '<div style="margin-top:2px;color:#0369a1;font-weight:800;font-size:11px;">✨ Viết lại chuẩn: &ldquo;' + esc(sn.rewritten) + '&rdquo;</div>' : '');
          }
          return '<tr style="background:' + (sn.ok && sn.grammarOk ? '#f0fdf4' : (sn.text ? '#fefce8' : '#fef2f2')) + ';"><td><b>' + esc(wd.w) + '</b></td><td>' + esc(sn.text || '(Chưa đặt câu)') + '</td><td>' + statusCell + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    if (cfg.parts.indexOf(5) !== -1) {
      html += '<div class="pdf-section-block"><h4 style="margin:10px 0 4px;color:#9d174d;">⚡ PHẦN V. TRẮC NGHIỆM KIỂM TRA NGHĨA NHANH (' + mcqOk + '/' + st.mcq.length + ')</h4>' +
        '<table class="g6-pdf-tbl"><thead><tr><th style="width:38px;">Câu</th><th>Nội dung</th><th style="width:125px;">HS chọn</th><th style="width:125px;">Đáp án chuẩn</th><th style="width:74px;">Kết quả</th></tr></thead><tbody>' +
        st.mcq.map(function(q, i) {
          var pIdx = st.mcqAns[i];
          var pickedTxt = (pIdx !== undefined && q.opts[pIdx] !== undefined) ? (['A','B','C','D'][pIdx] + '. ' + q.opts[pIdx]) : '(Chưa chọn)';
          var ok = (pIdx === q.ans);
          return '<tr style="background:' + (ok ? '#f0fdf4' : '#fef2f2') + ';"><td align="center">' + (i + 1) + '</td><td>Nghĩa của <b>"' + esc(q.w) + '"</b></td><td>' + esc(pickedTxt) + '</td><td style="font-weight:700;color:#15803d;">' + esc(['A','B','C','D'][q.ans] + '. ' + q.opts[q.ans]) + '</td><td align="center" style="font-weight:800;color:' + (ok ? '#15803d' : '#dc2626') + ';">' + (ok ? '✅ Đúng' : '❌ Sai') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }

    if (typeof window.openG6PdfReport === 'function') {
      window.openG6PdfReport('vocab_report', html, '📕 PHIẾU HOÀN THÀNH TỪ MỚI GỬI THẦY CÔ');
    }
  };

  window.tvRenderRoom = function() {
    var box = document.getElementById('tv-student-room');
    var st = window.tvState;
    if (!box || !st) return;
    syncLiveSentInputs();
    var cfg = st.cfg;
    var out = '<div style="background:var(--et-card,#fff);border:2.5px solid #a78bfa;border-bottom:6px solid #7c3aed;border-radius:18px;padding:14px;box-shadow:0 10px 26px rgba(139,92,246,0.16);">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;border-bottom:2px dashed #ddd6fe;padding-bottom:8px;">' +
        '<div><strong style="font-size:17px;color:#5b21b6;">📚 Phòng Học Từ Mới: ' + esc(cfg.t) + '</strong>' +
        '<div style="font-size:12.5px;color:#64748b;font-weight:700;">' + cfg.words.length + ' từ/cụm từ • ' + cfg.parts.length + ' phần được giao</div></div>' +
        '<button type="button" onclick="window.tvCloseStudentRoom()" style="background:#e2e8f0;color:#334155;border:none;border-radius:9px;padding:7px 12px;font-weight:800;cursor:pointer;">⬅️ Về Trang Chủ</button>' +
      '</div>';

    // Part I
    if (cfg.parts.indexOf(1) !== -1) {
      out += '<div class="g6-part-head"><span>🎧 Phần I. Nghe Phát Âm &amp; Xếp Chữ Cái Nhớ Mặt Từ</span><span>' + cfg.words.length + ' từ</span></div>';
      out += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:9px;margin-bottom:12px;">';
      out += cfg.words.map(function(wd, wi) {
        var sc = st.scramble[wi];
        var placedLetters = sc.picked.map(function(ci){ return sc.pool[ci]; }).join('');
        var dispProgress = sc.done ? ('✅ ' + esc(wd.w)) : (wd.w.indexOf(' ') !== -1 ? esc(formatPhraseProgress(wd.w, placedLetters)) : (placedLetters ? esc(placedLetters) : '<span style="font-size:11.5px;letter-spacing:0;color:#94a3b8;">Bấm chữ cái bên dưới...</span>'));
        return '<div style="background:#f8fafc;border:2px solid ' + (sc.done ? '#22c55e' : '#bae6fd') + ';border-left:4px solid ' + (sc.done ? '#16a34a' : '#0ea5e9') + ';border-radius:12px;padding:10px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
            '<span style="font-size:11px;font-weight:800;background:#ede9fe;color:#6d28d9;padding:2px 7px;border-radius:99px;">' + esc(fullPosLabel(wd.pos)) + '</span>' +
            '<span style="font-size:12px;color:#64748b;font-weight:700;">' + esc(wd.ipa) + '</span>' +
          '</div>' +
          '<div style="font-size:16px;font-weight:900;color:#0369a1;margin:5px 0;">🇻🇳 ' + esc(wd.vi) + '</div>' +
          '<div style="display:flex;gap:5px;margin-bottom:7px;">' +
            '<button type="button" class="g6-spk-mini-btn" onclick="window.tvPlayWord(\'' + esc(wd.w).replace(/'/g,"\\'") + '\',0.92)">🔊 Nghe chuẩn</button>' +
            '<button type="button" class="g6-spk-mini-btn is-slow" onclick="window.tvPlayWord(\'' + esc(wd.w).replace(/'/g,"\\'") + '\',0.68)">🐢 Nghe chậm</button>' +
          '</div>' +
          '<div style="min-height:36px;background:#fff;border:2px dashed ' + (sc.done ? '#22c55e' : (sc.bad ? '#ef4444' : '#93c5fd')) + ';border-radius:8px;padding:5px 8px;font-size:15px;font-weight:900;letter-spacing:1.5px;color:' + (sc.done ? '#15803d' : (sc.bad ? '#dc2626' : '#0f172a')) + ';margin-bottom:6px;white-space:pre-wrap;">' + dispProgress + '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;">' +
            sc.pool.map(function(ch, ci) {
              var used = sc.picked.indexOf(ci) !== -1;
              return '<button type="button" class="tv-sc-tile" data-w="' + wi + '" data-c="' + ci + '" onclick="window.tvScPick(' + wi + ',' + ci + ')" style="min-width:30px;height:32px;border-radius:7px;border:2px solid #93c5fd;border-bottom:3px solid #2563eb;background:#fff;font-weight:900;font-size:13px;cursor:pointer;opacity:' + (used ? '0.28' : '1') + ';">' + esc(ch) + '</button>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;gap:5px;">' +
            '<button type="button" onclick="window.tvScHint(' + wi + ')" style="padding:3px 8px;border-radius:6px;border:1px solid #7dd3fc;background:#e0f2fe;color:#0369a1;font-size:11px;font-weight:800;cursor:pointer;">💡 Gợi ý</button>' +
            '<button type="button" onclick="window.tvScReset(' + wi + ')" style="padding:3px 8px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;font-size:11px;font-weight:800;cursor:pointer;">↺ Xếp lại</button>' +
          '</div></div>';
      }).join('') + '</div>';
    }

    // Part II: Replay button locked until audio recorded!
    if (cfg.parts.indexOf(2) !== -1) {
      out += '<div class="g6-part-head"><span>🎤 Phần II. Luyện Đọc Phát Âm AI &amp; Nghe Lại Giọng Em</span><span>' + cfg.words.length + ' từ</span></div>';
      out += cfg.words.map(function(wd, wi) {
        var pr = st.pron[wi];
        var hasRec = !!window.tvRecUrls[wi];
        return '<div style="background:#f5f3ff;border:1.5px solid #ddd6fe;border-left:5px solid #8b5cf6;border-radius:11px;padding:10px;margin-bottom:7px;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">' +
            '<div><b style="font-size:17px;color:#5b21b6;">' + esc(wd.w) + '</b> <small style="color:#64748b;font-weight:700;">' + esc(wd.ipa) + '</small> — <span style="font-size:13px;font-weight:700;">' + esc(wd.vi) + '</span></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
              '<button type="button" class="g6-spk-mini-btn" onclick="window.tvPlayWord(\'' + esc(wd.w).replace(/'/g,"\\'") + '\',0.92)">🔊 Nghe Giọng Mẫu AI</button>' +
              '<button type="button" class="g6-spk-mini-btn is-mic" onclick="window.tvRecordPron(' + wi + ')">🎤 Bấm Để Đọc</button>' +
              '<button type="button" class="tv-replay-btn g6-spk-mini-btn" ' + (hasRec ? 'style="background:linear-gradient(180deg,#fb923c,#ea580c);color:#fff;border-bottom:3px solid #9a3412;cursor:pointer;"' : 'disabled style="background:#cbd5e1;color:#475569;opacity:0.45;cursor:not-allowed;"') + ' onclick="window.tvReplayOwnVoice(' + wi + ')">🎧 Nghe Lại Giọng Em</button>' +
            '</div>' +
          '</div>' +
          '<div id="tv-rec-msg-' + wi + '" style="font-size:12px;color:#64748b;font-weight:700;margin-top:4px;"></div>' +
          (pr ? pr.html : '') +
        '</div>';
      }).join('');
    }

    // Part III: 1 Word = 1 Natural Context-Clue Sentence + Optional Vietnamese Meaning Hint
    if (cfg.parts.indexOf(3) !== -1) {
      out += '<div class="g6-part-head"><span>✏️ PHẦN III. ĐIỀN TỪ MỚI VÀO CHỖ TRỐNG THEO NGỮ CẢNH</span><span>' + st.cloze.length + ' câu</span></div>';
      out += '<div style="background:#fffbeb;border:1.5px solid #fde68a;border-radius:10px;padding:8px 10px;margin-bottom:8px;display:flex;flex-wrap:wrap;gap:5px;">' +
        '<b style="width:100%;font-size:12px;color:#92400e;">📦 Ngân hàng từ gợi ý:</b>' +
        cfg.words.map(function(wd){ return '<span style="background:#fff;border:1.5px solid #f59e0b;border-radius:7px;padding:2px 8px;font-weight:800;font-size:12.5px;color:#b45309;">' + esc(wd.w) + '</span>'; }).join('') +
      '</div>';
      out += st.cloze.map(function(c, i) {
        var cur = st.clozeAns[i] || '';
        var ok = st.clozeGraded && cur.toLowerCase() === c.ans.toLowerCase();
        var bad = st.clozeGraded && !ok;
        return '<div class="tv-cloze-row" style="background:' + (ok?'#dcfce7':(bad?'#fee2e2':'#f8fafc')) + ';border:1.5px solid #cbd5e1;border-radius:10px;padding:9px;margin-bottom:6px;font-size:13.5px;line-height:1.55;">' +
          '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">' +
            '<div style="flex:1;min-width:220px;"><b>Câu ' + (i+1) + ':</b> ' + esc(c.sent).replace('______',
              '<select onchange="window.tvState.clozeAns[' + i + ']=this.value" style="padding:3px 7px;border:2px solid #0ea5e9;border-radius:7px;font-weight:800;">' +
                '<option value="">-- chọn từ --</option>' +
                cfg.words.map(function(wd){ return '<option value="' + esc(wd.w) + '"' + (cur===wd.w?' selected':'') + '>' + esc(wd.w) + '</option>'; }).join('') +
              '</select>'
            ) + '</div>' +
            '<button type="button" class="tv-hint-btn" onclick="var h=document.getElementById(\'tv-chint-' + i + '\');if(h)h.style.display=(h.style.display===\'none\'?\'block\':\'none\');" style="padding:4px 9px;border-radius:8px;border:1.5px solid #fcd34d;background:#fef3c7;color:#92400e;font-size:11.5px;font-weight:800;cursor:pointer;white-space:nowrap;">💡 Gợi ý nghĩa câu</button>' +
          '</div>' +
          '<div id="tv-chint-' + i + '" style="display:none;margin-top:5px;padding:5px 8px;background:#fffbeb;border-left:3px solid #f59e0b;border-radius:6px;font-size:12px;color:#78350f;font-weight:700;">💡 ' + esc(c.hintVi || ('Câu gợi ý ngữ cảnh cho từ mang nghĩa: ' + c.vi)) + '</div>' +
          (st.clozeGraded ? ('<div style="font-size:12px;font-weight:700;margin-top:4px;color:' + (ok?'#15803d':'#b91c1c') + ';">' + (ok?'✅ Đúng! ':'❌ Đáp án đúng: <b>' + esc(c.ans) + '</b> • ') + 'Nghĩa từ: ' + esc(c.vi) + '</div>') : '') +
        '</div>';
      }).join('');
      out += '<button type="button" onclick="window.tvGradeCloze()" style="background:#f59e0b;color:#fff;border:none;border-bottom:3px solid #b45309;padding:7px 14px;border-radius:9px;font-weight:800;cursor:pointer;margin-bottom:10px;">✅ Chấm Phần III' + (st.clozeGraded ? (' (' + st.clozeScore + '/' + st.cloze.length + ')') : '') + '</button>';
    }

    // Part IV (Never clears <input>, inline wavy-red error highlighting via 4-Layer Engine!)
    if (cfg.parts.indexOf(4) !== -1) {
      out += '<div class="g6-part-head"><span>✍️ Phần IV. Đặt 1 Câu Tiếng Anh Ứng Dụng Cho Mỗi Từ Mới</span><span>' + cfg.words.length + ' câu</span></div>';
      out += cfg.words.map(function(wd, wi) {
        var sn = st.sents[wi] || {};
        return '<div id="tv-sent-row-' + wi + '" class="tv-sent-row" style="background:#f8fafc;border:1.5px solid ' + (sn.checked ? (sn.ok ? '#22c55e' : '#ef4444') : '#cbd5e1') + ';border-radius:10px;padding:9px;margin-bottom:7px;">' +
          '<div style="font-size:13px;font-weight:800;margin-bottom:4px;">' + (wi+1) + '. <span style="color:#0369a1;">' + esc(wd.w) + '</span> <small style="color:#64748b;">(' + esc(wd.vi) + ')</small></div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
            '<input id="tv-sent-inp-' + wi + '" value="' + esc(sn.text || '') + '" oninput="window.tvSaveDraftSent(' + wi + ', this.value)" placeholder="Nhập 1 câu tiếng Anh có chứa \'' + esc(wd.w) + '\'..." style="flex:1;min-width:200px;padding:7px 9px;border:1.5px solid #94a3b8;border-radius:8px;font-size:13px;font-weight:700;"/>' +
            '<button type="button" onclick="window.tvCheckSent(' + wi + ')" style="background:#0ea5e9;color:#fff;border:none;border-bottom:3px solid #0284c7;padding:6px 11px;border-radius:8px;font-weight:800;font-size:12px;cursor:pointer;">Kiểm tra</button>' +
            '<button type="button" onclick="var el=document.getElementById(\'tv-ex-' + wi + '\');el.style.display=(el.style.display===\'none\'?\'block\':\'none\');" style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b;padding:6px 9px;border-radius:8px;font-weight:800;font-size:11.5px;cursor:pointer;">💡 Câu mẫu</button>' +
          '</div>' +
          '<div id="tv-ex-' + wi + '" style="display:none;margin-top:5px;font-size:12px;color:#0369a1;font-weight:700;">💡 Tham khảo: <i>"' + esc(wd.ex || makeNaturalExampleSent(wd)) + '"</i></div>' +
          '<div id="tv-sent-fb-' + wi + '">' + renderSentFeedbackHtml(wi, wd, sn) + '</div>' +
        '</div>';
      }).join('');
    }

    // Part V: Quick Meaning MCQ
    if (cfg.parts.indexOf(5) !== -1) {
      out += '<div class="g6-part-head"><span>⚡ Phần V. Trắc Nghiệm Kiểm Tra Nghĩa Nhanh</span><span>' + st.mcq.length + ' câu</span></div>';
      out += st.mcq.map(function(q, qi) {
        return '<div class="tv-mcq-row" style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:10px;padding:9px;margin-bottom:7px;">' +
          '<div style="font-weight:800;font-size:13.5px;margin-bottom:5px;">' + (qi+1) + '. Chọn nghĩa tiếng Việt đúng của <b>"' + esc(q.w) + '"</b>:</div>' +
          '<div class="g6-opt-grid">' + q.opts.map(function(o, oi) {
            var cls = 'g6-opt-btn';
            if (st.mcqGraded) { if (oi === q.ans) cls += ' is-ok'; else if (st.mcqAns[qi] === oi) cls += ' is-bad'; }
            else if (st.mcqAns[qi] === oi) cls += ' is-sel';
            return '<button type="button" class="' + cls + '" onclick="window.tvState.mcqAns[' + qi + ']=' + oi + ';window.tvRenderRoom();">' + ['A','B','C','D'][oi] + '. ' + esc(o) + '</button>';
          }).join('') + '</div></div>';
      }).join('');
      out += '<button type="button" onclick="window.tvGradeMcq()" style="background:#8b5cf6;color:#fff;border:none;border-bottom:3px solid #6d28d9;padding:7px 14px;border-radius:9px;font-weight:800;cursor:pointer;margin-bottom:10px;">✅ Chấm Phần V' + (st.mcqGraded ? (' (' + st.mcqScore + '/' + st.mcq.length + ')') : '') + '</button>';
    }

    out += '<div style="margin-top:14px;padding:12px;background:#f0fdf4;border:2px solid #86efac;border-radius:12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
        '<button type="button" id="tv-finish-btn" onclick="window.tvCompleteAll()"' + (st.completed ? ' disabled style="background:#64748b;color:#fff;border:none;padding:9px 16px;border-radius:10px;font-weight:800;cursor:not-allowed;"' : ' style="background:#22c55e;color:#fff;border:none;border-bottom:4px solid #15803d;padding:9px 16px;border-radius:10px;font-weight:800;cursor:pointer;"') + '>' + (st.completed ? '🔒 Đã Hoàn Thành' : '✅ Hoàn Thành &amp; Nhận Điểm Đua Top') + '</button>' +
        '<button type="button" id="tv-pdf-complete-btn" onclick="window.tvExportPdfReport()" style="background:#0ea5e9;color:#fff;border:none;border-bottom:4px solid #0369a1;padding:9px 15px;border-radius:10px;font-weight:800;cursor:pointer;">📕 Xuất Phiếu Hoàn Thành Từ Mới PDF Gửi Thầy Cô</button>' +
      '</div>' +
      (st.rewardMsg ? '<div style="font-weight:800;font-size:13px;color:#15803d;">' + esc(st.rewardMsg) + '</div>' : '') +
    '</div></div>';

    box.innerHTML = out;
  };

  function setFocusMode(active) {
    if (document.body) document.body.classList.toggle('tv-focus-active', !!active);
    ['g6-roadmap-box', 'edtech-hero-wrap', 'lta-smart-nav', 'rank-badge-strip', 'seo-guide-box', 'lta-retention-grid'].forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      if (active) el.style.setProperty('display', 'none', 'important');
      else el.style.removeProperty('display');
    });
    if (!active) {
      var rb = document.getElementById('g6-roadmap-box');
      if (rb) rb.style.setProperty('display', 'block', 'important');
    }
  }

  window.tvOpenStudentRoom = function(cfg) {
    if (!cfg || !Array.isArray(cfg.words) || !cfg.words.length) return;
    // Normalize legacy keys (meaning -> vi, word -> w) + strict POS lock + natural student meanings
    var normWords = cfg.words.map(function(x) {
      var wRaw = x.w || x.word || '';
      var lk = wRaw.toLowerCase().trim();
      var viClean = normalizeStudentMeaning(wRaw, x.vi || x.meaning || '');
      var lockedPos = BUILTIN_DICT[lk] ? BUILTIN_DICT[lk].pos
        : (COMMON_ADJ_MAP[lk] ? 'adj'
        : (COMMON_VERB_MAP[lk] ? 'v'
        : (COMMON_NOUN_MAP[lk] ? 'n'
        : (x.pos || guessPos(wRaw, viClean)))));
      return {
        w: wRaw,
        pos: lockedPos,
        ipa: (BUILTIN_DICT[lk] && BUILTIN_DICT[lk].ipa) || x.ipa || ('/' + lk + '/'),
        vi: viClean,
        ex: (BUILTIN_DICT[lk] && BUILTIN_DICT[lk].ex) || x.ex || '',
        hintVi: (BUILTIN_DICT[lk] && BUILTIN_DICT[lk].hintVi) || x.hintVi || x.hint || ''
      };
    });
    var normCfg = { t: cfg.t || 'Bài Tập Từ Mới', g: String(cfg.g || '6'), parts: cfg.parts || [1,2,3,4,5], words: normWords };
    var allMeanings = normWords.map(function(x){ return x.vi; }).concat(EXTRA_MEANING_POOL);
    var cloze = buildContextCloze(normWords);

    // Part V: True Fisher-Yates balanced distribution across A, B, C, D!
    var targetSlots = [];
    while (targetSlots.length < normWords.length) {
      targetSlots = targetSlots.concat(shuf([0, 1, 2, 3]));
    }
    var mcq = normWords.map(function(wd, qi) {
      var cand = shuf(allMeanings.filter(function(m){ return m && m !== wd.vi; }));
      var uniq = [];
      for (var k = 0; k < cand.length && uniq.length < 3; k++) {
        if (uniq.indexOf(cand[k]) === -1) uniq.push(cand[k]);
      }
      var distractors = shuf(uniq);
      var slot = targetSlots[qi] % 4;
      var opts = distractors.slice(0, slot).concat([wd.vi], distractors.slice(slot));
      return { w: wd.w, opts: opts, ans: slot };
    });

    window.tvState = {
      cfg: normCfg,
      startTime: Date.now(),
      scramble: normWords.map(function(wd){ return { pool: buildScramble(wd.w), picked: [], done: false, bad: false }; }),
      pron: {},
      cloze: cloze,
      clozeAns: {},
      clozeGraded: false,
      clozeScore: 0,
      sents: {},
      mcq: mcq,
      mcqAns: {},
      mcqGraded: false,
      mcqScore: 0,
      completed: false,
      rewardMsg: ''
    };
    var room = document.getElementById('tv-student-room');
    if (!room) {
      room = document.createElement('div');
      room.id = 'tv-student-room';
      room.style.cssText = 'max-width:980px;margin:10px auto;padding:0 10px;';
      var anc = document.getElementById('g6-roadmap-box') || document.getElementById('edtech-hero-wrap') || document.body.firstChild;
      anc.parentNode.insertBefore(room, anc);
    }
    setFocusMode(true);
    room.style.display = 'block';
    window.tvRenderRoom();
  };

  window.tvCloseStudentRoom = function() {
    var room = document.getElementById('tv-student-room');
    if (room) room.style.display = 'none';
    setFocusMode(false);
  };

  function checkUrlVTask() {
    var m = location.search.match(/[?&]vtask=([A-Za-z0-9\-_]+)/);
    if (!m) return;
    try {
      var cfg = decodeTask(m[1]);
      if (cfg && Array.isArray(cfg.words) && cfg.words.length) {
        setTimeout(function() { window.tvOpenStudentRoom(cfg); }, 450);
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkUrlVTask);
  else checkUrlVTask();
})();
