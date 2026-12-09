/* Rosie's Tactics
   1. Cinematic: a short fan-tribute "video" with his favourite champions drawn as chibi tokens.
   2. Playable auto-battler with an original roster (shop, rolling, stars, levels, traits, rounds vs Scpy).
   Both end with Rosie, in her Scarlet Witch look, finishing Scpy. Uses the page's audio via window.ROSIE. */
(()=>{
'use strict';
const R=window.ROSIE||{sfx(){},tone(){},noise(){},N:()=>440,J:()=>1,ac(){return null},playClip(){return false},confetti(){},store:{get(){return null},set(){}},RM:false,S:{},chaos:false,sfxOn:false};
const $=id=>document.getElementById(id);
const TAU=Math.PI*2,SQ3=Math.sqrt(3);
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* the finisher text is set in Chakra Petch, which the cozy theme never uses in the page itself, so ask for it up front */
try{if(document.fonts)document.fonts.load('700 20px "Chakra Petch"')}catch(e){}
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
/* older Safari has no roundRect */
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h){this.rect(x,y,w,h)};

/* ---------- sounds: every game sound has 6 variants ---------- */
const N=R.N,J=R.J;
const T=(f,t,d,o)=>R.tone(f,t,d,o),Nz=(t,d,o)=>R.noise(t,d,o);
const ar=(ns,st,type,vol,len)=>t=>ns.forEach((m,i)=>T(N(m)*J(.01),t+i*st,len,{type,vol}));
const shuffle=(f0,k)=>t=>{for(let i=0;i<4;i++)Nz(t+i*.045,.04,{vol:.1,f:f0+i*k,q:2})};
const castV=(m,f1,f2)=>t=>{Nz(t,.25,{vol:.1,f:f1,to:f2,q:2});T(N(m),t,.22,{type:'triangle',vol:.08,to:N(m+7)})};
const healV=(b,sc)=>t=>sc.forEach((s,i)=>T(N(b+s),t+i*.05,.3,{vol:.05}));
const deathV=(f,d)=>t=>{T(f*J(),t,d,{type:'triangle',vol:.1,to:f*.35});Nz(t,d*.5,{vol:.08,ft:'lowpass',f:900})};
const SND={
 buy:[ar([84,91],.05,'square',.05,.12),ar([86,93],.05,'square',.05,.12),ar([81,88],.05,'square',.05,.12),ar([88,95],.04,'square',.05,.1),ar([83,90],.05,'square',.05,.12),ar([79,86,91],.04,'square',.045,.1)],
 roll:[shuffle(1800,350),shuffle(2200,-300),shuffle(1500,500),shuffle(2600,-450),shuffle(2000,250),shuffle(1700,420)],
 star:[ar([72,76,79,84,88],.06,'triangle',.14,.35),ar([74,78,81,86,90],.06,'triangle',.14,.35),ar([77,81,84,89],.07,'sine',.16,.4),ar([71,74,79,83,86],.06,'triangle',.14,.35),ar([76,79,83,88],.07,'sine',.16,.4),ar([69,73,76,81,85],.06,'triangle',.14,.35)],
 lvl:[ar([60,67,72,79],.08,'triangle',.14,.3),ar([62,69,74,81],.08,'triangle',.14,.3),ar([64,71,76,83],.07,'sine',.16,.3),ar([57,64,69,76],.09,'triangle',.14,.3),ar([65,72,77,84],.07,'sine',.15,.3),ar([59,66,71,78],.08,'triangle',.14,.3)],
 cast:[castV(72,500,2400),castV(76,600,2800),castV(69,400,2000),castV(79,700,3200),castV(74,550,2600),castV(71,450,2200)],
 heal:[healV(84,[0,4,7]),healV(86,[0,3,7]),healV(81,[0,5,9]),healV(88,[0,4,9]),healV(83,[0,2,7]),healV(79,[0,7,12])],
 death:[deathV(320,.3),deathV(260,.35),deathV(380,.25),deathV(220,.4),deathV(300,.3),deathV(350,.28)],
 win:[ar([72,76,79,84],.1,'triangle',.16,.4),ar([74,78,81,86],.1,'triangle',.16,.4),ar([67,72,76,79,84],.08,'sine',.16,.4),ar([77,81,84,89],.1,'triangle',.16,.4),ar([71,74,79,83],.1,'sine',.17,.45),ar([69,73,76,81],.1,'triangle',.16,.4)],
 lose:[ar([72,67,64],.14,'triangle',.15,.4),ar([74,69,65],.14,'sine',.17,.45),ar([71,66,62],.15,'triangle',.15,.4),ar([76,71,67],.13,'sine',.16,.4),ar([69,64,60],.15,'triangle',.15,.45),ar([73,68,64],.14,'sine',.16,.4)]
};
const lastS={};
function snd(n,gap=0){const now=performance.now();if(gap&&now-(lastS[n]||0)<gap)return;lastS[n]=now;R.sfx(SND[n],'g_'+n)}
function page(n){if(R.S[n])R.sfx(R.S[n],n)}

/* ---------- drawing kit ---------- */
function ell(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.fill()}
function poly(c,pts,col){c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function line(c,x1,y1,x2,y2,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function hexP(c,x,y,r){c.beginPath();for(let i=0;i<6;i++){const a=TAU/6*i-Math.PI/2;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}c.closePath()}
function star5(c,x,y,r,col){c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;c.lineTo(x+rr*Math.cos(a),y+rr*Math.sin(a))}c.closePath();c.fill()}
function shadow(c,x,y,u,side){
 const p=R.chaos?{sh:'rgba(0,0,0,.4)',a:'rgba(255,46,95,.85)',b:'rgba(94,230,235,.85)'}:{sh:'rgba(90,64,40,.22)',a:'rgba(107,127,215,.9)',b:'rgba(63,143,134,.9)'};
 ell(c,x,y+u*.95,u*.78,u*.24,p.sh);
 if(side==null)return;
 c.strokeStyle=side?p.a:p.b;c.lineWidth=2;c.beginPath();c.ellipse(x,y+u*.95,u*.82,u*.27,0,0,TAU);c.stroke();
}
const body=(c,x,y,u,col)=>ell(c,x,y+u*.55,u*.5,u*.42,col);
const head=(c,x,y,u,col)=>ell(c,x,y-u*.12,u*.5,u*.46,col);
function eyes(c,x,y,u,col='#1a1420'){const e=y-u*.1;ell(c,x-u*.2,e,u*.07,u*.1,col);ell(c,x+u*.2,e,u*.07,u*.1,col);ell(c,x-u*.18,e-u*.04,u*.025,u*.025,'#fff');ell(c,x+u*.22,e-u*.04,u*.025,u*.025,'#fff')}
function shut(c,x,y,u){c.strokeStyle='#1a1420';c.lineWidth=Math.max(1.2,u*.06);c.lineCap='round';[-1,1].forEach(k=>{c.beginPath();c.arc(x+k*u*.2,y-u*.12,u*.08,.15*Math.PI,.85*Math.PI);c.stroke()})}

/* Rosie (same look as the hero, optional Scarlet Witch outfit) */
function drawRosie(c,x,y,u,wanda){
 c.save();c.translate(x,y);const s=u/18;c.scale(s,s);
 if(wanda){
  const au=c.createRadialGradient(0,2,6,0,2,44);au.addColorStop(0,'rgba(255,46,95,.5)');au.addColorStop(1,'rgba(255,46,95,0)');
  c.fillStyle=au;c.beginPath();c.arc(0,2,44,0,TAU);c.fill();
  c.fillStyle='#8a0f2c';c.beginPath();c.moveTo(-15,2);c.quadraticCurveTo(-27,16,-30,28);c.quadraticCurveTo(-15,24,0,29);c.quadraticCurveTo(15,24,30,28);c.quadraticCurveTo(27,16,15,2);c.closePath();c.fill();
  c.fillStyle='#c8173d';[-1,1].forEach(k=>{c.beginPath();c.moveTo(k*10,4);c.lineTo(k*25,-14);c.lineTo(k*16,6);c.closePath();c.fill()});
 }
 /* Rosie's real colouring: warm cream-grey coat, white chest and muzzle, blue-grey mask, ears, paws and tail */
 ell(c,18,8,6,14,'#6f7385');
 ell(c,0,10,20,13,'#d3cbc4');
 ell(c,0,14,12,8,'#f4efe8');
 ell(c,-9,19,4.8,5,'#bfc0cb');ell(c,9,19,4.8,5,'#bfc0cb');
 ell(c,-9,22,5.4,3,'#a2a4b3');ell(c,9,22,5.4,3,'#a2a4b3');
 if(wanda)poly(c,[[-10,6],[10,6],[0,19]],'#c8173d');
 c.fillStyle='#6f7385';[-1,1].forEach(k=>{c.beginPath();c.moveTo(k*15,-12);c.quadraticCurveTo(k*14,-24,k*4,-21);c.quadraticCurveTo(k*10,-17,k*11,-10);c.fill()});
 ell(c,-14,-1,5,4.5,'#efe9e1');ell(c,14,-1,5,4.5,'#efe9e1');
 ell(c,0,-6,18,16,'#d6cfc8');
 ell(c,0,-14,13,6,'rgba(169,172,186,.6)');
 c.strokeStyle='#7f8394';c.lineWidth=.9;c.lineCap='round';[[0,-21,0,-14],[-4,-20.5,-3.2,-14],[4,-20.5,3.2,-14]].forEach(([a,b,d,e])=>{c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()});
 ell(c,-7,-6.5,8,7,'#8a8e9e');ell(c,7,-6.5,8,7,'#8a8e9e');
 poly(c,[[-2.8,-9],[2.8,-9],[3.6,0],[-3.6,0]],'#8a8e9e');
 ell(c,-8.5,2,6.5,4.2,'#f2ede6');ell(c,8.5,2,6.5,4.2,'#f2ede6');
 ell(c,0,4.6,7.5,4.2,'#f5f0e9');
 if(wanda){
  c.fillStyle='#e0103a';c.strokeStyle='#ff6b8e';c.lineWidth=1;c.beginPath();
  c.moveTo(-13,-15);c.lineTo(-10,-28);c.lineTo(-5,-19);c.lineTo(0,-36);c.lineTo(5,-19);c.lineTo(10,-28);c.lineTo(13,-15);c.quadraticCurveTo(0,-20,-13,-15);c.closePath();c.fill();c.stroke();
  poly(c,[[0,-22],[2,-19],[0,-16.5],[-2,-19]],'#ffb3c6');
 }
 /* big round eyes: thin blue-grey rim (red for Wanda) around huge, always-dilated pupils */
 [-7,7].forEach(ex=>{ell(c,ex,-6.8,6,6,'#3d3947');ell(c,ex,-7,5.4,5.4,wanda?'#ff2e5f':'#7790b2');ell(c,ex,-6.6,4.5,4.5,'#0c0a11');ell(c,ex-1.3,-8.1,1.5,1.4,'#fff');ell(c,ex+1.7,-4.6,.65,.65,'rgba(255,255,255,.75)')});
 poly(c,[[-2.5,0],[2.5,0],[0,2.5]],'#e8a8a4');
 c.strokeStyle='#6a6270';c.lineWidth=.55;c.lineCap='round';c.beginPath();c.moveTo(0,2.4);c.lineTo(0,3.6);c.moveTo(0,3.6);c.quadraticCurveTo(-2,5.2,-4,3.9);c.moveTo(0,3.6);c.quadraticCurveTo(2,5.2,4,3.9);c.stroke();
 c.restore();
}
/* Scpy, the rival tactician: a hooded figure with a glowing visor */
function drawPlayer(c,x,y,u,hit){
 c.save();c.translate(x+(hit?Math.sin(performance.now()/25)*u*.08:0),y);
 /* Scpy: periwinkle hooded cloak with a cool visor in the cozy theme, the dark cloak with a red visor in chaos */
 const ch=R.chaos;
 ell(c,0,u*.95,u*.7,u*.2,ch?'rgba(0,0,0,.4)':'rgba(90,64,40,.22)');
 poly(c,[[0,-u*1.05],[-u*.7,u*.9],[u*.7,u*.9]],ch?'#3a3f4b':'#7d8ee0');
 ell(c,0,-u*.2,u*.42,u*.38,ch?'#14161c':'#2f3568');
 line(c,-u*.25,-u*.22,u*.25,-u*.22,ch?'#ff4d6d':'#bfeaff',Math.max(2,u*.12));
 poly(c,[[-u*.7,u*.9],[-u*.45,u*.2],[-u*.2,u*.9]],ch?'#2c3039':'#6678cc');poly(c,[[u*.7,u*.9],[u*.45,u*.2],[u*.2,u*.9]],ch?'#2c3039':'#6678cc');
 c.restore();
}

/* "EZ": the taunt that slams in the moment Scpy is eliminated. age = seconds since the kill:
   it lands from 3x size with a shockwave ring, settles, then breathes. Reduced motion gets it static. */
function drawEZ(c,cx,cy,size,age){
 if(age<0)return;
 const slam=.34,pop=!R.RM&&age<slam;
 const sc=pop?1+2.2*Math.pow(1-age/slam,2):1;
 const breathe=R.RM||age<slam?0:Math.sin((age-slam)*4.2)*.03;
 c.save();
 if(!R.RM&&age<.55){const p=age/.55;c.globalAlpha=(1-p)*.8;c.strokeStyle='#ffd0dc';c.lineWidth=Math.max(2,size*.08*(1-p));c.beginPath();c.arc(cx,cy,size*(.4+p*2.1),0,TAU);c.stroke()}
 c.globalAlpha=R.RM?1:Math.min(1,age/.07);
 c.translate(cx,cy);c.rotate(-.09);c.scale(sc*(1+breathe),sc*(1+breathe));
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 c.font=`700 ${size}px "Chakra Petch",sans-serif`;
 c.shadowColor='rgba(255,46,95,.95)';c.shadowBlur=size*.5;
 c.lineWidth=size*.2;c.strokeStyle='#4a0720';c.strokeText('EZ',0,0);
 c.shadowBlur=0;
 const g=c.createLinearGradient(0,-size*.5,0,size*.5);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#ffb3c6');
 c.fillStyle=g;c.fillText('EZ',0,0);
 c.restore();
}
/* where EZ sits: centred in the free band between the top strip and the crown of Rosie's headpiece */
function ezBand(s,top,rosieY,ru){
 const bot=rosieY-2*ru-s*.1,band=Math.max(s*1.2,bot-top);
 return[top+band/2,Math.min(s*1.9,band*.8)];
}

/* original roster art */
const ART={
 ember(c,x,y,u){body(c,x,y,u,'#ff7a3d');head(c,x,y,u,'#ffd9bf');
  poly(c,[[x-u*.48,y-u*.28],[x-u*.3,y-u*.95],[x-u*.08,y-u*.55],[x+u*.08,y-u*1.18],[x+u*.26,y-u*.6],[x+u*.44,y-u*.92],[x+u*.5,y-u*.28],[x,y-u*.42]],'#ff8a2a');
  poly(c,[[x-u*.2,y-u*.42],[x,y-u*.85],[x+u*.2,y-u*.42]],'#ffe066');eyes(c,x,y,u)},
 lyra(c,x,y,u){const hr=R.chaos?'#ff8fc8':'#a98ee8',dr=R.chaos?'#ffd1e8':'#e4dcff';ell(c,x,y-u*.02,u*.62,u*.62,hr);body(c,x,y,u,dr);head(c,x,y,u,'#ffe3d3');ell(c,x,y-u*.45,u*.5,u*.2,hr);shut(c,x,y,u);
  c.strokeStyle='#e8c25a';c.lineWidth=Math.max(1.5,u*.09);c.beginPath();c.moveTo(x+u*.48,y-u*.2);c.quadraticCurveTo(x+u*.6,y+u*.7,x+u*.98,y-u*.2);c.stroke();
  line(c,x+u*.62,y,x+u*.62,y+u*.38,'#fff3c4',1);line(c,x+u*.74,y-u*.05,x+u*.74,y+u*.42,'#fff3c4',1);line(c,x+u*.86,y,x+u*.86,y+u*.38,'#fff3c4',1)},
 zephyr(c,x,y,u){ell(c,x-u*.36,y+u*.4,u*.4,u*.32,'#bfe9ff');ell(c,x+u*.36,y+u*.4,u*.4,u*.32,'#bfe9ff');ell(c,x,y+u*.05,u*.6,u*.58,'#e6f8ff');eyes(c,x,y+u*.1,u);
  c.strokeStyle='#7fd6ff';c.lineWidth=Math.max(1.5,u*.08);c.beginPath();c.arc(x,y+u*.05,u*.82,-.4*Math.PI,.1*Math.PI);c.stroke();c.beginPath();c.arc(x,y+u*.05,u*.82,.6*Math.PI,1.1*Math.PI);c.stroke()},
 marina(c,x,y,u){ell(c,x,y,u*.62,u*.64,'#18a7a0');body(c,x,y,u,'#2fc6c0');head(c,x,y,u,'#ffe0cf');
  [-1,0,1].forEach(k=>poly(c,[[x+k*u*.2-u*.1,y-u*.52],[x+k*u*.2,y-u*.82],[x+k*u*.2+u*.1,y-u*.52]],R.chaos?'#ff8a7a':'#f0c060'));eyes(c,x,y,u);
  c.strokeStyle='#bff7ff';c.lineWidth=Math.max(1.2,u*.07);c.beginPath();c.arc(x+u*.78,y+u*.15,u*.24,0,TAU);c.stroke();ell(c,x+u*.72,y+u*.08,u*.06,u*.06,'#fff')},
 mochi(c,x,y,u){c.strokeStyle='#e6d2ab';c.lineWidth=Math.max(2,u*.14);c.lineCap='round';c.beginPath();c.moveTo(x+u*.4,y+u*.7);c.quadraticCurveTo(x+u*.95,y+u*.6,x+u*.8,y+u*.1);c.stroke();
  ell(c,x,y+u*.5,u*.48,u*.4,'#f3e3c3');poly(c,[[x-u*.46,y-u*.3],[x-u*.32,y-u*.86],[x-u*.08,y-u*.5]],'#f3e3c3');poly(c,[[x+u*.46,y-u*.3],[x+u*.32,y-u*.86],[x+u*.08,y-u*.5]],'#f3e3c3');
  const ie=R.chaos?'#ffb3c6':'#e4cfae';poly(c,[[x-u*.38,y-u*.38],[x-u*.31,y-u*.7],[x-u*.16,y-u*.48]],ie);poly(c,[[x+u*.38,y-u*.38],[x+u*.31,y-u*.7],[x+u*.16,y-u*.48]],ie);
  head(c,x,y,u,'#f8ead0');eyes(c,x,y,u,'#2a6b4a');poly(c,[[x-u*.06,y+u*.02],[x+u*.06,y+u*.02],[x,y+u*.08]],'#e58a9c');
  ell(c,x,y+u*.28,u*.44,u*.09,R.chaos?'#e0103a':'#6b7fd7');poly(c,[[x+u*.1,y+u*.3],[x+u*.28,y+u*.62],[x+u*.36,y+u*.3]],R.chaos?'#c40e33':'#4b5fb5')},
 cog(c,x,y,u){c.fillStyle='#b8862f';for(let i=0;i<8;i++){c.save();c.translate(x+u*.42,y+u*.2);c.rotate(i*TAU/8);c.fillRect(-u*.07,-u*.46,u*.14,u*.16);c.restore()}ell(c,x+u*.42,y+u*.2,u*.34,u*.34,'#b8862f');ell(c,x+u*.42,y+u*.2,u*.12,u*.12,'#6d4f17');
  body(c,x,y,u,'#6b7a3a');head(c,x,y,u,'#f2c9a0');ell(c,x,y-u*.55,u*.26,u*.12,'#f4f4f4');
  c.lineWidth=Math.max(1.5,u*.08);c.strokeStyle='#d9a441';c.fillStyle='rgba(159,232,255,.75)';[-1,1].forEach(k=>{c.beginPath();c.arc(x+k*u*.2,y-u*.12,u*.15,0,TAU);c.fill();c.stroke()});
  ell(c,x-u*.2,y-u*.12,u*.05,u*.05,'#1a1420');ell(c,x+u*.2,y-u*.12,u*.05,u*.05,'#1a1420')},
 starling(c,x,y,u){ell(c,x,y-u*.08,u*.62,u*.6,'#26306b');body(c,x,y,u,'#26306b');ell(c,x,y-u*.04,u*.4,u*.36,'#ffe6d0');eyes(c,x,y+u*.04,u);star5(c,x,y-u*.95,u*.3,'#ffe27a')},
 umbra(c,x,y,u){poly(c,[[x,y-u*1.08],[x-u*.64,y+u*.25],[x+u*.64,y+u*.25]],'#3b2266');body(c,x,y,u,'#2a1748');ell(c,x,y-u*.08,u*.36,u*.3,'#140a24');
  ell(c,x-u*.14,y-u*.1,u*.06,u*.05,'#c49bff');ell(c,x+u*.14,y-u*.1,u*.06,u*.05,'#c49bff');
  c.strokeStyle='#9b8ab8';c.lineWidth=Math.max(1.2,u*.06);for(let i=0;i<4;i++){c.beginPath();c.ellipse(x-u*.45+i*u*.3,y+u*.35+i*u*.08,u*.1,u*.07,.5,0,TAU);c.stroke()}},
 turret(c,x,y,u){c.fillStyle='#4a4f5c';c.fillRect(x-u*.45,y+u*.2,u*.9,u*.55);ell(c,x,y+u*.1,u*.4,u*.34,'#7d8492');line(c,x,y+u*.05,x,y-u*.6,'#5c6270',Math.max(2,u*.18));ell(c,x,y+u*.1,u*.1,u*.1,'#5ee6eb')}
};
/* cinematic champions: fan-drawn chibi tokens with each one's signature details */
const CHAMP={
 yuumi(c,x,y,u){poly(c,[[x-u*.75,y+u*.55],[x+u*.75,y+u*.55],[x+u*.62,y+u*.98],[x-u*.62,y+u*.98]],'#2f5fd0');
  poly(c,[[x-u*.66,y+u*.5],[x,y+u*.62],[x,y+u*.86],[x-u*.6,y+u*.8]],'#fff7e6');poly(c,[[x+u*.66,y+u*.5],[x,y+u*.62],[x,y+u*.86],[x+u*.6,y+u*.8]],'#fff7e6');line(c,x,y+u*.6,x,y+u*.95,'#e8c25a',2);
  c.strokeStyle='#fdf3e3';c.lineWidth=Math.max(2,u*.12);c.lineCap='round';c.beginPath();c.moveTo(x+u*.3,y+u*.42);c.quadraticCurveTo(x+u*.85,y+u*.2,x+u*.65,y-u*.2);c.stroke();
  ell(c,x,y+u*.25,u*.4,u*.3,'#fdf3e3');poly(c,[[x-u*.42,y-u*.38],[x-u*.3,y-u*.86],[x-u*.08,y-u*.52]],'#fdf3e3');poly(c,[[x+u*.42,y-u*.38],[x+u*.3,y-u*.86],[x+u*.08,y-u*.52]],'#fdf3e3');
  poly(c,[[x-u*.35,y-u*.44],[x-u*.29,y-u*.72],[x-u*.16,y-u*.5]],'#ffb3c6');poly(c,[[x+u*.35,y-u*.44],[x+u*.29,y-u*.72],[x+u*.16,y-u*.5]],'#ffb3c6');
  ell(c,x,y-u*.18,u*.45,u*.4,'#fffaf0');eyes(c,x,y-u*.06,u,'#3b6fe0');poly(c,[[x-u*.05,y-u*.02],[x+u*.05,y-u*.02],[x,y+u*.04]],'#e58a9c');star5(c,x-u*.7,y-u*.4,u*.12,'#9fd0ff')},
 sona(c,x,y,u){ell(c,x-u*.56,y+u*.2,u*.2,u*.6,'#3d7bff');ell(c,x+u*.56,y+u*.2,u*.2,u*.6,'#3d7bff');ell(c,x,y-u*.14,u*.56,u*.52,'#3d7bff');body(c,x,y,u,'#dbe7ff');head(c,x,y,u,'#ffe3d1');ell(c,x,y-u*.46,u*.5,u*.18,'#3d7bff');shut(c,x,y,u);
  ell(c,x+u*.98,y+u*.12,u*.24,u*.48,'#2b3f8f');c.strokeStyle='#e8c25a';c.lineWidth=Math.max(1.5,u*.07);c.beginPath();c.ellipse(x+u*.98,y+u*.12,u*.24,u*.48,0,0,TAU);c.stroke();
  [-1,0,1].forEach(k=>line(c,x+u*.98+k*u*.08,y-u*.18,x+u*.98+k*u*.08,y+u*.42,'#bfe0ff',1))},
 soraka(c,x,y,u){ell(c,x,y,u*.62,u*.66,'#dff7e6');body(c,x,y,u,'#f2f5ff');head(c,x,y,u,'#b9a8f0');poly(c,[[x-u*.08,y-u*.5],[x,y-u*.85],[x+u*.08,y-u*.5]],'#ffd96b');eyes(c,x,y,u,'#2a3a6b');
  line(c,x+u*.72,y+u*.95,x+u*.72,y-u*.5,'#c9a64a',Math.max(2,u*.08));c.strokeStyle='#ffd96b';c.lineWidth=Math.max(2,u*.1);c.beginPath();c.arc(x+u*.72,y-u*.62,u*.2,.75*Math.PI,2.25*Math.PI);c.stroke();star5(c,x+u*.72,y-u*.62,u*.08,'#fff6c9')},
 nami(c,x,y,u){c.fillStyle='#22a6a0';c.beginPath();c.moveTo(x-u*.42,y+u*.3);c.quadraticCurveTo(x-u*.2,y+u*1.0,x+u*.35,y+u*.95);c.lineTo(x+u*.5,y+u*.7);c.quadraticCurveTo(x+u*.3,y+u*.55,x+u*.42,y+u*.3);c.closePath();c.fill();
  poly(c,[[x+u*.32,y+u*.95],[x+u*.7,y+u*.78],[x+u*.6,y+u*1.08]],'#1b8a85');head(c,x,y,u,'#3fb7c4');
  poly(c,[[x-u*.5,y-u*.2],[x-u*.85,y-u*.7],[x-u*.25,y-u*.5]],'#ff6b6b');poly(c,[[x+u*.5,y-u*.2],[x+u*.85,y-u*.7],[x+u*.25,y-u*.5]],'#ff6b6b');poly(c,[[x-u*.2,y-u*.5],[x,y-u*.95],[x+u*.2,y-u*.5]],'#ff6b6b');eyes(c,x,y,u,'#1a1420');
  line(c,x-u*.78,y+u*.8,x-u*.78,y-u*.4,'#e8d6a8',Math.max(2,u*.08));ell(c,x-u*.78,y-u*.5,u*.16,u*.16,'#7fe3ff')},
 janna(c,x,y,u){ell(c,x,y+u*.1,u*.62,u*.75,'#cfe9ff');body(c,x,y,u,'#9fd8ff');head(c,x,y,u,'#ffe6d6');ell(c,x,y-u*.46,u*.48,u*.17,'#cfe9ff');eyes(c,x,y,u,'#3a6fa0');
  line(c,x+u*.75,y+u*.95,x+u*.75,y-u*.35,'#e9eef7',Math.max(2,u*.08));c.strokeStyle='#7fd6ff';c.lineWidth=Math.max(1.5,u*.07);c.beginPath();for(let a=0;a<4*Math.PI;a+=.3){const r=u*.04*a;c.lineTo(x+u*.75+r*Math.cos(a),y-u*.5+r*Math.sin(a))}c.stroke()},
 milio(c,x,y,u){body(c,x,y,u,'#ff9a3d');head(c,x,y,u,'#e8b48c');poly(c,[[x-u*.5,y-u*.25],[x-u*.35,y-u*.75],[x-u*.1,y-u*.5],[x+u*.1,y-u*.8],[x+u*.28,y-u*.5],[x+u*.5,y-u*.62],[x+u*.5,y-u*.25],[x,y-u*.42]],'#5a3a22');eyes(c,x,y,u);
  const fx=x+u*.85,fy=y-u*.45;poly(c,[[fx-u*.15,fy-u*.05],[fx,fy-u*.42],[fx+u*.15,fy-u*.05]],'#ffcf4d');ell(c,fx,fy,u*.22,u*.22,'#ff8a2a');ell(c,fx-u*.07,fy,u*.035,u*.05,'#1a1420');ell(c,fx+u*.07,fy,u*.035,u*.05,'#1a1420')},
 morgana(c,x,y,u){poly(c,[[x-u*.2,y+u*.1],[x-u*1.05,y-u*.65],[x-u*.85,y+u*.35],[x-u*1.0,y+u*.6],[x-u*.3,y+u*.5]],'#3a1f4f');poly(c,[[x+u*.2,y+u*.1],[x+u*1.05,y-u*.65],[x+u*.85,y+u*.35],[x+u*1.0,y+u*.6],[x+u*.3,y+u*.5]],'#3a1f4f');
  ell(c,x,y-u*.05,u*.58,u*.6,'#2b1a3a');body(c,x,y,u,'#5b2f7a');head(c,x,y,u,'#a07cc5');ell(c,x,y-u*.46,u*.5,u*.17,'#2b1a3a');eyes(c,x,y,u,'#ffdf6b');
  c.strokeStyle='#c49bff';c.lineWidth=Math.max(1.5,u*.07);c.setLineDash([u*.12,u*.08]);c.beginPath();c.arc(x,y+u*.55,u*.62,.1*Math.PI,.9*Math.PI);c.stroke();c.setLineDash([])},
 heimerdinger(c,x,y,u){ART.turret(c,x+u*.95,y+u*.35,u*.55);body(c,x,y+u*.12,u*.85,'#4a6fb5');
  poly(c,[[x-u*.8,y-u*.1],[x-u*.7,y-u*.75],[x-u*.35,y-u*.62],[x-u*.2,y-u*1.15],[x+u*.05,y-u*.7],[x+u*.3,y-u*1.1],[x+u*.4,y-u*.62],[x+u*.78,y-u*.7],[x+u*.8,y-u*.1]],'#ffe14d');
  ell(c,x,y-u*.05,u*.4,u*.36,'#f2c48d');eyes(c,x,y+u*.05,u*.85);ell(c,x-u*.12,y+u*.15,u*.16,u*.07,'#fff');ell(c,x+u*.12,y+u*.15,u*.16,u*.07,'#fff');
  line(c,x-u*.65,y+u*.85,x-u*.65,y+u*.2,'#9aa1ad',Math.max(2,u*.09));ell(c,x-u*.65,y+u*.18,u*.12,u*.12,'#9aa1ad')}
};
/* Scpy's team in the cinematic: fan-drawn chibi tokens with each champion's signature details */
const ECHAMP={
 vayne(c,x,y,u){ell(c,x,y-u*.05,u*.56,u*.55,'#2a2333');body(c,x,y,u,'#2d3a4a');head(c,x,y,u,'#f2d6c4');ell(c,x,y-u*.46,u*.5,u*.18,'#2a2333');
  ell(c,x-u*.2,y-u*.1,u*.13,u*.09,'#3b2244');ell(c,x+u*.2,y-u*.1,u*.13,u*.09,'#3b2244');line(c,x-u*.07,y-u*.1,x+u*.07,y-u*.1,'#3b2244',Math.max(1,u*.04));
  line(c,x+u*.45,y+u*.3,x+u*1.0,y+u*.3,'#9aa1ad',Math.max(2,u*.09));c.strokeStyle='#6a5240';c.lineWidth=Math.max(1.5,u*.07);c.beginPath();c.arc(x+u*.9,y+u*.3,u*.28,-.5*Math.PI,.5*Math.PI);c.stroke()},
 thresh(c,x,y,u){poly(c,[[x,y-u*1.0],[x-u*.66,y+u*.95],[x+u*.66,y+u*.95]],'#1d2f2a');ell(c,x,y-u*.1,u*.34,u*.32,'#0f1a17');
  ell(c,x-u*.13,y-u*.12,u*.07,u*.05,'#7dffb0');ell(c,x+u*.13,y-u*.12,u*.07,u*.05,'#7dffb0');
  line(c,x+u*.55,y+u*.1,x+u*.75,y+u*.55,'#55705f',Math.max(1.5,u*.06));c.fillStyle='#2a3a33';c.fillRect(x+u*.6,y+u*.55,u*.3,u*.36);ell(c,x+u*.75,y+u*.73,u*.11,u*.13,'#9dffc8');
  c.strokeStyle='#7f9a8a';c.lineWidth=Math.max(1.2,u*.05);c.setLineDash([u*.1,u*.07]);c.beginPath();c.moveTo(x-u*.5,y+u*.2);c.quadraticCurveTo(x-u*1.0,y+u*.5,x-u*.75,y+u*.95);c.stroke();c.setLineDash([])},
 katarina(c,x,y,u){ell(c,x,y+u*.15,u*.6,u*.78,'#c42b3b');body(c,x,y,u,'#2a2a35');head(c,x,y,u,'#f2d6c4');ell(c,x,y-u*.47,u*.5,u*.17,'#c42b3b');eyes(c,x,y,u,'#2e6b4a');
  line(c,x-u*.26,y-u*.3,x-u*.16,y+u*.05,'#b0605a',Math.max(1,u*.04));
  poly(c,[[x-u*.6,y+u*.35],[x-u*.95,y+u*.05],[x-u*.68,y+u*.5]],'#d7dbe2');poly(c,[[x+u*.6,y+u*.35],[x+u*.95,y+u*.05],[x+u*.68,y+u*.5]],'#d7dbe2')},
 yunara(c,x,y,u){ell(c,x,y+u*.05,u*.6,u*.68,'#eef0f6');body(c,x,y,u,'#e6dcf2');head(c,x,y,u,'#ffe6d8');ell(c,x,y-u*.46,u*.48,u*.16,'#eef0f6');eyes(c,x,y,u,'#6a4fa0');
  star5(c,x-u*.36,y-u*.48,u*.1,'#f5a8c8');star5(c,x+u*.36,y-u*.48,u*.1,'#f5a8c8');
  c.strokeStyle='#e8c25a';c.lineWidth=Math.max(1.5,u*.08);c.beginPath();c.arc(x+u*.85,y+u*.15,u*.32,0,TAU);c.stroke();c.strokeStyle='#8fe6ff';c.lineWidth=Math.max(1,u*.04);c.beginPath();c.arc(x+u*.85,y+u*.15,u*.2,0,TAU);c.stroke()},
 kaisa(c,x,y,u){ell(c,x,y+u*.1,u*.56,u*.72,'#1f1a2e');poly(c,[[x-u*.4,y+u*.2],[x-u*.95,y-u*.55],[x-u*.6,y+u*.35]],'#4a2f8a');poly(c,[[x+u*.4,y+u*.2],[x+u*.95,y-u*.55],[x+u*.6,y+u*.35]],'#4a2f8a');
  ell(c,x-u*.92,y-u*.5,u*.06,u*.06,'#d17bff');ell(c,x+u*.92,y-u*.5,u*.06,u*.06,'#d17bff');
  body(c,x,y,u,'#2e1f5e');head(c,x,y,u,'#e8c3a8');ell(c,x,y-u*.47,u*.5,u*.17,'#1f1a2e');eyes(c,x,y,u,'#7b4fd0');
  line(c,x-u*.3,y+u*.4,x+u*.3,y+u*.75,'#d17bff',Math.max(1.2,u*.05));line(c,x+u*.3,y+u*.4,x-u*.3,y+u*.75,'#d17bff',Math.max(1.2,u*.05))},
 samira(c,x,y,u){ell(c,x+u*.15,y-u*.62,u*.2,u*.28,'#2a1d1a');c.strokeStyle='#2a1d1a';c.lineWidth=Math.max(3,u*.16);c.lineCap='round';c.beginPath();c.moveTo(x+u*.25,y-u*.75);c.quadraticCurveTo(x+u*.75,y-u*.6,x+u*.6,y+u*.1);c.stroke();
  body(c,x,y,u,'#7a3a2a');head(c,x,y,u,'#c98f6a');ell(c,x,y-u*.47,u*.48,u*.16,'#2a1d1a');eyes(c,x,y,u,'#3a2416');
  line(c,x-u*.95,y-u*.2,x-u*.45,y+u*.6,'#d7dbe2',Math.max(2,u*.08));c.fillStyle='#5c6270';c.fillRect(x+u*.55,y+u*.3,u*.32,u*.12);c.fillRect(x+u*.55,y+u*.3,u*.1,u*.24)},
 seraphine(c,x,y,u){ell(c,x-u*.5,y+u*.05,u*.26,u*.42,'#ff9ccf');ell(c,x+u*.5,y+u*.05,u*.26,u*.42,'#ff9ccf');ell(c,x-u*.55,y+u*.38,u*.16,u*.14,'#9fd8ff');ell(c,x+u*.55,y+u*.38,u*.16,u*.14,'#9fd8ff');
  ell(c,x,y-u*.15,u*.56,u*.52,'#ff9ccf');body(c,x,y,u,'#cfe3ff');head(c,x,y,u,'#ffe3d6');ell(c,x,y-u*.47,u*.5,u*.17,'#ff9ccf');eyes(c,x,y,u,'#4a7fc0');
  c.strokeStyle='#9fd8ff';c.lineWidth=Math.max(1.5,u*.07);[.3,.5].forEach(r=>{c.beginPath();c.arc(x+u*.7,y-u*.1,u*r,-.35*Math.PI,.35*Math.PI);c.stroke()})}
};

/* ======================================================================
   1. CINEMATIC
   ====================================================================== */
/* canvas palettes: cozy by default (no reds), the dark crimson set only in chaos mode */
const PAL={
 cozy:{bg0:'#f8f0e3',bg1:'#efe3d0',mine:'#3f8f86',riv:'#6b7fd7',mineF:'rgba(63,143,134,.10)',mineS:'rgba(63,143,134,.42)',mineT:'rgba(63,143,134,.22)',rivF:'rgba(107,127,215,.10)',rivS:'rgba(107,127,215,.42)',ink:'#3a2e28',dim:'#74655a',track:'#e2d5c2',meBar:'#2f8f5b',rivBar:'#6b7fd7',shadow:'rgba(90,64,40,.2)',plate:'rgba(250,244,234,.88)',sub:'#6b5d54',card:'#fffaf2',cardLine:'#e3d5c0',gold:'#a8700f',num:'#3a2e28',abil:'#7a5fc8',heal:'#2f8f5b',healRGB:'47,143,91',shield:'#5f8fd0',benchF:'rgba(58,46,40,.04)',benchS:'rgba(58,46,40,.16)',benchHi:'rgba(63,143,134,.5)',visor:'#7fc8e8'},
 chaos:{bg0:'#160d24',bg1:'#07060b',mine:'#5ee6eb',riv:'#ff2e5f',mineF:'rgba(94,230,235,.06)',mineS:'rgba(94,230,235,.28)',mineT:'rgba(94,230,235,.13)',rivF:'rgba(255,46,95,.06)',rivS:'rgba(255,46,95,.28)',ink:'#ece9f2',dim:'#a39db0',track:'#0a0810',meBar:'#7dffa8',rivBar:'#ff4d6d',shadow:'rgba(0,0,0,.4)',plate:'rgba(8,6,12,.72)',sub:'#cfc9db',card:'#15111f',cardLine:'#3a3347',gold:'#f0a73a',num:'#ffffff',abil:'#ff9fd0',heal:'#7dffa8',healRGB:'125,255,168',shield:'#cfeaff',benchF:'rgba(255,255,255,.04)',benchS:'rgba(255,255,255,.12)',benchHi:'rgba(94,230,235,.35)',visor:'#ff4d6d'}
};
const P=()=>R.chaos?PAL.chaos:PAL.cozy;
const CV=$('cine'),CX=CV.getContext('2d');
const C={W:0,H:0,t:0,run:false,last:0,fired:new Set(),done:false};
const CROSTER=[['yuumi','Yuumi'],['sona','Sona'],['soraka','Soraka'],['nami','Nami'],['janna','Janna'],['milio','Milio'],['morgana','Morgana'],['heimerdinger','Heimerdinger']];
const CSPOT={morgana:[2,1],heimerdinger:[2,2],nami:[2,3],soraka:[3,0],sona:[3,1],janna:[3,2],milio:[3,3],yuumi:[3,4]};
/* Scpy's board: [key, name, hex]; EDIE = when each one falls (Thresh holds out longest) */
const EROSTER=[['vayne','Vayne',[1,0]],['katarina','Katarina',[1,1]],['thresh','Thresh',[1,2]],['samira','Samira',[1,3]],['kaisa',"Kai'Sa",[1,4]],['yunara','Yunara',[0,1]],['seraphine','Seraphine',[0,3]]];
const EDIE=[17.0,18.3,24.9,19.6,21.0,22.3,23.6];
const CEND=40;
function cSize(){const r=CV.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);C.W=r.width;C.H=r.height;CV.width=Math.max(1,C.W*d);CV.height=Math.max(1,C.H*d);CX.setTransform(d,0,0,d,0,0);cDraw()}
const roC=new ResizeObserver(cSize);roC.observe(CV);
function cGeo(){
 const W=C.W,H=C.H,port=H>W*.9;
 /* vertical budget: top strip + board (7s) + gap + shop cards (~2.4s) must fit H;
    board is 5.5*sqrt3*s wide, so s <= W/10.2 keeps it inside on phones */
 const top=H*.12,s=Math.min(W/(port?10.2:12.5),(H-top)/10.6);
 const bw=5.5*SQ3*s,x0=(W-bw)/2+SQ3*s/2;
 const cell=(r,c)=>[x0+c*SQ3*s+(r&1?SQ3*s/2:0),top+s+r*1.5*s+(r>=2?s*.5:0)];
 const cw=Math.min(W/5.6,s*1.9),shopY=top+7*s+s*.5+cw*.62;
 return{W,H,s,cell,top,shopY,cw,port};
}
function cCard(g,i){return[g.W/2+(i-2)*g.cw*1.08,g.shopY,g.cw]}
function cDraw(){
 const c=CX,{W,H}=C,t=C.t;if(!W)return;
 const g=cGeo(),s=g.s,u=s*.62,p0=P();
 const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,p0.bg0);bg.addColorStop(1,p0.bg1);c.fillStyle=bg;c.fillRect(0,0,W,H);
 for(let r=0;r<4;r++)for(let k=0;k<5;k++){const[x,y]=g.cell(r,k);hexP(c,x,y,s*.94);c.fillStyle=r<2?p0.rivF:p0.mineF;c.fill();c.strokeStyle=r<2?p0.rivS:p0.mineS;c.lineWidth=1;c.stroke()}
 /* Scpy tactician + health */
 const fin=t>=26,boom=t>=31;
 const pX=W/2,pY=g.top*.55;
 const php=t<17?100:t<26?100-(t-17)/9*35:t<30.4?65:0;
 if(!boom||t<31.6)drawPlayer(c,pX,pY,s*.55,t>30.2&&t<31.4);
 c.fillStyle=p0.track;c.fillRect(pX+s*.7,pY-s*.15,s*2.2,s*.3);c.fillStyle=p0.rivBar;c.fillRect(pX+s*.7,pY-s*.15,s*2.2*php/100,s*.3);
 c.font=`600 ${Math.max(13,s*.36)}px Inter,sans-serif`;c.fillStyle=p0.ink;c.textAlign='left';c.textBaseline='middle';c.fillText('Scpy',pX+s*.7,pY-s*.48);
 /* Scpy's champions */
 const epos={};
 EROSTER.forEach(([k,,hex],i)=>{const[x,y]=g.cell(...hex),inT=ease((t-12)/1.2);if(inT<=0)return;const dead=t>=EDIE[i];if(dead&&t>EDIE[i]+.5)return;
  const yy=y-(1-inT)*s,bob=t>14&&!dead?Math.sin(t*6+x)*u*.06:0;epos[k]=[x,yy];
  c.save();c.globalAlpha=dead?1-(t-EDIE[i])/.5:inT;shadow(c,x,yy,u,1);ECHAMP[k](c,x,yy+bob,u);
  if(t>14&&!dead){const f=1-clamp((t-14)/(EDIE[i]-14),0,1);c.fillStyle=p0.track;c.fillRect(x-u*.7,yy-u*1.3,u*1.4,u*.16);c.fillStyle=p0.rivBar;c.fillRect(x-u*.7,yy-u*1.3,u*1.4*f,u*.16)}
  c.restore()});
 if(t>12.6&&t<14&&SQ3*s>=84){c.font=`600 ${Math.max(13,s*.3)}px Inter,sans-serif`;c.textAlign='center';c.fillStyle=p0.ink;EROSTER.forEach(([k,n])=>{if(epos[k])c.fillText(n,epos[k][0],epos[k][1]-u*1.15)})}
 /* shop cards + flying champions */
 const rolls=[{t:3.6,ch:[0,1,2,3,4]},{t:9.4,ch:[5,6,7,-1,-1]}];
 rolls.forEach((ro,ri)=>{if(t<ro.t||t>ro.t+(ri?4:5.6))return;
  ro.ch.forEach((ci,i)=>{const[cx,cy,cw]=cCard(g,i),fl=clamp((t-ro.t-i*.12)/.35,0,1),flyT=ro.t+1.1+i*.75;
   if(ci>=0&&t>flyT)return;
   c.save();c.translate(cx,cy);c.scale(Math.max(.05,fl),1);
   c.fillStyle=p0.card;c.strokeStyle=ci<0?p0.cardLine:['#9a96a8','#2fa572','#4a8fe8'][i%3];c.lineWidth=2;c.beginPath();c.roundRect(-cw/2,-cw*.62,cw,cw*1.24,10);c.fill();c.stroke();
   if(ci>=0){CHAMP[CROSTER[ci][0]](c,0,-cw*.12,cw*.27);c.fillStyle=p0.ink;c.font=`600 ${Math.max(11,cw*.15)}px Inter,sans-serif`;c.textAlign='center';c.fillText(CROSTER[ci][1],0,cw*.45)}
   else{c.fillStyle=p0.cardLine;c.font=`700 ${cw*.3}px Inter,sans-serif`;c.textAlign='center';c.fillText('×',0,0)}
   c.restore()});
 });
 const landT={};
 rolls.forEach(ro=>ro.ch.forEach((ci,i)=>{if(ci>=0)landT[CROSTER[ci][0]]={from:i,t:ro.t+1.1+i*.75}}));
 /* Rosie's champions on the board */
 const pos={};
 CROSTER.forEach(([k])=>{const L=landT[k];if(t<L.t)return;const[hx,hy]=g.cell(...CSPOT[k]),[cx,cy]=cCard(g,L.from),p=ease((t-L.t)/.6);
  let x=cx+(hx-cx)*p,y=cy+(hy-cy)*p-Math.sin(p*Math.PI)*s*1.6;pos[k]=[x,y]});
 /* Yuumi hops onto Heimerdinger at 15s */
 if(pos.yuumi&&pos.heimerdinger&&t>15){const p=ease((t-15)/.6),[a,b]=g.cell(...CSPOT.yuumi),[hx,hy]=pos.heimerdinger;pos.yuumi=[a+(hx+u*.35-a)*p,b+(hy-u*1.05-b)*p-Math.sin(p*Math.PI)*s*1.2];pos.yuumiSmall=p}
 const fightOn=t>14&&t<26;
 CROSTER.forEach(([k])=>{if(!pos[k]||k==='yuumi')return;const[x,y]=pos[k];const bob=fightOn?Math.sin(t*6+x)*u*.06:0;shadow(c,x,y,u,0);CHAMP[k](c,x,y+bob,u)});
 if(t>16){const[x,y]=g.cell(2,4),p=ease((t-16)/.4);c.save();c.globalAlpha=p;shadow(c,x,y,u*.7,0);ART.turret(c,x,y,u*.7);c.restore()}
 if(pos.yuumi){const[x,y]=pos.yuumi,sm=1-(pos.yuumiSmall||0)*.35;if(!pos.yuumiSmall)shadow(c,x,y,u,0);CHAMP.yuumi(c,x,y,u*sm)}
 /* labels while placing */
 if(t>4.6&&t<12.4&&SQ3*s>=84){c.font=`600 ${Math.max(13,s*.32)}px Inter,sans-serif`;c.textAlign='center';c.fillStyle=p0.ink;CROSTER.forEach(([k,n])=>{if(!pos[k]||t<landT[k].t+.6)return;const[x,y]=pos[k];c.fillText(n,x,y+u*1.45)})}
 /* fight: both teams trade shots, Rosie's healers pulse */
 if(fightOn){
  const shooters=['morgana','heimerdinger','nami','sona','janna','milio','soraka','turret'];
  const SCOL={morgana:'#c49bff',heimerdinger:'#e8b820',nami:'#4fc7d8',sona:'#6f95f0',janna:'#8fc8f0',milio:'#ff9a3d',soraka:'#e8c25a',turret:'#3fb8b0'};
  for(let sl=Math.floor((t-14)/.45)-1;sl<=Math.floor((t-14)/.45);sl++){if(sl<0)continue;
   shooters.forEach((k,j)=>{const t0=14+sl*.45+j*.05,p=(t-t0)/.4;if(p<0||p>1||(k==='turret'&&t0<16.4))return;
    const live=EROSTER.map((_,i)=>i).filter(i=>t0<EDIE[i]);if(!live.length)return;const ti=live[Math.floor(hash(sl,j)*live.length)];
    const from=k==='turret'?g.cell(2,4):pos[k];if(!from)return;const to=g.cell(...EROSTER[ti][2]);
    ell(c,from[0]+(to[0]-from[0])*p,from[1]+(to[1]-from[1])*p-u*.3,u*.14,u*.14,SCOL[k])});
   /* Scpy's team fires back */
   EROSTER.forEach(([k,,hex],i)=>{const t0=14.2+sl*.45+i*.06,p=(t-t0)/.45;if(p<0||p>1||t0>=EDIE[i])return;
    const tk=['morgana','heimerdinger','nami','sona','janna','milio','soraka'][Math.floor(hash(sl,i+9)*7)];const to=pos[tk];if(!to)return;const from=g.cell(...hex);
    ell(c,from[0]+(to[0]-from[0])*p,from[1]+(to[1]-from[1])*p-u*.3,u*.12,u*.12,{vayne:'#8a7fb0',katarina:'#d7dbe2',thresh:'#7dffb0',samira:'#e0a060',kaisa:'#d17bff',yunara:'#8fe6ff',seraphine:'#9fd8ff'}[k])})}
  for(let k=0;k<8;k++){const pt=14.6+k*1.4,p=(t-pt)/.8;if(p<0||p>1)continue;const tg=['morgana','heimerdinger','nami','sona'][k%4];if(!pos[tg])continue;const[x,y]=pos[tg];
   c.strokeStyle=`rgba(${p0.healRGB},${1-p})`;c.lineWidth=3;c.beginPath();c.arc(x,y,u*(.6+p*.8),0,TAU);c.stroke();c.fillStyle=`rgba(${p0.healRGB},${1-p})`;c.font=`700 ${Math.max(13,s*.34)}px Inter,sans-serif`;c.textAlign='center';c.fillText('+'+(120+k*15),x,y-u*1.2-p*u)}
 }
 /* gold + trait banners */
 if(t>3.4&&t<14){const gold=Math.max(0,30-Object.values(landT).filter(L=>t>L.t).length*3-(t>9.4?2:0));
  c.font=`700 ${Math.max(14,s*.38)}px "JetBrains Mono",monospace`;c.textAlign='left';c.fillStyle=p0.gold;c.fillText('Gold '+gold,s*.4,g.shopY-s*1.6);
  const tr=[['Healers',['soraka','sona','janna','milio']],['Yuumi rides',['yuumi']],['Big brains',['heimerdinger','nami','morgana']]];
  /* trait banners only where they fit beside the board */
  if((W-5.5*SQ3*s)/2>=s*4.1)tr.forEach(([n,ks],i)=>{const cnt=ks.filter(k=>landT[k]&&t>landT[k].t+.6).length;if(!cnt)return;const y=g.top+s*.6+i*s*.75;
   c.fillStyle=p0.card;c.strokeStyle=cnt===ks.length?p0.gold:p0.cardLine;c.lineWidth=1.5;c.beginPath();c.roundRect(s*.3,y-s*.3,s*3.6,s*.6,8);c.fill();c.stroke();
   c.fillStyle=cnt===ks.length?p0.gold:p0.ink;c.font=`600 ${Math.max(12,s*.28)}px Inter,sans-serif`;c.fillText(`${cnt}/${ks.length} ${n}`,s*.5,y)})}
 /* Rosie tactician / finisher (the finisher is always chaos-red: it is the chaos magic moment) */
 const rx0=s*1.2,ry0=H-s*1.1;
 if(!fin){drawRosie(c,rx0,ry0+(t>4&&t<12?-Math.abs(Math.sin(t*2.6))*s*.25:0),s*.55,R.chaos)}
 else{
  const k=ease((t-26.6)/1.8),cx=W/2,cy=H*.58;
  c.fillStyle=`rgba(80,0,20,${Math.min(.55,(t-26)*.4)})`;c.fillRect(0,0,W,H);
  const rx=rx0+(cx-rx0)*k,ry=ry0+(cy-ry0)*k-Math.sin(t*2)*s*.1,ru=s*(.55+k*1.1);
  if(t>27){c.save();c.translate(rx,ry);for(let i=0;i<3;i++){c.rotate(t*(i%2?-1:1)*.8+i);c.strokeStyle=`rgba(255,46,95,${.7-i*.18})`;c.lineWidth=2.5;hexP(c,0,0,ru*(1.6+i*.5));c.stroke()}c.restore()}
  if(t>28.5&&t<30.2){for(let i=0;i<14;i++){const a=i/14*TAU+t,d=ru*2.6*(1-((t*1.6+i*.07)%1));ell(c,rx+Math.cos(a)*d,ry+Math.sin(a)*d,s*.08,s*.08,'#ff8fb0')}}
  if(t>30.2&&t<31.4){c.globalCompositeOperation='lighter';[14,8,3].forEach((w,i)=>line(c,rx,ry-ru*.3,pX,pY,['rgba(255,46,95,.25)','rgba(255,46,95,.6)','#ffd0dc'][i],w*(s/30)));c.globalCompositeOperation='source-over'}
  if(t>31){const p=(t-31)/1.6;if(p<1)for(let i=0;i<22;i++){const a=hash(i,3)*TAU,d=p*s*(2+hash(i,5)*3);c.save();c.globalAlpha=1-p;c.strokeStyle=i%3?'#ff2e5f':'#ffb3c6';c.lineWidth=2;hexP(c,pX+Math.cos(a)*d,pY+Math.sin(a)*d,s*.18);c.stroke();c.restore()}}
  drawRosie(c,rx,ry,ru,true);
  if(t>=31){const[ey,es]=ezBand(s,pY+s*.55,cy,ru);drawEZ(c,W/2,ey,es,t-31)}
  if(t>31.6&&t<35){c.fillStyle='#ffd0dc';c.textAlign='center';c.font=`700 ${Math.max(16,s*.5)}px "Chakra Petch",sans-serif`;const w=c.measureText('Scpy has been rewritten.').width;if(w>W*.9)c.font=`700 ${Math.max(16,s*.5)*W*.9/w}px "Chakra Petch",sans-serif`;c.fillText('Scpy has been rewritten.',W/2,pY+s*.2)}
 }
 /* titles: sized to fit the width, on a plate so they read over the board */
 const tp=fin?PAL.chaos:p0,tf=fin||R.chaos?'"Chakra Petch",sans-serif':'"Fredoka","Inter",sans-serif';
 const fit=(txt,size,weight,fam)=>{c.font=`${weight} ${size}px ${fam}`;const w=c.measureText(txt).width,mx=W*.9;if(w>mx){size=size*mx/w;c.font=`${weight} ${size}px ${fam}`}return size};
 const title=(txt,sub,a)=>{c.save();c.globalAlpha=a;c.textAlign='center';c.textBaseline='middle';
  const ts=fit(txt,Math.max(22,s*.85),700,tf);let ss=0;
  if(sub){c.save();ss=fit(sub,Math.max(14,s*.36),600,'Inter,sans-serif');c.restore()}
  const ph=ts*1.5+(sub?ss*1.9:0);c.fillStyle=tp.plate;c.fillRect(0,H*.42-ts*.85,W,ph);
  c.fillStyle=tp.ink;fit(txt,Math.max(22,s*.85),700,tf);c.fillText(txt,W/2,H*.42);
  if(sub){c.fillStyle=tp.sub;fit(sub,Math.max(14,s*.36),600,'Inter,sans-serif');c.fillText(sub,W/2,H*.42+ts*.6+ss*.8)}c.restore()};
 if(t<3.4)title("Rosie's Tactics Dream","Moxcy's birthday lobby · 1 tactician queued",Math.min(1,t/.6,(3.4-t)/.5));
 if(t>12.4&&t<14.2)title('Round 1: vs Scpy','FIGHT!',Math.min(1,(t-12.4)/.3,(14.2-t)/.3));
 if(t>35){const a=Math.min(1,(t-35)/.6);title('VICTORY',`Happy birthday, ${(document.getElementById('toName')||{}).textContent||'Moxcy'}!`,a)}
}
/* timed sound + effect cues */
const CUES=[[.1,()=>page('PICK')],[3.6,()=>snd('roll')],[9.4,()=>snd('roll')],[13.3,()=>page('SPARK')],[26.2,()=>{if(!(R.sfxOn&&R.ac()&&R.playClip()))R.sfx(R.S.CHAOS,'chaos',true)}],[30.2,()=>page('RIDE')],[31,()=>{page('HIT');page('POP')}],[35,()=>{snd('win');R.confetti()}]];
[0,1,2,3,4].forEach(i=>{CUES.push([3.6+1.1+i*.75,()=>snd('buy')]);CUES.push([3.6+1.7+i*.75,()=>page('FISH')])});
[0,1,2].forEach(i=>{CUES.push([9.4+1.1+i*.75,()=>snd('buy')]);CUES.push([9.4+1.7+i*.75,()=>page('FISH')])});
EDIE.forEach(d=>CUES.push([d,()=>snd('death')]));
for(let k=0;k<8;k++)CUES.push([14.6+k*1.4,()=>snd('heal')]);
[15,16].forEach(d=>CUES.push([d,()=>snd('cast')]));
function cLoop(now){
 if(!C.run)return;
 const dt=Math.min(.05,(now-C.last)/1000);C.last=now;C.t+=dt;
 for(let i=0;i<CUES.length;i++){if(!C.fired.has(i)&&C.t>=CUES[i][0]){C.fired.add(i);try{CUES[i][1]()}catch(e){}}}
 cDraw();
 if(C.t>=CEND){C.run=false;$('cineT').textContent='GG!';$('cineP').textContent='That was the dream. Now it is his turn.';$('cinePlay').textContent='Watch again';$('cineOv').hidden=false;return}
 requestAnimationFrame(cLoop);
}
function cPlay(from=0){C.t=from;C.fired=new Set(CUES.map((q,i)=>q[0]<from?i:-1).filter(i=>i>=0));$('cineOv').hidden=true;if(!C.run){C.run=true;C.last=performance.now();requestAnimationFrame(cLoop)}}
$('cinePlay').addEventListener('click',()=>cPlay(0));
$('cineReplay').addEventListener('click',()=>cPlay(0));
$('cineSkip').addEventListener('click',()=>cPlay(25.8));
$('cineGo').addEventListener('click',()=>setTab('play'));
C.t=13.9;

