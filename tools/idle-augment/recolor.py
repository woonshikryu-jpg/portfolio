"""몬스터 그림의 색을 바꿔 속성이 다른 챕터 그림을 만든다(사용자 요청 2026-12-21).
쓰는 법: python3 tools/idle-augment/recolor.py  → idle-augment/img2d/web/*_ice.webp, *_water.webp, merc_fire/bolt.webp"""
import cv2, numpy as np, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../idle-augment/img2d/web/')
def remap(src, dst, xs, ys, sat=1.0, val=1.0, lo=0, hi=360):
    im = cv2.imread(D + src + '.webp', cv2.IMREAD_UNCHANGED)
    hsv = cv2.cvtColor(im[:, :, :3].astype(np.float32) / 255, cv2.COLOR_BGR2HSV)
    h = hsv[:, :, 0]; hh = np.where(h > 330, h - 360, h)
    m = (hh >= lo) & (hh <= hi)
    hsv[:, :, 0] = np.where(m, np.interp(hh, xs, ys), h) % 360
    hsv[:, :, 1] = np.clip(np.where(m, hsv[:, :, 1] * sat, hsv[:, :, 1]), 0, 1); hsv[:, :, 2] = np.clip(np.where(m, hsv[:, :, 2] * val, hsv[:, :, 2]), 0, 1)
    out = (cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR) * 255).round().astype(np.uint8)
    cv2.imwrite(D + dst + '.webp', np.dstack([out, im[:, :, 3]]) if im.shape[2] == 4 else out, [cv2.IMWRITE_WEBP_QUALITY, 88])
for n in ['ember_spirit', 'fire_golem', 'fire_archer', 'ash_bat', 'boss_ember_lord']:
    remap(n, n + '_ice', [-30, 0, 30, 60, 90], [232, 222, 205, 188, 184], .82, 1.05, -30, 90)
    remap(n, n + '_water', [-30, 0, 30, 60, 90], [178, 168, 152, 120, 110], .85, .95, -30, 90)
remap('merc_ice', 'merc_fire', [160, 200, 260], [45, 22, 5], 1.15, 1.0, 160, 260)
remap('merc_ice', 'merc_bolt', [160, 200, 260], [58, 50, 40], 1.1, 1.0, 160, 260)
remap('obj_bush', 'obj_bush_ice', [40, 90, 160], [170, 185, 200], .45, 1.12, 40, 160)
remap('obj_puddle', 'obj_puddle_water', [170, 200, 230], [150, 165, 180], .85, .85, 170, 230)
