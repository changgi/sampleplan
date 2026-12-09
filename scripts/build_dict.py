#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Sampleplan 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

실행: python3 scripts/build_dict.py → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Sampleplan — How many to check",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "How many to check",
        "og:description": "Sample size, allocation and draw numbers from a stratified population — judged on eight signals. The population table is never sent.",
        "twitter:title": "Sampleplan — How many to check",
        "twitter:description": "Set confidence and error, get the sample size and the numbers to draw. In the browser only.",
        "description": "Enter a population by stratum with confidence level and error, and Sampleplan calculates the sample size, the share for each stratum and the exact numbers to draw, then judges the design on eight signals — coverage, precision, risk, periodicity, workload.",
        "og:image:alt": "Sampleplan screen — population and sample shares by stratum, and the margin-of-error curve",
    },
    # ── 머리말
    "모집단 표 넣기로 바로 가기": "Skip to the population table",
    "표본검사 설계": "Sampling design",
    "Sampleplan 홈": "Sampleplan home",
    "주요 섹션": "Main sections",
    "모집단": "Population",
    "판정": "Verdict",
    "배분": "Allocation",
    "추출": "Draw",
    "오차": "Error",
    "보고서": "Report",
    "규칙": "Rules",
    # ── 히어로
    "몇 건을": "How many",
    "뽑아야 하나": "should you check",
    "층별 모집단과 신뢰수준·허용오차를 넣으면 필요한 표본 크기, 층마다 나눌 몫, 실제로 뽑을 번호까지 계산합니다. 그리고 그 설계가 검사가 되는지 — 층이 빠졌는지, 간격이 목록 주기와 맞물리는지, 검사할 사람이 감당할 수 있는지 — 를 여덟 신호로 가려냅니다. 표는 브라우저를 떠나지 않습니다.":
        "Enter the population by stratum with a confidence level and an error, and Sampleplan calculates the sample size, the share for each stratum, and the exact numbers to draw. It then judges whether the design can actually be inspected — whether a stratum fell out, whether the interval matches the list's cycle, whether the people checking can finish — on eight signals. The table never leaves the browser.",
    "바로 계산하기": "Try the sample",
    "내 모집단 넣기": "Add my own population",
    "계산 규칙": "Calculation rules",
    "판정 신호": "signals",
    "기본 신뢰": "default confidence",
    "점 만점": "points",
    "전송": "sent",
    "표본 설계 요약": "Sample design summary",
    "표본 · 한빛기록원 성남분원": "Sample · Hanbit Records, Seongnam",
    "6층 · 모집단 522": "6 strata · population 522",
    "표본 222": "222 drawn",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "표본 크기": "Sample size",
    "층 대표성": "Strata",
    "위험 가중": "Risk weighting",
    "검사 부담": "Workload",
    "층": "Stratum",
    "표본": "Sample",
    "전산": "Server",
    "필요": "Need",
    "검사 여력": "Capacity",
    # ── 01 입력
    "01 — 모집단": "01 — Population",
    "층별 모집단을 그대로 넣으세요": "Paste the population by stratum",
    "한 행이 층 하나입니다. 모집단은 검사 대상 전체 건수이고, 기대오류율과 표준편차는 배분 방식에 따라 쓰입니다. 머리글 이름으로 열을 찾으므로 순서는 상관없습니다.":
        "One row is one stratum. The population is the whole number of records in scope; expected error and standard deviation are used by some allocation methods. Columns are found by header name, so their order does not matter.",
    "층별 모집단": "Population by stratum",
    "모집단 파일 고르기": "Choose a population file",
    "표본 — 여력 없는 계획": "Sample — a plan without capacity",
    "표본 — 여력 있는 계획": "Sample — a plan with capacity",
    "계산하기": "Calculate",
    "비우기": "Clear",
    "신뢰수준": "Confidence",
    "허용오차": "Target error",
    "예상오류율": "Expected error",
    "50% (가장 크게)": "50% (largest sample)",
    "배분 방식": "Allocation",
    "비례 배분": "Proportional",
    "제곱근 배분": "Square root",
    "네이만 배분": "Neyman",
    "균등 배분": "Equal",
    "층당 최소": "Minimum per stratum",
    "검사 가능 건수": "Inspection capacity",
    "시드": "Seed",
    "선언 총계": "Declared total",
    "비우면 생략": "blank to omit",
    "머리글": "Header",
    "층, 모집단, 기대오류율(%), 표준편차, 위험도": "stratum, population, expected error (%), std deviation, risk",
    "— 모집단은 천 단위 쉼표를 읽습니다. 선언 총계를 적으면 모집단 합계와 맞는지 봅니다.":
        "— Populations may carry thousands separators. A declared total is checked against the row sum.",
    # ── 02 판정
    "02 — 판정": "02 — Verdict",
    "이 설계로 검사가 되는가": "Can this design be inspected",
    "점수는 여덟 신호의 합입니다. 계산이 맞아도 검사할 사람이 감당하지 못하면 계획이 아니므로, 여력과 대장의 상태를 같은 무게로 셉니다.":
        "The score is the sum of eight signals. A calculation nobody can carry out is not a plan, so capacity and the state of the register weigh as much as the arithmetic.",
    "표본 설계 정합 점수": "Sampling design score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "필요 표본": "Needed",
    "뽑은 표본": "Drawn",
    "여덟 신호": "Eight signals",
    "발견한 것": "What we found",
    "전체": "All",
    "심각도 필터": "Severity filter",
    # ── 03 배분
    "03 — 배분": "03 — Allocation",
    "어느 층에서 몇 건": "How many from each stratum",
    "막대 두 개는 층의 모집단 비중과 표본 비중입니다. 두 막대가 벌어질수록 그 층의 표본이 모집단을 닮지 않았다는 뜻이고, 작은 층을 일부러 더 뽑는 배분(제곱근·균등)에서는 벌어지는 것이 정상입니다.":
        "Two bars show each stratum's share of the population and of the sample. The further apart they run, the less that stratum's sample resembles its population — which is expected when small strata are deliberately over-sampled (square root, equal).",
    "층별 배분": "Allocation by stratum",
    "모집단 비중": "Population share",
    "표본 비중": "Sample share",
    "간격": "Interval",
    "위험도": "Risk",
    "지적": "Flags",
    # ── 04 추출
    "04 — 추출": "04 — Draw",
    "몇 번째 것을 뽑을까": "Which ones do you pull",
    "층마다 모집단을 순번으로 세우고 같은 간격으로 뽑습니다. 시작점은 시드로 정해 다시 계산해도 같은 번호가 나오고, 시드를 바꾸면 같은 크기의 다른 표본이 나옵니다. 표는 앞 번호만 보여 주고 전체는 CSV로 내려받습니다.":
        "Within each stratum the population is numbered and drawn at a fixed interval. The seed fixes the start, so the same numbers come back on a recalculation, and a new seed gives a different sample of the same size. The table shows the first numbers only; download the CSV for all of them.",
    "추출 번호": "Draw numbers",
    "뽑는 수": "Draw",
    "시작": "Start",
    "뽑힌 번호": "Drawn numbers",
    "다른 표본 (시드 +1)": "Another sample (seed +1)",
    # ── 05 오차
    "05 — 오차": "05 — Error",
    "표본을 늘리면 오차는 어떻게 줄어드나": "How the error falls as the sample grows",
    "가로축은 표본 크기, 세로축은 그 크기에서의 허용오차입니다. 점선이 목표 오차이고, 표시된 점이 지금 설계입니다. 모집단이 작으면 곡선이 일찍 꺾입니다 — 500건에서 400건을 뽑는 것과 50,000건에서 400건을 뽑는 것이 다릅니다.":
        "The horizontal axis is sample size and the vertical axis the margin of error at that size. The dashed line is the target, and the marked point is this design. A small population bends the curve early — drawing 400 of 500 is not drawing 400 of 50,000.",
    "허용오차 곡선": "Margin-of-error curve",
    "목표 오차": "Target error",
    "지금 설계": "This design",
    # ── 06 보고서
    "06 — 보고서": "06 — Report",
    "숫자에 조건을 붙여": "Put conditions on the numbers",
    "문장마다 그 숫자가 나온 조건(신뢰수준·허용오차·예상오류율·배분 방식·시드·규칙 버전)을 함께 적습니다. 이 보고서는 표본이 대표성을 갖는다고 주장하지 않고, 설계가 무엇을 전제했는지 남깁니다.":
        "Each sentence carries the conditions it came from — confidence, target error, expected error, allocation method, seed, rule version. The report does not claim the sample is representative; it records what the design assumed.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 07 규칙
    "07 — 규칙": "07 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "표본 크기는 식이 정한다": "The formula sets the size",
    "n₀ = z²·p(1−p)/e² 이고, 유한모집단 보정 n = n₀ / (1 + (n₀−1)/N) 입니다. 신뢰수준 95%는 z=1.96, 99%는 2.576입니다. 예상오류율을 50%로 두면 가장 큰 표본이 나오고, 10%로 두면 작아집니다 — 오류가 적을 것이라 가정한 만큼 덜 뽑습니다.":
        "n₀ = z²·p(1−p)/e², with the finite-population correction n = n₀ / (1 + (n₀−1)/N). z is 1.96 at 95% confidence and 2.576 at 99%. An expected error of 50% gives the largest sample and 10% a smaller one — assuming fewer errors means drawing fewer records.",
    "배분은 몫을 나누는 일": "Allocation divides the shares",
    "비례 배분은 모집단 크기에 따라, 제곱근 배분은 작은 층을 조금 더, 네이만 배분은 층 안의 흩어짐(표준편차)이 큰 층을 더 뽑습니다. 층당 최소보다 적게 배정되면 최소까지 올리고, 모집단보다 많이 배정하지는 않습니다. 남는 자리는 소수부가 큰 층부터 채웁니다.":
        "Proportional allocation follows population size, square root gives small strata a little more, and Neyman favours strata with more internal spread (a larger standard deviation). A stratum below the minimum is raised to it and never allocated more than it holds; leftover places go to the strata with the largest remainders.",
    "뽑는 방법도 설계다": "How you draw is part of the design",
    "층 안에서 같은 간격으로 뽑되 시작점은 시드로 정합니다. 간격이 정수로 떨어져 목록의 주기(예: 6개마다 한 건)와 맞물리면 같은 성격의 건만 뽑힐 수 있어 지적으로 남깁니다. 시드와 간격을 보고서에 적어 두면 누구든 같은 표본을 다시 만들 수 있습니다.":
        "Within a stratum the draws are evenly spaced and the seed sets the start. When the interval lands on an integer that matches the list's cycle (say one item every six), only one kind of record may be drawn — the tool flags it. Recording the seed and interval lets anyone reproduce the same sample.",
    # ── 바닥글
    "이 도구는 모집단 목록의 실제 순서와 내용을 보지 못하고, 적힌 건수만 믿습니다. 표본이 대표성을 갖는지는 목록이 완전한지, 빠진 건이 없는지에 달려 있으며, 그 확인은 사람의 몫입니다.":
        "This tool never sees the real order or content of the population list; it trusts the counts written down. Whether the sample is representative depends on the list being complete and nothing missing, and that check is for people.",
    "층별 모집단에서 표본 크기·층 배분·추출 번호를 계산하고, 층 대표성·허용오차·위험 가중·주기 편향·검사 여력을 여덟 신호로 판정하는 정적 페이지입니다. 표를 저장하거나 어디로 보내지 않습니다.":
        "A static page that calculates sample size, allocation and draw numbers from a stratified population and judges coverage, precision, risk weighting, periodicity and workload on eight signals. It neither stores nor sends the table.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "Guide",
    "MIT 라이선스": "MIT licence",
    "계산 기준": "Calculation rules",
    "만든 사람": "Made by",
    "바닥글 링크": "Footer links",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 표본을 셉니다. JavaScript를 켜 주세요.": "This tool counts the sample in your browser. Please turn on JavaScript.",
}


def main() -> None:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(DICT)} keys → {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