/* tabs */
function setTab(which){
 const play=which==='play';
 $('tabCine').setAttribute('aria-selected',!play);$('tabPlay').setAttribute('aria-selected',play);
 $('cinePanel').hidden=play;$('playPanel').hidden=!play;
 if(play){C.run=false;$('cineOv').hidden=false;bSize();$('tactics').scrollIntoView({behavior:R.RM?'auto':'smooth',block:'start'})}
}
$('tabCine').addEventListener('click',()=>setTab('cine'));
$('tabPlay').addEventListener('click',()=>setTab('play'));

/* ======================================================================
   2. AUTO-BATTLER (original roster)
   ====================================================================== */
const UNITS={
 ember:{n:'Ember',c:1,tr:['Mender','Tempest'],hp:560,ad:42,as:.72,rg:2,mana:60,col:'#ffb04d',ab:'Spark Bloom',d:'heals allies within 2 hexes and singes the nearest enemy'},
 lyra:{n:'Lyra',c:1,tr:['Melody','Mender'],hp:500,ad:36,as:.75,rg:3,mana:70,col:'#ff9fd0',ab:'Soft Chord',d:'heals the weakest ally and speeds up the whole team for 3s'},
 zephyr:{n:'Zephyr',c:1,tr:['Tempest','Mender'],hp:540,ad:38,as:.7,rg:3,mana:70,col:'#bfeaff',ab:'Tailwind',d:'shields the weakest ally and blows the nearest enemy back'},
 marina:{n:'Marina',c:2,tr:['Arcanist','Melody'],hp:620,ad:46,as:.72,rg:3,mana:80,col:'#7fe3ff',ab:'Bubble Pop',d:'traps an enemy in a bubble for damage and a 1.5s stun'},
 mochi:{n:'Mochi',c:2,tr:['Melody','Mystic'],hp:500,ad:36,as:.8,rg:2,mana:60,col:'#ffe8c2',ab:'Hitch a Ride',d:'rides the strongest ally, untargetable, then heals and boosts them'},
 cog:{n:'Professor Cog',sn:'Cog',c:2,tr:['Arcanist','Tempest'],hp:680,ad:52,as:.65,rg:3,mana:90,col:'#ffd166',ab:'Pocket Turret',d:'builds a turret next to him (up to 2), then zaps'},
 starling:{n:'Starling',c:3,tr:['Mender','Mystic'],hp:740,ad:48,as:.7,rg:4,mana:100,col:'#fff2a8',ab:'Starfall Wish',d:'heals every ally on the board'},
 umbra:{n:'Umbra',c:3,tr:['Arcanist','Mystic'],hp:880,ad:62,as:.7,rg:2,mana:90,col:'#c49bff',ab:'Night Chains',d:'chains an enemy (damage + stun) and shields the weakest ally'}
};
const KEYS=Object.keys(UNITS);
const TRAITS={
 Mender:{bp:[2,4],v:[.35,.8],d:v=>`heals and shields +${v*100}%`},
 Arcanist:{bp:[2,3],v:[.25,.6],d:v=>`abilities deal +${v*100}% damage`},
 Melody:{bp:[2,3],v:[.2,.45],d:v=>`team attack speed +${v*100}%`},
 Tempest:{bp:[2,3],v:[120,260],d:v=>`team starts each fight with a ${v} shield`},
 Mystic:{bp:[2,3],v:[.3,.6],d:v=>`team mana gain +${v*100}%`}
};
const STARM=[1,1.8,3.2];
const ODDS={2:[100,0,0],3:[75,25,0],4:[55,35,10],5:[40,40,20],6:[25,40,35],7:[15,40,45]};
const XPN={2:2,3:6,4:10,5:16,6:24};
const POOL={1:12,2:10,3:8};
const COLS=5,ROWS=4,BENCH=6,MAXLVL=7;
const RIVAL_HP=60;
const BV=$('bf'),BX=BV.getContext('2d');
const B={phase:'idle',hp:100,rhp:RIVAL_HP,gold:0,lvl:2,xp:0,round:0,streak:0,bench:Array(BENCH).fill(null),board:new Map(),shop:[],pool:{},rival:[],sel:null,uid:0,F:null,fin:null,W:0,H:0,s:30,last:0,anim:false,lastWon:false};
const key=(r,c)=>r+','+c;

