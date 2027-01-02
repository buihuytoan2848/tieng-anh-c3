// ============================================================================
// grammar_engine_v4.js (v117)
// 4-Layer Applied Linguistic Grammar Engine + Inline Error Highlighter
// Shared across sandbox_thpt, beta, and release (LuyenTiengAnh365.com)
//
//   Layer 1: 12 Tenses & Irregular/Regular Verbs (Time-marker concordance)
//   Layer 2: Subject-Verb Agreement & Verb Complementation (to-V / V-ing / V1)
//   Layer 3: Countable Nouns, Articles, Uncountable Plurals, Adj Order & L1 Prep
//   Layer 4: LanguageTool API (en-US) merge + Strict Zero-Error Gate
//   NLP Assist: compromise.js (https://unpkg.com/compromise) + built-in lexicon
// ============================================================================
(function() {
  'use strict';

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function preserveCase(orig, rep) {
    if (!orig || !rep) return rep || '';
    if (orig === orig.toUpperCase() && orig.length > 1 && /[A-Z]/.test(orig)) return rep.toUpperCase();
    if (orig.charAt(0) === orig.charAt(0).toUpperCase() && orig.charAt(0) !== orig.charAt(0).toLowerCase()) {
      return rep.charAt(0).toUpperCase() + rep.slice(1);
    }
    return rep;
  }

  function capitalizeAndPunctuate(s) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    s = s.replace(/\s+([.,!?;:])/g, '$1');
    s = s.charAt(0).toUpperCase() + s.slice(1);
    if (!/[.!?]$/.test(s)) s += '.';
    return s;
  }

  // ==================== IRREGULAR VERB LEXICON (v1 -> [v2, v3, ing, s3]) ====================
  var IRREG = {
    'be': ['was', 'been', 'being', 'is'],
    'have': ['had', 'had', 'having', 'has'],
    'do': ['did', 'done', 'doing', 'does'],
    'go': ['went', 'gone', 'going', 'goes'],
    'say': ['said', 'said', 'saying', 'says'],
    'get': ['got', 'got', 'getting', 'gets'],
    'make': ['made', 'made', 'making', 'makes'],
    'know': ['knew', 'known', 'knowing', 'knows'],
    'think': ['thought', 'thought', 'thinking', 'thinks'],
    'take': ['took', 'taken', 'taking', 'takes'],
    'see': ['saw', 'seen', 'seeing', 'sees'],
    'come': ['came', 'come', 'coming', 'comes'],
    'give': ['gave', 'given', 'giving', 'gives'],
    'find': ['found', 'found', 'finding', 'finds'],
    'tell': ['told', 'told', 'telling', 'tells'],
    'become': ['became', 'become', 'becoming', 'becomes'],
    'show': ['showed', 'shown', 'showing', 'shows'],
    'leave': ['left', 'left', 'leaving', 'leaves'],
    'feel': ['felt', 'felt', 'feeling', 'feels'],
    'put': ['put', 'put', 'putting', 'puts'],
    'bring': ['brought', 'brought', 'bringing', 'brings'],
    'begin': ['began', 'begun', 'beginning', 'begins'],
    'keep': ['kept', 'kept', 'keeping', 'keeps'],
    'hold': ['held', 'held', 'holding', 'holds'],
    'write': ['wrote', 'written', 'writing', 'writes'],
    'stand': ['stood', 'stood', 'standing', 'stands'],
    'hear': ['heard', 'heard', 'hearing', 'hears'],
    'let': ['let', 'let', 'letting', 'lets'],
    'mean': ['meant', 'meant', 'meaning', 'means'],
    'set': ['set', 'set', 'setting', 'sets'],
    'meet': ['met', 'met', 'meeting', 'meets'],
    'run': ['ran', 'run', 'running', 'runs'],
    'pay': ['paid', 'paid', 'paying', 'pays'],
    'sit': ['sat', 'sat', 'sitting', 'sits'],
    'speak': ['spoke', 'spoken', 'speaking', 'speaks'],
    'lie': ['lay', 'lain', 'lying', 'lies'],
    'lead': ['led', 'led', 'leading', 'leads'],
    'read': ['read', 'read', 'reading', 'reads'],
    'grow': ['grew', 'grown', 'growing', 'grows'],
    'lose': ['lost', 'lost', 'losing', 'loses'],
    'fall': ['fell', 'fallen', 'falling', 'falls'],
    'send': ['sent', 'sent', 'sending', 'sends'],
    'build': ['built', 'built', 'building', 'builds'],
    'understand': ['understood', 'understood', 'understanding', 'understands'],
    'draw': ['drew', 'drawn', 'drawing', 'draws'],
    'break': ['broke', 'broken', 'breaking', 'breaks'],
    'spend': ['spent', 'spent', 'spending', 'spends'],
    'cut': ['cut', 'cut', 'cutting', 'cuts'],
    'rise': ['rose', 'risen', 'rising', 'rises'],
    'drive': ['drove', 'driven', 'driving', 'drives'],
    'buy': ['bought', 'bought', 'buying', 'buys'],
    'wear': ['wore', 'worn', 'wearing', 'wears'],
    'choose': ['chose', 'chosen', 'choosing', 'chooses'],
    'eat': ['ate', 'eaten', 'eating', 'eats'],
    'drink': ['drank', 'drunk', 'drinking', 'drinks'],
    'sleep': ['slept', 'slept', 'sleeping', 'sleeps'],
    'teach': ['taught', 'taught', 'teaching', 'teaches'],
    'catch': ['caught', 'caught', 'catching', 'catches'],
    'win': ['won', 'won', 'winning', 'wins'],
    'sell': ['sold', 'sold', 'selling', 'sells'],
    'sing': ['sang', 'sung', 'singing', 'sings'],
    'swim': ['swam', 'swum', 'swimming', 'swims'],
    'fly': ['flew', 'flown', 'flying', 'flies'],
    'throw': ['threw', 'thrown', 'throwing', 'throws'],
    'forget': ['forgot', 'forgotten', 'forgetting', 'forgets'],
    'wake': ['woke', 'woken', 'waking', 'wakes'],
    'ride': ['rode', 'ridden', 'riding', 'rides'],
    'ring': ['rang', 'rung', 'ringing', 'rings'],
    'steal': ['stole', 'stolen', 'stealing', 'steals'],
    'shake': ['shook', 'shaken', 'shaking', 'shakes'],
    'shine': ['shone', 'shone', 'shining', 'shines'],
    'shoot': ['shot', 'shot', 'shooting', 'shoots'],
    'shut': ['shut', 'shut', 'shutting', 'shuts'],
    'hit': ['hit', 'hit', 'hitting', 'hits'],
    'hurt': ['hurt', 'hurt', 'hurting', 'hurts'],
    'lend': ['lent', 'lent', 'lending', 'lends'],
    'feed': ['fed', 'fed', 'feeding', 'feeds'],
    'fight': ['fought', 'fought', 'fighting', 'fights'],
    'hide': ['hid', 'hidden', 'hiding', 'hides'],
    'bite': ['bit', 'bitten', 'biting', 'bites'],
    'blow': ['blew', 'blown', 'blowing', 'blows'],
    'burn': ['burnt', 'burnt', 'burning', 'burns'],
    'cost': ['cost', 'cost', 'costing', 'costs'],
    'dig': ['dug', 'dug', 'digging', 'digs'],
    'dream': ['dreamed', 'dreamed', 'dreaming', 'dreams'],
    'freeze': ['froze', 'frozen', 'freezing', 'freezes'],
    'hang': ['hung', 'hung', 'hanging', 'hangs'],
    'light': ['lit', 'lit', 'lighting', 'lights'],
    'sink': ['sank', 'sunk', 'sinking', 'sinks'],
    'smell': ['smelled', 'smelled', 'smelling', 'smells'],
    'stick': ['stuck', 'stuck', 'sticking', 'sticks'],
    'sweep': ['swept', 'swept', 'sweeping', 'sweeps'],
    'tear': ['tore', 'torn', 'tearing', 'tears']
  };

  // Reverse maps: s3 -> v1, v2 -> v1, ing -> v1
  var S3_TO_V1 = {};
  var V2_TO_V1 = {};
  var PAST_SET = { 'was': 1, 'were': 1, 'had': 1, 'did': 1 };
  Object.keys(IRREG).forEach(function(v1) {
    var row = IRREG[v1];
    S3_TO_V1[row[3]] = v1;
    if (row[0] !== v1) {
      V2_TO_V1[row[0]] = v1;
      PAST_SET[row[0]] = 1;
    }
  });

  // High-frequency regular/student verbs (ensures 100% deterministic detection even offline)
  var COMMON_VERBS = (
    'have be do go say get make know think take see come give find tell become show leave feel put bring begin keep hold write stand hear let mean set meet run pay sit speak lie lead read grow lose fall send build understand draw break spend cut rise drive buy wear choose eat drink sleep teach catch win sell sing swim fly throw forget wake ride ring steal shake shine shoot shut hit hurt lend feed fight hide bite blow burn cost dig dream freeze hang light sink smell stick sweep tear ' +
    'want need like love hate prefer hope wish plan decide try learn study work play live stay visit travel walk talk listen watch look wait help ask answer call open close start finish stop continue change move turn use create build produce cause affect damage destroy pollute protect preserve conserve recycle reduce reuse save waste clean wash cook bake clean repair fix carry lift push pull drop pick hold collect gather share borrow return pass fail check test measure solve explain describe discuss argue agree disagree refuse accept offer promise advise suggest recommend remind warn apologize complain thank praise admire respect trust believe remember imagine expect realize recognize notice observe discover explore invent design develop improve increase decrease grow expand shrink attract include contain consist depend belong exist happen occur appear disappear remain seem sound taste feel look ' +
    'enjoy avoid mind practice practise consider admit deny quit finish keep spend risk miss celebrate decorate organize prepare participate contribute encourage support inspire motivate persuade convince force allow permit forbid prevent ban control manage lead follow join attend graduate apply enroll volunteer donate rescue survive suffer recover heal treat cure hurt injure bleed burn flood drown collapse explode pollute emit absorb release trap heat melt freeze glow shine flow pour blow strike hit shake ruin harm threaten endanger ' +
    'communicate concentrate focus interact connect contact message email post upload download stream browse search click type print copy paste delete install update launch operate perform compete win lose beat score train exercise jog climb jump kick dance paint draw sketch photograph film record edit translate interpret pronounce spell memorize review revise summarize outline draft rewrite'
  ).split(/\s+/);
  var VERB_SET = {};
  COMMON_VERBS.forEach(function(v) { if (v) VERB_SET[v] = 1; });

  var STATIVE_VERBS = {
    'be': 1, 'have': 1, 'know': 1, 'believe': 1, 'understand': 1, 'remember': 1, 'forget': 1,
    'want': 1, 'need': 1, 'prefer': 1, 'like': 1, 'love': 1, 'hate': 1, 'seem': 1, 'appear': 1,
    'belong': 1, 'own': 1, 'possess': 1, 'contain': 1, 'consist': 1, 'mean': 1, 'matter': 1, 'depend': 1
  };

  var DOUBLE_END_VERBS = {
    'stop': 1, 'plan': 1, 'drop': 1, 'shop': 1, 'chat': 1, 'clap': 1, 'grab': 1, 'hug': 1,
    'jog': 1, 'nod': 1, 'pat': 1, 'rob': 1, 'rub': 1, 'skip': 1, 'slip': 1, 'step': 1,
    'stir': 1, 'tap': 1, 'tip': 1, 'trap': 1, 'trip': 1, 'wrap': 1, 'ban': 1, 'fit': 1,
    'admit': 1, 'commit': 1, 'emit': 1, 'occur': 1, 'permit': 1, 'prefer': 1, 'refer': 1, 'regret': 1, 'submit': 1, 'transfer': 1
  };

  function toBaseVerb(w) {
    var lw = String(w || '').toLowerCase();
    if (!lw) return '';
    if (IRREG[lw]) return lw;
    if (S3_TO_V1[lw]) return S3_TO_V1[lw];
    if (V2_TO_V1[lw]) return V2_TO_V1[lw];
    if (VERB_SET[lw]) return lw;
    if (/ies$/.test(lw) && lw.length > 4) {
      var yBase = lw.slice(0, -3) + 'y';
      if (VERB_SET[yBase]) return yBase;
    }
    if (/(ch|sh|ss|x|z|o)es$/.test(lw)) {
      var esBase = lw.slice(0, -2);
      if (VERB_SET[esBase]) return esBase;
    }
    if (/s$/.test(lw) && !/ss$/.test(lw) && lw.length > 3) {
      var sBase = lw.slice(0, -1);
      if (VERB_SET[sBase] || IRREG[sBase]) return sBase;
    }
    if (/ied$/.test(lw) && lw.length > 4) {
      var iyBase = lw.slice(0, -3) + 'y';
      if (VERB_SET[iyBase]) return iyBase;
    }
    if (/ed$/.test(lw) && lw.length > 4) {
      var d1 = lw.slice(0, -2);
      var d2 = lw.slice(0, -1);
      if (VERB_SET[d2]) return d2;
      if (VERB_SET[d1]) return d1;
      if (d1.length > 2 && d1.charAt(d1.length - 1) === d1.charAt(d1.length - 2) && VERB_SET[d1.slice(0, -1)]) {
        return d1.slice(0, -1);
      }
    }
    if (/ing$/.test(lw) && lw.length > 5) {
      var g1 = lw.slice(0, -3);
      if (VERB_SET[g1]) return g1;
      if (VERB_SET[g1 + 'e']) return g1 + 'e';
      if (g1.length > 2 && g1.charAt(g1.length - 1) === g1.charAt(g1.length - 2) && VERB_SET[g1.slice(0, -1)]) {
        return g1.slice(0, -1);
      }
    }
    if (typeof window.nlp === 'function') {
      try {
        var inf = window.nlp(lw).verbs().toInfinitive().text().trim().toLowerCase();
        if (inf && /^[a-z]+$/.test(inf)) return inf;
      } catch (e) {}
    }
    return lw;
  }

  function toPastSimple(v1) {
    var b = toBaseVerb(v1);
    if (!b) return v1;
    if (IRREG[b]) return IRREG[b][0];
    if (DOUBLE_END_VERBS[b]) return b + b.charAt(b.length - 1) + 'ed';
    if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ied';
    if (/e$/.test(b)) return b + 'd';
    if (typeof window.nlp === 'function') {
      try {
        var pt = window.nlp(b).verbs().toPastTense().text().trim().toLowerCase();
        if (pt && /^[a-z]+$/.test(pt) && pt !== b) return pt;
      } catch (e) {}
    }
    return b + 'ed';
  }

  function toPastParticiple(v1) {
    var b = toBaseVerb(v1);
    if (!b) return v1;
    if (IRREG[b]) return IRREG[b][1];
    return toPastSimple(b);
  }

  function toThirdPerson(v1) {
    var b = toBaseVerb(v1);
    if (!b) return v1;
    if (IRREG[b]) return IRREG[b][3];
    if (/(ch|sh|s|x|z|o)$/.test(b)) return b + 'es';
    if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ies';
    return b + 's';
  }

  function toGerund(v1) {
    var b = toBaseVerb(v1);
    if (!b) return v1;
    if (IRREG[b]) return IRREG[b][2];
    if (DOUBLE_END_VERBS[b]) return b + b.charAt(b.length - 1) + 'ing';
    if (/ie$/.test(b)) return b.slice(0, -2) + 'ying';
    if (/[^e]e$/.test(b) && b.length > 2) return b.slice(0, -1) + 'ing';
    return b + 'ing';
  }

  function isVerbWord(w, fullText) {
    var lw = String(w || '').toLowerCase();
    if (!lw || !/^[a-z]+$/.test(lw)) return false;
    if (VERB_SET[lw] || IRREG[lw] || S3_TO_V1[lw] || V2_TO_V1[lw]) return true;
    var base = toBaseVerb(lw);
    if (VERB_SET[base] || IRREG[base]) return true;
    if (typeof window.nlp === 'function') {
      try {
        var doc = window.nlp(fullText || lw);
        var verbs = doc.verbs().out('array').join(' ').toLowerCase().split(/\W+/);
        if (verbs.indexOf(lw) !== -1) return true;
      } catch (e) {}
    }
    return false;
  }

  function isAlreadyPastVerb(w) {
    var lw = String(w || '').toLowerCase();
    if (PAST_SET[lw]) return true;
    if (/ed$/.test(lw) && lw.length > 3 && !/^(bed|red|fed|led|shed|sled|wed|hundred|naked|wicked|sacred)$/.test(lw)) return true;
    return false;
  }

  function isThirdPersonVerb(w) {
    var lw = String(w || '').toLowerCase();
    if (lw === 'is' || lw === 'has' || lw === 'does') return true;
    if (S3_TO_V1[lw]) return true;
    if (/s$/.test(lw) && !/ss$/.test(lw) && lw.length > 3 && VERB_SET[toBaseVerb(lw)]) return true;
    return false;
  }

  // Tokenize with exact character offsets
  function tokenizeWithOffsets(text) {
    var toks = [];
    var re = /[A-Za-z]+(?:'[A-Za-z]+)?|\d+|[.,!?;:]/g;
    var m;
    while ((m = re.exec(text)) !== null) {
      toks.push({ raw: m[0], low: m[0].toLowerCase(), start: m.index, end: m.index + m[0].length });
    }
    return toks;
  }

  // Safe non-overlapping issue recorder
  function createIssueCollector() {
    var list = [];
    return {
      add: function(start, end, bad, rep, msg, layer) {
        if (start < 0 || end <= start) return;
        for (var i = 0; i < list.length; i++) {
          if (Math.max(list[i].start, start) < Math.min(list[i].end, end)) return; // overlap
        }
        list.push({ start: start, end: end, bad: bad, rep: rep, msg: msg, layer: layer });
      },
      all: function() {
        return list.slice().sort(function(a, b) { return a.start - b.start; });
      }
    };
  }

  // ==================== COMPROMISE.JS HELPER ====================
  function getCompromiseVerbSet(text) {
    var map = {};
    if (typeof window.nlp !== 'function') return map;
    try {
      var doc = window.nlp(text);
      doc.verbs().terms().out('array').forEach(function(t) {
        var c = String(t || '').toLowerCase().replace(/[^a-z']/g, '');
        if (c) map[c] = 1;
      });
    } catch (e) {}
    return map;
  }

  // ==================== UNCOUNTABLE, COUNTABLE, ADJ, NOUN LISTS ====================
  var UNCOUNTABLE_PLURAL_MAP = {
    'advices': 'advice',
    'homeworks': 'homework',
    'informations': 'information',
    'furnitures': 'furniture',
    'equipments': 'equipment',
    'knowledges': 'knowledge',
    'luggages': 'luggage',
    'baggages': 'baggage',
    'traffics': 'traffic',
    'pollutions': 'pollution',
    'rubbishes': 'rubbish',
    'garbages': 'garbage',
    'softwares': 'software',
    'researches': 'research',
    'musics': 'music',
    'moneys': 'money',
    'weathers': 'weather',
    'sceneries': 'scenery',
    'breads': 'bread'
  };

  var SINGULAR_SUBJECT_HEADS = (
    'storm hurricane typhoon flood drought earthquake volcano fire rain snow wind weather climate ' +
    'emission pollution smoke waste garbage rubbish plastic noise traffic smog dust gas fuel carbon energy electricity water air ' +
    'technology education information advice homework furniture equipment knowledge research music money time work nature environment ' +
    'castle palace temple pagoda citadel monument museum library canteen school house home room desk classroom building bridge tower ' +
    'student teacher doctor engineer designer artisan volunteer friend classmate brother sister mother father parent child boy girl man woman person king queen ' +
    'company factory school hospital government city town village country planet earth world ocean river forest mountain island ' +
    'problem issue trend habit custom tradition heritage festival film movie book story song game app website phone laptop robot car bus bike bicycle ' +
    'dog cat bird animal pet tree flower plant river sea lake ' +
    'exercise diet stress pressure poverty crime tourism culture art science history math english'
  ).split(/\s+/);
  var SING_SUBJ_SET = {};
  SINGULAR_SUBJECT_HEADS.forEach(function(n) { if (n) SING_SUBJ_SET[n] = 1; });

  var DETERMINERS = {
    'the': 1, 'a': 1, 'an': 1, 'this': 1, 'that': 1, 'my': 1, 'your': 1, 'his': 1, 'her': 1, 'its': 1, 'our': 1, 'their': 1, 'each': 1, 'every': 1
  };
  var PLURAL_DETS = { 'these': 1, 'those': 1, 'many': 1, 'several': 1, 'few': 1, 'both': 1, 'all': 1, 'some': 1, 'two': 1, 'three': 1, 'four': 1, 'five': 1 };
  var FREQ_ADVS = { 'always': 1, 'often': 1, 'usually': 1, 'sometimes': 1, 'never': 1, 'rarely': 1, 'seldom': 1, 'frequently': 1, 'seriously': 1, 'heavily': 1, 'badly': 1, 'quickly': 1, 'slowly': 1, 'really': 1, 'also': 1, 'just': 1, 'already': 1, 'still': 1, 'easily': 1, 'directly': 1, 'severely': 1 };
  var AUX_MODALS = { 'can': 1, 'could': 1, 'will': 1, 'would': 1, 'shall': 1, 'should': 1, 'may': 1, 'might': 1, 'must': 1, 'do': 1, 'does': 1, 'did': 1, "don't": 1, "doesn't": 1, "didn't": 1, "can't": 1, "won't": 1, "shouldn't": 1, "mustn't": 1, "couldn't": 1, "wouldn't": 1 };
  var NON_FINITE_SKIP = { 'to': 1, 'a': 1, 'an': 1, 'the': 1, 'in': 1, 'on': 1, 'at': 1, 'of': 1, 'for': 1, 'with': 1, 'by': 1, 'from': 1, 'about': 1, 'into': 1, 'over': 1, 'under': 1, 'and': 1, 'or': 1, 'but': 1, 'very': 1, 'so': 1, 'too': 1, 'my': 1, 'your': 1, 'his': 1, 'her': 1, 'our': 1, 'their': 1, 'this': 1, 'that': 1, 'these': 1, 'those': 1, 'not': 1 };

  var VIET_ADJS = 'popular|famous|expensive|cheap|beautiful|nice|good|bad|big|small|new|old|modern|ancient|important|useful|helpful|interesting|boring|exciting|friendly|kind|shy|lazy|tidy|clean|dirty|noisy|quiet|bright|dark|crowded|peaceful|convenient|happy|sad|smart|clever|creative|active|confident|healthy|strong|weak|tall|short|long|wide|narrow|heavy|light|fresh|delicious|tasty|funny|amazing|wonderful|dangerous|safe|difficult|easy|hard|soft|warm|cold|hot|cool|young|rich|poor|busy|free|lucky|polite|rude|strict|calm|brave|special|traditional|sustainable|global|local|digital|portable|comfortable|valuable|unique|rare|common|simple|natural|green|blue|red|white|black|yellow|pink|purple|orange|magnificent|terrible|horrible|toxic|serious';
  var VIET_NOUNS = 'software engineer|fashion designer|community helper|boarding school|town house|country house|living room|art gallery|railway station|floating market|space station|nursing home|concert hall|musical instrument|horror film|solar panel|wind turbine|school bag|pencil case|pencil sharpener|castle|nightmare|storm|custom|tradition|trend|accessory|video|movie|film|dress|shirt|book|school|house|home|room|desk|city|town|village|park|river|friend|student|teacher|doctor|engineer|designer|worker|job|career|game|sport|song|story|idea|plan|habit|food|dish|drink|lesson|class|test|exam|app|website|phone|laptop|robot|car|bus|bike|bicycle|bag|watch|hat|shoe|flower|tree|garden|beach|island|mountain|problem|solution|hobby|music|art|festival|energy|planet|animal|pet|library|canteen|playground|wardrobe|experiment|neighbourhood|neighborhood|uniform|compass|calculator|notebook|classroom|subject|classmate|artisan|pottery|heritage|environment|scholarship';
  var COUNTABLE_SG_SET = {};
  (
    'castle nightmare storm custom trend accessory software engineer fashion designer community helper student teacher doctor engineer designer worker friend classmate school house room desk city town village park river book notebook pen pencil bag watch phone laptop robot car bus bike bicycle dress shirt hat film movie video game sport song story idea plan habit lesson problem solution hobby festival planet animal pet library canteen playground wardrobe experiment uniform compass calculator classroom subject artisan scholarship job career factory building temple palace monument bridge'
  ).split(/\s+/).forEach(function(w) { if (w) COUNTABLE_SG_SET[w] = 1; });
  ['software engineer', 'fashion designer', 'community helper', 'boarding school', 'solar panel', 'school bag', 'horror film'].forEach(function(w) { COUNTABLE_SG_SET[w] = 1; });

  // ==================== FIND MAIN CLAUSE FINITE VERB ====================
  function findMainFiniteVerb(toks, nlpVerbs, fullText) {
    // Locate first finite verb after subject (skipping tokens right after 'to', determiners, adjectives before subject noun)
    var seenSubject = false;
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i];
      if (/^[.,!?;:]$/.test(tk.raw)) break; // stay in main clause
      var prev = i > 0 ? toks[i - 1].low : '';
      if (i === 0) {
        if (/^(i|you|we|they|he|she|it|there|everyone|everybody|someone|somebody|nobody)$/.test(tk.low)) {
          seenSubject = true;
          continue;
        }
        // Sentence begins with determiner or noun phrase (e.g., "The storm ...", "Fuel emission ...")
        seenSubject = true;
        continue;
      }
      if (DETERMINERS[tk.low] || PLURAL_DETS[tk.low] || FREQ_ADVS[tk.low]) continue;
      if (prev === 'to') continue; // skip to-infinitive ("want to preserve")
      if (AUX_MODALS[tk.low]) {
        return { idx: i, tok: tk, isAux: true };
      }
      if (tk.low === 'am' || tk.low === 'is' || tk.low === 'are' || tk.low === 'was' || tk.low === 'were') {
        return { idx: i, tok: tk, isBe: true };
      }
      // If token is a noun head preceded by determiner (e.g. "The storm", "A castle"), it's still subject, not verb!
      if (DETERMINERS[prev] && i <= 2) continue;
      // If token is a singular/uncountable subject head followed by a verb (e.g., "Fuel emission pollute", "The big flood damage"), skip subject head!
      var nextTk = toks[i + 1];
      if (i <= 3 && SING_SUBJ_SET[tk.low] && (!VERB_SET[tk.low] || (nextTk && (VERB_SET[nextTk.low] || IRREG[nextTk.low])))) continue;

      if (seenSubject && !NON_FINITE_SKIP[tk.low] && (VERB_SET[tk.low] || IRREG[tk.low] || S3_TO_V1[tk.low] || V2_TO_V1[tk.low] || isAlreadyPastVerb(tk.low) || isThirdPersonVerb(tk.low) || nlpVerbs[tk.low])) {
        // Guard against adjective/noun right after determiner
        if (DETERMINERS[prev]) continue;
        return { idx: i, tok: tk, isAux: false };
      }
    }
    return null;
  }

  // ==================== RUN LAYERS 1 + 2 + 3 (SYNCHRONOUS, DETERMINISTIC) ====================
  function runLocalLinguisticLayers(rawText) {
    var text = String(rawText || '').replace(/\s+/g, ' ').trim();
    var collector = createIssueCollector();
    if (!text) return { original: '', issues: [], rewritten: '', layerFlags: { l1: 0, l2: 0, l3: 0 } };

    var toks = tokenizeWithOffsets(text);
    var nlpVerbs = getCompromiseVerbSet(text);
    var lower = text.toLowerCase();

    // ---------- LAYER 1: 12 TENSES & IRREGULAR VERBS ----------
    var pastMatch = text.match(/\b(yesterday|last\s+(?:night|week|month|year|summer|winter|spring|autumn|monday|tuesday|wednesday|thursday|friday|saturday|sunday|time|weekend)|(?:\d+|a|an|two|three|four|five|six|seven|eight|nine|ten|many|several|few)\s+(?:days?|weeks?|months?|years?|hours?|minutes?)\s+ago|in\s+(?:19\d\d|20[01]\d|202[0-5]))\b/i);
    var perfMatch = text.match(/\b(since\s+(?:19\d\d|20\d\d|last|yesterday|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|i\s+was)|for\s+(?:\d+|two|three|four|five|six|seven|eight|nine|ten|many|several|a\s+long)\s+(?:years?|months?|weeks?|days?|hours?|time)|already|so\s+far|up\s+to\s+now|yet)\b/i);
    var contMatch = text.match(/\b(right\s+now|at\s+the\s+moment|at\s+present|currently)\b/i) || /^(?:Look|Listen)!/i.exec(text);
    var futMatch = text.match(/\b(tomorrow|next\s+(?:week|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday|summer|weekend|time)|in\s+the\s+future)\b/i);

    var mainV = findMainFiniteVerb(toks, nlpVerbs, text);

    // 1A. Past Simple Concordance ("I have a nightmare yesterday", "I want to preserve ... last year")
    if (pastMatch && mainV) {
      var mv = mainV.tok;
      var mLow = mv.low;
      var pastMarker = pastMatch[0];
      var subjLow = toks[0] ? toks[0].low : '';
      if (mLow === 'am' || mLow === 'is') {
        collector.add(mv.start, mv.end, mv.raw, preserveCase(mv.raw, 'was'),
          'Lỗi thì quá khứ đơn: Có trạng từ "' + pastMarker + '" nên "' + mv.raw + '" phải chia thành "was".', 1);
      } else if (mLow === 'are') {
        collector.add(mv.start, mv.end, mv.raw, preserveCase(mv.raw, 'were'),
          'Lỗi thì quá khứ đơn: Có trạng từ "' + pastMarker + '" nên "' + mv.raw + '" phải chia thành "were".', 1);
      } else if (mLow === 'do' || mLow === 'does') {
        collector.add(mv.start, mv.end, mv.raw, preserveCase(mv.raw, 'did'),
          'Lỗi thì quá khứ đơn: Có "' + pastMarker + '" nên trợ động từ "' + mv.raw + '" phải chia thành "did".', 1);
      } else if (mLow === "don't" || mLow === "doesn't") {
        collector.add(mv.start, mv.end, mv.raw, preserveCase(mv.raw, "didn't"),
          'Lỗi thì quá khứ đơn: Có "' + pastMarker + '" nên "' + mv.raw + '" phải chia thành "didn\'t".', 1);
      } else if (mLow === 'will') {
        collector.add(mv.start, mv.end, mv.raw, preserveCase(mv.raw, 'would'),
          'Lỗi mâu thuẫn thì: Có trạng từ quá khứ "' + pastMarker + '" không thể dùng thì tương lai "will".', 1);
      } else if (mLow === 'can') {
        collector.add(mv.start, mv.end, mv.raw, preserveCase(mv.raw, 'could'),
          'Lỗi thì quá khứ: Có "' + pastMarker + '" nên "' + mv.raw + '" cần lùi thì thành "could".', 1);
      } else if (!mainV.isAux && !isAlreadyPastVerb(mLow)) {
        // Check if "have/has + V3" was used with definite past time ("yesterday")
        var nextTok = toks[mainV.idx + 1];
        if ((mLow === 'have' || mLow === 'has') && nextTok && (isAlreadyPastVerb(nextTok.low) || Object.keys(IRREG).some(function(k) { return IRREG[k][1] === nextTok.low; }))) {
          var v2FromV3 = toPastSimple(nextTok.low);
          collector.add(mv.start, nextTok.end, text.slice(mv.start, nextTok.end), preserveCase(mv.raw, v2FromV3),
            'Lỗi thì quá khứ đơn: Có mốc thời gian quá khứ xác định "' + pastMarker + '" nên dùng Quá khứ đơn ("' + v2FromV3 + '") thay vì Hiện tại hoàn thành.', 1);
        } else {
          var baseV = toBaseVerb(mLow);
          var pastForm = toPastSimple(baseV);
          if (pastForm && pastForm !== mLow) {
            collector.add(mv.start, mv.end, mv.raw, preserveCase(mv.raw, pastForm),
              'Lỗi thì quá khứ đơn: Có "' + pastMarker + '" nên động từ "' + mv.raw + '" phải chia thành "' + pastForm + '".', 1);
          }
        }
      }
      // Also check subject-be mismatch if subjLow is plural/you/we/they with 'was'
      if (mLow === 'was' && /^(you|we|they)$/.test(subjLow)) {
        collector.add(mv.start, mv.end, mv.raw, 'were', 'Lỗi hòa hợp chủ – vị quá khứ: Chủ ngữ "' + toks[0].raw + '" đi với "were".', 2);
      }
    }

    // 1B. Present Perfect Concordance ("since 2020", "already", "so far", "for 5 years")
    if (perfMatch && !pastMatch && mainV) {
      var mvP = mainV.tok;
      var mPLow = mvP.low;
      var pMarker = perfMatch[0];
      if (!mainV.isAux && mPLow !== 'have' && mPLow !== 'has' && mPLow !== 'had') {
        var is3SgSubj = /^(he|she|it|everyone|everybody|someone|somebody|nobody)$/.test(toks[0].low) ||
          (DETERMINERS[toks[0].low] && toks[1] && !/s$/.test(toks[1].low));
        var auxPerf = is3SgSubj ? 'has' : 'have';
        var v3Form = toPastParticiple(mPLow);
        // If "already" appears right before verb: "She already finish" -> "has already finished"
        if (mPLow === 'am' || mPLow === 'is' || mPLow === 'are' || mPLow === 'was' || mPLow === 'were') {
          collector.add(mvP.start, mvP.end, mvP.raw, auxPerf + ' been',
            'Lỗi thì hiện tại hoàn thành: Có "' + pMarker + '" nên dùng "' + auxPerf + ' been".', 1);
        } else {
          collector.add(mvP.start, mvP.end, mvP.raw, auxPerf + ' ' + v3Form,
            'Lỗi thì hiện tại hoàn thành: Có "' + pMarker + '" nên động từ "' + mvP.raw + '" phải chia thành "' + auxPerf + ' ' + v3Form + '".', 1);
        }
      } else if ((mPLow === 'have' || mPLow === 'has') && toks[mainV.idx + 1]) {
        // Catch "have/has + V1" instead of V3 ("I have already finish" / "She has go")
        var n1 = toks[mainV.idx + 1];
        if (FREQ_ADVS[n1.low] && toks[mainV.idx + 2]) n1 = toks[mainV.idx + 2];
        if (n1 && VERB_SET[n1.low] && !isAlreadyPastVerb(n1.low)) {
          var v3Fix = toPastParticiple(n1.low);
          if (v3Fix !== n1.low) {
            collector.add(n1.start, n1.end, n1.raw, v3Fix,
              'Lỗi phân từ II: Sau "' + mvP.raw + '" ở thì Hiện tại hoàn thành phải dùng V3/ed ("' + v3Fix + '").', 1);
          }
        }
      }
    }

    // 1C. Present Continuous Concordance ("now", "right now", "at the moment")
    if (contMatch && !pastMatch && !perfMatch && mainV) {
      var mvC = mainV.tok;
      var mCLow = mvC.low;
      var cMarker = contMatch[0];
      var baseC = toBaseVerb(mCLow);
      if (!mainV.isAux && !mainV.isBe && !STATIVE_VERBS[baseC] && !/ing$/.test(mCLow)) {
        var s0 = toks[0] ? toks[0].low : '';
        var beC = (s0 === 'i') ? 'am' : (/^(you|we|they)$/.test(s0) ? 'are' : 'is');
        var vIng = toGerund(baseC);
        collector.add(mvC.start, mvC.end, mvC.raw, beC + ' ' + vIng,
          'Lỗi thì hiện tại tiếp diễn: Có "' + cMarker + '" nên động từ "' + mvC.raw + '" nên chia thành "' + beC + ' ' + vIng + '".', 1);
      }
    }

    // 1D. Future Simple Concordance ("tomorrow", "next week")
    if (futMatch && !pastMatch && mainV) {
      var mvF = mainV.tok;
      var mFLow = mvF.low;
      var fMarker = futMatch[0];
      if (!mainV.isAux && isAlreadyPastVerb(mFLow)) {
        var baseF = toBaseVerb(mFLow);
        collector.add(mvF.start, mvF.end, mvF.raw, 'will ' + baseF,
          'Lỗi mâu thuẫn thì tương lai: Có "' + fMarker + '" nên không dùng quá khứ "' + mvF.raw + '" — sửa thành "will ' + baseF + '".', 1);
      }
    }

    // ---------- LAYER 2: SUBJECT-VERB AGREEMENT & VERB COMPLEMENTATION ----------
    // 2A. 3rd-person singular pronoun + bare verb ("He go", "She like", "It pollute", "Everyone want")
    var rxPron3Sg = /\b(he|she|it|everyone|everybody|someone|somebody|anyone|anybody|no one|nobody)\s+(?:(always|often|usually|sometimes|never|rarely|seldom|really|also|still)\s+)?([a-z]+)\b/gi;
    var m2a;
    while ((m2a = rxPron3Sg.exec(text)) !== null) {
      var pSubj = m2a[1], pAdv = m2a[2] || '', pVerb = m2a[3];
      var pVLow = pVerb.toLowerCase();
      if (AUX_MODALS[pVLow] || pVLow === 'is' || pVLow === 'was' || pVLow === 'has' || pVLow === 'does' || isAlreadyPastVerb(pVLow) || isThirdPersonVerb(pVLow)) continue;
      if (NON_FINITE_SKIP[pVLow] || /ing$/.test(pVLow)) continue;
      if (VERB_SET[pVLow] || IRREG[pVLow] || nlpVerbs[pVLow]) {
        var vStart = m2a.index + m2a[0].lastIndexOf(pVerb);
        var vEnd = vStart + pVerb.length;
        var s3Form = (pVLow === 'are' || pVLow === 'be') ? 'is' : (pVLow === 'were' ? 'was' : toThirdPerson(pVLow));
        collector.add(vStart, vEnd, pVerb, s3Form,
          'Lỗi hòa hợp chủ – vị: Chủ ngữ ngôi 3 số ít "' + pSubj + '" cần chia động từ "' + pVerb + '" thành "' + s3Form + '".', 2);
      }
    }

    // 2B. Singular / Uncountable Noun Subject + Bare Verb ("The storm damage the house.", "Fuel emission pollute the air.")
    if (mainV && !mainV.isAux && !mainV.isBe && !pastMatch) {
      var mv2 = mainV.tok;
      var mv2Low = mv2.low;
      if (!isAlreadyPastVerb(mv2Low) && !isThirdPersonVerb(mv2Low) && !/ing$/.test(mv2Low) && (VERB_SET[mv2Low] || IRREG[mv2Low] || nlpVerbs[mv2Low])) {
        // Inspect subject slice before mainV
        var subjToks = toks.slice(0, mainV.idx).filter(function(t) { return !FREQ_ADVS[t.low]; });
        if (subjToks.length >= 1) {
          var firstSubj = subjToks[0].low;
          var headSubj = subjToks[subjToks.length - 1].low;
          var hasCompoundAnd = subjToks.some(function(t) { return t.low === 'and'; });
          var isPronIYouWeThey = /^(i|you|we|they)$/.test(firstSubj);
          var isPluralDet = !!PLURAL_DETS[firstSubj];
          var isPluralHead = (/s$/.test(headSubj) && !/(ss|us|is|news|physics|maths|mathematics|economics|politics|series|species)$/.test(headSubj)) ||
            /^(people|children|men|women|students|teachers|factories|cars|trees|animals|friends|parents|teenagers|workers|humans|citizens|tourists|visitors|rivers|cities|houses|books|birds|dogs|cats)$/.test(headSubj);

          if (!hasCompoundAnd && !isPronIYouWeThey && !isPluralDet && !isPluralHead) {
            var isDetSingular = !!DETERMINERS[firstSubj] && subjToks.length >= 2;
            var isUncountOrSingHead = !!SING_SUBJ_SET[headSubj];
            if (isDetSingular || isUncountOrSingHead) {
              var subjPhrase = text.slice(subjToks[0].start, subjToks[subjToks.length - 1].end);
              var s3Fix = toThirdPerson(mv2Low);
              var pastAlt = toPastSimple(mv2Low);
              // Natural preference: event verbs like "The storm damage..." often narrate an event ("damaged") or general fact ("damages")
              var preferPast = /\b(storm|earthquake|flood|fire|accident|typhoon|hurricane)\b/i.test(subjPhrase) && /^(damage|destroy|hit|strike|break|ruin|collapse|injure|kill|flood)$/.test(mv2Low);
              var chosenRep = preferPast ? pastAlt : s3Fix;
              var altHint = preferPast ? ('"' + pastAlt + '" (quá khứ) hoặc "' + s3Fix + '" (hiện tại đơn)') : ('"' + s3Fix + '" (hiện tại đơn) hoặc "' + pastAlt + '" (quá khứ)');
              collector.add(mv2.start, mv2.end, mv2.raw, chosenRep,
                'Lỗi hòa hợp chủ – vị: Chủ ngữ số ít/không đếm được "' + subjPhrase + '" không thể đi với động từ nguyên mẫu "' + mv2.raw + '" — cần chia thành ' + altHint + '.', 2);
            }
          }
        }
      }
    }

    // 2C. Plural / I / You / We / They + Wrong Singular Verb ("People is", "They goes", "Students has", "I has", "We was")
    var rxPluralWrong = /\b(i|you|we|they|people|children|students|teachers|parents|friends|men|women|factories|cars|trees|animals|teenagers|citizens)\s+(is|was|has|does|goes|makes|takes|plays|works|lives|likes|wants|needs|pollutes|damages)\b/gi;
    var m2c;
    while ((m2c = rxPluralWrong.exec(text)) !== null) {
      var ps = m2c[1], pv = m2c[2];
      var psLow = ps.toLowerCase(), pvLow = pv.toLowerCase();
      if (psLow === 'i' && pvLow === 'was') continue; // "I was" is valid!
      var fixedV = pvLow === 'is' ? (psLow === 'i' ? 'am' : 'are')
        : (pvLow === 'was' ? 'were'
        : (pvLow === 'has' ? 'have'
        : (pvLow === 'does' ? 'do' : toBaseVerb(pvLow))));
      var vSt = m2c.index + m2c[0].lastIndexOf(pv);
      collector.add(vSt, vSt + pv.length, pv, fixedV,
        'Lỗi hòa hợp chủ – vị: Chủ ngữ "' + ps + '" không đi với "' + pv + '" — sửa thành "' + fixedV + '".', 2);
    }

    // 2D. Verb + to-V missing "to" ("want preserve" -> "want to preserve", "is become" -> "is to become")
    var rxNeedTo = /\b(want|wants|wanted|decide|decides|decided|hope|hopes|hoped|plan|plans|planned|promise|promises|promised|refuse|refuses|refused|agree|agrees|agreed|manage|managed|need|needs|needed|expect|expects|expected|would like|is|was)\s+(become|be|go|do|make|learn|study|buy|build|create|protect|preserve|help|work|live|travel|visit|play|read|write|speak|listen|watch|eat|drink|save|reduce|recycle|improve|develop|achieve|join|find|give|take|keep|pollute|damage|destroy|explore|celebrate|solve)\b/gi;
    var m2d;
    while ((m2d = rxNeedTo.exec(text)) !== null) {
      var v1a = m2d[1], v2a = m2d[2];
      if (/^(is|was)$/i.test(v1a) && /^(be)$/i.test(v2a)) continue;
      collector.add(m2d.index, m2d.index + m2d[0].length, m2d[0], v1a + ' to ' + v2a,
        'Lỗi bổ ngữ động từ: Thiếu "to" trước động từ nguyên mẫu ("' + v1a + ' to ' + v2a + '").', 2);
    }

    // 2E. Verb + V-ing ("enjoy play" / "enjoy to play" -> "enjoy playing", "avoid to pollute" -> "avoid polluting")
    var rxNeedIng = /\b(enjoy|enjoys|enjoyed|avoid|avoids|avoided|suggest|suggests|suggested|finish|finishes|finished|practice|practices|practiced|practise|practises|practised|mind|consider|admit|deny|quit|imagine)\s+(?:to\s+)?([a-z]+)\b/gi;
    var m2e;
    while ((m2e = rxNeedIng.exec(text)) !== null) {
      var ve1 = m2e[1], ve2 = m2e[2];
      var ve2Low = ve2.toLowerCase();
      if (/ing$/.test(ve2Low) || DETERMINERS[ve2Low] || PLURAL_DETS[ve2Low] || /^(it|them|him|her|us|me|this|that|reading|watching|playing|listening|learning|speaking|writing|swimming|running|eating|studying|working|travelling|traveling|visiting|cooking|singing|dancing|drawing)$/.test(ve2Low)) continue;
      if (VERB_SET[ve2Low] || IRREG[ve2Low]) {
        var ger = toGerund(ve2Low);
        var fullBad = m2e[0];
        var badTailStart = m2e.index + ve1.length + 1;
        var badTail = text.slice(badTailStart, m2e.index + fullBad.length);
        collector.add(badTailStart, m2e.index + fullBad.length, badTail, ger,
          'Lỗi cấu trúc động từ: Sau "' + ve1 + '" phải dùng V-ing ("' + ve1 + ' ' + ger + '").', 2);
      }
    }

    // 2F. Modal / Auxiliary + V1 ("can goes" -> "can go", "did went" -> "did go", "should to study" -> "should study")
    var rxModalTo = /\b(can|could|will|would|shall|should|may|might|must|cannot|can't|won't|shouldn't|mustn't|do|does|did|don't|doesn't|didn't)\s+to\s+([a-z]+)\b/gi;
    var m2f1;
    while ((m2f1 = rxModalTo.exec(text)) !== null) {
      var md = m2f1[1], mv0 = m2f1[2];
      if (VERB_SET[toBaseVerb(mv0)]) {
        var b0 = toBaseVerb(mv0);
        collector.add(m2f1.index + md.length + 1, m2f1.index + m2f1[0].length, 'to ' + mv0, b0,
          'Lỗi động từ khuyết thiếu/trợ động từ: Sau "' + md + '" dùng động từ nguyên mẫu không "to" ("' + md + ' ' + b0 + '").', 2);
      }
    }
    var rxModalInflect = /\b(can|could|will|would|shall|should|may|might|must|cannot|can't|won't|shouldn't|mustn't|do|does|did|don't|doesn't|didn't)\s+([a-z]+)\b/gi;
    var m2f2;
    while ((m2f2 = rxModalInflect.exec(text)) !== null) {
      var md2 = m2f2[1], mv2b = m2f2[2];
      var mv2bLow = mv2b.toLowerCase();
      if (/^(not|be|have|do|never|always|often|also|just|still|only|really|soon|probably|definitely|easily|quickly|seriously|usually|sometimes)$/.test(mv2bLow)) continue;
      if ((isThirdPersonVerb(mv2bLow) || isAlreadyPastVerb(mv2bLow)) && (VERB_SET[toBaseVerb(mv2bLow)] || IRREG[toBaseVerb(mv2bLow)])) {
        var baseM = toBaseVerb(mv2bLow);
        if (baseM !== mv2bLow) {
          var v2Start = m2f2.index + m2f2[0].lastIndexOf(mv2b);
          collector.add(v2Start, v2Start + mv2b.length, mv2b, baseM,
            'Lỗi động từ sau "' + md2 + '": Phải dùng động từ nguyên mẫu V1 ("' + md2 + ' ' + baseM + '").', 2);
        }
      }
    }

    // ---------- LAYER 3: COUNTABLE NOUNS, ARTICLES, UNCOUNTABLE PLURALS, ADJ ORDER & L1 PREP ----------
    // 3A. Uncountable nouns wrongly pluralized ("advices", "homeworks", "informations"...)
    var rxUncount = new RegExp('\\b(' + Object.keys(UNCOUNTABLE_PLURAL_MAP).join('|') + ')\\b', 'gi');
    var m3a;
    while ((m3a = rxUncount.exec(text)) !== null) {
      var uBad = m3a[1], uRep = preserveCase(uBad, UNCOUNTABLE_PLURAL_MAP[uBad.toLowerCase()]);
      collector.add(m3a.index, m3a.index + uBad.length, uBad, uRep,
        'Lỗi danh từ không đếm được: "' + uRep + '" là danh từ không đếm được nên không thêm "-s".', 3);
    }

    // 3B. L1 Preposition errors ("in TikTok" -> "on TikTok", "good in" -> "good at", "interested on" -> "interested in"...)
    var l1PrepRules = [
      { re: /\bin\s+(tiktok|facebook|youtube|instagram|zalo)\b/gi, fn: function(m, plat) {
        var bm = { tiktok: 'TikTok', facebook: 'Facebook', youtube: 'YouTube', instagram: 'Instagram', zalo: 'Zalo' };
        var pName = bm[plat.toLowerCase()] || plat;
        return { rep: 'on ' + pName, msg: 'Lỗi giới từ tiếng Việt: Dùng "on" cho nền tảng mạng xã hội ("on ' + pName + '").' };
      }},
      { re: /\b(good|bad|excellent|terrible|skilled)\s+in\b/gi, fn: function(m, adj) {
        return { rep: adj + ' at', msg: 'Lỗi giới từ: Cấu trúc đúng là "' + adj + ' at" (không dùng "' + adj + ' in").' };
      }},
      { re: /\binterested\s+(on|about|at)\b/gi, fn: function() {
        return { rep: 'interested in', msg: 'Lỗi giới từ: Cấu trúc đúng là "interested in".' };
      }},
      { re: /\bdepend(?:s|ed)?\s+(of|in)\b/gi, fn: function(m) {
        var verbPart = m.split(/\s+/)[0];
        return { rep: verbPart + ' on', msg: 'Lỗi giới từ: Động từ "depend" đi với giới từ "on" ("' + verbPart + ' on").' };
      }},
      { re: /\blisten\s+(music|radio|english|songs?|podcasts?)\b/gi, fn: function(m, obj) {
        return { rep: 'listen to ' + obj, msg: 'Lỗi thiếu giới từ: Cấu trúc đúng là "listen to ' + obj + '".' };
      }},
      { re: /\bdiscuss\s+about\b/gi, fn: function() {
        return { rep: 'discuss', msg: 'Lỗi thừa giới từ: "discuss" không đi kèm "about" (dùng trực tiếp "discuss + N").' };
      }},
      { re: /\bmarry\s+with\b/gi, fn: function() {
        return { rep: 'marry', msg: 'Lỗi thừa giới từ: "marry" không đi kèm "with" (dùng "marry somebody" hoặc "get married to").' };
      }},
      { re: /\bgo(?:es|ing)?\s+to\s+home\b/gi, fn: function(m) {
        var vPart = m.split(/\s+/)[0];
        return { rep: vPart + ' home', msg: 'Lỗi thừa giới từ: Không dùng "to" trước "home" ("' + vPart + ' home").' };
      }},
      { re: /\bwent\s+to\s+home\b/gi, fn: function() {
        return { rep: 'went home', msg: 'Lỗi thừa giới từ: Không dùng "to" trước "home" ("went home").' };
      }},
      { re: /\bfor\s+their\s+study\b/gi, fn: function() {
        return { rep: 'for their studies', msg: 'Lỗi danh từ: Khi chỉ việc học tập ở trường nên dùng số nhiều "for their studies".' };
      }}
    ];
    l1PrepRules.forEach(function(rule) {
      var mm;
      while ((mm = rule.re.exec(text)) !== null) {
        var info = rule.fn.apply(null, mm);
        collector.add(mm.index, mm.index + mm[0].length, mm[0], preserveCase(mm[0], info.rep), info.msg, 3);
      }
    });

    // 3C. Vietnamese Adjective-After-Noun Inversion ("engineer famous" -> "famous engineer", "castle ancient" -> "ancient castle")
    var rxAdjInv = new RegExp('\\b(' + VIET_NOUNS + ')\\s+(' + VIET_ADJS + ')\\b', 'gi');
    var m3c;
    while ((m3c = rxAdjInv.exec(text)) !== null) {
      var nPart = m3c[1], aPart = m3c[2];
      var beforeStr = text.slice(0, m3c.index).trim().toLowerCase();
      if (/\b(make|makes|made|keep|keeps|kept|find|finds|found|feel|feels|consider|paint|painted|call|called)\s+(?:my|your|his|her|our|their|the|this|that|a|an)?$/.test(beforeStr)) continue;
      var afterStr = text.slice(m3c.index + m3c[0].length).trim().toLowerCase();
      if (/^(for|at|with|of|to|about|from|in)\b/.test(afterStr) && !/\b(a|an|is|was|are|were|very|really)\s*$/.test(beforeStr)) continue;
      collector.add(m3c.index, m3c.index + m3c[0].length, m3c[0], aPart + ' ' + nPart,
        'Lỗi trật tự từ (đặt ngược tính từ): Tính từ "' + aPart + '" phải đứng trước danh từ ("' + aPart + ' ' + nPart + '").', 3);
    }

    // 3D. Missing Article "a/an" before bare singular countable noun ("I have nightmare", "She is student", "We visited castle")
    var rxMissingArt = new RegExp('\\b(is|was|am|are|has|have|had|become|became|visit|visited|see|saw|buy|bought|build|built|want to be|wants to be|work as|works as)\\s+((?:(?:very|really|quite)\\s+)?(?:' + VIET_ADJS + ')\\s+)?(' + VIET_NOUNS + ')\\b', 'gi');
    var m3d;
    while ((m3d = rxMissingArt.exec(text)) !== null) {
      var vLead = m3d[1], modPart = m3d[2] || '', nCore = m3d[3];
      var nLow = nCore.toLowerCase();
      if (!COUNTABLE_SG_SET[nLow]) continue;
      var afterCh = text.slice(m3d.index + m3d[0].length);
      if (/^s\b/i.test(afterCh)) continue;
      var phraseAfterV = (modPart + nCore).trim();
      var firstW = phraseAfterV.split(/\s+/)[0].toLowerCase();
      var art = (/^(a|e|i|o|u)/.test(firstW) && !/^(uni|use|eu|one)/.test(firstW)) || /^honest|hour/.test(firstW) ? 'an' : 'a';
      var tailStart = m3d.index + vLead.length + 1;
      collector.add(tailStart, m3d.index + m3d[0].length, phraseAfterV, art + ' ' + phraseAfterV,
        'Lỗi thiếu mạo từ: Danh từ đếm được số ít "' + nCore + '" cần có mạo từ "' + art + '" đứng trước ("' + art + ' ' + phraseAfterV + '").', 3);
    }

    // 3E. Wrong "a" vs "an" ("a apple" -> "an apple", "an book" -> "a book")
    var rxAAn = /\b(a|an)\s+([a-z]+)\b/gi;
    var m3e;
    while ((m3e = rxAAn.exec(text)) !== null) {
      var aArt = m3e[1], aNext = m3e[2];
      var aLow = aArt.toLowerCase(), nL = aNext.toLowerCase();
      var needsAn = (/^[aeiou]/.test(nL) && !/^(uni|use|usu|eu|one|once)/.test(nL)) || /^(hour|honest|honor|honour|heir)/.test(nL);
      if (aLow === 'a' && needsAn) {
        collector.add(m3e.index, m3e.index + aArt.length, aArt, preserveCase(aArt, 'an'),
          'Lỗi mạo từ: Trước âm nguyên âm "' + aNext + '" phải dùng "an" ("an ' + aNext + '").', 3);
      } else if (aLow === 'an' && !needsAn) {
        collector.add(m3e.index, m3e.index + aArt.length, aArt, preserveCase(aArt, 'a'),
          'Lỗi mạo từ: Trước âm phụ âm "' + aNext + '" phải dùng "a" ("a ' + aNext + '").', 3);
      }
    }

    // 3F. Lowercase pronoun "i"
    var rxLowI = /\bi\b/g;
    var m3f;
    while ((m3f = rxLowI.exec(text)) !== null) {
      collector.add(m3f.index, m3f.index + 1, 'i', 'I', 'Đại từ ngôi thứ nhất "i" luôn phải viết hoa thành "I".', 3);
    }

    // Build rewritten string by applying non-overlapping edits in reverse offset order
    var issues = collector.all();
    var rewritten = applySpansToText(text, issues);
    rewritten = rewritten.replace(/\b(a|an|the)\s+(a|an)\b/gi, '$1');
    rewritten = rewritten.replace(/\btiktok\b/gi, 'TikTok').replace(/\bfacebook\b/gi, 'Facebook').replace(/\byoutube\b/gi, 'YouTube').replace(/\binstagram\b/gi, 'Instagram').replace(/\bzalo\b/gi, 'Zalo');

    // Check capitalization & terminal punctuation
    var capIssues = [];
    if (/^[a-z]/.test(text)) {
      capIssues.push({ start: 0, end: 1, bad: text.charAt(0), rep: text.charAt(0).toUpperCase(), msg: 'Chữ cái đầu câu cần viết hoa.', layer: 3, isPunct: true });
    }
    if (!/[.!?]$/.test(text)) {
      capIssues.push({ start: text.length, end: text.length, bad: '(thiếu dấu cuối câu)', rep: '.', msg: 'Thiếu dấu chấm kết thúc câu (., ! hoặc ?).', layer: 3, isPunct: true });
    }
    rewritten = capitalizeAndPunctuate(rewritten);

    var l1 = 0, l2 = 0, l3 = 0;
    issues.forEach(function(it) { if (it.layer === 1) l1++; else if (it.layer === 2) l2++; else l3++; });
    return {
      original: text,
      issues: issues.concat(capIssues),
      spanIssues: issues,
      rewritten: rewritten,
      layerFlags: { l1: l1, l2: l2, l3: l3 }
    };
  }

  function applySpansToText(text, spans) {
    var out = text;
    var sorted = (spans || []).filter(function(s) { return typeof s.start === 'number' && typeof s.end === 'number' && s.end > s.start; })
      .sort(function(a, b) { return b.start - a.start; });
    var lastStart = out.length + 1;
    sorted.forEach(function(sp) {
      if (sp.end > lastStart) return;
      out = out.slice(0, sp.start) + sp.rep + out.slice(sp.end);
      lastStart = sp.start;
    });
    return out;
  }

  // ==================== LAYER 4: LANGUAGETOOL API (en-US) ====================
  function fetchLanguageTool(text) {
    return new Promise(function(resolve) {
      var done = false;
      var timer = setTimeout(function() { if (!done) { done = true; resolve(null); } }, 3600);
      try {
        fetch('https://api.languagetool.org/v2/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: 'text=' + encodeURIComponent(text) + '&language=en-US'
        }).then(function(r) {
          if (!r.ok) throw new Error('LT ' + r.status);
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

  function extractLtIssues(text, ltJson) {
    if (!ltJson || !Array.isArray(ltJson.matches) || !ltJson.matches.length) return [];
    var ignored = { 'WHITESPACE_RULE': 1, 'EN_QUOTES': 1, 'UPPERCASE_SENTENCE_START': 1 };
    var out = [];
    ltJson.matches.forEach(function(m) {
      if (!m || !Array.isArray(m.replacements) || !m.replacements[0] || typeof m.offset !== 'number') return;
      var rid = m.rule && m.rule.id ? m.rule.id : '';
      if (ignored[rid]) return;
      var bad = text.slice(m.offset, m.offset + m.length);
      if (/^(TikTok|Zalo|Viet|Nam|Mai|Lan|Hoa|Minh|Phong|Hanoi|Ha Noi|Da Nang|Pho|Ao dai|Banh chung)$/i.test(bad)) return;
      var rep = String(m.replacements[0].value || '');
      if (!rep || rep === bad) return;
      out.push({
        start: m.offset,
        end: m.offset + m.length,
        bad: bad,
        rep: rep,
        msg: 'Lỗi ngữ pháp/chính tả (LanguageTool): Sửa "' + bad + '" → "' + rep + '".',
        layer: 4
      });
    });
    return out;
  }

  // ==================== INLINE ERROR HIGHLIGHTER HTML ====================
  function buildInlineHighlightedHtml(originalText, issues) {
    var text = String(originalText || '');
    var spans = (issues || []).filter(function(sp) {
      return !sp.isPunct && typeof sp.start === 'number' && typeof sp.end === 'number' && sp.end > sp.start && sp.end <= text.length;
    }).sort(function(a, b) { return a.start - b.start; });

    if (!spans.length) return escHtml(text);
    var html = '';
    var cursor = 0;
    spans.forEach(function(sp) {
      if (sp.start < cursor) return; // skip overlap
      html += escHtml(text.slice(cursor, sp.start));
      html += '<mark class="lta-err-mark" style="background:#fee2e2;color:#dc2626;text-decoration:underline wavy #dc2626;font-weight:700;padding:1px 4px;border-radius:4px;">' + escHtml(text.slice(sp.start, sp.end)) + '</mark>';
      cursor = sp.end;
    });
    html += escHtml(text.slice(cursor));
    return html;
  }

  // ==================== UNIFIED PUBLIC API ====================
  function checkSync(rawText) {
    var local = runLocalLinguisticLayers(rawText);
    var normOrig = String(rawText || '').replace(/\s+/g, ' ').trim();
    var allIssues = local.issues;
    var reasons = allIssues.map(function(it) { return it.msg; });
    var grammarOk = (allIssues.length === 0) && (local.rewritten === normOrig);
    return {
      original: normOrig,
      rewritten: local.rewritten,
      issues: allIssues,
      spanIssues: local.spanIssues,
      reasons: reasons,
      errorCount: allIssues.length,
      grammarOk: grammarOk,
      highlightedHtml: buildInlineHighlightedHtml(normOrig, local.spanIssues),
      usedApi: false,
      usedCompromise: typeof window.nlp === 'function'
    };
  }

  function checkFullAsync(rawText) {
    var syncRes = checkSync(rawText);
    if (!syncRes.original) return Promise.resolve(syncRes);

    // Run LanguageTool on the original text (for exact inline highlight spans) AND on rewritten if local fixed something
    return fetchLanguageTool(syncRes.original).then(function(ltOrig) {
      var usedApi = !!ltOrig;
      var combined = createIssueCollector();
      syncRes.spanIssues.forEach(function(sp) {
        combined.add(sp.start, sp.end, sp.bad, sp.rep, sp.msg, sp.layer);
      });
      var ltSpansOrig = extractLtIssues(syncRes.original, ltOrig);
      ltSpansOrig.forEach(function(sp) {
        combined.add(sp.start, sp.end, sp.bad, sp.rep, sp.msg, 4);
      });

      var mergedSpans = combined.all();
      var punctIssues = syncRes.issues.filter(function(i) { return !!i.isPunct; });
      var allIssues = mergedSpans.concat(punctIssues);

      // Recompute clean rewritten sentence from original using all non-overlapping spans
      var rewritten = capitalizeAndPunctuate(applySpansToText(syncRes.original, mergedSpans));
      rewritten = rewritten.replace(/\b(a|an|the)\s+(a|an)\b/gi, '$1');

      // If local fixed something, do a quick secondary polish only if LT caught extra issues on rewritten
      var reasons = allIssues.map(function(i) { return i.msg; });
      var grammarOk = (allIssues.length === 0) && (rewritten === syncRes.original);

      return {
        original: syncRes.original,
        rewritten: rewritten,
        issues: allIssues,
        spanIssues: mergedSpans,
        reasons: reasons,
        errorCount: allIssues.length,
        grammarOk: grammarOk,
        highlightedHtml: buildInlineHighlightedHtml(syncRes.original, mergedSpans),
        usedApi: usedApi,
        usedCompromise: typeof window.nlp === 'function'
      };
    });
  }

  window.LtaGrammarEngineV4 = {
    version: '117',
    checkSync: checkSync,
    checkFullAsync: checkFullAsync,
    buildInlineHighlightedHtml: buildInlineHighlightedHtml,
    capitalizeAndPunctuate: capitalizeAndPunctuate,
    toBaseVerb: toBaseVerb,
    toPastSimple: toPastSimple,
    toThirdPerson: toThirdPerson,
    toGerund: toGerund,
    isVerbWord: isVerbWord
  };
})();
