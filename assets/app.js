/*!
 * app.js — Sampleplan 화면. 셈은 sampleplan.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, SIGNALS, FIELDS, VERSION, RULE_DATE } from "./sampleplan.js";
import { sample, PRESET } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const d1 = (v) => Number(v).toFixed(1);
const pct = (v) => `${Number(v).toFixed(1)}%`;

const T = {
  ko: {
    ready: (s) => `${NF.format(s.strata)}층 · 모집단 ${NF.format(s.population)} · 필요 ${NF.format(s.required)} · 신뢰 ${s.conf}% ±${s.eTarget}%`,
    empty: "모집단 표를 기다리는 중입니다.",
    noDoc: "계산할 표가 없습니다.",
    badHeader: (h) => `머리글에서 아는 열을 찾지 못했습니다. 지금 머리글: ${h || "없음"}`,
    emptyTable: "표에 읽을 행이 없습니다.",
    missingCols: (c) => `필수 열이 없습니다: ${c}`,
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    sevShort: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "설계에서 기준을 벗어난 곳을 찾지 못했습니다. 남은 것은 목록이 완전한지 확인하는 일입니다.",
    axes: SIGNALS.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    gate: {
      ready: "이 설계는 오차 목표와 검사 여력을 함께 만족합니다. 그대로 뽑아 검사하면 됩니다.",
      partial: "표본은 계산됐지만 설계에 구멍이 있습니다. 여력이나 대장을 손보지 않으면 검사가 중간에 멈춥니다.",
      poor: "이 설계로는 검사가 끝까지 가지 못합니다. 여력과 목표 오차를 먼저 다시 정하세요.",
    },
    method: { proportional: "비례", sqrt: "제곱근", neyman: "네이만", equal: "균등" },
    risk: { high: "높음", mid: "보통", low: "낮음" },
    none: "—",
    allocNote: (n) => `${NF.format(n)}건 배분`,
    drawNote: (n) => `${NF.format(n)}건 추출`,
    seedNote: (s) => `시드 ${s} — 같은 시드는 같은 표본을 냅니다.`,
    curveNote: (e) => `목표 ±${e}%`,
    curveX: "표본 크기",
    curveY: "허용오차(%)",
    copyDone: "보고 문장을 복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 선택해 복사해 주세요.",
    savedMd: "Markdown 파일을 만들었습니다.",
    savedCsv: "CSV 파일을 만들었습니다.",
    firstN: (n) => `앞 ${n}개`,
  },
  en: {
    ready: (s) => `${NF.format(s.strata)} strata · population ${NF.format(s.population)} · need ${NF.format(s.required)} · ${s.conf}% ±${s.eTarget}%`,
    empty: "Waiting for a population table.",
    noDoc: "There is no table to calculate.",
    badHeader: (h) => `No known column in the header. Header now: ${h || "none"}`,
    emptyTable: "The table has no readable rows.",
    missingCols: (c) => `Required columns are missing: ${c}`,
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    sevShort: { high: "high", med: "medium", low: "low" },
    noFindings: "Nothing in this design fell outside the rules. What remains is to confirm the list is complete.",
    axes: SIGNALS.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    gate: {
      ready: "This design meets the precision target and the inspection capacity together. Draw it and inspect.",
      partial: "The sample is calculated, but the design has gaps. Without more capacity or a cleaner register, the inspection will stop halfway.",
      poor: "This design will not finish. Reset the capacity and the target error first.",
    },
    method: { proportional: "Proportional", sqrt: "Square root", neyman: "Neyman", equal: "Equal" },
    risk: { high: "High", mid: "Medium", low: "Low" },
    none: "—",
    allocNote: (n) => `${NF.format(n)} drawn`,
    drawNote: (n) => `${NF.format(n)} selected`,
    seedNote: (s) => `Seed ${s} — the same seed gives the same sample.`,
    curveNote: (e) => `target ±${e}%`,
    curveX: "Sample size",
    curveY: "Margin of error (%)",
    copyDone: "Report sentences copied.",
    copyFail: "Could not copy. Please select the sentences and copy them.",
    savedMd: "Markdown file created.",
    savedCsv: "CSV file created.",
    firstN: (n) => `first ${n}`,
  },
}[EN ? "en" : "ko"];

const FIND = {
  under: {
    sev: "high",
    ko: { title: "필요 표본보다 적게 뽑았습니다", text: (n, d) => `필요 ${d.required}건인데 ${d.selected}건만 배분됐습니다.`, fix: "모집단 값을 확인하거나 허용오차를 넓히세요." },
    en: { title: "Fewer drawn than needed", text: (n, d) => `The design needs ${d.required} but allocates ${d.selected}.`, fix: "Check the population values or widen the target error." },
  },
  total_mismatch: {
    sev: "high",
    ko: { title: "선언 총계와 합계가 다릅니다", text: (n, d) => `선언 ${d.sample.join(", ")} 이고 행의 합은 ${d.population}입니다.`, fix: "빠진 층이 있는지 확인하고 선언 총계를 고치세요." },
    en: { title: "Declared total does not match", text: (n, d) => `Declared ${d.sample.join(", ")} against a row sum of ${d.population}.`, fix: "Find the missing stratum or correct the declared total." },
  },
  pop_missing: {
    sev: "high",
    ko: { title: "모집단이 비어 있습니다", text: (n) => `${n}개 층의 모집단이 비어 있습니다. 그 층은 표본에서 빠집니다.`, fix: "건수를 채우세요. 모르면 추정치라도 적고 표시해 두세요." },
    en: { title: "Population is blank", text: (n) => `${n} strata have no population. They fall out of the sample.`, fix: "Fill the count; if unknown, write an estimate and mark it." },
  },
  stratum_skipped: {
    sev: "high",
    ko: { title: "표본이 없는 층이 있습니다", text: (n) => `${n}개 층에 표본이 배정되지 않았습니다.`, fix: "층당 최소를 올리거나 모집단을 확인하세요." },
    en: { title: "A stratum has no sample", text: (n) => `${n} strata received nothing.`, fix: "Raise the minimum per stratum or check the population." },
  },
  missing_col: {
    sev: "high",
    ko: { title: "필수 열이 빠졌습니다", text: (n, d) => `표에 ${d.sample.join(", ")} 열이 없습니다.`, fix: "머리글을 확인하고 다시 넣으세요." },
    en: { title: "A required column is missing", text: (n, d) => `The table has no ${d.sample.join(", ")} column.`, fix: "Check the header and run again." },
  },
  min_short: {
    sev: "med",
    ko: { title: "층당 최소보다 적습니다", text: (n, d) => `${n}개 층이 최소 ${d.sample.join(" ")}건에 못 미칩니다.`, fix: "층당 최소를 낮추거나 전체 표본을 늘리세요." },
    en: { title: "Below the per-stratum minimum", text: (n, d) => `${n} strata fall short of the minimum (${d.sample.join(" ")}).`, fix: "Lower the minimum or raise the overall sample." },
  },
  over_capacity: {
    sev: "med",
    ko: { title: "검사 여력을 넘습니다", text: (n, d) => `뽑아야 할 ${d.selected}건이 검사 가능 건수 ${d.capacity}건을 넘습니다.`, fix: "검사 기간을 늘리거나 허용오차를 넓혀 표본을 줄이세요." },
    en: { title: "Beyond inspection capacity", text: (n, d) => `${d.selected} records to inspect against a capacity of ${d.capacity}.`, fix: "Extend the inspection period or widen the error to shrink the sample." },
  },
  name_dup: {
    sev: "med",
    ko: { title: "층 이름이 겹칩니다", text: (n) => `${n}개 행의 층 이름이 앞 행과 같습니다.`, fix: "층을 나누거나 한 행으로 합치세요." },
    en: { title: "Duplicate stratum names", text: (n) => `${n} rows repeat a stratum name used above.`, fix: "Split the stratum or merge the rows." },
  },
  value_bad: {
    sev: "med",
    ko: { title: "숫자로 읽을 수 없는 값이 있습니다", text: (n, d) => `${n}개 칸에 숫자가 아닌 글자가 섞였습니다(${d.sample.join(", ")}).`, fix: "숫자만 적으세요. 쉼표는 천 단위로만 씁니다." },
    en: { title: "A value is not a number", text: (n, d) => `${n} cells carry text besides a number (${d.sample.join(", ")}).`, fix: "Keep the cell numeric; commas only as thousands separators." },
  },
  pop_zero: {
    sev: "med",
    ko: { title: "모집단이 0 이하입니다", text: (n) => `${n}개 층의 모집단이 0이거나 음수입니다.`, fix: "건수를 확인하세요. 검사 대상이 없으면 행을 지우세요." },
    en: { title: "Population is zero or less", text: (n) => `${n} strata have a population of zero or below.`, fix: "Check the count; remove the row if nothing is inspectable." },
  },
  stratum_missing: {
    sev: "med",
    ko: { title: "층 이름이 비었습니다", text: (n) => `${n}개 행에 층 이름이 없습니다.`, fix: "층 이름을 채우세요." },
    en: { title: "Stratum name is blank", text: (n) => `${n} rows have no stratum name.`, fix: "Fill the stratum name." },
  },
  periodicity: {
    sev: "low",
    ko: { title: "추출 간격이 목록 주기와 맞물립니다", text: (n, d) => `${n}개 층에서 간격이 정수로 떨어져 같은 성격의 건만 뽑힐 수 있습니다(${d.sample.join(", ")}).`, fix: "시드를 바꾸거나 시작점을 옮겨 간격을 깨세요." },
    en: { title: "The interval matches the list cycle", text: (n, d) => `In ${n} strata the interval lands on an integer and may pick only one kind of record (${d.sample.join(", ")}).`, fix: "Change the seed or the start so the interval breaks." },
  },
  dense: {
    sev: "low",
    ko: { title: "거의 전수에 가깝습니다", text: (n) => `${n}개 층은 간격이 1.5 미만입니다. 표본이라기보다 전수 검사에 가깝습니다.`, fix: "층을 합치거나 허용오차를 넓혀 표본을 줄이세요." },
    en: { title: "Almost a census", text: (n) => `${n} strata have an interval under 1.5 — closer to a full check than a sample.`, fix: "Merge strata or widen the error to shrink the sample." },
  },
  pop_nonint: {
    sev: "low",
    ko: { title: "모집단이 정수가 아닙니다", text: (n, d) => `${n}개 층의 모집단이 소수입니다(${d.sample.join(", ")}).`, fix: "건수는 정수로 적으세요. 천 단위는 1,200처럼 쉼표를 씁니다." },
    en: { title: "Population is not a whole number", text: (n, d) => `${n} strata have a fractional population (${d.sample.join(", ")}).`, fix: "Counts are integers; write thousands as 1,200." },
  },
  small_population: {
    sev: "low",
    ko: { title: "모집단이 작습니다", text: (n, d) => `모집단이 ${d.population}건입니다. 표본이 모집단의 큰 부분이 되어 오차 해석이 달라집니다.`, fix: "유한모집단 보정을 적용했으니, 결과를 전수에 가까운 검사로 읽으세요." },
    en: { title: "Small population", text: (n, d) => `The population is ${d.population}. The sample is a large part of it, so read the error differently.`, fix: "The finite-population correction is applied; read it as close to a full check." },
  },
  name_variant: {
    sev: "low",
    ko: { title: "층 이름 표기가 섞였습니다", text: (n, d) => `같은 층을 다르게 적은 행이 ${n}개 있습니다(${d.sample.join(", ")}).`, fix: "층 이름을 한 가지로 통일하세요." },
    en: { title: "Stratum names are inconsistent", text: (n, d) => `${n} rows write the same stratum differently (${d.sample.join(", ")}).`, fix: "Use one spelling per stratum." },
  },
};

const F = (code, key) => (FIND[code] ? FIND[code][EN ? "en" : "ko"][key] : "");

function signalFor(code) {
  if (["under", "small_population"].includes(code)) return "size";
  if (["min_short", "stratum_skipped", "stratum_missing"].includes(code)) return "strata";
  if (["periodicity", "dense"].includes(code)) return "bias";
  if (["pop_missing", "value_bad", "pop_zero", "pop_nonint"].includes(code)) return "values";
  if (["name_dup", "name_variant", "total_mismatch", "missing_col"].includes(code)) return "register";
  if (["over_capacity"].includes(code)) return "burden";
  return "";
}

function setStatus(text) {
  $("#input-status").textContent = text;
}

function render(result) {
  const s = result.stats;
  $("#input-status").textContent = T.ready(s);
  $("#score").textContent = d1(result.score);
  $("#grade").textContent = result.grade;
  $("#score-note").textContent = T.scoreNote(VERSION);
  $("#gate").textContent = T.gate[result.band];

  const bySev = (k) => result.findings.filter((f) => f.severity === k).length;
  $("#c-high").textContent = NF.format(bySev("high"));
  $("#c-med").textContent = NF.format(bySev("med"));
  $("#c-low").textContent = NF.format(bySev("low"));
  $("#k-need").textContent = NF.format(s.required);
  $("#k-selected").textContent = NF.format(s.selected);
  $("#k-capacity").textContent = NF.format(s.capacity);

  const full = SIGNALS.filter((x) => Math.round(result.axes[x.key]) === x.max).length;
  $("#axes-note").textContent = T.axesNote(full);

  const bars = $("#axis-bars");
  bars.innerHTML = "";
  for (const sig of SIGNALS) {
    const val = result.axes[sig.key];
    const li = document.createElement("div");
    li.className = "axis";
    li.dataset.q = val / sig.max >= 0.85 ? "ok" : val / sig.max >= 0.6 ? "mid" : "low";
    li.innerHTML = `<span class="axis__name">${T.axes[sig.key]}</span>
      <span class="axis__track"><i style="width:${Math.max(0, Math.min(100, (val / sig.max) * 100)).toFixed(1)}%"></i></span>
      <span class="axis__val">${d1(val)}<small>/${sig.max}</small></span>`;
    bars.appendChild(li);
  }

  renderFindings(result);
  renderAlloc(result);
  renderDraw(result);
  renderCurve(result);
  renderReport(result);
}

function renderFindings(result) {
  const list = $("#findings");
  list.innerHTML = "";
  const items = result.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!items.length) {
    const li = document.createElement("li");
    li.className = "finding finding--empty";
    li.textContent = T.noFindings;
    list.appendChild(li);
    return;
  }
  for (const f of items) {
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const rows = f.rows.length ? (EN ? `row ${f.rows.slice(0, 4).join(", ")}${f.rows.length > 4 ? ` +${f.rows.length - 4}` : ""}` : `행 ${f.rows.slice(0, 4).join(", ")}${f.rows.length > 4 ? ` 외 ${f.rows.length - 4}` : ""}`) : "";
    const sig = SIGNALS.find((x) => x.key === signalFor(f.code));
    li.innerHTML = `
      <span class="sev">${T.sevShort[f.severity]}</span>
      <div class="finding__body">
        <div class="finding__head">
          <code class="finding__code">${sig ? T.axes[sig.key] : "—"}</code>
          <b class="finding__title">${F(f.code, "title")}</b>
          <span class="finding__line">${rows}</span>
        </div>
        <p class="finding__text">${F(f.code, "text")(f.count, { ...result.stats, sample: f.data.sample.length ? f.data.sample : f.rows.slice(0, 3) })}</p>
        <p class="finding__fix">${F(f.code, "fix")}</p>
      </div>`;
    list.appendChild(li);
  }
}

function renderAlloc(result) {
  const box = $("#alloc-bars");
  box.innerHTML = "";
  const total = Math.max(1, result.stats.population);
  const sel = Math.max(1, result.stats.selected);
  for (const r of result.rows) {
    const popShare = (Math.max(0, r.pop) / total) * 100;
    const sampleShare = (r.alloc / sel) * 100;
    const row = document.createElement("div");
    row.className = "sp-bar";
    row.innerHTML = `<span class="sp-bar__name">${r.stratum || T.none}</span>
      <span class="sp-bar__tracks">
        <span class="sp-bar__track" data-k="pop"><i style="width:${popShare.toFixed(1)}%"></i></span>
        <span class="sp-bar__track" data-k="sample"><i style="width:${sampleShare.toFixed(1)}%"></i></span>
      </span>
      <span class="sp-bar__val">${NF.format(r.alloc)}<small>/${NF.format(r.pop)}</small></span>`;
    box.appendChild(row);
  }
  $("#alloc-note").textContent = T.allocNote(result.stats.selected);

  const body = $("#alloc-table tbody");
  body.innerHTML = "";
  for (const r of result.rows) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.stratum || T.none}</td><td class="num">${NF.format(r.pop)}</td><td class="num">${NF.format(r.alloc)}</td>
      <td class="num">${result.stats.selected ? pct((r.alloc / result.stats.selected) * 100) : "—"}</td>
      <td class="num">${r.k || "—"}</td><td>${r.risk ? T.risk[r.risk] : T.none}</td>
      <td>${r.issues.length ? r.issues.join(" ") : T.none}</td>`;
    body.appendChild(tr);
  }
}

function renderDraw(result) {
  const body = $("#draw-table tbody");
  body.innerHTML = "";
  for (const r of result.rows) {
    const nums = r.positions.slice(0, 12).join(", ");
    const more = r.positions.length > 12 ? (EN ? ` … +${r.positions.length - 12}` : ` … 외 ${r.positions.length - 12}`) : "";
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.stratum || T.none}</td><td class="num">${NF.format(r.pop)}</td><td class="num">${NF.format(r.alloc)}</td>
      <td class="num">${r.k || "—"}</td><td class="num">${r.start || "—"}</td><td class="num">${nums}${more}</td>`;
    body.appendChild(tr);
  }
  $("#draw-note").textContent = T.drawNote(result.stats.selected);
  $("#seed-note").textContent = T.seedNote(result.stats.seed);
}

function renderCurve(result) {
  const box = $("#curve-box");
  const W = 760;
  const H = 280;
  const padL = 52;
  const padR = 18;
  const padT = 18;
  const padB = 42;
  const pts = result.curve;
  const maxE = Math.max(...pts.map((p) => p.e), result.stats.eTarget * 1.6, 1);
  const x = (n) => padL + (n / Math.max(1, result.stats.population)) * (W - padL - padR);
  const y = (e) => padT + (1 - e / maxE) * (H - padT - padB);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${x(p.n).toFixed(1)},${y(p.e).toFixed(1)}`).join(" ");
  const targetY = y(result.stats.eTarget);
  const nowX = x(result.stats.selected);
  const nowY = y(result.stats.eActual);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => maxE * f);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(result.stats.population * f));
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.curveX} · ${T.curveY}">
    ${yTicks.map((t) => `<line x1="${padL}" x2="${W - padR}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" class="sp-grid"/>
      <text x="${padL - 8}" y="${(y(t) + 4).toFixed(1)}" text-anchor="end" class="sp-tick">${t.toFixed(1)}</text>`).join("")}
    ${xTicks.map((t) => `<text x="${x(t).toFixed(1)}" y="${H - padB + 18}" text-anchor="middle" class="sp-tick">${NF.format(t)}</text>`).join("")}
    <text x="${padL}" y="${H - 6}" class="sp-axis">${T.curveX}</text>
    <text x="${padL}" y="${padT + 2}" class="sp-axis" text-anchor="start" dy="-6">${T.curveY}</text>
    <path d="${line}" class="sp-line"/>
    <line x1="${padL}" x2="${W - padR}" y1="${targetY.toFixed(1)}" y2="${targetY.toFixed(1)}" class="sp-target"/>
    <line x1="${nowX.toFixed(1)}" x2="${nowX.toFixed(1)}" y1="${padT}" y2="${H - padB}" class="sp-now"/>
    <circle cx="${nowX.toFixed(1)}" cy="${nowY.toFixed(1)}" r="5.5" class="sp-dot"/>
  </svg>`;
  $("#curve-note").textContent = T.curveNote(result.stats.eTarget);
}

function reportLines(result) {
  const s = result.stats;
  return EN ? [
    `The population is ${NF.format(s.population)} across ${NF.format(s.strata)} strata. At ${s.conf}% confidence, ±${s.eTarget}% error and an expected error of ${s.p}%, the design needs ${NF.format(s.required)} records.`,
    `The ${T.method[s.method]} allocation draws ${NF.format(s.selected)} records, which is ${pct(s.coverage * 100)} of the population. The achieved margin of error is ±${s.eActual}%.`,
    `Inspection capacity is ${NF.format(s.capacity)} records; the plan is ${s.burden >= 1 ? "beyond" : "within"} that by ${NF.format(Math.abs(s.selected - s.capacity))}.`,
    `${s.perio} strata have an interval that lands on an integer, a periodicity risk for lists ordered in cycles.`,
    `The seed is ${s.seed}; the same seed and conditions reproduce this exact sample.`,
    `This report describes the design only. It does not assert that the list is complete or that the sample is representative of anything outside it.`,
  ] : [
    `모집단은 ${NF.format(s.strata)}개 층 ${NF.format(s.population)}건입니다. 신뢰수준 ${s.conf}%, 허용오차 ±${s.eTarget}%, 예상오류율 ${s.p}%로 계산하면 필요한 표본은 ${NF.format(s.required)}건입니다.`,
    `${T.method[s.method]} 배분으로 ${NF.format(s.selected)}건을 뽑습니다. 모집단의 ${pct(s.coverage * 100)}이고, 실제 허용오차는 ±${s.eActual}%입니다.`,
    `검사 가능 건수는 ${NF.format(s.capacity)}건입니다. 계획은 여력보다 ${NF.format(Math.abs(s.selected - s.capacity))}건 ${s.burden >= 1 ? "많습니다" : "적습니다"}.`,
    `추출 간격이 정수로 떨어지는 층이 ${s.perio}개 있습니다. 목록이 주기로 늘어선 경우 같은 성격만 뽑힐 수 있습니다.`,
    `시드는 ${s.seed}입니다. 같은 시드와 조건이면 같은 표본이 다시 만들어집니다.`,
    `이 보고서는 설계만 적습니다. 목록이 완전한지, 표본이 그 밖의 무엇을 대표하는지는 주장하지 않습니다.`,
  ];
}

function renderReport(result) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of reportLines(result)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function message(text) {
  $("#report-status").textContent = text;
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function options() {
  const num = (id, fallback) => {
    const v = $(id).value.trim();
    return v === "" ? fallback : Number(v);
  };
  return {
    conf: Number($("#conf-select").value) || 95,
    e: Number($("#e-select").value) || 5,
    p: Number($("#p-select").value) || 50,
    method: $("#method-select").value || "proportional",
    minPer: num("#min-input", 3),
    capacity: num("#cap-input", 120),
    seed: num("#seed-input", 20261209),
    declared: $("#declared-input").value.trim() === "" ? null : Number($("#declared-input").value),
  };
}

function run(text) {
  const result = analyze(text, options());
  if (!result.ok) {
    setStatus(result.error === "header" ? T.badHeader((result.header || []).join(", ")) : T.emptyTable);
    return null;
  }
  state = result;
  render(result);
  return result;
}

function applyPreset(kind) {
  const p = PRESET[kind] || PRESET.vulnerable;
  $("#conf-select").value = String(p.conf);
  $("#e-select").value = String(p.e);
  $("#p-select").value = String(p.p);
  $("#method-select").value = p.method;
  $("#min-input").value = String(p.minPer);
  $("#cap-input").value = String(p.capacity);
  $("#seed-input").value = String(p.seed);
  $("#declared-input").value = p.declared === null ? "" : String(p.declared);
}

function loadSample(kind) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  applyPreset(kind);
  run($("#doc-text").value);
}

function init() {
  $("#sample-vulnerable").addEventListener("click", () => {
    loadSample("vulnerable");
    $("#scorecard").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#sample-vulnerable-2").addEventListener("click", () => loadSample("vulnerable"));
  $("#sample-ready").addEventListener("click", () => loadSample("ready"));
  $("#run-btn").addEventListener("click", () => {
    const r = run($("#doc-text").value);
    if (r) $("#scorecard").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    setStatus(T.empty);
  });
  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const text = await file.text();
    $("#doc-text").value = text;
    run(text);
  });
  ["#conf-select", "#e-select", "#p-select", "#method-select", "#min-input", "#cap-input", "#declared-input"].forEach((sel) => {
    $(sel).addEventListener("change", () => { if (state) run($("#doc-text").value); });
  });
  $("#seed-input").addEventListener("change", () => { if (state) run($("#doc-text").value); });
  $("#reshuffle").addEventListener("click", () => {
    const next = (Number($("#seed-input").value) || 0) + 1;
    $("#seed-input").value = String(next);
    if (state) run($("#doc-text").value);
  });
  $$(".seg").forEach((b) => b.addEventListener("click", () => {
    filter = b.dataset.sev;
    $$(".seg").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
    if (state) renderFindings(state);
  }));
  $("#copy-report").addEventListener("click", async () => {
    if (!state) return;
    try {
      await navigator.clipboard.writeText(reportLines(state).join("\n"));
      message(T.copyDone);
    } catch {
      message(T.copyFail);
    }
  });
  $("#export-md").addEventListener("click", () => {
    if (!state) return;
    download("sampleplan-report.md", toMarkdown(state), "text/markdown;charset=utf-8");
    message(T.savedMd);
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state) return;
    download("sampleplan-draw.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    message(T.savedCsv);
  });
  $("#print-report").addEventListener("click", () => window.print());

  loadSample("vulnerable");
}

function toMarkdown(result) {
  const s = result.stats;
  const lines = [];
  lines.push(`# ${EN ? "Sampleplan — sampling design verdict" : "Sampleplan — 표본 설계 판정"}`);
  lines.push("");
  lines.push(`- ${EN ? "Rule" : "규칙"} ${VERSION} · ${RULE_DATE}`);
  lines.push(`- ${EN ? "Population" : "모집단"} ${s.population} · ${EN ? "strata" : "층"} ${s.strata}`);
  lines.push(`- ${EN ? "Need" : "필요"} ${s.required} · ${EN ? "drawn" : "추출"} ${s.selected} · ${EN ? "error" : "오차"} ±${s.eActual}%`);
  lines.push(`- ${EN ? "Score" : "점수"} **${d1(result.score)} / 100 (${result.grade})**`);
  lines.push("");
  lines.push(`## ${EN ? "Signals" : "여덟 신호"}`);
  for (const sig of SIGNALS) lines.push(`- ${T.axes[sig.key]}: ${d1(result.axes[sig.key])} / ${sig.max}`);
  lines.push("");
  lines.push(`## ${EN ? "Allocation" : "층별 배분"}`);
  for (const r of result.rows) lines.push(`- ${r.stratum || "—"}: ${r.pop} → ${r.alloc} (k=${r.k}, start=${r.start})`);
  lines.push("");
  lines.push(`## ${EN ? "Findings" : "발견한 것"}`);
  for (const f of result.findings) lines.push(`- [${T.sevShort[f.severity]}] ${F(f.code, "title")} — ${f.count}`);
  lines.push("");
  lines.push(`## ${EN ? "Report" : "보고"}`);
  for (const line of reportLines(result)) lines.push(`- ${line}`);
  return lines.join("\n") + "\n";
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();

export { run };