/* ---------- layout ---------- */
function bSize(){
 const W=BV.getBoundingClientRect().width;if(!W)return;
 const s=Math.min((W-24)/(5.5*SQ3),44);
 B.W=W;B.s=s;
 B.top=s*1.6;B.gap=s*.55;
 const boardBottom=B.top+s+3*1.5*s+B.gap+s;
 B.bs=Math.min(s*1.55,(W-24)/(BENCH*1.08));
 B.benchY=boardBottom+s*.45+B.bs/2;
 B.H=B.benchY+B.bs/2+s*1.9;
 const d=Math.min(devicePixelRatio||1,2);
 BV.style.height=B.H+'px';BV.width=W*d;BV.height=B.H*d;BX.setTransform(d,0,0,d,0,0);
 bDraw();
}
const roB=new ResizeObserver(bSize);roB.observe(BV);
function cellXY(r,c){const s=B.s,x0=(B.W-5.5*SQ3*s)/2+SQ3*s/2;return[x0+c*SQ3*s+(r&1?SQ3*s/2:0),B.top+s+r*1.5*s+(r>=2?B.gap:0)]}
function benchXY(i){return[B.W/2+(i-(BENCH-1)/2)*B.bs*1.08,B.benchY]}
function hitTest(px,py){
 for(let r=2;r<ROWS;r++)for(let c=0;c<COLS;c++){const[x,y]=cellXY(r,c);if(Math.hypot(px-x,py-y)<B.s*.9)return{t:'f',r,c}}
 for(let i=0;i<BENCH;i++){const[x,y]=benchXY(i);if(Math.abs(px-x)<B.bs*.54&&Math.abs(py-y)<B.bs*.54)return{t:'b',i}}
 return null;
}

