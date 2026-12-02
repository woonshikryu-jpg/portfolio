"""제출용 포트폴리오 PDF 만들기: python3 tools/portfolio-pdf/make_pdf.py [출력경로]"""
import sys, pathlib
from playwright.sync_api import sync_playwright
src = pathlib.Path(__file__).with_name('portfolio.html').resolve()
out = sys.argv[1] if len(sys.argv) > 1 else '유운식_게임기획_포트폴리오.pdf'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg = b.new_page()
    pg.goto(src.as_uri()); pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(800)
    pg.pdf(path=out, width='297mm', height='210mm', print_background=True, prefer_css_page_size=True)
    b.close()
print(out)
