"""v177 (2026-12-14): 상세 정보(펼침 상자 .acc, 비교 줄 .cmp-row) 항상 펼쳐 두기 — 사용자 피드백
- 처음부터 aria-expanded="true", 눌러도 닫히지 않음, 마우스 올림 미리보기(peek) 끔, +/− 아이콘 숨김"""
import pathlib, re
P = pathlib.Path(__file__).resolve().parents[2] / 'hidden-summoners' / 'original.html'
s = P.read_text(encoding='utf-8')
n1 = len(re.findall(r'<button class="acc-btn" aria-expanded="false">', s))
s = s.replace('<button class="acc-btn" aria-expanded="false">', '<button class="acc-btn" aria-expanded="true">')
n2 = s.count('<div class="cmp-row"><button aria-expanded="false">')
s = s.replace('<div class="cmp-row"><button aria-expanded="false">', '<div class="cmp-row"><button aria-expanded="true">')
add = '''<style id="open-1214">
/* 상세 정보 항상 펼침(12/14) */
.acc-body,.cmp-body{grid-template-rows:1fr!important;position:static!important;box-shadow:none!important;border:0!important;max-height:none!important;animation:none!important;background:none!important}
.acc-btn,.cmp-row>button{cursor:default!important}
.acc-btn .plus,.cmp-row>button .pl{display:none!important}
.acc-btn[aria-expanded] + .acc-body .acc-inner{border-top:1px dashed #E3CF9F!important;padding-top:14px!important}
</style>
<script>(function(){
document.querySelectorAll('.acc-btn,.cmp-row>button').forEach(function(b){b.setAttribute('aria-expanded','true');});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.acc-btn,.cmp-row>button');if(b){e.stopImmediatePropagation();e.preventDefault();b.setAttribute('aria-expanded','true');}},true);
})();</script>
'''
assert 'id="open-1214"' not in s
i = s.rfind('</body>'); assert i > 0
s = s[:i] + add + s[i:]
P.write_text(s, encoding='utf-8'); print('v177 done', n1, n2)