/* ---------- hex math (odd rows shifted right) ---------- */
function cube(r,c){const x=c-(r-(r&1))/2;return[x,-x-r,r]}
function hd(a,b){const A=cube(a.r,a.c),C2=cube(b.r,b.c);return Math.max(Math.abs(A[0]-C2[0]),Math.abs(A[1]-C2[1]),Math.abs(A[2]-C2[2]))}
function neigh(r,c){const d=r&1?[[0,1],[0,-1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,1],[0,-1],[-1,-1],[-1,0],[1,-1],[1,0]];return d.map(([a,b])=>[r+a,c+b]).filter(([a,b])=>a>=0&&a<ROWS&&b>=0&&b<COLS)}

/* ---------- economy ---------- */
function mkUnit(k,star=1){return{id:++B.uid,k,star}}
function boardCount(){return B.board.size}
function rollShop(){
 const odds=ODDS[B.lvl];B.shop=[];
 for(let i=0;i<5;i++){
  let r=Math.random()*100,tier=r<odds[0]?1:r<odds[0]+odds[1]?2:3;
  let cand=[];
  for(let tt=tier;tt>=1&&!cand.length;tt--)cand=KEYS.filter(k=>UNITS[k].c===tt&&B.pool[k]>0);
  if(!cand.length){B.shop.push(null);continue}
  const tot=cand.reduce((a,k)=>a+B.pool[k],0);let x=Math.random()*tot,ch=cand[0];
  for(const k of cand){x-=B.pool[k];if(x<=0){ch=k;break}}
  B.shop.push(ch);
 }
}
function allUnits(){const out=[];B.board.forEach((u,kk)=>{const[r,c]=kk.split(',').map(Number);out.push({u,loc:{t:'f',r,c}})});B.bench.forEach((u,i)=>{if(u)out.push({u,loc:{t:'b',i}})});return out}
function removeAt(loc){if(loc.t==='f')B.board.delete(key(loc.r,loc.c));else if(loc.t==='b')B.bench[loc.i]=null}
function putAt(loc,u){if(loc.t==='f')B.board.set(key(loc.r,loc.c),u);else B.bench[loc.i]=u}
function unitAt(loc){return loc.t==='f'?B.board.get(key(loc.r,loc.c))||null:B.bench[loc.i]}
function freeBoardSlot(k){const front=UNITS[k].rg<=2;const rows=front?[2,3]:[3,2];for(const r of rows)for(const c of [2,1,3,0,4])if(!B.board.has(key(r,c)))return{t:'f',r,c};return null}
function freeBench(){const i=B.bench.indexOf(null);return i<0?null:{t:'b',i}}
function combine(extra){
 let merged=null;
 for(let pass=0;pass<4;pass++){
  let did=false;
  for(const k of KEYS)for(const st of [1,2]){
   const list=allUnits().filter(o=>o.u.k===k&&o.u.star===st);
   if(extra&&extra.k===k&&extra.star===st)list.push({u:extra,loc:{t:'x'}});
   if(list.length>=3){
    const three=list.slice(0,3);three.sort((a,b)=>(a.loc.t==='f'?0:a.loc.t==='b'?1:2)-(b.loc.t==='f'?0:b.loc.t==='b'?1:2));
    const spot=three.find(o=>o.loc.t!=='x').loc;
    three.forEach(o=>{if(o.loc.t!=='x')removeAt(o.loc);else extra=null});
    const up=mkUnit(k,st+1);putAt(spot,up);merged=up;did=true;
   }
  }
  if(!did)break;
 }
 return {merged,extra};
}
function buy(i){
 const k=B.shop[i];if(!k||B.phase!=='plan')return;
 const cost=UNITS[k].c;if(B.gold<cost){say('Not enough gold.');return}
 const u=mkUnit(k);
 const spot=boardCount()<B.lvl?freeBoardSlot(k):null,bspot=spot||freeBench();
 if(bspot){putAt(bspot,u);const {merged}=combine();if(merged)starUp(merged)}
 else{const {merged,extra}=combine(u);if(extra){say('Your bench is full. Sell something first.');return}if(merged)starUp(merged)}
 B.gold-=cost;B.pool[k]--;B.shop[i]=null;snd('buy');
 if(!document.querySelector('.banner.on'))say(`Bought <b>${UNITS[k].n}</b>: ${UNITS[k].ab}, ${UNITS[k].d}.`);
 render();
}
function starUp(u){snd('star');say(`<b>${UNITS[u.k].n}</b> combined into ${u.star}★!`);banner(`${UNITS[u.k].n} ${'★'.repeat(u.star)}`)}
function sellValue(u){return UNITS[u.k].c*(3**(u.star-1))}
function sell(){
 if(!B.sel||B.phase!=='plan')return;const u=unitAt(B.sel);if(!u)return;
 B.gold+=sellValue(u);B.pool[u.k]+=3**(u.star-1);removeAt(B.sel);B.sel=null;page('PICK');say(`Sold ${UNITS[u.k].n} for ${sellValue(u)} gold.`);render();
}
function addXp(n){
 B.xp+=n;let up=false;
 while(B.lvl<MAXLVL&&B.xp>=XPN[B.lvl]){B.xp-=XPN[B.lvl];B.lvl++;up=true}
 if(B.lvl>=MAXLVL)B.xp=0;
 if(up){snd('lvl');say(`Level ${B.lvl}! You can field ${B.lvl} units and rarer units show up more.`)}
}
function tapSlot(loc){
 if(B.phase!=='plan')return;
 const here=unitAt(loc);
 if(!B.sel){if(here){B.sel=loc;page('PICK');const U=UNITS[here.k];say(`<b>${U.n} ${'★'.repeat(here.star)}</b> · ${U.tr.join(' · ')} · <b>${U.ab}</b>: ${U.d}.`)}render();return}
 const from=B.sel,mover=unitAt(from);B.sel=null;
 if(!mover||(from.t===loc.t&&(from.t==='b'?from.i===loc.i:from.r===loc.r&&from.c===loc.c))){render();return}
 if(loc.t==='f'&&from.t==='b'&&!here&&boardCount()>=B.lvl){say(`Your board is full at level ${B.lvl}. Buy XP to level up, or swap with a unit on the board.`);render();return}
 removeAt(from);if(here){removeAt(loc);putAt(from,here)}putAt(loc,mover);page('FISH');render();
}

