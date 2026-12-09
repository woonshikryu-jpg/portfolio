"""v150 (2026-12-09): 경기 하나를 가리키는 맨 '판'을 '한 판'으로(사용자 요청)
- 판이 끝나(면/난 뒤/나도) → 한 판이 끝나…
- 판과 판 사이, 맨 '판 사이' → 한 판과 한 판 사이
- 판마다 → 매 판, 판 중에는 → 한 판 도중에는, 판 안의 → 한 판 안의
- 다음 판, 진 판, 쉬고 온 판, 판 수, 판을 바꾸다(관용구)는 그대로
원본 hidden-summoners/original.html 을 고친 뒤 python3 tools/lol-plan/build_parts.py
"""
import pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
NB = r'(?<![가-힣])(?<!한 )'
RULES = [
    (NB + r'판과 판 사이', '한 판과 한 판 사이'),
    (NB + r'판이 끝나', '한 판이 끝나'),
    (NB + r'판 사이', '한 판과 한 판 사이'),
    (NB + r'판마다 밴픽', '매 판 밴픽'),
    (NB + r'판 중에는', '한 판 도중에는'),
    (NB + r'판 안의 팀 채팅', '한 판 안의 팀 채팅'),
]
def fix(text):
    n = 0
    for pat, rep in RULES:
        text, k = re.subn(pat, rep, text); n += k
    return text, n
if __name__ == '__main__':
    files = sys.argv[1:] or ['hidden-summoners/original.html']
    for f in files:
        p = ROOT / f; s = p.read_text(encoding='utf-8'); s2, n = fix(s)
        p.write_text(s2, encoding='utf-8'); print(f, n)
