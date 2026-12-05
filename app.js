const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const storeKey='overdriver_v02_stats',profileKey='overdriver_profile';
let stats=JSON.parse(localStorage.getItem(storeKey)||'{"hits":0,"shots":0,"track":0,"best":0,"sessions":0}');
let profile=localStorage.getItem(profileKey)||'SHADOW 016';
function save(){localStorage.setItem(storeKey,JSON.stringify(stats));}
function refreshStats(){$('#statHits').textContent=stats.hits;$('#statAccuracy').textContent=stats.shots?Math.round(stats.hits/stats.shots*100)+'%':'—';$('#statTrack').innerHTML=stats.track.toFixed(1)+'<span>s</span>';$('#statStreak').textContent=stats.best;$('#statShots').textContent=stats.shots+' intentos';$('#statSessions').textContent=stats.sessions;$('#statProfile').textContent=profile;$('#activeProfile').textContent=profile;}
function page(name){$$('.page').forEach(p=>p.classList.remove('active'));$('#'+name+'Page').classList.add('active');$$('.navlink').forEach(b=>b.classList.toggle('active',b.dataset.page===name));if(name==='stats')refreshStats();}
$$('.navlink').forEach(b=>b.onclick=()=>page(b.dataset.page));$('#brandHome').onclick=e=>{e.preventDefault();page('home')};$('#startTraining').onclick=()=>page('training');
const profileOverlay=$('#profileOverlay'),gameOverlay=$('#gameOverlay');
function openOverlay(el){el.classList.add('show')}function closeOverlay(el){el.classList.remove('show')}
$('#profileOpen').onclick=()=>openOverlay(profileOverlay);
profileOverlay.addEventListener('click',e=>{if(e.target===profileOverlay)closeOverlay(profileOverlay)});
$$('[data-close]').forEach(b=>b.onclick=()=>closeOverlay(b.closest('.overlay')));
$$('[data-profile]').forEach(b=>b.onclick=()=>{profile=b.dataset.profile;localStorage.setItem(profileKey,profile);refreshStats();closeOverlay(profileOverlay)});
$('#resetStats').onclick=()=>{if(confirm('¿Reiniciar todas tus estadísticas?')){stats={hits:0,shots:0,track:0,best:0,sessions:0};save();refreshStats();}};
let mode='flick',running=false,raf=0,last=0,remaining=60,hits=0,shots=0,streak=0,best=0,trackMs=0,mouse={x:-999,y:-999},targets=[],target={x:0,y:0,r:25},path={x:0,y:0,vx:0,vy:0,tx:0,ty:0,timer:0},ctx,canvas=$('#arena'),W=1200,H=620;
ctx=canvas.getContext('2d');
function size(){const r=canvas.getBoundingClientRect();canvas.width=Math.max(600,Math.floor(r.width*devicePixelRatio));canvas.height=Math.max(300,Math.floor(r.height*devicePixelRatio));W=canvas.width;H=canvas.height;ctx=canvas.getContext('2d');}
window.addEventListener('resize',()=>{if(gameOverlay.classList.contains('show'))size()});
function rad(){let s=$('#targetSize').value;return (s==='small'?17:s==='large'?34:25)*devicePixelRatio}
function placeTarget(t){let margin=t.r+25;t.x=margin+Math.random()*(W-margin*2);t.y=margin+Math.random()*(H-margin*2)}
function newTargets(){targets=[];let count=mode==='grid'?5:1;for(let i=0;i<count;i++){let t={x:0,y:0,r:rad(),pulse:0};placeTarget(t);targets.push(t)}target=targets[0]}
function drawTarget(t,accent=false){ctx.save();ctx.beginPath();ctx.arc(t.x,t.y,t.r,0,Math.PI*2);ctx.fillStyle='#000';ctx.fill();ctx.lineWidth=1.5*devicePixelRatio;ctx.strokeStyle=accent?'#fff':'#eee';ctx.stroke();ctx.beginPath();ctx.arc(t.x,t.y,Math.max(2,t.r*.12),0,Math.PI*2);ctx.fillStyle='#eee';ctx.fill();if(t.pulse>0){ctx.beginPath();ctx.arc(t.x,t.y,t.r+(1-t.pulse)*24*devicePixelRatio,0,Math.PI*2);ctx.strokeStyle=`rgba(255,255,255,${t.pulse})`;ctx.stroke();t.pulse-=.055}ctx.restore()}
function render(){ctx.clearRect(0,0,W,H);ctx.fillStyle='#030303';ctx.fillRect(0,0,W,H);if(mode==='tracking'){drawTarget(target,true);ctx.fillStyle='#555';ctx.font=`${10*devicePixelRatio}px monospace`;ctx.fillText('UNPREDICTABLE STRAFE // LIVE',18*devicePixelRatio,25*devicePixelRatio)}else targets.forEach(t=>drawTarget(t));}
function randomWaypoint(){let margin=target.r+30*devicePixelRatio;path.tx=margin+Math.random()*(W-margin*2);path.ty=margin+Math.random()*(H-margin*2);path.timer=350+Math.random()*1050;let dx=path.tx-path.x,dy=path.ty-path.y,d=Math.hypot(dx,dy)||1;let speed=(150+Math.random()*260)*devicePixelRatio;path.vx=dx/d*speed;path.vy=dy/d*speed;}
function moveTracking(dt){let sec=dt/1000;path.timer-=dt;
 // Mid-line direction/velocity changes happen independently of wall collisions.
 if(path.timer<=0)randomWaypoint();
 let dx=path.tx-path.x,dy=path.ty-path.y,d=Math.hypot(dx,dy);
 if(d<25*devicePixelRatio)randomWaypoint();
 let desired=Math.atan2(path.ty-path.y,path.tx-path.x);
 let current=Math.atan2(path.vy,path.vx);
 let delta=Math.atan2(Math.sin(desired-current),Math.cos(desired-current));
 let turn=Math.max(-3.8*sec,Math.min(3.8*sec,delta));
 let angle=current+turn, speed=Math.hypot(path.vx,path.vy);
 // Occasional spontaneous steering impulse even when travelling in a straight line.
 if(Math.random()<sec*.75){angle+=(Math.random()-.5)*1.5;speed*=.75+Math.random()*.65;path.timer=Math.min(path.timer,250+Math.random()*450)}
 path.vx=Math.cos(angle)*speed;path.vy=Math.sin(angle)*speed;
 path.x+=path.vx*sec;path.y+=path.vy*sec;
 let m=target.r+18*devicePixelRatio;
 if(path.x<m||path.x>W-m){path.vx*=-1;path.x=Math.max(m,Math.min(W-m,path.x))}
 if(path.y<m||path.y>H-m){path.vy*=-1;path.y=Math.max(m,Math.min(H-m,path.y))}
 target.x=path.x;target.y=path.y;
 let inside=Math.hypot(mouse.x-target.x,mouse.y-target.y)<=target.r;
 if(inside)trackMs+=dt;
}
function updateHud(){$('#gameHits').textContent=hits;$('#gameAccuracy').textContent=shots?Math.round(hits/shots*100)+'%':'100%';$('#gameTime').textContent=Math.max(0,remaining).toFixed(1)+'s';$('#gameBest').textContent=best}
function frame(now){if(!running)return;let dt=Math.min(50,now-last||16);last=now;remaining-=dt/1000;if(mode==='tracking')moveTracking(dt);render();updateHud();if(remaining<=0){finish();return}raf=requestAnimationFrame(frame)}
function start(){size();running=true;remaining=Number($('#duration').value);hits=shots=streak=best=trackMs=0;newTargets();$('#arenaStart').classList.add('hidden');$('#arenaFinish').classList.add('hidden');$('#gameHint').textContent=mode==='tracking'?'Mantén tu cursor dentro del objetivo. La trayectoria cambia de forma impredecible.':'Haz clic sobre el objetivo para acertar.';if(mode==='tracking'){let m=target.r+25;path.x=W*.5;path.y=H*.5;target.x=path.x;target.y=path.y;randomWaypoint()}last=performance.now();raf=requestAnimationFrame(frame)}
function finish(){running=false;cancelAnimationFrame(raf);stats.hits+=hits;stats.shots+=shots;stats.best=Math.max(stats.best,best);stats.track+=trackMs/1000;stats.sessions++;save();$('#finishScore').textContent=hits;$('#arenaFinish').classList.remove('hidden');updateHud()}
function hit(t){hits++;streak++;best=Math.max(best,streak);t.pulse=1;try{let a=$('#hitSound');a.currentTime=0;a.volume=.45;a.play()}catch(e){}if(mode==='grid'){placeTarget(t)}else placeTarget(t);updateHud()}
function launch(m){mode=m;$('#gameEyebrow').textContent='TRAINING / '+m.toUpperCase();$('#gameTitle').innerHTML=m.toUpperCase()+' <span>SESSION</span>';$('#gameHint').textContent='';$('#arenaStart').classList.remove('hidden');$('#arenaFinish').classList.add('hidden');$('#gameHits').textContent='0';$('#gameAccuracy').textContent='100%';$('#gameTime').textContent=$('#duration').value+'.0s';$('#gameBest').textContent='0';openOverlay(gameOverlay);size();render()}
$$('.launch').forEach(b=>b.addEventListener('click',()=>launch(b.dataset.mode)));
$('#arenaStart').onclick=start;$('#retry').onclick=start;
canvas.addEventListener('mousemove',e=>{let r=canvas.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*W;mouse.y=(e.clientY-r.top)/r.height*H});
canvas.addEventListener('click',e=>{if(!running||mode==='tracking')return;let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;shots++;let t=targets.find(t=>Math.hypot(x-t.x,y-t.y)<=t.r);if(t)hit(t);else streak=0;updateHud()});
function stopGame(){running=false;cancelAnimationFrame(raf);closeOverlay(gameOverlay)}gameOverlay.addEventListener('click',e=>{if(e.target===gameOverlay)stopGame()});document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(gameOverlay.classList.contains('show'))stopGame();if(profileOverlay.classList.contains('show'))closeOverlay(profileOverlay)}});
refreshStats();