/* ---------- traits ---------- */
function traitCounts(keys){const seen=new Set,cnt={};keys.forEach(k=>{if(!UNITS[k]||seen.has(k))return;seen.add(k);UNITS[k].tr.forEach(t=>cnt[t]=(cnt[t]||0)+1)});return cnt}
function traitLvl(t,n){let l=-1;TRAITS[t].bp.forEach((b,i)=>{if(n>=b)l=i});return l}
function bonuses(keys){
 const cnt=traitCounts(keys),b={heal:1,abil:1,asM:1,shield:0,mana:1};
 for(const t in cnt){const l=traitLvl(t,cnt[t]);if(l<0)continue;const v=TRAITS[t].v[l];
  if(t==='Mender')b.heal+=v;if(t==='Arcanist')b.abil+=v;if(t==='Melody')b.asM+=v;if(t==='Tempest')b.shield=v;if(t==='Mystic')b.mana+=v}
 return b;
}

/* ---------- rival ---------- */
function makeRival(r){
 /* Scpy scales every round (more units, some 2-stars) but never outgrows Rosie's level,
    never fields a 3-star, and at most half the team is 2-star, so a casual player can win */
 const table=[0,2,2,3,3,4,4,5,5,6,6,6];
 const n=Math.min(table[Math.min(r,11)],B.lvl,7);
 const maxTier=r<=2?1:r<=4?2:3,twos=r>=4?Math.min(Math.ceil(n/2),Math.floor((r-2)/2)):0,threes=0;
 const opts=KEYS.filter(k=>UNITS[k].c<=maxTier);
 const ks=[];const bag=[...opts].sort(()=>Math.random()-.5);
 for(let i=0;i<n;i++)ks.push(bag[i%bag.length]);
 const slots=[];for(let rr=0;rr<2;rr++)for(let c=0;c<COLS;c++)slots.push([rr,c]);
 const front=slots.filter(s=>s[0]===1).sort(()=>Math.random()-.5),back=slots.filter(s=>s[0]===0).sort(()=>Math.random()-.5);
 return ks.map((k,i)=>{const sp=(UNITS[k].rg<=2?front.shift()||back.shift():back.shift()||front.shift());return{k,star:i<threes?3:i<twos?2:1,r:sp[0],c:sp[1]}});
}

