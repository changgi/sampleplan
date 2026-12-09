/*! Sampleplan 엔진 단위 테스트 — node --test tests/*.test.js */
import test from "node:test";
import assert from "node:assert/strict";
import {
  analyze, parseTable, sampleSize, marginOfError, allocate, selectPositions,
  mulberry32, readCount, readRisk, toCsv, gradeOf, round2, VERSION,
} from "../assets/sampleplan.js";
import { sample, PRESET } from "../data/samples.js";

const run = (kind, lang = "ko") => analyze(sample(kind, lang), PRESET[kind]);

test("CSV와 TSV를 읽고 영문 머리글도 찾는다", () => {
  const a = parseTable("층,모집단\nA,10\n");
  assert.equal(a.ok, true);
  assert.equal(a.cols.pop.index, 1);
  const b = parseTable("Stratum\tPopulation\tExpected error (%)\tStd deviation\tRisk\nA\t10\t3\t1.0\tHigh\n");
  assert.equal(b.ok, true);
  assert.equal(b.cols.stratum.index, 0);
  assert.equal(b.cols.sd.index, 3);
});

test("모집단의 천 단위 쉼표를 읽는다", () => {
  assert.equal(readCount("1,200").value, 1200);
  assert.equal(readCount("12,345").value, 12345);
  assert.equal(readCount("240").value, 240);
  assert.equal(readCount("1,2").value, 1.2);
  assert.equal(readCount("약 40").ok, false);
  assert.equal(readCount("").ok, false);
});

test("위험도 표기", () => {
  assert.equal(readRisk("높음"), "high");
  assert.equal(readRisk("High"), "high");
  assert.equal(readRisk("보통"), "mid");
  assert.equal(readRisk("낮음"), "low");
  assert.equal(readRisk(""), null);
});

test("표본 크기 — 유한모집단 보정", () => {
  assert.equal(sampleSize(690, 95, 0.05, 0.5).n, 247);
  assert.equal(sampleSize(100, 95, 0.05, 0.5).n, 80);
  assert.equal(sampleSize(1000000, 95, 0.05, 0.5).n, 385);
  assert.equal(sampleSize(690, 95, 0.05, 0.5).n0, 384.16);
  assert.ok(sampleSize(690, 99, 0.05, 0.5).n > sampleSize(690, 95, 0.05, 0.5).n);
  assert.ok(sampleSize(690, 95, 0.03, 0.5).n > sampleSize(690, 95, 0.05, 0.5).n);
});

test("허용오차 — 표본이 모집단 전체면 0", () => {
  assert.ok(Math.abs(marginOfError(690, 247, 95, 0.5) - 0.04997) < 0.0002);
  assert.equal(marginOfError(100, 100, 95, 0.5), 0);
});

test("배분 — 합이 표본 크기와 같고 모집단을 넘지 않는다", () => {
  const a = allocate([240, 180, 120, 90, 60], 247, "proportional", 3);
  assert.equal(a.reduce((x, y) => x + y, 0), 247);
  assert.deepEqual(a, [86, 64, 43, 32, 22]);
  const capped = allocate([2, 300], 100, "proportional", 3);
  assert.equal(capped[0], 2);
  assert.ok(capped[1] <= 300);
  const sqrt = allocate([240, 180, 120, 90, 60], 100, "sqrt", 2);
  assert.equal(sqrt.reduce((x, y) => x + y, 0), 100);
  assert.ok(sqrt[4] / 60 > sqrt[0] / 240);
});

test("추출 — 같은 시드는 같은 번호, 다른 시드는 다른 표본", () => {
  const a = selectPositions(240, 86, 12345);
  const b = selectPositions(240, 86, 12345);
  const c = selectPositions(240, 86, 54321);
  assert.deepEqual(a.positions, b.positions);
  assert.notDeepEqual(a.positions, c.positions);
  assert.equal(a.positions.length, 86);
  assert.equal(new Set(a.positions).size, 86);
  assert.ok(a.positions.every((p) => p >= 1 && p <= 240));
  assert.equal(selectPositions(12, 12, 1).positions.length, 12);
  assert.equal(selectPositions(0, 3, 1).positions.length, 0);
});

