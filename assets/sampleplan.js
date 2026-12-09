/*!
 * sampleplan.js — Sampleplan 판정 엔진. 브라우저 밖으로 아무것도 보내지 않는다.
 *
 * 층별 모집단 표(층·모집단·기대오류율·표준편차·위험도)를 받아
 * 표본 크기·층 배분·추출 번호를 계산하고 설계의 구멍을 여덟 신호로 가른다.
 *   S1 표본 크기(20) S2 층 대표성(16) S3 허용오차(14) S4 위험 가중(12)
 *   S5 추출 편향(12) S6 값 품질(10)  S7 대장 정합(8)  S8 검사 부담(8)
 * 화면 문구는 app.js 가, 이 파일은 셈만 한다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const Z = { 90: 1.6449, 95: 1.96, 99: 2.5758 };

export const SIGNALS = [
  { key: "size", max: 18, ko: "표본 크기", en: "Sample size" },
  { key: "strata", max: 14, ko: "층 대표성", en: "Strata" },
  { key: "precision", max: 12, ko: "허용오차", en: "Precision" },
  { key: "risk", max: 10, ko: "위험 가중", en: "Risk weighting" },
  { key: "bias", max: 12, ko: "추출 편향", en: "Selection bias" },
  { key: "values", max: 10, ko: "값 품질", en: "Values" },
  { key: "register", max: 8, ko: "대장 정합", en: "Register" },
  { key: "burden", max: 16, ko: "검사 부담", en: "Workload" },
];

export const FIELDS = [
  { key: "stratum", ko: "층", en: "Stratum", need: true, aliases: ["층", "층명", "구분", "stratum", "strata", "group", "layer"] },
  { key: "pop", ko: "모집단", en: "Population", need: true, aliases: ["모집단", "모집단크기", "건수", "수량", "population", "size", "count", "n"] },
  { key: "error", ko: "기대오류율(%)", en: "Expected error (%)", need: false, aliases: ["기대오류율", "기대오류율(%)", "오류율", "expectederror", "errorrate", "err", "rate"] },
  { key: "sd", ko: "표준편차", en: "Std deviation", need: false, aliases: ["표준편차", "편차", "sd", "stdev", "stddev", "stddeviation", "standarddeviation", "sigma"] },
  { key: "risk", ko: "위험도", en: "Risk", need: false, aliases: ["위험도", "위험", "중요도", "risk", "criticality", "priority"] },
];

const GRADES = [[95, "A+"], [90, "A"], [85, "B+"], [80, "B"], [70, "C"], [60, "D"], [0, "F"]];
export const gradeOf = (score) => GRADES.find(([min]) => score >= min)[1];
export const round1 = (v) => Math.round(v * 10) / 10;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const sum = (arr) => arr.reduce((a, b) => a + b, 0);

export function splitCells(line, delim) {
  const out = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cell += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cell); cell = ""; }
    else cell += ch;
  }
  out.push(cell);
  return out;
}

export function parseTable(text) {
  const raw = String(text || "").replace(/^\uFEFF/, "");
  if (!raw.trim()) return { ok: false, error: "empty" };
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());
  const head = lines[0];
  const counts = [[",", (head.match(/,/g) || []).length], ["\t", (head.match(/\t/g) || []).length], [";", (head.match(/;/g) || []).length]];
  counts.sort((a, b) => b[1] - a[1]);
  const delim = counts[0][1] > 0 ? counts[0][0] : ",";
  const header = splitCells(head, delim).map((s) => s.trim());
  const cols = {};
  const norm = (v) => String(v).toLowerCase().replace(/\(.*?\)/g, "").replace(/[^0-9a-z\uac00-\ud7af]/g, "");
  for (const f of FIELDS) {
    const keys = new Set(f.aliases.map(norm));
    const idx = header.findIndex((h) => keys.has(norm(h)));
    if (idx >= 0) cols[f.key] = { index: idx, name: header[idx] };
  }
  if (!Object.keys(cols).length) return { ok: false, error: "header", header };
  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cells = splitCells(lines[i], delim);
    if (cells.some((c) => c.trim() !== "")) rows.push({ row: i + 1, cells });
  }
  if (!rows.length) return { ok: false, error: "empty", header };
  return { ok: true, delim, header, cols, rows };
}

export function readNumber(value) {
  const s = String(value ?? "").trim();
  if (!s) return { ok: false, reason: "empty" };
  if (/[^0-9.,\-+\s%]/.test(s)) return { ok: false, reason: "unit", raw: s };
  const n = Number(s.replace(/[%\s]/g, "").replace(",", "."));
  if (!Number.isFinite(n)) return { ok: false, reason: "nan", raw: s };
  return { ok: true, value: n };
}

/** 모집단 수 — 천 단위 쉼표(1,200)를 읽는다. 소수점이 함께 있으면 쉼표는 구분자다. */
export function readCount(value) {
  const s = String(value ?? "").trim();
  if (!s) return { ok: false, reason: "empty" };
  if (/[^0-9.,\-+\s]/.test(s)) return { ok: false, reason: "unit", raw: s };
  const t = s.replace(/\s/g, "");
  const clean = /^\d{1,3}(,\d{3})+$/.test(t) ? t.replace(/,/g, "") : t.replace(/,/g, ".");
  const n = Number(clean);
  if (!Number.isFinite(n)) return { ok: false, reason: "nan", raw: s };
  return { ok: true, value: n };
}

