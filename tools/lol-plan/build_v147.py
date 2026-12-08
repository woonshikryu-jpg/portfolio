"""v147 (2026-12-08): 2-2 머무는 고리 오른쪽 단계 이름(.step .sk, "① 판이 끝나면 광장")이 13px로 작아 17px로 키움(사용자 요청)
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
a = ".step .sk{font:700 13px/1.2 'Pretendard Variable',Pretendard,sans-serif;letter-spacing:.06em;color:var(--accent)}"
assert s.count(a) == 1
s = s.replace(a, ".step .sk{font:800 17px/1.3 'Pretendard Variable',Pretendard,sans-serif;letter-spacing:.02em;color:var(--accent)}")
P.write_text(s, encoding='utf-8')
print('ok')
