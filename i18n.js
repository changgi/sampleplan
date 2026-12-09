/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 모집단": "01 — Population",
"02 — 판정": "02 — Verdict",
"03 — 배분": "03 — Allocation",
"04 — 추출": "04 — Draw",
"05 — 오차": "05 — Error",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"50% (가장 크게)": "50% (largest sample)",
"6층 · 모집단 522": "6 strata · population 522",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Sampleplan 홈": "Sampleplan home",
"n₀ = z²·p(1−p)/e² 이고, 유한모집단 보정 n = n₀ / (1 + (n₀−1)/N) 입니다. 신뢰수준 95%는 z=1.96, 99%는 2.576입니다. 예상오류율을 50%로 두면 가장 큰 표본이 나오고, 10%로 두면 작아집니다 — 오류가 적을 것이라 가정한 만큼 덜 뽑습니다.": "n₀ = z²·p(1−p)/e², with the finite-population correction n = n₀ / (1 + (n₀−1)/N). z is 1.96 at 95% confidence and 2.576 at 99%. An expected error of 50% gives the largest sample and 10% a smaller one — assuming fewer errors means drawing fewer records.",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"— 모집단은 천 단위 쉼표를 읽습니다. 선언 총계를 적으면 모집단 합계와 맞는지 봅니다.": "— Populations may carry thousands separators. A declared total is checked against the row sum.",
"가로축은 표본 크기, 세로축은 그 크기에서의 허용오차입니다. 점선이 목표 오차이고, 표시된 점이 지금 설계입니다. 모집단이 작으면 곡선이 일찍 꺾입니다 — 500건에서 400건을 뽑는 것과 50,000건에서 400건을 뽑는 것이 다릅니다.": "The horizontal axis is sample size and the vertical axis the margin of error at that size. The dashed line is the target, and the marked point is this design. A small population bends the curve early — drawing 400 of 500 is not drawing 400 of 50,000.",
"간격": "Interval",
"검사 가능 건수": "Inspection capacity",
"검사 부담": "Workload",
"검사 여력": "Capacity",
"계산 규칙": "Calculation rules",
"계산 기준": "Calculation rules",
"계산하기": "Calculate",
"규칙": "Rules",
"균등 배분": "Equal",
"기본 신뢰": "default confidence",
"낮음": "Low",
"내 모집단 넣기": "Add my own population",
"네이만 배분": "Neyman",
"높음": "High",
"다른 표본 (시드 +1)": "Another sample (seed +1)",
"막대 두 개는 층의 모집단 비중과 표본 비중입니다. 두 막대가 벌어질수록 그 층의 표본이 모집단을 닮지 않았다는 뜻이고, 작은 층을 일부러 더 뽑는 배분(제곱근·균등)에서는 벌어지는 것이 정상입니다.": "Two bars show each stratum's share of the population and of the sample. The further apart they run, the less that stratum's sample resembles its population — which is expected when small strata are deliberately over-sampled (square root, equal).",
"만든 사람": "Made by",
"머리글": "Header",
"몇 건을": "How many",
"몇 번째 것을 뽑을까": "Which ones do you pull",
"모집단": "Population",
"모집단 비중": "Population share",
"모집단 파일 고르기": "Choose a population file",
"모집단 표 넣기로 바로 가기": "Skip to the population table",
"목표 오차": "Target error",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(신뢰수준·허용오차·예상오류율·배분 방식·시드·규칙 버전)을 함께 적습니다. 이 보고서는 표본이 대표성을 갖는다고 주장하지 않고, 설계가 무엇을 전제했는지 남깁니다.": "Each sentence carries the conditions it came from — confidence, target error, expected error, allocation method, seed, rule version. The report does not claim the sample is representative; it records what the design assumed.",
"바닥글 링크": "Footer links",
"바로 계산하기": "Try the sample",
"발견한 것": "What we found",
"배분": "Allocation",
"배분 방식": "Allocation",
"배분은 몫을 나누는 일": "Allocation divides the shares",
"버전": "version",
"보고서": "Report",
"보통": "Medium",
"비례 배분": "Proportional",
"비례 배분은 모집단 크기에 따라, 제곱근 배분은 작은 층을 조금 더, 네이만 배분은 층 안의 흩어짐(표준편차)이 큰 층을 더 뽑습니다. 층당 최소보다 적게 배정되면 최소까지 올리고, 모집단보다 많이 배정하지는 않습니다. 남는 자리는 소수부가 큰 층부터 채웁니다.": "Proportional allocation follows population size, square root gives small strata a little more, and Neyman favours strata with more internal spread (a larger standard deviation). A stratum below the minimum is raised to it and never allocated more than it holds; leftover places go to the strata with the largest remainders.",
"비우기": "Clear",
"비우면 생략": "blank to omit",
"뽑는 방법도 설계다": "How you draw is part of the design",
"뽑는 수": "Draw",
"뽑아야 하나": "should you check",
"뽑은 표본": "Drawn",
"뽑힌 번호": "Drawn numbers",
"사용 안내": "Guide",
"선언 총계": "Declared total",
"숫자에 조건을 붙여": "Put conditions on the numbers",
"시드": "Seed",
"시작": "Start",
"신뢰수준": "Confidence",
"심각도 필터": "Severity filter",
"어느 층에서 몇 건": "How many from each stratum",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"예상오류율": "Expected error",
"오차": "Error",
"위험 가중": "Risk weighting",
"위험도": "Risk",
"이 도구는 모집단 목록의 실제 순서와 내용을 보지 못하고, 적힌 건수만 믿습니다. 표본이 대표성을 갖는지는 목록이 완전한지, 빠진 건이 없는지에 달려 있으며, 그 확인은 사람의 몫입니다.": "This tool never sees the real order or content of the population list; it trusts the counts written down. Whether the sample is representative depends on the list being complete and nothing missing, and that check is for people.",
"이 도구는 브라우저에서 표본을 셉니다. JavaScript를 켜 주세요.": "This tool counts the sample in your browser. Please turn on JavaScript.",
"이 설계로 검사가 되는가": "Can this design be inspected",
"인쇄 · PDF": "Print · PDF",
"전산": "Server",
"전송": "sent",
"전체": "All",
"점 만점": "points",
"점수는 여덟 신호의 합입니다. 계산이 맞아도 검사할 사람이 감당하지 못하면 계획이 아니므로, 여력과 대장의 상태를 같은 무게로 셉니다.": "The score is the sum of eight signals. A calculation nobody can carry out is not a plan, so capacity and the state of the register weigh as much as the arithmetic.",
"제곱근 배분": "Square root",
"주요 섹션": "Main sections",
"지금 설계": "This design",
"지적": "Flags",
"추출": "Draw",
"추출 번호": "Draw numbers",
"층": "Stratum",
"층 대표성": "Strata",
"층 안에서 같은 간격으로 뽑되 시작점은 시드로 정합니다. 간격이 정수로 떨어져 목록의 주기(예: 6개마다 한 건)와 맞물리면 같은 성격의 건만 뽑힐 수 있어 지적으로 남깁니다. 시드와 간격을 보고서에 적어 두면 누구든 같은 표본을 다시 만들 수 있습니다.": "Within a stratum the draws are evenly spaced and the seed sets the start. When the interval lands on an integer that matches the list's cycle (say one item every six), only one kind of record may be drawn — the tool flags it. Recording the seed and interval lets anyone reproduce the same sample.",
"층, 모집단, 기대오류율(%), 표준편차, 위험도": "stratum, population, expected error (%), std deviation, risk",
"층당 최소": "Minimum per stratum",
"층마다 모집단을 순번으로 세우고 같은 간격으로 뽑습니다. 시작점은 시드로 정해 다시 계산해도 같은 번호가 나오고, 시드를 바꾸면 같은 크기의 다른 표본이 나옵니다. 표는 앞 번호만 보여 주고 전체는 CSV로 내려받습니다.": "Within each stratum the population is numbered and drawn at a fixed interval. The seed fixes the start, so the same numbers come back on a recalculation, and a new seed gives a different sample of the same size. The table shows the first numbers only; download the CSV for all of them.",
"층별 모집단": "Population by stratum",
"층별 모집단과 신뢰수준·허용오차를 넣으면 필요한 표본 크기, 층마다 나눌 몫, 실제로 뽑을 번호까지 계산합니다. 그리고 그 설계가 검사가 되는지 — 층이 빠졌는지, 간격이 목록 주기와 맞물리는지, 검사할 사람이 감당할 수 있는지 — 를 여덟 신호로 가려냅니다. 표는 브라우저를 떠나지 않습니다.": "Enter the population by stratum with a confidence level and an error, and Sampleplan calculates the sample size, the share for each stratum, and the exact numbers to draw. It then judges whether the design can actually be inspected — whether a stratum fell out, whether the interval matches the list's cycle, whether the people checking can finish — on eight signals. The table never leaves the browser.",
"층별 모집단에서 표본 크기·층 배분·추출 번호를 계산하고, 층 대표성·허용오차·위험 가중·주기 편향·검사 여력을 여덟 신호로 판정하는 정적 페이지입니다. 표를 저장하거나 어디로 보내지 않습니다.": "A static page that calculates sample size, allocation and draw numbers from a stratified population and judges coverage, precision, risk weighting, periodicity and workload on eight signals. It neither stores nor sends the table.",
"층별 모집단을 그대로 넣으세요": "Paste the population by stratum",
"층별 배분": "Allocation by stratum",
"판정": "Verdict",
"판정 신호": "signals",
"표본": "Sample",
"표본 222": "222 drawn",
"표본 · 한빛기록원 성남분원": "Sample · Hanbit Records, Seongnam",
"표본 — 여력 없는 계획": "Sample — a plan without capacity",
"표본 — 여력 있는 계획": "Sample — a plan with capacity",
"표본 비중": "Sample share",
"표본 설계 요약": "Sample design summary",
"표본 설계 정합 점수": "Sampling design score",
"표본 크기": "Sample size",
"표본 크기는 식이 정한다": "The formula sets the size",
"표본검사 설계": "Sampling design",
"표본을 늘리면 오차는 어떻게 줄어드나": "How the error falls as the sample grows",
"필요": "Need",
"필요 표본": "Needed",
"한 행이 층 하나입니다. 모집단은 검사 대상 전체 건수이고, 기대오류율과 표준편차는 배분 방식에 따라 쓰입니다. 머리글 이름으로 열을 찾으므로 순서는 상관없습니다.": "One row is one stratum. The population is the whole number of records in scope; expected error and standard deviation are used by some allocation methods. Columns are found by header name, so their order does not matter.",
"허용오차": "Target error",
"허용오차 곡선": "Margin-of-error curve"
};
  var RULES = [];
  var TITLE_EN = "Sampleplan — How many to check";
  var META_EN = {"og:locale": "en_US", "og:title": "How many to check", "og:description": "Sample size, allocation and draw numbers from a stratified population — judged on eight signals. The population table is never sent.", "twitter:title": "Sampleplan — How many to check", "twitter:description": "Set confidence and error, get the sample size and the numbers to draw. In the browser only.", "description": "Enter a population by stratum with confidence level and error, and Sampleplan calculates the sample size, the share for each stratum and the exact numbers to draw, then judges the design on eight signals — coverage, precision, risk, periodicity, workload.", "og:image:alt": "Sampleplan screen — population and sample shares by stratum, and the margin-of-error curve"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