const cellOf = (row, cols, key) => {
  const c = cols[key];
  if (!c) return "";
  const v = row.cells[c.index];
  return v === undefined ? "" : String(v).trim();
};

/** 위험도 표기 → high | mid | low | null */
export function readRisk(value) {
  const s = String(value ?? "").trim().toLowerCase().replace(/\s+/g, "");
  if (!s) return null;
  if (/(높|상|high|h|1|3)/.test(s) && !/(낮|하|low)/.test(s)) return "high";
  if (/(낮|하|low|l)/.test(s)) return "low";
  if (/(보통|중|mid|medium|m|2)/.test(s)) return "mid";
  return "mid";
}

/** 표본 크기 — 유한모집단 보정. N·신뢰수준·허용오차(비율)·예상오류율(비율) */
export function sampleSize(N, conf = 95, e = 0.05, p = 0.5) {
  const z = Z[conf] || Z[95];
  const n0 = (z * z * p * (1 - p)) / (e * e);
  const n = n0 / (1 + (n0 - 1) / Math.max(1, N));
  return { n0: round2(n0), n: Math.min(N, Math.ceil(n)), z };
}

/** 실제 허용오차 — 고른 표본 n 으로 다시 계산(유한모집단 보정) */
export function marginOfError(N, n, conf = 95, p = 0.5) {
  const z = Z[conf] || Z[95];
  if (n <= 0 || N <= 0) return 1;
  const fpc = Math.sqrt(Math.max(0, (N - n) / Math.max(1, N - 1)));
  return z * Math.sqrt((p * (1 - p)) / n) * fpc;
}

export const round2 = (v) => Math.round(v * 100) / 100;
export const round3 = (v) => Math.round(v * 1000) / 1000;

/** 시드 기반 난수 — 다시 돌려도 같은 번호가 나온다 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 층화 배분 — 비례·제곱근·네이만·균등, 층당 최소 표본, 모집단 상한 */
export function allocate(pops, n, method = "proportional", minPer = 3, sds = null) {
  const k = pops.length;
  if (!k) return [];
  const shares = pops.map((N, i) => {
    if (method === "sqrt") return Math.sqrt(Math.max(0, N));
    if (method === "equal") return 1;
    if (method === "neyman" && sds && sds[i] > 0) return Math.max(0, N) * sds[i];
    return Math.max(0, N);
  });
  const total = sum(shares);
  const raw = shares.map((s) => (total > 0 ? (n * s) / total : 0));
  const alloc = raw.map((v) => Math.floor(v));
  const min = Math.max(0, Math.min(minPer, Math.floor(n / k) || minPer));
  for (let i = 0; i < k; i += 1) alloc[i] = Math.min(pops[i], Math.max(alloc[i], Math.min(min, pops[i])));
  // 남은 자리를 소수부가 큰 층부터 채운다
  let used = sum(alloc);
  const target = Math.min(n, sum(pops));
  const order = raw.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac || a.i - b.i);
  let guard = 0;
  while (used < target && guard < 10000) {
    let added = false;
    for (const { i } of order) {
      if (used >= target) break;
      if (alloc[i] < pops[i]) { alloc[i] += 1; used += 1; added = true; }
    }
    if (!added) break;
    guard += 1;
  }
  return alloc.map((v, i) => Math.min(v, pops[i]));
}

