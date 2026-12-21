"""캐릭터 그림을 몸과 무기 든 팔로 나눈다(play2d의 공격 모션용). 결과: img2d/web/rig_*.webp"""
import cv2, numpy as np, os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../idle-augment/img2d/web/')
def clean(a,mn=90):   # 떨어져 나온 자투리 지우기
    n,l,st,_=cv2.connectedComponentsWithStats((a>30).astype(np.uint8))
    for i in range(1,n):
        if st[i,4]<mn: a[cv2.dilate((l==i).astype(np.uint8),np.ones((3,3),np.uint8))>0]=0
    return a
P={
 'hero':{'arm':[(136,123),(148,125),(149,108),(160,103),(224,34),(229,34),(229,152),(166,167),(145,167),(146,151),(137,147)]},
 'ally_archer':{'arm':[(116,124),(121,120),(137,54),(160,54),(160,206),(112,206),(117,180),(124,147),(116,143)],
                'arm2':[(54,116),(66,118),(68,128),(65,137),(64,148),(58,157),(56,167),(38,167),(38,148),(48,135),(52,122)]},
 'ally_mage':{'arm':[(123,22),(179,22),(179,100),(148,100),(142,92),(137,112),(134,128),(128,142),(124,160),(115,200),(111,226),(104,226),(113,176),(121,141),(124,127),(116,125),(117,113),(127,111),(131,96),(129,73),(122,62)]},
}
S=[(137,0),(179,0),(179,90),(158,92),(152,122),(154,146),(143,152),(137,200),(132,239),(123,239),(134,152),(127,146),(127,126),(144,122),(150,92),(134,88)]
for m in ('merc_fire','merc_ice','merc_bolt'): P[m]={'arm':S}
for n,parts in P.items():
    im=cv2.imread(D+n+'.webp',cv2.IMREAD_UNCHANGED); h,w=im.shape[:2]; body=im.copy(); allm=np.zeros((h,w),np.uint8)
    for k,poly in parts.items():
        m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.array(poly,np.int32)],255,cv2.LINE_AA)
        a=im.copy(); a[:,:,3]=(a[:,:,3].astype(int)*m//255).astype(np.uint8)
        if n=='ally_archer' and k=='arm':   # 활시위는 코드로 당기므로 그림에서 지운다
            s=np.zeros((h,w),np.uint8); cv2.line(s,(140,78),(119,186),255,5); s[118:150]=0; s=cv2.bitwise_and(s,cv2.inRange(np.tile(np.arange(w),(h,1)).astype(np.float32),0,138))
            a[:,:,3][s>0]=0
        a[:,:,3]=clean(a[:,:,3].copy())
        cv2.imwrite(D+f'rig_{n}_{k}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,95]); allm=np.maximum(allm,m)
    keep=(body[:,:,3].astype(int)*(255-allm)//255).astype(np.uint8)
    q=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)); cl=cv2.morphologyEx(keep,cv2.MORPH_CLOSE,q)
    band=np.zeros((h,w),np.uint8); band[112:188]=1; cl=np.where((cv2.dilate(allm,np.ones((5,5),np.uint8))>0)&(band>0),cl,keep).astype(np.uint8)
    if n in('hero','ally_archer'): cl=keep   # 팔이 몸 밖에 있어 메울 곳이 없음
    rgb=cv2.inpaint(im[:,:,:3],((keep<200)&(cl>0)).astype(np.uint8)*255,4,cv2.INPAINT_TELEA)
    cv2.imwrite(D+f'rig_{n}_body.webp',np.dstack([rgb,clean(cl.copy())]),[cv2.IMWRITE_WEBP_QUALITY,95])