/* ---------- combat simulation ---------- */
function mkF(k,star,side,r,c){
 const m=STARM[star-1];
 if(k==='turret')return{id:++B.uid,k,star,side,r,c,hp:300*m,max:300*m,ad:30*m,as:1,rg:4,mana:0,mm:0,cd:.3,mv:0,stun:0,sh:0,asB:0,asT:0,adM:1,alive:true,host:null,ride:null,turrets:0,x:0,y:0,flash:0,cast:0,hop:0};
 /* attack damage x1.7 keeps a support-heavy roster from stalling into timeouts */
 const U=UNITS[k];return{id:++B.uid,k,star,side,r,c,hp:U.hp*m,max:U.hp*m,ad:U.ad*m*1.7,as:U.as,rg:U.rg,mana:0,mm:U.mana,cd:rnd(.2,.6),mv:0,stun:0,sh:0,asB:0,asT:0,adM:1,alive:true,host:null,ride:null,turrets:0,x:0,y:0,flash:0,cast:0,hop:0};
}
function startFight(){
 if(B.phase!=='plan')return;
 if(!boardCount()){say('Put at least one unit on the board first.');return}
 B.sel=null;B.phase='fight';
 const units=[];
 B.board.forEach((u,kk)=>{const[r,c]=kk.split(',').map(Number);units.push(mkF(u.k,u.star,0,r,c))});
 B.rival.forEach(o=>units.push(mkF(o.k,o.star,1,o.r,o.c)));
 const bon=[bonuses(units.filter(f=>f.side===0).map(f=>f.k)),bonuses(units.filter(f=>f.side===1).map(f=>f.k))];
 units.forEach(f=>{f.sh=bon[f.side].shield;const[x,y]=cellXY(f.r,f.c);f.x=x;f.y=y});
 B.F={units,bon,proj:[],fx:[],nums:[],t:0,done:false,won:false,endT:0};
 page('SPARK');banner('Fight!');render();anim();
}
const occupied=(F,r,c)=>F.units.some(f=>f.alive&&!f.host&&f.r===r&&f.c===c);
function freeNear(F,r,c,side){
 const q=[[r,c]],seen=new Set([key(r,c)]);
 while(q.length){const[a,b]=q.shift();if(!occupied(F,a,b))return[a,b];for(const[n1,n2]of neigh(a,b)){const kk=key(n1,n2);if(!seen.has(kk)){seen.add(kk);q.push([n1,n2])}}}
 return null;
}
const enemies=(F,f)=>F.units.filter(e=>e.alive&&!e.host&&e.side!==f.side);
const allies=(F,f,incl=true)=>F.units.filter(e=>e.alive&&e.side===f.side&&(incl||e!==f));
function nearest(F,f,list){let best=null,bd=1e9;for(const e of list){const d=hd(f,e)*1000+e.hp/e.max;if(d<bd){bd=d;best=e}}return best}
function weakest(list){let best=null,bv=2;for(const e of list){if(e.k==='turret')continue;const v=e.hp/e.max;if(v<bv){bv=v;best=e}}return best||list[0]}
function num(F,f,txt,col){F.nums.push({x:f.x+rnd(-6,6),y:f.y-B.s*.6,txt,col,t:0})}
function damage(F,t,amt,src,abil){
 if(!t||!t.alive)return;
 if(abil)amt*=F.bon[src.side].abil;
 amt=Math.round(amt);
 const ab=Math.min(t.sh,amt);t.sh-=ab;const real=amt-ab;t.hp-=real;t.flash=.15;
 t.mana=Math.min(t.mm||0,t.mana+Math.min(12,amt*.03)*F.bon[t.side].mana);
 num(F,t,String(amt),abil?'#ff9fd0':'#ffffff');
 if(t.hp<=0){t.alive=false;F.fx.push({k:'boom',x:t.x,y:t.y,t:0,dur:.5,col:t.side?'#ff2e5f':'#5ee6eb'});snd('death',90);if(t.ride)dismount(F,t.ride)}
}
function heal(F,t,amt,side){if(!t||!t.alive)return;amt=Math.round(amt*F.bon[side].heal);t.hp=Math.min(t.max,t.hp+amt);num(F,t,'+'+amt,'#7dffa8');F.fx.push({k:'ring',f:t,t:0,dur:.5,col:'#7dffa8'})}
function shield(F,t,amt,side){if(!t||!t.alive)return;t.sh+=Math.round(amt*F.bon[side].heal);F.fx.push({k:'ring',f:t,t:0,dur:.5,col:'#cfeaff'})}
function dismount(F,m){
 const h=m.host;if(h){if(h.alive)h.adM/=1.3;h.ride=null}
 m.host=null;const sp=freeNear(F,h?h.r:m.r,h?h.c:m.c,m.side);
 if(sp){m.r=sp[0];m.c=sp[1]}else m.alive=false;
}
function shoot(F,f,t,col,dur,onHit,big){F.proj.push({f,t,x0:f.x,y0:f.y,t0:0,dur,col,onHit,big,done:false})}
function cast(F,f){
 const S=STARM[f.star-1],side=f.side,me=allies(F,f),foe=enemies(F,f);
 f.cast=.35;snd('cast',120);
 const tgt=nearest(F,f,foe);
 switch(f.k){
  case 'ember':me.filter(a=>hd(a,f)<=2&&!a.host).forEach(a=>heal(F,a,150*S,side));if(tgt)shoot(F,f,tgt,'#ffb04d',.3,()=>damage(F,tgt,120*S,f,true),1);F.fx.push({k:'burst',f,t:0,dur:.5,col:'#ffb04d'});break;
  case 'lyra':heal(F,weakest(me),200*S,side);me.forEach(a=>{a.asB=Math.max(a.asB,.2);a.asT=3});F.fx.push({k:'notes',f,t:0,dur:.9});break;
  case 'zephyr':{shield(F,weakest(me),230*S,side);if(tgt){damage(F,tgt,100*S,f,true);const away=neigh(tgt.r,tgt.c).filter(([a,b])=>!occupied(F,a,b)).sort((p,q)=>hd({r:q[0],c:q[1]},f)-hd({r:p[0],c:p[1]},f))[0];if(away&&hd({r:away[0],c:away[1]},f)>hd(tgt,f)){tgt.r=away[0];tgt.c=away[1]}F.fx.push({k:'gust',f:tgt,t:0,dur:.5})}break}
  case 'marina':if(tgt)shoot(F,f,tgt,'#7fe3ff',.4,()=>{damage(F,tgt,220*S,f,true);if(tgt.alive){tgt.stun=Math.max(tgt.stun,1.5);F.fx.push({k:'bubble',f:tgt,t:0,dur:1.5})}},1);break;
  case 'mochi':{
   if(!f.host){const cand=me.filter(a=>a!==f&&a.k!=='turret'&&a.k!=='mochi'&&!a.ride&&!a.host).sort((a,b)=>b.ad*b.adM-a.ad*a.adM)[0];
    if(cand){f.host=cand;cand.ride=f;cand.adM*=1.3;f.hop=.5;F.fx.push({k:'ring',f:cand,t:0,dur:.6,col:'#ffe8c2'})}else heal(F,f,120*S,side)}
   else heal(F,f.host,170*S,side);break}
  case 'cog':{if(f.turrets<2){const sp=freeNear(F,f.r,f.c,side);if(sp){const tu=mkF('turret',f.star,side,sp[0],sp[1]);const[x,y]=cellXY(sp[0],sp[1]);tu.x=x;tu.y=y;F.units.push(tu);f.turrets++;F.fx.push({k:'ring',f:tu,t:0,dur:.5,col:'#ffd166'});break}}if(tgt)shoot(F,f,tgt,'#ffd166',.3,()=>damage(F,tgt,200*S,f,true),1);break}
  case 'starling':me.filter(a=>a.k!=='turret').forEach(a=>{heal(F,a,220*S,side);F.fx.push({k:'star',f:a,t:0,dur:.8})});break;
  case 'umbra':if(tgt){damage(F,tgt,280*S,f,true);if(tgt.alive)tgt.stun=Math.max(tgt.stun,1.5);F.fx.push({k:'chain',f,g:tgt,t:0,dur:.6})}shield(F,weakest(me),250*S,side);break;
 }
 if(['lyra','starling','ember'].includes(f.k)||f.k==='mochi')snd('heal',150);
}
function stepF(F,dt){
 F.t+=dt;
 for(const f of F.units){
  if(!f.alive)continue;
  f.flash=Math.max(0,f.flash-dt);f.cast=Math.max(0,f.cast-dt);f.hop=Math.max(0,f.hop-dt);
  if(f.asT>0){f.asT-=dt;if(f.asT<=0)f.asB=0}
  if(f.host){if(!f.host.alive){dismount(F,f);continue}f.mana+=12*dt*F.bon[f.side].mana;if(f.mana>=f.mm){f.mana=0;cast(F,f)}f.r=f.host.r;f.c=f.host.c;continue}
  if(f.stun>0){f.stun-=dt;continue}
  if(f.mm>0&&f.mana>=f.mm){f.mana=0;cast(F,f);continue}
  const t=nearest(F,f,enemies(F,f));if(!t)continue;
  if(hd(f,t)<=f.rg){
   f.cd-=dt*f.as*(F.bon[f.side].asM+f.asB);
   if(f.cd<=0){f.cd=1;const amt=f.ad*f.adM,col=f.k==='turret'?'#5ee6eb':(UNITS[f.k]||{}).col||'#fff';
    if(f.rg<=1)damage(F,t,amt,f,false);else shoot(F,f,t,col,.12+hd(f,t)*.08,()=>damage(F,t,amt,f,false),0);
    if(f.mm)f.mana=Math.min(f.mm,f.mana+10*F.bon[f.side].mana)}
  }else{
   f.mv-=dt;if(f.mv<=0){f.mv=.5;const d0=hd(f,t);let best=null,bd=d0;
    for(const[a,b]of neigh(f.r,f.c)){if(occupied(F,a,b))continue;const d=hd({r:a,c:b},t);if(d<bd){bd=d;best=[a,b]}}
    if(best){f.r=best[0];f.c=best[1]}}
  }
 }
 for(const p of F.proj){p.t0+=dt;if(p.t0>=p.dur){p.done=true;if(p.t.alive)p.onHit()}}
 F.proj=F.proj.filter(p=>!p.done);
 F.fx.forEach(e=>e.t+=dt);F.fx=F.fx.filter(e=>e.t<e.dur);
 F.nums.forEach(e=>e.t+=dt);F.nums=F.nums.filter(e=>e.t<.9);
 if(!F.done){
  const real=s=>F.units.some(f=>f.alive&&f.side===s&&f.k!=='turret');
  const a0=real(0),a1=real(1),frac=s=>{const l=F.units.filter(f=>f.side===s&&f.k!=='turret');return l.reduce((a,f)=>a+Math.max(0,f.hp),0)/Math.max(1,l.reduce((a,f)=>a+f.max,0))};
  if(!a0||!a1||F.t>32){F.done=true;F.won=a0&&!a1?true:!a0&&a1?false:frac(0)>=frac(1);F.endT=F.t}
 }
}
function endFight(){
 const F=B.F,won=F.won;
 const alive=F.units.filter(f=>f.alive&&f.k!=='turret');
 const stars=s=>alive.filter(f=>f.side===s).reduce((a,f)=>a+f.star,0);
 if(won){const dmg=3+stars(0);B.rhp=Math.max(0,B.rhp-dmg);B.streak=B.streak>0?B.streak+1:1;snd('win');banner(`Round won! <small>Scpy takes ${dmg} damage</small>`)}
 else{const dmg=2+stars(1)+Math.floor(B.round/4);B.hp=Math.max(0,B.hp-dmg);B.streak=B.streak<0?B.streak-1:-1;snd('lose');banner(`Round lost <small>Rosie takes ${dmg} damage</small>`)}
 B.lastWon=won;B.phase='result';render();
 setTimeout(()=>{
  if(B.rhp<=0)return finale();
  if(B.hp<=0)return defeat();
  nextRound();
 },1900);
}
function nextRound(){
 const interest=Math.min(3,Math.floor(B.gold/10)),st=Math.abs(B.streak),sb=st>=6?3:st>=4?2:st>=2?1:0;
 const inc=5+interest+sb+(B.lastWon?1:0);
 B.round++;B.gold+=inc;addXp(2);
 B.F=null;B.phase='plan';B.rival=makeRival(B.round);rollShop();
 say(`Round ${B.round}. +${inc} gold (5 base${interest?`, ${interest} interest`:''}${sb?`, ${sb} streak`:''}${B.lastWon?', 1 for the win':''}). Scpy's next team is shown on top.`);
 render();
}
function newMatch(){
 Object.assign(B,{phase:'plan',hp:100,rhp:RIVAL_HP,gold:6,lvl:2,xp:0,round:1,streak:0,bench:Array(BENCH).fill(null),board:new Map(),sel:null,F:null,fin:null,lastWon:false});
 KEYS.forEach(k=>B.pool[k]=POOL[UNITS[k].c]);
 B.rival=makeRival(1);rollShop();$('bfOv').hidden=true;page('PICK');
 say('Round 1. Buy units from the shop below. They go straight onto the board. Then press Fight!');
 render();
}
function defeat(){
 B.phase='over';$('bfT').textContent='Scpy wins this one';$('bfP').textContent='Rosie demands a rematch. Try stacking a trait (two Menders or two Arcanists) and buying XP to field more units.';$('bfStart').textContent='Rematch';$('bfOv').hidden=false;
}
function finale(){B.phase='finale';B.fin={t:0,cued:{}};if(!(R.sfxOn&&R.ac()&&R.playClip()))R.sfx(R.S.CHAOS,'chaos',true);anim()}

