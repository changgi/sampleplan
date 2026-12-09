#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 실조작 검증 (Playwright) — 표본 → 점수 → 필터 → 배분 → 추출 → 조건 변경 → 재추출 → 내보내기 → 영문판 → 모바일.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(ROOT / "scripts"))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", port), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True,
                                 permissions=["clipboard-read", "clipboard-write"])
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        resp = None
        for _ in range(3):
            try:
                resp = page.goto(url, wait_until="load", timeout=30000)
                break
            except Exception:
                page.wait_for_timeout(500)
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)

        check("응답 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 자동 계산 — 상태", "층" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        check("표본 점수 70.8", abs(float(page.inner_text("#score")) - 70.8) < 0.05, page.inner_text("#score"))
        check("등급 C", page.inner_text("#grade") == "C", page.inner_text("#grade"))
        check("발견 5건", page.locator("#findings li").count() == 5, str(page.locator("#findings li").count()))
        check("높음 2건", page.inner_text("#c-high") == "2", page.inner_text("#c-high"))
        check("보통 2건", page.inner_text("#c-med") == "2", page.inner_text("#c-med"))
        check("낮음 1건", page.inner_text("#c-low") == "1", page.inner_text("#c-low"))
        check("여덟 신호 막대", page.locator("#axis-bars .axis").count() == 8, str(page.locator("#axis-bars .axis").count()))
        check("필요 222", page.inner_text("#k-need") == "222", page.inner_text("#k-need"))
        check("뽑은 표본 222", page.inner_text("#k-selected") == "222", page.inner_text("#k-selected"))
        check("검사 여력 45", page.inner_text("#k-capacity") == "45", page.inner_text("#k-capacity"))
        check("배분 막대 6개", page.locator("#alloc-bars .sp-bar").count() == 6, str(page.locator("#alloc-bars .sp-bar").count()))
        check("배분 표 6행", page.locator("#alloc-table tbody tr").count() == 6, str(page.locator("#alloc-table tbody tr").count()))
        check("추출 표 6행", page.locator("#draw-table tbody tr").count() == 6, str(page.locator("#draw-table tbody tr").count()))
        check("오차 곡선", page.locator("#curve-box svg path.sp-line").count() == 1, str(page.locator("#curve-box svg path.sp-line").count()))
        check("보고서 문장 6개", page.locator("#report-body li").count() == 6, str(page.locator("#report-body li").count()))

        first_draw = page.locator("#draw-table tbody tr").first.inner_text()
        check("첫 층은 성남서고 A", "성남서고 A" in first_draw, first_draw.replace("\n", " ")[:48])

        if shots:
            page.screenshot(path=str(shots / "sampleplan-01-vulnerable-1920.png"), full_page=True)

        page.click('.seg[data-sev="high"]')
        check("높음 필터 2건", page.locator("#findings li").count() == 2, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="low"]')
        check("낮음 필터 1건", page.locator("#findings li").count() == 1, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')

        first_row = page.locator("#findings .finding__line").first.inner_text()
        check("행 번호 표시", "행" in first_row and any(ch.isdigit() for ch in first_row), first_row)

        # 추출 번호 — 시드를 바꾸면 같은 크기의 다른 표본
        before = page.locator("#draw-table tbody tr").nth(1).inner_text()
        page.click("#reshuffle")
        page.wait_for_timeout(600)
        after = page.locator("#draw-table tbody tr").nth(1).inner_text()
        check("다른 표본 — 번호가 바뀐다", before != after, f"{before[-30:]} → {after[-30:]}")
        check("다른 표본 — 크기는 같다", page.inner_text("#k-selected") == "222", page.inner_text("#k-selected"))

        # 허용오차를 좁히면 표본이 커진다
        page.select_option("#e-select", "2")
        page.wait_for_timeout(700)
        check("±2% — 표본 증가", int(page.inner_text("#k-need").replace(",", "")) > 222, page.inner_text("#k-need"))
        page.select_option("#e-select", "5")
        page.wait_for_timeout(500)

        # 검사 여력을 늘리면 부담 신호가 회복된다
        cap_score = float(page.inner_text("#score"))
        page.fill("#cap-input", "500")
        page.dispatch_event("#cap-input", "change")
        page.wait_for_timeout(600)
        check("여력 500 — 점수 상승", float(page.inner_text("#score")) > cap_score, f"{cap_score} → {page.inner_text('#score')}")
        page.fill("#cap-input", "45")
        page.dispatch_event("#cap-input", "change")
        page.wait_for_timeout(500)

        page.click("#sample-ready")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '100.0'", timeout=15000)
        check("여력 있는 계획 100.0", page.inner_text("#score") == "100.0", page.inner_text("#score"))
        check("A+ 등급", page.inner_text("#grade") == "A+", page.inner_text("#grade"))
        page.wait_for_selector("#findings .finding--empty", timeout=10000)
        check("발견 없음 문장", "찾지 못했습니다" in page.inner_text("#findings"), page.inner_text("#findings")[:40])
        check("여력 있는 계획 — 필요 247", page.inner_text("#k-need") == "247", page.inner_text("#k-need"))

        page.click("#sample-vulnerable-2")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '70.8'", timeout=15000)

        with page.expect_download() as dl:
            page.click("#export-csv")
        csv = pathlib.Path(dl.value.path())
        text = csv.read_text(encoding="utf-8-sig")
        check("CSV 내려받기", "층" in text.splitlines()[0] and text.count("\n") >= 6, text.splitlines()[0][:40])
        with page.expect_download() as dl2:
            page.click("#export-md")
        md = pathlib.Path(dl2.value.path()).read_text(encoding="utf-8")
        check("Markdown 내려받기", "Sampleplan" in md and "여덟 신호" in md, md[:40])
        page.click("#copy-report")
        page.wait_for_timeout(300)
        check("문장 복사", "복사했습니다" in page.inner_text("#report-status"), page.inner_text("#report-status"))

        # 영문판
        en = ctx.new_page()
        en.on("console", lambda m: errors.append("en:" + m.text) if m.type == "error" else None)
        en.goto(url + "?lang=en", wait_until="load")
        en.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        check("영문 html lang", en.evaluate("document.documentElement.lang") == "en", en.evaluate("document.documentElement.lang"))
        en_txt = en.inner_text("body")
        ratio = len(HANGUL.findall(en_txt)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", en_txt)))
        check("영문판 한글 0.1% 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 점수 70.8", en.inner_text("#score") == "70.8", en.inner_text("#score"))
        en.click("#sample-ready")
        en.wait_for_function("document.querySelector('#score').textContent.trim() === '100.0'", timeout=15000)
        en.wait_for_selector("#findings .finding--empty", timeout=10000)
        check("영문 여력 있는 계획 100.0", en.inner_text("#score") == "100.0", en.inner_text("#score"))
        if shots:
            en.screenshot(path=str(shots / "sampleplan-02-en-1920.png"), full_page=True)
        en.close()

        # 모바일
        mob = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = mob.new_page()
        mp.on("console", lambda m: errors.append("m:" + m.text) if m.type == "error" else None)
        mp.goto(url, wait_until="load")
        mp.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        ow = mp.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390 가로 넘침 0", ow <= 1, f"{ow}px")
        small = mp.evaluate("""() => [...document.querySelectorAll('a,button,input,select,textarea,summary')]
            .filter(el => el.offsetParent !== null)
            .filter(el => Number(getComputedStyle(el).opacity) > 0.05)
            .filter(el => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && (r.height < 44 || r.width < 24); }).length""")
        check("390 터치 타겟 44px", small == 0, f"{small} small")
        if shots:
            mp.screenshot(path=str(shots / "sampleplan-03-390.png"), full_page=True)
        mob.close()

        check("콘솔 오류 0", len(errors) == 0, "; ".join(errors[:3]))
        ctx.close()
        browser.close()

    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\n{passed}/{len(results)} 통과")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
