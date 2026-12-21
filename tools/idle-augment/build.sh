#!/bin/bash
# 증강체 기획서 사이트 만들기와 올리기
# 쓰는 법: tools/idle-augment 폴더에서 bash build.sh
# 1) 원본 Claude Doc을 마크다운으로 내보내 main.md(메인 탭), chapter.md(샘플 챕터 탭)를 바꾼 뒤 실행
set -e
cd "$(dirname "$0")"
[ -e assets ] || ln -s ../../assets assets          # 글꼴(assets/fonts)
python3 gen.py                                     # out.html 생성, 끝에 "· 0", "것 0"이 나와야 함
python3 spec_xlsx.py                               # 시스템 명세 표 → 이 폴더의 augment-spec.xlsx(내부용, 사이트와 저장소에 올리지 않음)
P=../../idle-augment/index.html
sed -e 's|assets/fonts/|../assets/fonts/|g' -e 's|<a href="index.html">|<a href="../index.html">|g' out.html > $P
grep -q noindex $P || sed -i 's|<meta name="viewport"|<meta name="robots" content="noindex"><meta name="viewport"|' $P
[ "$1" = nopdf ] || python3 pdf.py                   # 완성된 웹 문서로 PDF를 만듦(idle-augment/idle-combat-system.pdf). 빠르게 확인할 때는 bash build.sh nopdf
echo "완료: idle-augment/index.html 갱신. 커밋 후 git -c push.negotiate=true push origin main"