/* ---------- drawing the battlefield ---------- */
function drawUnitAt(c,k,x,y,u,side,star,alpha){
 c.save();if(alpha!=null)c.globalAlpha=alpha;shadow(c,x,y,u,side);ART[k](c,x,y,u);
 if(star>1)for(let i=0;i<star;i++){const sx=x+(i-(star-1)/2)*u*.42,sy=y+u*1.25;star5(c,sx,sy,u*.2,R.chaos?'#ffd34d':'#e0a82c');if(!R.chaos){c.strokeStyle='rgba(120,80,20,.55)';c.lineWidth=1;c.stroke()}}
 c.restore();
}
function bars(c,f,u){
 const p=P(),w=u*1.5,x=f.x-w/2,y=f.y-u*1.45;
 c.fillStyle=p.track;c.fillRect(x-1,y-1,w+2,u*.2+2);
 c.fillStyle=f.side?p.rivBar:p.meBar;c.fillRect(x,y,w*clamp(f.hp/f.max,0,1),u*.2);
 if(f.sh>1){c.fillStyle=R.chaos?'rgba(255,255,255,.85)':'#5f8fd0';c.fillRect(x,y,w*clamp(f.sh/f.max,0,1),u*.08)}
 if(f.mm){c.fillStyle=R.chaos?'#5ab3ff':'#4a8fe8';c.fillRect(x,y+u*.22,w*clamp(f.mana/f.mm,0,1),u*.1)}
}
/* effect and number colours: the sim stores the chaos-night colours, cozy swaps in darker ones that read on cream */
const COZY_FX={'#ffffff':'#3a2e28','#ff9fd0':'#7a5fc8','#7dffa8':'#2f8f5b','#cfeaff':'#5f8fd0','#ffe8c2':'#c08a2a','#ffd166':'#c08a2a','#ffb04d':'#d9822b','#ff2e5f':'#6b7fd7','#5ee6eb':'#3f8f86','#7fe3ff':'#3fb0c8','#bfeaff':'#5f8fd0','#fff2a8':'#d9a928','#c49bff':'#7a5fc8'};
const fxc=col=>R.chaos?col:(COZY_FX[col]||col);
function bDraw(dt=0){
 const c=BX,W=B.W,H=B.H,s=B.s,u=s*.58;if(!W)return;
 const p0=P(),cz=!R.chaos;
 const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,p0.bg0);bg.addColorStop(1,p0.bg1);c.fillStyle=bg;c.fillRect(0,0,W,H);
 const sel=B.sel,hi=cz?'#c08a2a':'#f0a73a',hiF=cz?'rgba(192,138,42,.22)':'rgba(240,167,58,.28)';
 for(let r=0;r<ROWS;r++)for(let k=0;k<COLS;k++){const[x,y]=cellXY(r,k);hexP(c,x,y,s*.95);
  const mine=r>=2,isSel=sel&&sel.t==='f'&&sel.r===r&&sel.c===k,target=sel&&mine&&B.phase==='plan'&&!isSel;
  c.fillStyle=isSel?hiF:target?p0.mineT:mine?p0.mineF:p0.rivF;c.fill();
  c.strokeStyle=isSel?hi:mine?p0.mineS:p0.rivS;c.lineWidth=isSel?2:1;c.stroke()}
 /* bench */
 for(let i=0;i<BENCH;i++){const[x,y]=benchXY(i),bs=B.bs,isSel=sel&&sel.t==='b'&&sel.i===i;
  c.fillStyle=isSel?hiF:p0.benchF;c.strokeStyle=isSel?hi:sel&&B.phase==='plan'?p0.benchHi:p0.benchS;c.lineWidth=isSel?2:1;
  c.beginPath();c.roundRect(x-bs*.48,y-bs*.48,bs*.96,bs*.96,10);c.fill();c.stroke();
  const bu=B.bench[i];if(bu)drawUnitAt(c,bu.k,x,y-bs*.04,Math.min(u,bs*.34),null,bu.star)}
 c.fillStyle=p0.dim;c.font=`600 13px Inter,sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';
 /* tacticians */
 const fin=B.fin,rx0=s*1.1,ry0=H-s*.95,px=W-s*1.2,py=s*.85;
 const rivHit=fin&&fin.t>2.4&&fin.t<3.4,rivGone=fin&&fin.t>3.1;
 if(!rivGone)drawPlayer(c,px,py,s*.5,rivHit);
 c.textAlign='right';c.fillStyle=p0.ink;c.font=`600 13px Inter,sans-serif`;c.textBaseline='middle';if(!rivGone)c.fillText('Scpy',px-s*.75,py);
 /* units */
 if(B.phase==='fight'||B.phase==='result'||B.phase==='finale'){
  const F=B.F;if(F){
   for(const f of F.units){if(!f.alive||f.host)continue;const[tx,ty]=cellXY(f.r,f.c);f.x+=(tx-f.x)*Math.min(1,dt*10);f.y+=(ty-f.y)*Math.min(1,dt*10)}
   for(const f of F.units){if(!f.alive)continue;if(f.host){f.x=f.host.x+u*.45;f.y=f.host.y-u*1.0}}
   const order=[...F.units].filter(f=>f.alive).sort((a,b)=>a.y-b.y);
   for(const f of order){const uu=f.host?u*.6:f.k==='turret'?u*.75:u;
    c.save();if(f.flash>0)c.filter='brightness(1.8)';
    const ly=f.cast>0?-Math.sin((1-f.cast/.35)*Math.PI)*u*.25:0;
    drawUnitAt(c,f.k,f.x,f.y+ly,uu,f.host?null:f.side,f.star);c.restore();
    if(!f.host)bars(c,f,u);
    if(f.stun>0&&!F.fx.some(e=>e.k==='bubble'&&e.f===f)){c.fillStyle=R.chaos?'#ffd34d':'#c08a2a';c.font=`700 ${Math.max(13,u*.5)}px Inter`;c.textAlign='center';c.fillText('✦',f.x,f.y-u*1.75)}}
   for(const p of F.proj){const k=clamp(p.t0/p.dur,0,1),x=p.x0+(p.t.x-p.x0)*k,y=p.y0+(p.t.y-p.y0)*k-u*.3-Math.sin(k*Math.PI)*u*(p.big?.6:.2);const pr=u*(p.big?.2:.11);ell(c,x,y,pr,pr,fxc(p.col));if(!R.chaos){c.strokeStyle='rgba(58,46,40,.55)';c.lineWidth=1;c.beginPath();c.arc(x,y,pr,0,TAU);c.stroke()}}
   for(const e of F.fx){const k=e.t/e.dur,f=e.f;
    if(e.k==='ring'){c.strokeStyle=fxc(e.col);c.globalAlpha=1-k;c.lineWidth=3;c.beginPath();c.arc(f.x,f.y,u*(.6+k*.7),0,TAU);c.stroke();c.globalAlpha=1}
    if(e.k==='burst'){c.strokeStyle=fxc(e.col);c.globalAlpha=1-k;c.lineWidth=4;c.beginPath();c.arc(f.x,f.y,u*(.5+k*2.6),0,TAU);c.stroke();c.globalAlpha=1}
    if(e.k==='boom'){for(let i=0;i<8;i++){const a=i/8*TAU;c.globalAlpha=1-k;c.strokeStyle=fxc(e.col);c.lineWidth=2;hexP(c,e.x+Math.cos(a)*u*k*1.6,e.y+Math.sin(a)*u*k*1.6,u*.18);c.stroke()}c.globalAlpha=1}
    if(e.k==='bubble'&&f.alive){c.strokeStyle=R.chaos?'rgba(191,247,255,.9)':'rgba(63,160,200,.9)';c.fillStyle=R.chaos?'rgba(127,227,255,.18)':'rgba(79,199,216,.2)';c.lineWidth=2;c.beginPath();c.arc(f.x,f.y,u*1.05,0,TAU);c.fill();c.stroke()}
    if(e.k==='notes'){c.fillStyle=fxc('#ff9fd0');c.globalAlpha=1-k;c.font=`700 ${Math.max(14,u*.6)}px Inter`;c.textAlign='center';c.fillText('♪',f.x-u*.6,f.y-u*(1+k*1.2));c.fillText('♫',f.x+u*.6,f.y-u*(.8+k*1.4));c.globalAlpha=1}
    if(e.k==='star'){star5(c,f.x,f.y-u*(1.6-k*.6),u*.3*(1-k*.5),(R.chaos?`rgba(255,226,122,${1-k})`:`rgba(224,168,44,${1-k})`))}
    if(e.k==='gust'){c.strokeStyle=R.chaos?`rgba(191,234,255,${1-k})`:`rgba(95,143,208,${1-k})`;c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.arc(f.x,f.y,u*(.5+i*.3+k*.4),Math.PI*.9,Math.PI*1.6);c.stroke()}}
    if(e.k==='chain'&&e.g){c.strokeStyle=R.chaos?`rgba(196,155,255,${1-k*.6})`:`rgba(122,95,200,${1-k*.6})`;c.lineWidth=3;c.setLineDash([u*.18,u*.1]);c.beginPath();c.moveTo(e.f.x,e.f.y);c.lineTo(e.g.x,e.g.y);c.stroke();c.setLineDash([])}}
   c.textAlign='center';c.font=`700 ${Math.max(13,u*.42)}px Inter,sans-serif`;
   for(const n of F.nums){c.globalAlpha=1-n.t/.9;c.fillStyle=fxc(n.col);c.fillText(n.txt,n.x,n.y-n.t*u*1.4)}c.globalAlpha=1;
  }
 }else{
  B.rival.forEach(o=>{const[x,y]=cellXY(o.r,o.c);drawUnitAt(c,o.k,x,y,u,1,o.star,B.phase==='plan'?.6:1)});
  B.board.forEach((bu,kk)=>{const[r,k]=kk.split(',').map(Number),[x,y]=cellXY(r,k);drawUnitAt(c,bu.k,x,y,u,0,bu.star)});
 }
 /* finisher */
 if(fin){
  const t=fin.t,cx=W/2,cy=H*.55,k=ease((t-.3)/1.6);
  c.fillStyle=`rgba(80,0,20,${Math.min(.6,t*.5)})`;c.fillRect(0,0,W,H);
  const rx=rx0+(cx-rx0)*k,ry=ry0+(cy-ry0)*k-Math.sin(t*2)*s*.1,ru=s*(.5+k*1.25);
  if(t>.8){c.save();c.translate(rx,ry);for(let i=0;i<3;i++){c.rotate(t*(i%2?-1:1)*.8+i);c.strokeStyle=`rgba(255,46,95,${.75-i*.2})`;c.lineWidth=2.5;hexP(c,0,0,ru*(1.6+i*.5));c.stroke()}c.restore()}
  if(t>1.6&&t<2.4)for(let i=0;i<14;i++){const a=i/14*TAU+t,d=ru*2.6*(1-((t*1.6+i*.07)%1));ell(c,rx+Math.cos(a)*d,ry+Math.sin(a)*d,s*.08,s*.08,'#ff8fb0')}
  if(t>2.4&&t<3.4){c.globalCompositeOperation='lighter';[14,8,3].forEach((w,i)=>line(c,rx,ry-ru*.3,px,py,['rgba(255,46,95,.25)','rgba(255,46,95,.6)','#ffd0dc'][i],w*(s/30)));c.globalCompositeOperation='source-over'}
  if(t>3.1){const p=(t-3.1)/1.4;if(p<1)for(let i=0;i<22;i++){const a=hash(i,3)*TAU,d=p*s*(2+hash(i,5)*3);c.save();c.globalAlpha=1-p;c.strokeStyle=i%3?'#ff2e5f':'#ffb3c6';c.lineWidth=2;hexP(c,px+Math.cos(a)*d,py+Math.sin(a)*d,s*.18);c.stroke();c.restore()}}
  drawRosie(c,rx,ry,ru,true);
  if(t>=3.1){const[ey,es]=ezBand(s,s*.5,cy,ru);drawEZ(c,cx,ey,es,t-3.1)}
 }else drawRosie(c,rx0,ry0,s*.5,R.chaos);
 c.textAlign='left';c.fillStyle=P().ink;c.font=`600 13px Inter,sans-serif`;c.textBaseline='middle';
 if(!fin)c.fillText('Rosie',rx0+s*.75,ry0);
}
function anim(){if(B.anim)return;B.anim=true;B.last=performance.now();requestAnimationFrame(bLoop)}
function bLoop(now){
 const dt=Math.min(.05,(now-B.last)/1000);B.last=now;
 if(B.phase==='fight'&&B.F){
  const sim=dt*1.4,n=Math.ceil(sim/(1/60));for(let i=0;i<n;i++)stepF(B.F,sim/n);
  if(B.F.done&&B.F.t-B.F.endT>.6)endFight();
 }else if(B.phase==='result'&&B.F){stepF(B.F,dt)}
 if(B.phase==='finale'&&B.fin){
  B.fin.t+=dt;const t=B.fin.t,q=B.fin.cued;
  if(t>2.4&&!q.beam){q.beam=1;page('RIDE')}
  if(t>3.1&&!q.boom){q.boom=1;page('HIT');page('POP');B.rhp=0;render();say('<b>EZ.</b> Scpy has been eliminated.')}
  /* the victory screen waits 2.8s after the kill so EZ gets its moment */
  if(t>5.9&&!q.win){q.win=1;snd('win');R.confetti();
   B.phase='over';$('bfT').textContent='Victory!';
   $('bfP').textContent=`Rosie rewrote Scpy in ${B.round} rounds with ${B.hp} health left. Happy birthday, ${(document.getElementById('toName')||{}).textContent||'Moxcy'}!`;
   $('bfStart').textContent='Play again';$('bfOv').hidden=false}
 }
 bDraw(dt);
 if(B.phase==='fight'||B.phase==='result'||(B.phase==='over'&&B.fin&&B.fin.t<8)||B.phase==='finale'){if(B.phase==='over'&&B.fin)B.fin.t+=dt;requestAnimationFrame(bLoop)}else B.anim=false;
}

/* ---------- UI ---------- */
let sayT=0;
function say(html){$('info').innerHTML=html;clearTimeout(sayT)}
let banT=0;
function banner(html){const b=$('banner');b.innerHTML=html;b.classList.add('on');clearTimeout(banT);banT=setTimeout(()=>b.classList.remove('on'),1400)}
function icon(k){
 const cv=document.createElement('canvas'),d=Math.min(devicePixelRatio||1,2);cv.width=48*d;cv.height=48*d;
 const c=cv.getContext('2d');c.scale(d,d);ART[k](c,24,24,15);return cv;
}
function render(){
 const plan=B.phase==='plan';
 $('gold').textContent=B.gold;$('lvl').textContent=B.lvl;
 $('xpT').textContent=B.lvl>=MAXLVL?'max level':`${B.xp}/${XPN[B.lvl]} xp`;
 $('xpBar').style.width=B.lvl>=MAXLVL?'100%':(100*B.xp/XPN[B.lvl])+'%';
 $('cap').textContent=`${boardCount()}/${B.lvl}`;
 $('streak').textContent=Math.abs(B.streak)>=2?`${B.streak>0?'Win':'Loss'} streak ${Math.abs(B.streak)}`:'';
 $('rnd').textContent=B.round?`Round ${B.round}`:'Round 1';
 $('hpMe').style.width=B.hp+'%';$('hpMeT').textContent=B.hp;
 $('hpRiv').style.width=(100*B.rhp/RIVAL_HP)+'%';$('hpRivT').textContent=B.rhp;
 const shop=$('shop');shop.textContent='';
 for(let i=0;i<5;i++){
  const k=B.shop[i],b=document.createElement('button');
  if(!k){b.className='gone';b.tabIndex=-1;b.setAttribute('aria-hidden','true');shop.append(b);continue}
  const U=UNITS[k];b.className='t'+U.c;b.disabled=!plan||B.gold<U.c;
  b.setAttribute('aria-label',`Buy ${U.n}, ${U.c} gold, ${U.tr.join(' and ')}`);
  const nm=document.createElement('b');nm.textContent=U.sn||U.n;
  const tr=document.createElement('span');tr.className='tr';tr.textContent=U.tr.join(' · ');
  const co=document.createElement('span');co.className='cost';co.textContent=U.c+'g';
  b.append(co,icon(k),nm,tr);b.addEventListener('click',()=>buy(i));shop.append(b);
 }
 $('rollBtn').disabled=!plan||B.gold<2;$('xpBtn').disabled=!plan||B.gold<4||B.lvl>=MAXLVL;
 $('sellBtn').disabled=!plan||!B.sel;$('fightBtn').disabled=!plan;
 const su=B.sel&&unitAt(B.sel);$('sellBtn').textContent=su?`Sell · +${sellValue(su)}g`:'Sell';
 /* traits */
 const cnt=traitCounts([...B.board.values()].map(u=>u.k)),box=$('traits');box.textContent='';
 Object.keys(TRAITS).sort((a,b)=>(traitLvl(b,cnt[b]||0)-traitLvl(a,cnt[a]||0))||((cnt[b]||0)-(cnt[a]||0))).forEach(t=>{
  const n=cnt[t]||0,l=traitLvl(t,n),T2=TRAITS[t],el=document.createElement('span');el.className='trait'+(l>=0?' on':'');
  const nb=document.createElement('b');nb.textContent=n;const tx=document.createElement('span');
  tx.textContent=`${t} ${T2.bp.join('/')}`+(l>=0?`: ${T2.d(T2.v[l])}`:'');
  el.title=T2.bp.map((b,i)=>`${b}: ${T2.d(T2.v[i])}`).join(' · ');el.append(nb,tx);box.append(el);
 });
 bDraw();
}
BV.addEventListener('pointerdown',e=>{const r=BV.getBoundingClientRect(),h=hitTest(e.clientX-r.left,e.clientY-r.top);if(h)tapSlot(h);else if(B.sel){B.sel=null;render()}});
$('rollBtn').addEventListener('click',()=>{if(B.phase!=='plan'||B.gold<2)return;B.gold-=2;rollShop();snd('roll');render()});
$('xpBtn').addEventListener('click',()=>{if(B.phase!=='plan'||B.gold<4||B.lvl>=MAXLVL)return;B.gold-=4;addXp(4);page('PICK');render()});
$('sellBtn').addEventListener('click',sell);
$('fightBtn').addEventListener('click',startFight);
$('bfStart').addEventListener('click',newMatch);
addEventListener('keydown',e=>{
 if($('playPanel').hidden||B.phase!=='plan'||e.target.closest('input,textarea'))return;
 if(e.key==='d'||e.key==='D'){$('rollBtn').click()}else if(e.key==='f'||e.key==='F'){$('xpBtn').click()}else if(e.key==='e'||e.key==='E'){sell()}
});

/* idle preview frame so the board isn't empty before the match */
KEYS.forEach(k=>B.pool[k]=POOL[UNITS[k].c]);
B.rival=[{k:'umbra',star:1,r:1,c:2},{k:'marina',star:1,r:0,c:1},{k:'ember',star:1,r:1,c:3}];
B.board.set(key(2,2),mkUnit('mochi'));B.board.set(key(3,1),mkUnit('lyra',2));B.board.set(key(3,3),mkUnit('starling'));
B.shop=['ember','lyra','marina','cog','zephyr'];
render();

/* chaos toggled: re-render (shop icons are cached canvases) and repaint both screens */
window.ROSIEGAME={redraw(){render();if(!C.run)cDraw()}};
})();
