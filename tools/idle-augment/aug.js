(function(){
  var ICON = {{ICONS_JSON}};
  function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[n]+'</svg>';}
  var EL = {fire:{name:'화염',ic:'fire',rgb:'255,122,46'},ice:{name:'냉기',ic:'ice',rgb:'80,180,240'},bolt:{name:'번개',ic:'bolt',rgb:'150,115,255'}};
  var ORDER=['fire','ice','bolt'];
  var GATES={
    1:{k:'핵심 가치',h:'이 기획에서 가장 기대되는 가치 하나를 고르세요',cards:[
      ['유저 가치','전투마다 다른 전략','같은 캐릭터도 한 전투에 고른 증강체에 따라 전투마다 다른 방식으로 싸웁니다.'],
      ['유저 가치','끝까지 보고 싶은 전투','1웨이브와 보스 앞의 전투 모습이 달라, 변해 가는 과정 자체가 볼거리가 됩니다.'],
      ['회사 가치','방치형 RPG의 새 무기','자동전투의 편함은 그대로 두고 재미를 더해, 기존 게임에 붙여 쓸 수 있습니다.']]},
    2:{k:'CHAPTER 01–03 핵심',h:'가장 중요하게 본 내용 하나를 고르세요',cards:[
      ['3-3','한 전투에 네 번 고릅니다','고르는 시간은 짧게, 지켜보는 시간은 충분히 둡니다. 선택은 챕터 시작과 3, 7, 11웨이브 뒤에 옵니다.'],
      ['3-5','등급 운은 출발만 바꾼다','전설을 먼저 받으면 초반이 쉽고, 일반을 먼저 받으면 뒤로 갈수록 강해지지만 한 전투의 합은 같습니다.'],
      ['3-8','아래 등급도 쓸모 있게','등급은 힘의 크기로, 속성과 역할은 쓸모로 나눠, 신화가 아닌 동료와 스킬에도 자리를 만듭니다.']]},
    3:{k:'CHAPTER 04–05 핵심',h:'가장 중요하게 본 내용 하나를 고르세요',cards:[
      ['4-1','변해 가는 과정이 볼거리','보는 재미는 이펙트의 화려함이 아니라, 내 선택으로 전투가 변해 가는 과정에서 나옵니다.'],
      ['4-3','장소마다 다른 장면','고른 증강체가 무대의 필드 오브젝트와 부딪혀, 같은 증강체도 챕터마다 다른 장면을 만듭니다.'],
      ['5-1','유저를 넷으로 나눠 준비','하나의 전투 시스템 위에, 라이트, 세팅형, 수집형, 경쟁형 유저의 즐길 거리를 따로 준비합니다.']]},
    4:{k:'CHAPTER 06–07 핵심',h:'가장 중요하게 본 내용 하나를 고르세요',cards:[
      ['6-1','신규 챕터부터 작게 적용','새 게임을 만들지 않고, 기존 방치형 RPG에서 업데이트로 새로 여는 챕터부터 적용합니다.'],
      ['6-2','숫자가 넘어야 다음 단계','정해 둔 지표 기준을 넘어야 다음 단계로 넓힙니다. 기준 수치는 출시 전 테스트에서 다시 정합니다.'],
      ['C-6','난이도를 숫자로 검증','보스 체력은 기준 세팅이 90초에 잡도록 정하고, 세팅별 처치 시간을 미리 계산합니다.']]}
  };
  var REFHREF=function(r){return r==='C-6'?'#c6':(/^\d-\d+$/.test(r)?'#s'+r:'#top');};
  var KEY='ia-card-v1', st={picks:[],skip:{}};
  try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.picks)st=s;}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
  function synergy(list){
    var set={};list.forEach(function(p){set[p.el]=1;});var ks=Object.keys(set).sort();
    var SYN={'fire+ice':'증기 폭발','bolt+fire':'플라스마','bolt+ice':'전도 결빙','bolt+fire+ice':'원소 폭주'};
    if(ks.length>=2)return SYN[ks.join('+')]||'';
    if(list.length>=2)return EL[ks[0]].name+' 집중';
    return '';
  }
  window.AUG={st:st,EL:EL,ic:ic,synergy:synergy};

  /* ---------- edge decoration: line-art growing in from the screen edges ---------- */
  var DECO_COL={1:'#3FAF5E',2:'#EE9A2E',3:'#7B4FD8',4:'#4C9FE0'};
  function leaf(bx,by,tx,ty,w,bend){var dx=tx-bx,dy=ty-by,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;bend=bend||0;
    var c1x=bx+dx*.25+nx*w,c1y=by+dy*.25+ny*w,c2x=bx+dx*.7+nx*w*.8+nx*bend,c2y=by+dy*.7+ny*w*.8+ny*bend;
    var c3x=bx+dx*.7-nx*w*.55+nx*bend,c3y=by+dy*.7-ny*w*.55+ny*bend,c4x=bx+dx*.25-nx*w*.75,c4y=by+dy*.25-ny*w*.75;
    var mx=bx+dx*.5+nx*bend*.6,my=by+dy*.5+ny*bend*.6;
    return '<path class="o" d="M'+bx+' '+by+'C'+c1x+' '+c1y+' '+c2x+' '+c2y+' '+tx+' '+ty+'C'+c3x+' '+c3y+' '+c4x+' '+c4y+' '+bx+' '+by+'Z"/>'+
           '<path class="l" d="M'+bx+' '+by+'Q'+mx+' '+my+' '+(bx+dx*.9)+' '+(by+dy*.9)+'"/>';}
  function petal(cx,cy,ang,len,w){var a=ang*Math.PI/180;return leaf(cx,cy,cx+Math.cos(a)*len,cy+Math.sin(a)*len,w,w*.4);}
  function smallFlower(cx,cy,r){var s='';for(var k=0;k<5;k++){var a=k*72*Math.PI/180;s+='<ellipse class="o" cx="'+(cx+Math.cos(a)*r)+'" cy="'+(cy+Math.sin(a)*r)+'" rx="'+(r*.75)+'" ry="'+(r*.5)+'" transform="rotate('+(k*72)+' '+(cx+Math.cos(a)*r)+' '+(cy+Math.sin(a)*r)+')"/>';}return s+'<circle class="l" cx="'+cx+'" cy="'+cy+'" r="'+(r*.35)+'"/>';}
  function piece(layer,pos,vb,body){return '<svg class="dp L'+layer+' '+pos+'" viewBox="'+vb+'" preserveAspectRatio="'+(pos.indexOf('r')===0?'xMaxY':'xMinY')+(pos.indexOf('b')>0||pos==='lb'||pos==='rb'?'Max':'Min')+' meet" style="--c:'+DECO_COL[layer]+'">'+body+'</svg>';}
  var deco=document.createElement('div');deco.className='deco';deco.setAttribute('aria-hidden','true');
  deco.innerHTML=
    piece(1,'lb','0 0 360 460','<path class="l" d="M0 455C60 430 110 380 150 300"/>'+leaf(4,448,340,392,64,-20)+leaf(2,404,300,262,72,-30)+leaf(0,330,118,150,38,10))+
    piece(1,'rt','0 0 360 420','<path class="l" d="M360 0C330 120 320 260 296 420"/>'+leaf(360,46,36,176,66,24)+leaf(358,120,150,236,46,16)+leaf(340,250,230,330,28,-8))+
    piece(2,'lm','0 0 300 420','<path class="l" d="M0 420C60 360 110 280 128 176"/>'+leaf(40,360,150,330,22,-6)+petal(128,176,-100,104,22)+petal(128,176,-40,96,20)+petal(128,176,20,92,20)+petal(128,176,-160,96,20)+petal(128,176,140,70,16)+petal(128,176,80,64,15)+'<circle class="l" cx="128" cy="176" r="6"/>')+
    piece(3,'rm','0 0 300 400','<path class="l" d="M300 0C250 40 190 70 156 150"/>'+leaf(270,40,190,10,22,-8)+'<path class="o" d="M156 150C112 172 104 250 116 320C124 300 134 290 140 330C148 296 160 296 168 330C174 290 184 300 196 320C208 250 200 172 156 150Z"/><path class="l" d="M140 176C136 230 140 280 142 318M172 176C176 230 172 280 170 318"/>')+
    piece(4,'lt','0 0 260 300','<path class="l" d="M0 60C50 70 90 100 120 150M0 120C40 130 60 160 70 200"/>'+smallFlower(122,150,11)+smallFlower(70,204,9)+smallFlower(160,96,8))+
    piece(4,'rb','0 0 260 300','<path class="l" d="M260 250C210 240 170 210 140 160M260 190C220 180 200 150 190 110"/>'+smallFlower(138,158,11)+smallFlower(190,106,9)+smallFlower(100,214,8));
  document.body.appendChild(deco);
  deco.querySelectorAll('path,ellipse,circle').forEach(function(p){p.setAttribute('pathLength','1');});
  function rebuild(){var g={};st.picks.forEach(function(p){g[p.gate]=1;});[1,2,3,4].forEach(function(n){deco.querySelectorAll('.L'+n).forEach(function(s){s.classList.toggle('on',!!g[n]);});});}

  /* ---------- hud: 4 small card slots ---------- */
  var hud=document.createElement('div');hud.className='aug-hud';hud.innerHTML='<span class="sl"></span><button type="button" class="rs" title="고른 카드 비우기" aria-label="고른 카드 비우기">↺</button>';document.body.appendChild(hud);
  function cardOf(p){return GATES[p.gate].cards[ORDER.indexOf(p.el)];}
  function paint(){
    var sl='';for(var k=1;k<=4;k++){var p=st.picks.filter(function(q){return q.gate===k;})[0];sl+=p?'<i class="f" style="background:'+DECO_COL[k]+'" title="'+cardOf(p)[1]+'"></i>':'<i></i>';}
    hud.querySelector('.sl').innerHTML=sl;hud.classList.toggle('on',st.picks.length>0);
    document.querySelectorAll('.tab-p.gate').forEach(function(t){var n=+t.dataset.gate;t.classList.toggle('picked',st.picks.some(function(q){return q.gate===n;}));});
    document.querySelectorAll('[data-res-sum]').forEach(function(el){
      var ps=st.picks.slice().sort(function(a,b){return a.gate-b.gate;});
      var rows=ps.map(function(p){var c=cardOf(p);return '<li><i style="background:'+DECO_COL[p.gate]+'"></i><div><span>'+c[0]+'</span><b>'+c[1]+'</b><p>'+c[2]+'</p></div></li>';}).join('');
      el.innerHTML='<p class="rs-k">이 기획서를 읽으며 고른 핵심</p><h4>'+(ps.length?ps.length+'개의 카드로 정리한 이 기획':'아직 고른 카드가 없습니다')+'</h4>'+(ps.length?'<ul class="res-list">'+rows+'</ul>':'<p>챕터 사이에서 핵심 카드를 고르면, 고른 내용이 여기에 정리됩니다.</p>');
    });
  }
  hud.querySelector('.rs').addEventListener('click',function(){st.picks=[];st.skip={};save();rebuild();paint();});
  paint();

  /* ---------- card picker ---------- */
  function needFor(gate){return gate&&!st.skip[gate]&&!st.picks.some(function(q){return q.gate===gate;});}
  function open(gate,done){
    var g=GATES[gate];if(!g){done&&done();return;}
    var ov=document.createElement('div');ov.className='pick-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
    var cards=ORDER.map(function(e,i){var c=g.cards[i];
      return '<button type="button" class="po-c" style="--c:'+DECO_COL[gate]+'" data-el="'+e+'"><div class="po-top"><span class="po-g">'+c[0]+'</span><span class="po-ei"></span></div><div class="po-n">'+c[1]+'</div><div class="po-t">'+c[2]+'</div></button>';}).join('');
    ov.innerHTML='<p class="po-k">'+g.k+'</p><h2>'+g.h+'</h2><p class="po-s">고른 카드는 마지막 RESULT 챕터에 정리됩니다.</p><div class="po-cards">'+cards+'</div><button type="button" class="po-skip">고르지 않고 계속 읽기</button>';
    document.body.appendChild(ov);requestAnimationFrame(function(){ov.classList.add('on');});
    var btns=ov.querySelectorAll('.po-c');if(btns[0])btns[0].focus({preventScroll:true});
    function close(){ov.classList.remove('on');setTimeout(function(){ov.remove();},250);document.removeEventListener('keydown',esc);}
    function esc(e){if(e.key==='Escape'){st.skip[gate]=1;save();close();done&&done();}}
    document.addEventListener('keydown',esc);
    btns.forEach(function(b){b.addEventListener('click',function(){
      btns.forEach(function(o){o.classList.add(o===b?'chosen':'dim');});
      st.picks=st.picks.filter(function(q){return q.gate!==gate;});st.picks.push({gate:gate,el:b.dataset.el});save();
      setTimeout(function(){close();rebuild();paint();done&&done();},380);
    });});
    ov.querySelector('.po-skip').addEventListener('click',function(){st.skip[gate]=1;save();close();done&&done();});
  }
  window.AUG.need=function(){return false;};window.AUG.open=open;window.AUG.paint=paint;
})();
