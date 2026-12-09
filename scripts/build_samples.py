#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표본 대장 두 벌을 만든다 — 여력이 있는 계획 / 여력이 없는 계획.

같은 값을 한국어·영어 머리글로 두 번 쓴다(판정은 언어와 무관하게 같다).
기관·층은 모두 가상(한빛기록원 성남분원)이다.

실행: python3 scripts/build_samples.py
"""
from __future__ import annotations

import csv
import io
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

KO_HEAD = ["층", "모집단", "기대오류율(%)", "표준편차", "위험도"]
EN_HEAD = ["Stratum", "Population", "Expected error (%)", "Std deviation", "Risk"]

# (층, 모집단, 기대오류율, 표준편차, 위험도)
READY = [
    ("성남서고 A", "240", "3", "1.2", "높음"),
    ("성남서고 B", "180", "3", "1.0", "보통"),
    ("성남서고 C", "120", "2", "0.9", "보통"),
    ("오송서고", "90", "2", "0.8", "낮음"),
    ("전산실", "60", "1", "0.6", "높음"),
]

VULNERABLE = [
    ("성남서고 A", "240", "8", "1.8", "높음"),
    ("성남서고A", "180", "8", "1.6", "보통"),
    ("성남서고 C", "", "4", "1.4", "보통"),
    ("오송서고", "90", "4", "1.2", "높음"),
    ("전산실", "", "약 40", "0.9", "높음"),
    ("미디어실", "12", "2", "0.8", "낮음"),
]

EN_STRATA = {
    "성남서고 A": "Seongnam A", "성남서고A": "SeongnamA", "성남서고 C": "Seongnam C",
    "오송서고": "Osong", "전산실": "Server room", "미디어실": "Media room",
}
EN_RISK = {"높음": "High", "보통": "Medium", "낮음": "Low"}


def write_csv(path: pathlib.Path, head, rows) -> None:
    buf = io.StringIO()
    w = csv.writer(buf, lineterminator="\n")
    w.writerow(head)
    for r in rows:
        w.writerow(r)
    path.write_text("\ufeff" + buf.getvalue(), encoding="utf-8")


def to_en(rows):
    out = []
    for r in rows:
        cells = list(r)
        cells[0] = EN_STRATA.get(cells[0], cells[0])
        cells[2] = "about 40" if cells[2] == "약 40" else cells[2]
        cells[4] = EN_RISK.get(cells[4], cells[4])
        out.append(tuple(cells))
    return out


def main() -> None:
    write_csv(DATA / "sample-vulnerable-ko.csv", KO_HEAD, VULNERABLE)
    write_csv(DATA / "sample-vulnerable-en.csv", EN_HEAD, to_en(VULNERABLE))
    write_csv(DATA / "sample-ready-ko.csv", KO_HEAD, READY)
    write_csv(DATA / "sample-ready-en.csv", EN_HEAD, to_en(READY))

    js = ["/*! 표본 — 모두 가상 기관(한빛기록원 성남분원)·가상 층. 언어별 머리글만 다르다. */"]
    for name, path in [
        ("SAMPLE_VULNERABLE_KO", "sample-vulnerable-ko.csv"),
        ("SAMPLE_READY_KO", "sample-ready-ko.csv"),
        ("SAMPLE_VULNERABLE_EN", "sample-vulnerable-en.csv"),
        ("SAMPLE_READY_EN", "sample-ready-en.csv"),
    ]:
        text = (DATA / path).read_text(encoding="utf-8")
        js.append(f"export const {name} = {json.dumps(text, ensure_ascii=False)};")
    js.append("""
export function sample(kind, lang = 'ko') {
  const en = lang === 'en';
  if (kind === 'ready') return en ? SAMPLE_READY_EN : SAMPLE_READY_KO;
  return en ? SAMPLE_VULNERABLE_EN : SAMPLE_VULNERABLE_KO;
}

/** 표본별로 화면에서 함께 놓는 조건 */
export const PRESET = {
  vulnerable: { conf: 95, e: 5, p: 50, minPer: 3, capacity: 45, declared: 610, seed: 20261209, method: 'proportional' },
  ready: { conf: 95, e: 5, p: 50, minPer: 3, capacity: 300, declared: 690, seed: 20261209, method: 'proportional' },
};
""")
    (DATA / "samples.js").write_text("\n".join(js), encoding="utf-8")
    print(f"vulnerable {len(VULNERABLE)}층 · ready {len(READY)}층 → data/*.csv, data/samples.js")


if __name__ == "__main__":
    main()
