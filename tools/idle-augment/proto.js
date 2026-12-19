(function(){
  var root=document.getElementById('play');if(!root||!root.querySelector('.pb-hud'))return;
  var A=window.AUG,ic=A.ic,EL=A.EL;
  var cv=root.querySelector('canvas'),x=cv.getContext('2d');
  var hud=root.querySelector('.pb-hud'),ovl=root.querySelector('.pb-ov'),btnStart=root.querySelector('.pb-start'),btnSpeed=root.querySelector('.pb-speed');
  var LW=960,LH=400,dpr=Math.min(2,window.devicePixelRatio||1);
  function size(){var w=cv.clientWidth;if(!w)return;cv.width=w*dpr;cv.height=w*LH/LW*dpr;x.setTransform(cv.width/LW,0,0,cv.height/LH,0,0);}
  size();addEventListener('resize',size);
  var COL={fire:'#FF7A2E',ice:'#5BC0F5',bolt:'#A684FF'};
  var CARD={fire:['불씨 각인','화염 폭발탄','번지는 불길','업화'],ice:['서리 각인','얼음 창','얼어붙는 대지','절대 영도'],bolt:['전류 각인','연쇄 번개','폭풍 전선','뇌신의 손']};
  var DESC={fire:['화상: 초당 피해','맞은 자리 폭발','지나간 자리 불바다','불타는 적 피해 1.6배'],ice:['둔화 30%','관통 3명','20% 확률 빙결','빙결된 적 피해 2배'],bolt:['1명에게 전이','3명까지 연쇄','1.5초마다 낙뢰','공격 속도 1.5배']};
  var KIND=['속성 효과','공격 모양','필드 효과','최종 강화'];
  var G;
  function reset(){G={t:0,wave:0,state:'idle',aug:[],en:[],pr:[],fx:[],dn:[],fl:[],cd:0,storm:0,spawnLeft:0,spawnT:0,dmg:0,dmgWin:[],bossT:0,speed:G?G.speed:1,hero:{x:110,y:250}};draw();paintHud();}
  function any(e){return G.aug.indexOf(e)>=0;}
  function atkSpd(){return G.aug[3]==='bolt'?1.5:1;}
  function spawnWave(){
    G.wave++;if(G.wave===15){G.en.push({x:LW+40,y:240,hp:6500,max:6500,sp:22,r:34,boss:true,burn:0,slow:0,frz:0});G.bossT=0;G.spawnLeft=0;return;}
    G.spawnLeft=3+Math.floor(G.wave*0.5);G.spawnT=0;
  }
  function addEnemy(){var hp=50+G.wave*30;G.en.push({x:LW+20,y:180+Math.random()*130,hp:hp,max:hp,sp:70+Math.random()*25,r:13,burn:0,slow:0,frz:0});}
  function dmgMul(e,el){var m=1;if(e.boss&&el==='ice')m*=1.5;if(G.aug[3]==='fire'&&e.burn>0)m*=1.6;if(G.aug[3]==='ice'&&e.frz>0)m*=2;
    if(any('fire')&&any('ice')&&e.burn>0&&(e.slow>0||e.frz>0))m*=1.25;return m;}
  function hit(e,base,el,fromChain){
    var d=base*dmgMul(e,el);e.hp-=d;G.dmg+=d;G.dmgWin.push([G.t,d]);G.dn.push({x:e.x+(Math.random()-.5)*16,y:e.y-e.r-6,v:Math.round(d),c:COL[el]||'#fff',life:0.9,big:e.boss&&el==='ice'});
    if(G.aug[0]==='fire')e.burn=3;
    if(G.aug[0]==='ice')e.slow=2;
    if(G.aug[2]==='ice'&&Math.random()<.2)e.frz=1.2;
    if(any('fire')&&any('bolt')&&fromChain)e.burn=3;
  }
  function nearest(fromX,fromY,ex){var b=null,bd=1e9;G.en.forEach(function(e){if(e.hp<=0||ex.indexOf(e)>=0)return;var d=Math.hypot(e.x-fromX,e.y-fromY);if(d<bd){bd=d;b=e;}});return b;}
  function chain(from,n,el){var ex=[from],cur=from;for(var k=0;k<n;k++){var t=nearest(cur.x,cur.y,ex);if(!t||Math.hypot(t.x-cur.x,t.y-cur.y)>220)break;G.fl.push({a:[cur.x,cur.y],b:[t.x,t.y],life:.18});var m=(any('ice')&&t.frz>0)?2:1;hit(t,28*m,'bolt',true);ex.push(t);cur=t;}}
  function shoot(){
    var t=nearest(G.hero.x,G.hero.y,[]);if(!t)return;
    var el=G.aug[0]||'none';var sx=G.hero.x+20,sy=G.hero.y-6;var a=Math.atan2(t.y-sy,t.x-sx);
    G.pr.push({x:sx,y:sy,vx:Math.cos(a)*620,vy:Math.sin(a)*620,el:el,pierce:G.aug[1]==='ice'?3:1,hitL:[],c:COL[el]||'#E6E8EE'});
  }
  function step(dt){
    G.t+=dt;var s=G;
    if(s.state!=='run')return;
    if(s.spawnLeft>0){s.spawnT-=dt;if(s.spawnT<=0){addEnemy();s.spawnLeft--;s.spawnT=.35;}}
    if(s.wave===15)s.bossT+=dt;
    s.cd-=dt;if(s.cd<=0){shoot();s.cd=.4/atkSpd();}
    if(s.aug[2]==='bolt'){s.storm-=dt;if(s.storm<=0){var al=s.en.filter(function(e){return e.hp>0;});if(al.length){var t=al[Math.floor(Math.random()*al.length)];s.fl.push({a:[t.x+(Math.random()-.5)*40,0],b:[t.x,t.y],life:.25,storm:1});hit(t,70,'bolt');}s.storm=1.5;}}
    if(s.aug[2]==='fire'&&Math.random()<dt*3){var t2=s.en[Math.floor(Math.random()*s.en.length)];if(t2)s.fx.push({x:t2.x,y:t2.y+10,r:26,life:2.5,kind:'flame'});}
    s.pr.forEach(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;
      s.en.forEach(function(e){if(p.dead||e.hp<=0||p.hitL.indexOf(e)>=0)return;if(Math.hypot(e.x-p.x,e.y-p.y)<e.r+5){p.hitL.push(e);hit(e,45,p.el);
        if(s.aug[1]==='fire'){s.fx.push({x:e.x,y:e.y,r:8,max:60,life:.35,kind:'boom'});s.en.forEach(function(o){if(o!==e&&o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<60)hit(o,18,'fire');});}
        if(s.aug[0]==='bolt'||s.aug[1]==='bolt')chain(e,s.aug[1]==='bolt'?3:1,'bolt');
        if(--p.pierce<=0)p.dead=1;}});
      if(p.x>LW+40||p.y<-40||p.y>LH+40)p.dead=1;});
    s.pr=s.pr.filter(function(p){return !p.dead;});
    s.en.forEach(function(e){
      if(e.burn>0){e.burn-=dt;var bd=(s.aug[0]==='fire'?14:8)*dt*dmgMul(e,'fire');e.hp-=bd;s.dmg+=bd;s.dmgWin.push([s.t,bd]);}
      s.fx.forEach(function(f){if(f.kind==='flame'&&Math.hypot(f.x-e.x,f.y-e.y)<f.r+e.r){var fd=10*dt;e.hp-=fd;s.dmg+=fd;e.burn=Math.max(e.burn,1);}});
      var sp=e.sp*(e.slow>0?.7:1)*(e.frz>0?0:1);e.slow-=dt;e.frz-=dt;
      if(e.x>s.hero.x+60)e.x-=sp*dt;
    });
    s.en=s.en.filter(function(e){return e.hp>0;});
    s.fx.forEach(function(f){f.life-=dt;if(f.kind==='boom')f.r+= (f.max-f.r)*.3;});s.fx=s.fx.filter(function(f){return f.life>0;});
    s.dn.forEach(function(d){d.life-=dt;d.y-=30*dt;});s.dn=s.dn.filter(function(d){return d.life>0;});
    s.fl.forEach(function(f){f.life-=dt;});s.fl=s.fl.filter(function(f){return f.life>0;});
    s.dmgWin=s.dmgWin.filter(function(w){return w[0]>s.t-3;});
    if(s.wave===15&&s.bossT>60&&s.en.length){s.state='end';s.win=false;showEnd();return;}
    if(s.spawnLeft<=0&&s.en.length===0){
      if(s.wave===15){s.state='end';s.win=true;showEnd();return;}
      if(s.wave===3||s.wave===7||s.wave===11){s.state='pick';showPick();return;}
      spawnWave();
    }
  }
  function draw(){
    x.clearRect(0,0,LW,LH);
    var g=x.createLinearGradient(0,0,0,LH);g.addColorStop(0,'#1B1F2A');g.addColorStop(1,'#12151D');x.fillStyle=g;x.fillRect(0,0,LW,LH);
    x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=1;for(var gx=0;gx<LW;gx+=40){x.beginPath();x.moveTo(gx,0);x.lineTo(gx,LH);x.stroke();}for(var gy=0;gy<LH;gy+=40){x.beginPath();x.moveTo(0,gy);x.lineTo(LW,gy);x.stroke();}
    x.fillStyle='rgba(255,255,255,.04)';x.fillRect(0,330,LW,70);
    if(!G)return;
    G.fx.forEach(function(f){if(f.kind==='flame'){x.fillStyle='rgba(255,110,40,'+Math.min(.35,f.life*.2)+')';x.beginPath();x.ellipse(f.x,f.y,f.r,f.r*.45,0,0,6.283);x.fill();}else{x.strokeStyle='rgba(255,150,60,'+(f.life*2.5)+')';x.lineWidth=3;x.beginPath();x.arc(f.x,f.y,f.r,0,6.283);x.stroke();}});
    var hc=G.aug[0]?COL[G.aug[0]]:'#E6E8EE';var h=G.hero;
    x.save();x.shadowColor=hc;x.shadowBlur=G.aug.length*8;x.fillStyle='#F2F3F6';x.fillRect(h.x-16,h.y-30,32,40);x.restore();
    x.fillStyle=hc;x.fillRect(h.x-16,h.y-30,32,6);
    for(var k=0;k<G.aug.length;k++){x.strokeStyle=COL[G.aug[k]];x.lineWidth=2;x.globalAlpha=.6;x.beginPath();x.arc(h.x,h.y-10,30+k*8+Math.sin(G.t*3+k)*2,0,6.283);x.stroke();x.globalAlpha=1;}
    G.en.forEach(function(e){
      x.fillStyle=e.frz>0?'#BFE6FF':(e.boss?'#5A2E2A':'#6B7280');
      if(e.boss){x.beginPath();for(var k=0;k<6;k++){var a=k*Math.PI/3;x[k?'lineTo':'moveTo'](e.x+Math.cos(a)*e.r,e.y+Math.sin(a)*e.r);}x.closePath();x.fill();x.strokeStyle='#FF7A2E';x.lineWidth=2;x.stroke();}
      else{x.beginPath();x.arc(e.x,e.y,e.r,0,6.283);x.fill();}
      if(e.burn>0){x.strokeStyle='rgba(255,120,40,.9)';x.lineWidth=2;x.beginPath();x.arc(e.x,e.y,e.r+3,0,6.283);x.stroke();}
      if(e.slow>0&&e.frz<=0){x.strokeStyle='rgba(91,192,245,.8)';x.setLineDash([3,3]);x.beginPath();x.arc(e.x,e.y,e.r+6,0,6.283);x.stroke();x.setLineDash([]);}
      var bw=e.boss?120:28;x.fillStyle='rgba(0,0,0,.5)';x.fillRect(e.x-bw/2,e.y-e.r-12,bw,4);x.fillStyle=e.boss?'#FF5A4E':'#7DD87D';x.fillRect(e.x-bw/2,e.y-e.r-12,bw*Math.max(0,e.hp/e.max),4);
    });
    G.pr.forEach(function(p){x.fillStyle=p.c;x.shadowColor=p.c;x.shadowBlur=8;x.beginPath();if(p.el==='ice'){x.save();x.translate(p.x,p.y);x.rotate(Math.atan2(p.vy,p.vx));x.fillRect(-10,-2,20,4);x.restore();}else{x.arc(p.x,p.y,4,0,6.283);x.fill();}x.shadowBlur=0;});
    G.fl.forEach(function(f){x.strokeStyle=f.storm?'rgba(200,180,255,'+(f.life*4)+')':'rgba(166,132,255,'+(f.life*5)+')';x.lineWidth=f.storm?3:2;x.beginPath();x.moveTo(f.a[0],f.a[1]);var n=6;for(var k=1;k<n;k++){x.lineTo(f.a[0]+(f.b[0]-f.a[0])*k/n+(Math.random()-.5)*14,f.a[1]+(f.b[1]-f.a[1])*k/n+(Math.random()-.5)*14);}x.lineTo(f.b[0],f.b[1]);x.stroke();});
    G.dn.forEach(function(d){x.globalAlpha=Math.min(1,d.life*2);x.font=(d.big?'900 18px ':'800 13px ')+getComputedStyle(document.body).fontFamily;x.fillStyle=d.c;x.textAlign='center';x.fillText(d.v+(d.big?' 약점!':''),d.x,d.y);x.globalAlpha=1;});
    if(G.wave===15&&G.state==='run'){x.fillStyle='#fff';x.font='800 14px '+getComputedStyle(document.body).fontFamily;x.textAlign='right';x.fillText('보스 제한 시간 '+Math.max(0,60-G.bossT).toFixed(0)+'초',LW-16,28);}
  }
  function dps(){var s=0;G.dmgWin.forEach(function(w){s+=w[1];});return Math.round(s/3);}
  function paintHud(){
    var sl='';for(var k=0;k<4;k++){var a=G.aug[k];sl+=a?'<i class="f e-'+a+'" title="'+CARD[a][k]+'">'+ic(EL[a].ic)+'</i>':'<i></i>';}
    hud.innerHTML='<span>웨이브 <b>'+Math.min(G.wave,15)+'</b> / 15</span><span>초당 피해 <b>'+(G.state==='run'?dps():0)+'</b></span><span class="sl">'+sl+'</span>'+(A.synergy(G.aug.map(function(e){return{el:e};}))?'<span class="sy">'+A.synergy(G.aug.map(function(e){return{el:e};}))+'</span>':'');
  }
  function showPick(){
    var n=G.aug.length+1;
    ovl.innerHTML='<p class="pk">증강체 선택 '+n+' / 4'+(n===1?', 챕터 시작':', '+[0,0,3,7,11][n]+'웨이브 클리어')+'</p><div class="pc">'+['fire','ice','bolt'].map(function(e){return '<button type="button" class="pbc '+e+'" data-el="'+e+'"><span class="pi">'+ic(EL[e].ic)+'</span><b>'+CARD[e][n-1]+'</b><small>'+KIND[n-1]+'</small><em>'+DESC[e][n-1]+'</em></button>';}).join('')+'</div>'+(n===1?'<p class="ph">이번 보스는 냉기에 약하다(피해 1.5배)</p>':'');
    ovl.hidden=false;
    ovl.querySelectorAll('.pbc').forEach(function(b){b.addEventListener('click',function(){G.aug.push(b.dataset.el);ovl.hidden=true;G.state='run';spawnWave();paintHud();});});
  }
  function showEnd(){
    var t=Math.round(G.t);
    ovl.innerHTML='<p class="pk">'+(G.win?'챕터 클리어':'보스 제한 시간 초과')+'</p><h4>'+(G.win?'보스를 잡았습니다':'조금만 더 강했다면')+'</h4><p class="pr2">총 피해 '+Math.round(G.dmg).toLocaleString()+', 걸린 시간 '+t+'초<br>고른 증강체: '+G.aug.map(function(e,i){return CARD[e][i];}).join(', ')+'</p><div class="pe"><button type="button" class="pb-again">다른 조합으로 다시</button><a class="pb-res" href="#result">결과 챕터로 →</a></div>';
    ovl.hidden=false;ovl.querySelector('.pb-again').addEventListener('click',function(){reset();start();});
  }
  function start(){reset();G.state='pick';btnStart.textContent='처음부터 다시';showPick();}
  btnStart.addEventListener('click',start);
  btnSpeed.addEventListener('click',function(){G.speed=G.speed===1?2:1;btnSpeed.textContent='속도 '+G.speed+'배';});
  var last=0,vis=true,acc=0;
  new IntersectionObserver(function(es){vis=es[0].isIntersecting;}).observe(root);
  function loop(ts){var dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(vis&&!document.hidden&&cv.clientWidth){if(Math.round(cv.clientWidth*dpr)!==cv.width)size();for(var k=0;k<G.speed;k++)step(dt*1.5);draw();acc+=dt;if(acc>.25){acc=0;paintHud();}}requestAnimationFrame(loop);}
  reset();requestAnimationFrame(loop);
})();