test("난수는 같은 시드에서 같은 수열", () => {
  const a = mulberry32(7);
  const b = mulberry32(7);
  const xs = [a(), a(), a()];
  const ys = [b(), b(), b()];
  assert.deepEqual(xs, ys);
  assert.ok(xs.every((v) => v >= 0 && v < 1));
});

test("여력 있는 계획은 100.0 A+", () => {
  const r = run("ready");
  assert.equal(r.ok, true);
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A+");
  assert.equal(r.findings.length, 0);
  assert.equal(r.stats.population, 690);
  assert.equal(r.stats.required, 247);
  assert.equal(r.stats.selected, 247);
  assert.equal(r.band, "ready");
});

test("여력 없는 계획은 70.8 C — 빠진 층·여력 부족을 센다", () => {
  const r = run("vulnerable");
  assert.equal(r.score, 70.8);
  assert.equal(r.grade, "C");
  assert.equal(r.stats.population, 522);
  assert.equal(r.stats.required, 222);
  assert.equal(r.stats.selected, 222);
  assert.equal(r.stats.capacity, 45);
  assert.equal(r.stats.highCount, 2);
  assert.ok(r.findings.some((f) => f.code === "pop_missing" && f.count === 2));
  assert.ok(r.findings.some((f) => f.code === "total_mismatch"));
  assert.ok(r.findings.some((f) => f.code === "over_capacity"));
  assert.ok(r.findings.some((f) => f.code === "value_bad"));
  assert.ok(r.findings.some((f) => f.code === "name_variant"));
});

test("한국어와 영어 표의 판정이 같다", () => {
  const a = run("vulnerable", "ko");
  const b = run("vulnerable", "en");
  assert.equal(a.score, b.score);
  assert.deepEqual(a.axes, b.axes);
  assert.equal(a.stats.selected, b.stats.selected);
});

test("선언 총계가 맞으면 지적이 사라진다", () => {
  const text = "층,모집단\nA,100\nB,50\n";
  const bad = analyze(text, { declared: 200 });
  const good = analyze(text, { declared: 150 });
  assert.ok(bad.findings.some((f) => f.code === "total_mismatch"));
  assert.ok(!good.findings.some((f) => f.code === "total_mismatch"));
});

test("빈 입력과 머리글 없는 입력", () => {
  assert.equal(analyze("").error, "empty");
  assert.equal(analyze("가,나\n1,2\n").error, "header");
});

test("필수 열 누락을 알린다", () => {
  const r = analyze("층\nA\nB\n");
  assert.ok(r.missingCols.includes("pop"));
  assert.ok(r.findings.some((f) => f.code === "missing_col"));
});

test("검사 여력이 넉넉하면 부담 신호가 만점", () => {
  const r = analyze("층,모집단\nA,100\nB,100\n", { capacity: 1000 });
  assert.equal(r.axes.burden, 16);
  const tight = analyze("층,모집단\nA,100\nB,100\n", { capacity: 10 });
  assert.ok(tight.axes.burden < 8);
});

test("CSV 내보내기는 BOM과 층 수만큼의 행을 담는다", () => {
  const r = run("vulnerable");
  const csv = toCsv(r, "ko");
  assert.equal(csv.charCodeAt(0), 0xfeff);
  assert.equal(csv.trim().split("\r\n").length, r.rows.length + 1);
  assert.ok(csv.includes("성남서고 A"));
});

test("등급 경계와 버전", () => {
  assert.equal(gradeOf(100), "A+");
  assert.equal(gradeOf(70.8), "C");
  assert.equal(gradeOf(59.9), "F");
  assert.equal(round2(384.1601), 384.16);
  assert.equal(VERSION, "1.0.0");
});