/** 계통 추출 — 층마다 등간격, 시작점은 시드로 정한다. 1부터 시작하는 순번 */
export function selectPositions(N, n, seed) {
  if (n <= 0 || N <= 0) return { positions: [], k: 0, start: 0 };
  if (n >= N) return { positions: Array.from({ length: N }, (_, i) => i + 1), k: 1, start: 1 };
  const k = N / n;
  const rand = mulberry32(seed);
  const start = 1 + Math.floor(rand() * k);
  const out = new Set();
  for (let i = 0; i < n; i += 1) {
    let pos = Math.round(start + i * k);
    if (pos > N) pos = N - (i * 1 % Math.max(1, n));
    while (out.has(pos) && pos < N) pos += 1;
    while (out.has(pos) && pos > 1) pos -= 1;
    out.add(pos);
  }
  const positions = [...out].sort((a, b) => a - b);
  return { positions, k: round2(k), start };
}

export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (!parsed.ok) return parsed;
  const cols = parsed.cols;
  const conf = [90, 95, 99].includes(Number(opts.conf)) ? Number(opts.conf) : 95;
  const eTarget = Math.max(0.005, Math.min(0.2, (Number(opts.e) || 5) / 100));
  const p = Math.max(0.01, Math.min(0.5, (Number(opts.p) || 50) / 100));
  const minPer = Math.max(0, Math.min(50, Number(opts.minPer) || 3));
  const capacity = Math.max(0, Number(opts.capacity) || 120);
  const seed = Number(opts.seed) || 20261209;
  const method = ["proportional", "sqrt", "neyman", "equal"].includes(opts.method) ? opts.method : "proportional";
  const declared = opts.declared !== "" && opts.declared !== undefined && opts.declared !== null && Number.isFinite(Number(opts.declared))
    ? Number(opts.declared) : null;
  const missingCols = FIELDS.filter((f) => f.need && !cols[f.key]).map((f) => f.key);

  const issues = [];
  const add = (code, index, field, detail = "") => issues.push({ code, index, field, detail });

  const rows = parsed.rows.map((raw, i) => {
    const r = {
      row: raw.row,
      stratum: cellOf(raw, cols, "stratum"),
      popRaw: cellOf(raw, cols, "pop"),
      errorRaw: cellOf(raw, cols, "error"),
      sdRaw: cellOf(raw, cols, "sd"),
      riskRaw: cellOf(raw, cols, "risk"),
      issues: [],
    };
    const mark = (code, field, detail) => { add(code, i, field, detail); r.issues.push(code); };
    if (!r.stratum) mark("stratum_missing", "stratum");
    const pop = readCount(r.popRaw);
    const err = r.errorRaw ? readNumber(r.errorRaw) : { ok: false, reason: "empty" };
    const sd = r.sdRaw ? readNumber(r.sdRaw) : { ok: false, reason: "empty" };
    if (!pop.ok) mark(pop.reason === "empty" ? "pop_missing" : "value_bad", "pop", r.popRaw);
    if (r.errorRaw && !err.ok) mark("value_bad", "error", r.errorRaw);
    if (r.sdRaw && !sd.ok) mark("value_bad", "sd", r.sdRaw);
    r.pop = pop.ok ? pop.value : 0;
    r.error = err.ok ? err.value : null;
    r.sd = sd.ok ? sd.value : null;
    r.risk = readRisk(r.riskRaw);
    if (pop.ok && (!Number.isInteger(r.pop))) mark("pop_nonint", "pop", r.popRaw);
    if (pop.ok && r.pop <= 0) mark("pop_zero", "pop", r.popRaw);
    if (pop.ok && r.pop > 1000000) mark("value_bad", "pop", r.popRaw);
    return r;
  });

  const N = sum(rows.map((r) => (r.pop > 0 ? r.pop : 0)));
  const strata = rows.length;
  const req = sampleSize(N, conf, eTarget, p);
  const need = req.n;

  const alloc = allocate(rows.map((r) => Math.max(0, Math.floor(r.pop))), need, method, minPer, rows.map((r) => r.sd));
  rows.forEach((r, i) => { r.alloc = alloc[i] || 0; });

  // 추출
  let selected = 0;
  rows.forEach((r, i) => {
    const N_h = Math.max(0, Math.floor(r.pop));
    const sel = selectPositions(N_h, r.alloc, (seed + hashString(r.stratum || `#${i}`)) >>> 0);
    r.k = sel.k;
    r.start = sel.start;
    r.positions = sel.positions;
    selected += sel.positions.length;
    if (r.alloc > 0 && r.alloc < minPer && r.alloc < N_h) mark("min_short", "pop", `${r.alloc}<${minPer}`);
    if (r.alloc === 0 && N_h > 0) mark("stratum_skipped", "pop", r.stratum);
  });
  const byIndex = (i) => rows[i];

  // 층 이름 중복·변이
  const nameMap = new Map();
  for (const r of rows) {
    if (!r.stratum) continue;
    const key = r.stratum.toLowerCase().replace(/[\s·._-]/g, "");
    if (!nameMap.has(key)) nameMap.set(key, new Map());
    const forms = nameMap.get(key);
    forms.set(r.stratum, (forms.get(r.stratum) || 0) + 1);
  }
  for (const [, forms] of nameMap) {
    if (forms.size > 1) {
      const first = [...forms.keys()].sort((a, b) => forms.get(b) - forms.get(a) || a.localeCompare(b))[0];
      for (const r of rows) {
        if (r.stratum && forms.has(r.stratum) && r.stratum !== first) {
          add("name_variant", rows.indexOf(r), "stratum", r.stratum);
          r.issues.push("name_variant");
        }
      }
    } else {
      const only = [...forms.keys()][0];
      if ((forms.get(only) || 0) > 1) {
        for (const r of rows) {
          if (r.stratum === only && rows.indexOf(r) > rows.findIndex((x) => x.stratum === only)) {
            add("name_dup", rows.indexOf(r), "stratum", only);
            r.issues.push("name_dup");
          }
        }
      }
    }
  }

  if (declared !== null && Math.abs(declared - N) > 0) add("total_mismatch", -1, "pop", `${declared}≠${N}`);
  if (N < 30) add("small_population", -1, "pop", String(N));
  if (missingCols.length) add("missing_col", -1, "", missingCols.join(", "));

  // 주기 편향 — 간격이 정수로 떨어지거나 너무 촘촘하면 목록 주기와 맞물린다
  const perio = [];
  for (const r of rows) {
    if (r.alloc > 0 && r.alloc < r.pop && r.k > 1 && Math.abs(r.k - Math.round(r.k)) < 0.001 && r.pop % Math.round(r.k) === 0) {
      add("periodicity", rows.indexOf(r), "pop", `${r.pop}÷${Math.round(r.k)}`);
      r.issues.push("periodicity");
      perio.push(r);
    } else if (r.alloc > 0 && r.k > 0 && r.k < 1.5) {
      add("dense", rows.indexOf(r), "pop", `${r.k}`);
      r.issues.push("dense");
    }
  }

  const eActual = marginOfError(N, selected, conf, p);
  if (selected < need) add("under", -1, "pop", `${selected}<${need}`);
  if (selected > capacity) add("over_capacity", -1, "pop", `${selected}>${capacity}`);

  // ── 신호 점수
  const axes = {};
  axes.size = round1(selected >= need ? 18 : 18 * Math.pow(clamp01(selected / Math.max(1, need)), 1.3));
  // S2 층 대표성 — 모집단 비중과 표본 비중의 벌어짐, 표본이 0인 층
  const devs = rows.filter((r) => r.pop > 0).map((r) => {
    const popShare = r.pop / Math.max(1, N);
    const sampleShare = r.alloc / Math.max(1, selected);
    const excess = Math.max(0, Math.abs(sampleShare - popShare) - 0.015);
    return clamp01(excess / Math.max(0.03, popShare * 0.5));
  });
  const skipped = rows.filter((r) => Math.max(0, r.pop) > 0 && r.alloc === 0).length;
  const dev = devs.length ? devs.reduce((a, b) => a + b, 0) / devs.length : 0;
  axes.strata = round1(strata ? 14 * Math.pow(clamp01(1 - 0.55 * dev - 0.45 * (skipped / strata)), 1.15) : 14);
  axes.precision = round1(eActual <= eTarget ? 12 : 12 * Math.pow(clamp01(eTarget / Math.max(eActual, 0.0001)), 1.3));

  // S4 위험 가중 — 위험 높음 층이 실제로 검사 대상에 들어왔는가
  const highRows = rows.filter((r) => r.risk === "high");
  const highOk = highRows.filter((r) => r.pop > 0 && r.alloc >= Math.min(minPer, r.pop) && r.alloc >= Math.max(1, Math.floor((r.pop / Math.max(1, N)) * selected))).length;
  const highPop = sum(highRows.map((r) => Math.max(0, r.pop)));
  const highSample = sum(highRows.map((r) => r.alloc));
  axes.risk = round1(highRows.length ? 10 * Math.pow(clamp01(highOk / highRows.length), 1.3) : 10);

  const perioCount = issues.filter((x) => x.code === "periodicity").length;
  const denseCount = issues.filter((x) => x.code === "dense").length;
  axes.bias = round1(Math.max(0, 12 - perioCount * 3 - denseCount * 1));
  const valueIssues = ["pop_missing", "value_bad", "pop_nonint", "pop_zero"].reduce((a, c) => a + issues.filter((x) => x.code === c).length, 0);
  axes.values = round1(Math.max(0, 10 - (valueIssues * 10) / Math.max(1, strata) * 1.4));
  const regIssues = ["name_dup", "name_variant", "total_mismatch", "stratum_missing", "missing_col", "stratum_skipped"].reduce((a, c) => a + issues.filter((x) => x.code === c).length, 0);
  axes.register = round1(Math.max(0, 8 - (regIssues * 8) / Math.max(1, strata) * 1.5));
  axes.burden = round1(selected <= capacity ? 16 : 16 * Math.pow(clamp01(capacity / Math.max(1, selected)), 1.35));

  const score = round1(SIGNALS.reduce((a, s) => a + axes[s.key], 0));

  const SEVERITY = {
    under: "high", total_mismatch: "high", pop_missing: "high", stratum_skipped: "high", missing_col: "high",
    min_short: "med", over_capacity: "med", name_dup: "med", value_bad: "med", pop_zero: "med", stratum_missing: "med",
    periodicity: "low", dense: "low", pop_nonint: "low", small_population: "low", name_variant: "low",
  };
  const grouped = new Map();
  for (const x of issues) {
    if (!grouped.has(x.code)) grouped.set(x.code, []);
    grouped.get(x.code).push(x);
  }
  const findings = [];
  for (const [code, list] of grouped) {
    const rowsHit = [...new Set(list.filter((x) => x.index >= 0).map((x) => rows[x.index].row))];
    findings.push({
      code,
      severity: SEVERITY[code] || "low",
      count: list.length,
      rows: rowsHit,
      data: { n: list.length, sample: list.filter((x) => x.detail).slice(0, 3).map((x) => x.detail) },
    });
  }
  findings.sort((a, b) => ({ high: 0, med: 1, low: 2 }[a.severity] - { high: 0, med: 1, low: 2 }[b.severity] || b.count - a.count));

  const stats = {
    strata,
    population: N,
    required: need,
    selected,
    eTarget: eTarget * 100,
    eActual: round1(eActual * 1000) / 10,
    conf,
    p: p * 100,
    capacity,
    minPer,
    method,
    seed,
    declared,
    coverage: N ? selected / N : 0,
    highPop,
    highSample,
    perio: perio.length,
    problems: issues.filter((x) => x.index >= 0).length,
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    burden: capacity ? selected / capacity : 0,
  };
  const band = score >= 95 && stats.highCount === 0 ? "ready" : score >= 60 ? "partial" : "poor";

  // 오차 곡선 — 표본 크기 10..N 에서의 허용오차
  const curve = [];
  const steps = 40;
  for (let i = 1; i <= steps; i += 1) {
    const n = Math.max(1, Math.round((N * i) / steps));
    curve.push({ n, e: round3(marginOfError(N, n, conf, p) * 100) });
  }

  return {
    ok: true,
    version: VERSION,
    ruleDate: RULE_DATE,
    cols,
    missingCols,
    rows,
    axes,
    score,
    grade: gradeOf(score),
    findings,
    stats,
    curve,
    band,
    needed: req,
    fields: FIELDS.map((f) => ({
      key: f.key,
      ko: f.ko,
      en: f.en,
      present: Boolean(cols[f.key]),
      filled: rows.filter((r) => String(r[`${f.key}Raw`] ?? "").trim() !== "").length,
      problems: new Set(issues.filter((x) => x.field === f.key).map((x) => x.index)).size,
    })),
  };
}

export function toCsv(result, lang = "ko") {
  const ko = lang !== "en";
  const head = ko
    ? ["층", "모집단", "배분", "비중(%)", "간격", "시작", "뽑힌 번호(앞 20)", "지적"]
    : ["Stratum", "Population", "Allocated", "Share (%)", "Interval", "Start", "Selected (first 20)", "Flags"];
  const lines = [head.join(",")];
  for (const r of result.rows) {
    const cells = [
      r.stratum, r.pop, r.alloc, result.stats.selected ? Math.round((r.alloc / result.stats.selected) * 1000) / 10 : 0,
      r.k, r.start, r.positions.slice(0, 20).join(" "), r.issues.join(" "),
    ];
    lines.push(cells.map((c) => {
      const str = String(c ?? "");
      return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    }).join(","));
  }
  return "\ufeff" + lines.join("\r\n") + "\r\n";
}
