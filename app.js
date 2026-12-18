"use strict";
const $=(s)=>document.querySelector(s);
const DATA_KEY="focusTimer.data.v1", CONFIG_KEY="focusTimer.githubConfig.v1";
const THEMES=[
["#f4f4f4","#e33224"],["#f2ecc8","#073b46"],["#262222","#e3c9b4"],["#f7c948","#0a1e5e"],
["#d7df6a","#045c3a"],["#dbe4f0","#55606e"],["#f3e2d3","#7a4a44"],["#e8a93d","#173f6e"],
["#f6d9b8","#a4133c"],["#8a6d4f","#17b6c9"],["#f6d7da","#6d7fa8"],["#e85d1f","#3d0c8f"],
["#e8a598","#6b4fa1"],["#b8ecd9","#06263f"],["#5a5a5a","#d8e021"],["#9cc46a","#1e5c2e"],
["#0b5fa5","#f2a97e"],["#a8cbe0","#0b6cb4"],["#10181f","#f7d117"],["#e2607f","#d9dfa8"],
["#b35a44","#3fc1d4"],["#7d9cc6","#f4f1ea"],["#10181f","#f2a33c"],["#d9bd96","#9a6b43"],
["#9a9a9a","#144a8a"],["#c3d0d4","#5e3a8c"],["#f4f1ea","#1f9d55"],["#6e6e6e","#f2c9c4"],
["#262222","#f2786b"],["#6b6b4e","#e0a83c"],["#a4131f","#f4f1ea"],["#2e4a42","#d6455f"],
["#dde3a0","#6b4fa1"],["#f2e3ec","#2b3a7a"],["#f7c948","#d43a2a"],["#f2ead8","#6b4a2f"],
["#0d1f26","#0e7a4a"],["#ffffff","#f2640d"],["#f7d774","#0b5fa5"],["#33304d","#e0cfa8"],
["#f2c4b3","#c98a6b"],["#3d0c5e","#e2609a"],["#1e5c2e","#f7e07a"],["#e88a7d","#a4133c"],
["#eef05a","#3d0c5e"],["#4a8a94","#8f0f1d"],["#141414","#d6457f"],["#17b6d4","#f7d117"],
["#f2a97e","#4a8a0d"],["#a83a44","#c98a3c"],["#8ac40d","#f2e3ec"],["#0a2a9e","#f2786b"],
["#f7e07a","#f26b6b"],["#f7c948","#262222"],["#3d0c5e","#e2609a"],["#c4f27a","#3d2ee0"],
["#3d1f4d","#f2a97e"],["#3d1f4d","#f7e021"],["#2b3a7a","#f2e3ec"],["#141414","#e84a2a"],
["#8adcc4","#1c355e"],["#e88a5a","#101e4a"],["#f7e07a","#1e5c2e"],["#10181f","#f2a33c"],
["#101e5e","#e8459a"],["#e0a83c","#4a0f1d"],["#3c8a9e","#f2b3a0"],["#d9c44a","#8a3ce0"],
["#b8d0c0","#2e1a3d"],["#f2ecc8","#1c4a6e"],["#8a0de0","#f2d7ec"],["#b88a44","#141414"],
["#f2c9d4","#c41f2e"],["#d9cfee","#0d3cc4"],["#7ae021","#e8459a"],["#ffffff","#141414"],
["#141414","#ffffff"],["#ffffff","#9a6b54"],["#ffffff","#f2b98a"]];
const SESSION_COLORS=["#e30613","#f2640d","#f7c948","#1f9d55","#0b6cb4","#6b4fa1","#e8459a","#8a6d4f"];
const ALARMS=[["clearBell","맑은 종소리"],["warmBell","따뜻한 종소리"],["brightBell","선명한 종소리"],["softPiano","부드러운 피아노"],["brightGlass","선명한 유리"],["softGlass","은은한 유리"],["sparkleGlass","반짝이는 유리"],["marimba","마림바"],["cosmic","코스믹"],["digital","디지털"],["mute","음소거"],["vibrate","진동"]];
const AMBIENTS=[["mute","음소거"],["forest","밤의 숲"],["shore","해안가"],["stream","작은 개울가"],["rain","비오는 날"],["fireplace","벽난로 앞에서"]];
const TABS=[["session","세션"],["theme","테마"],["alarm","알림음"],["ambient","배경음악"],["timer","타이머"],["habit","습관"],["pomodoro","뽀모도로"],["calendar","캘린더"],["appblock","앱 차단"],["stats","통계"],["etc","기타"]];
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function defaultData(){return{version:1,updatedAt:new Date().toISOString(),
 sessions:[{id:"s-work",name:"업무",color:"#e30613"},{id:"s-study",name:"공부",color:"#0b6cb4"}],
 records:[],habits:[],deleted:{},
 settings:{currentSessionId:"s-work",theme:THEMES[2],alarm:"clearBell",ambient:"forest",ambientOnlyRunning:true,
 pieDirection:"emptying",hideTextRunning:false,zeroStart:"quick",numberSize:"normal",haptic:"strong",
 habitNotify:true,pomodoro:false,pomoFocus:25,pomoBreak:5,pomoLong:15,pomoRounds:4,
 appBlock:false,dayStartHour:0,weekStart:0,liveStatus:true,reviewPopup:true,wakeLock:true,fullscreen:false}}}
let data=loadData();
let config=JSON.parse(localStorage.getItem(CONFIG_KEY)||"{}");
function loadData(){try{const d=JSON.parse(localStorage.getItem(DATA_KEY));if(d&&d.sessions)return Object.assign(defaultData(),d,{settings:Object.assign(defaultData().settings,d.settings||{})})}catch(e){}return defaultData()}
function save(sync=true){data.updatedAt=new Date().toISOString();localStorage.setItem(DATA_KEY,JSON.stringify(data));if(sync)scheduleSync()}
function saveConfig(){localStorage.setItem(CONFIG_KEY,JSON.stringify(config))}
const S=()=>data.settings;
function currentSession(){return data.sessions.find(s=>s.id===S().currentSessionId)||data.sessions[0]}
function applyTheme(){const[bg,fg]=S().theme;document.documentElement.style.setProperty("--bg",bg);document.documentElement.style.setProperty("--fg",fg);
 document.querySelector('meta[name="theme-color"]').content=bg}
function toast(msg){const t=$("#toast");t.textContent=msg;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,2600)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showScreen(name){document.querySelectorAll(".screen").forEach(el=>el.classList.remove("active"));
 $("#screen-"+name).classList.add("active");if(name==="stats")renderStats();if(name==="settings")renderSettings();window.scrollTo(0,0)}
/* ---------- 다이얼 ---------- */
const CX=200,CY=200,R=148;
function polar(min,r=R){const a=(min/60)*Math.PI*2-Math.PI/2;return[CX+r*Math.cos(a),CY+r*Math.sin(a)]}
function buildDial(){
 let ticks="",nums="";
 for(let m=0;m<60;m++){const major=m%5===0;const[x1,y1]=polar(m,R+8);const[x2,y2]=polar(m,R+(major?26:18));
  ticks+=`<line class="${major?"major":""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`}
 for(let m=0;m<60;m+=5){const[x,y]=polar(m,R+46);nums+=`<text x="${x}" y="${y}">${m}</text>`}
 $("#ticks").innerHTML=ticks;$("#numbers").innerHTML=nums;
}
function drawPie(minutes){
 const m=Math.max(0,Math.min(60,minutes));
 if(m<=0){$("#pie").setAttribute("d","")}
 else if(m>=60){$("#pie").setAttribute("d",`M ${CX-R} ${CY} a ${R} ${R} 0 1 0 ${R*2} 0 a ${R} ${R} 0 1 0 ${-R*2} 0`)}
 else{const[x,y]=polar(m);const large=m>30?1:0;
  $("#pie").setAttribute("d",`M ${CX} ${CY} L ${CX} ${CY-R} A ${R} ${R} 0 ${large} 1 ${x} ${y} Z`)}
 const[hx,hy]=polar(m);const h=$("#handle");h.setAttribute("cx",hx);h.setAttribute("cy",hy);
}
/* ---------- 타이머 ---------- */
let timer={state:"idle",setMin:25,totalSec:1500,remainSec:1500,elapsedSec:0,endAt:0,startedAt:null,phase:"focus",round:1,countUp:false,raf:0};
function fmtClock(sec){sec=Math.max(0,Math.round(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
 return h>0?`${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`:`${m}:${String(s).padStart(2,"0")}`}
function renderTimer(){
 const ses=currentSession();$("#sessionName").textContent=ses.name;$("#sessionDot").style.background=ses.color;
 document.querySelector(".stats-session-name").textContent=ses.name;document.querySelector(".stats-dot").style.background=ses.color;
 const big=$("#bigNumber");big.classList.toggle("large",S().numberSize==="large");
 if(timer.state==="idle"){drawPie(timer.setMin);big.textContent=timer.setMin;big.style.visibility="visible";
  $("#timerButtons").hidden=true;$("#phaseLabel").hidden=true;document.title="집중 타이머"}
 else{
  const frac=timer.countUp?(timer.elapsedSec%3600)/60
    :(S().pieDirection==="filling"?(timer.totalSec-timer.remainSec)/60:timer.remainSec/60);
  drawPie(frac);
  big.textContent=timer.countUp?fmtClock(timer.elapsedSec):fmtClock(timer.remainSec);
  big.style.visibility=S().hideTextRunning?"hidden":"visible";
  $("#timerButtons").hidden=false;
  $("#pauseBtn").textContent=timer.state==="paused"?"계속":"일시정지";
  const pl=$("#phaseLabel");
  if(S().pomodoro){pl.hidden=false;pl.textContent=(timer.phase==="focus"?"집중":timer.phase==="break"?"휴식":"긴 휴식")+` · ${timer.round}/${S().pomoRounds}`}
  else pl.hidden=true;
  if(S().liveStatus)document.title=`${timer.countUp?fmtClock(timer.elapsedSec):fmtClock(timer.remainSec)} · ${ses.name}`;
 }
}
function tick(){
 if(timer.state!=="running")return;
 const now=Date.now();
 if(timer.countUp){timer.elapsedSec=(now-timer.startedAt)/1000}
 else{timer.remainSec=Math.max(0,(timer.endAt-now)/1000);timer.elapsedSec=timer.totalSec-timer.remainSec;
  if(timer.remainSec<=0){finishPhase();return}}
 renderTimer();timer.raf=requestAnimationFrame(tick);
}
function startTimer(){
 initAudio();
 if(timer.state==="paused"){timer.state="running";
  if(timer.countUp)timer.startedAt=Date.now()-timer.elapsedSec*1000;else timer.endAt=Date.now()+timer.remainSec*1000;
  tick();updateAmbient();return}
 let minutes=timer.setMin;timer.countUp=false;
 if(S().pomodoro){timer.phase="focus";timer.round=1;minutes=S().pomoFocus}
 else if(minutes===0){if(S().zeroStart==="cumulative"){timer.countUp=true}else minutes=25}
 timer.totalSec=minutes*60;timer.remainSec=timer.totalSec;timer.elapsedSec=0;
 timer.endAt=Date.now()+timer.totalSec*1000;timer.startedAt=Date.now();timer.state="running";
 timer.sessionStart=new Date().toISOString();
 applyWakeLock();tick();updateAmbient();vibrate(30);
}
function pauseTimer(){if(timer.state==="running"){timer.state="paused";cancelAnimationFrame(timer.raf);renderTimer();updateAmbient()}}
function recordSession(seconds){
 if(seconds<30)return null;
 const rec={id:uid(),sessionId:currentSession().id,sessionName:currentSession().name,
  startedAt:timer.sessionStart||new Date(Date.now()-seconds*1000).toISOString(),
  endedAt:new Date().toISOString(),seconds:Math.round(seconds),note:"",updatedAt:new Date().toISOString()};
 data.records.push(rec);save();return rec;
}
function endTimer(finished=false){
 const elapsed=timer.countUp?timer.elapsedSec:timer.elapsedSec;
 const wasFocus=!S().pomodoro||timer.phase==="focus";
 timer.state="idle";cancelAnimationFrame(timer.raf);
 releaseWakeLock();updateAmbient();document.title="집중 타이머";
 const rec=wasFocus?recordSession(elapsed):null;
 renderTimer();
 if(rec&&S().reviewPopup)openReviewModal(rec);
 else if(rec)toast("기록했어");
}
function finishPhase(){
 playAlarm();vibrate([200,100,200]);
 if(!S().pomodoro){endTimer(true);return}
 if(timer.phase==="focus"){
  const rec=recordSession(timer.totalSec);
  const last=timer.round>=S().pomoRounds;
  timer.phase=last?"long":"break";
  timer.totalSec=(last?S().pomoLong:S().pomoBreak)*60;
  if(rec&&S().reviewPopup)openReviewModal(rec);
 }else{
  if(timer.phase==="long"){timer.state="idle";releaseWakeLock();updateAmbient();renderTimer();toast("뽀모도로 완료!");return}
  timer.round++;timer.phase="focus";timer.totalSec=S().pomoFocus*60;timer.sessionStart=new Date().toISOString();
 }
 timer.remainSec=timer.totalSec;timer.elapsedSec=0;timer.endAt=Date.now()+timer.totalSec*1000;timer.state="running";
 tick();updateAmbient();
}
function vibrate(p){const str=S().haptic;if(str==="off"||!navigator.vibrate)return;
 if(Array.isArray(p))navigator.vibrate(p.map(v=>str==="weak"?Math.round(v/3):v));
 else navigator.vibrate(str==="weak"?Math.round(p/3):p)}
/* 다이얼 드래그 */
(function(){
 const wrap=$("#dialWrap");let dragging=false,moved=false,startY=0;
 function minutesFromEvent(e){const r=wrap.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*400-CX,y=(e.clientY-r.top)/r.height*400-CY;
  let deg=Math.atan2(y,x)*180/Math.PI+90;if(deg<0)deg+=360;
  return Math.round(deg/360*60)%60}
 wrap.addEventListener("pointerdown",e=>{dragging=true;moved=false;startY=e.clientY;wrap.setPointerCapture(e.pointerId);
  if(timer.state==="idle"){timer.setMin=minutesFromEvent(e);renderTimer()}});
 wrap.addEventListener("pointermove",e=>{if(!dragging)return;
  if(Math.abs(e.clientY-startY)>6)moved=true;
  if(timer.state==="idle"&&moved){timer.setMin=minutesFromEvent(e);renderTimer()}});
 wrap.addEventListener("pointerup",e=>{dragging=false;
  if(!moved){if(timer.state==="idle")startTimer();else if(timer.state==="running")pauseTimer();else startTimer()}});
})();
$("#pauseBtn").onclick=()=>timer.state==="running"?pauseTimer():startTimer();
$("#endBtn").onclick=()=>endTimer(false);
$("#sessionTitle").onclick=openSessionPicker;
$("#statsSessionBtn").onclick=openSessionPicker;
document.querySelector(".stats-title").onclick=()=>showScreen("timer");
/* 스와이프: 타이머↔통계, 통계에서 더 올리면 설정 */
(function(){let y0=null;
 document.addEventListener("touchstart",e=>{y0=e.touches[0].clientY},{passive:true});
 document.addEventListener("touchend",e=>{if(y0===null)return;const dy=e.changedTouches[0].clientY-y0;y0=null;
  const cur=document.querySelector(".screen.active").id;
  if(cur==="screen-timer"&&dy<-70)showScreen("stats");
  else if(cur==="screen-stats"&&dy>70&&window.scrollY<10)showScreen("timer")},{passive:true});
})();
/* ---------- 모달 ---------- */
function openModal(html){$("#modalBox").innerHTML=html;$("#modalBackdrop").hidden=false}
function closeModal(){$("#modalBackdrop").hidden=true;$("#modalBox").innerHTML=""}
$("#modalBackdrop").addEventListener("click",e=>{if(e.target.id==="modalBackdrop")closeModal()});
function confirmModal(title,body,okLabel,onOk,danger=false){
 openModal(`<h3>${esc(title)}</h3><div class="note" style="margin:0">${esc(body)}</div>
 <div class="actions"><button id="mCancel">취소</button><button id="mOk" class="${danger?"danger":"primary"}">${esc(okLabel)}</button></div>`);
 $("#mCancel").onclick=closeModal;$("#mOk").onclick=()=>{closeModal();onOk()};
}
function openSessionPicker(){
 openModal(`<h3>세션</h3>`+data.sessions.map(s=>
  `<button class="list-item" data-pick="${s.id}"><span class="session-dot" style="background:${s.color}"></span>${esc(s.name)}${s.id===S().currentSessionId?" ✓":""}</button>`).join("")+
  `<div class="actions"><button id="mStats">통계</button><button id="mSettings" class="primary">설정</button></div>`);
 document.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{S().currentSessionId=b.dataset.pick;save();closeModal();renderTimer();renderStats()});
 $("#mStats").onclick=()=>{closeModal();showScreen("stats")};
 $("#mSettings").onclick=()=>{closeModal();showScreen("settings")};
}
function openReviewModal(rec){
 openModal(`<h3>회고</h3><div class="note" style="margin:0 0 14px">${esc(rec.sessionName)} · ${fmtDuration(rec.seconds)} 집중했어. 한 줄 남길래?</div>
 <textarea id="reviewText" rows="3" placeholder="회고"></textarea>
 <div class="actions"><button id="mSkip">건너뛰기</button><button id="mSave" class="primary">저장</button></div>`);
 $("#mSkip").onclick=closeModal;
 $("#mSave").onclick=()=>{rec.note=$("#reviewText").value.trim();rec.updatedAt=new Date().toISOString();save();closeModal();toast("기록했어")};
}
function fmtDuration(sec){const h=Math.floor(sec/3600),m=Math.round(sec%3600/60);
 if(h&&m)return`${h}시간 ${m}분`;if(h)return`${h}시간`;return`${Math.max(1,m)}분`}
function fmtHM(sec){const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);
 return`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`}
/* ---------- 통계 ---------- */
function shifted(d){const x=new Date(d);x.setHours(x.getHours()-S().dayStartHour);return x}
function dayKey(d){const x=shifted(d);return`${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`}
function startOfDay(d){const x=shifted(d);x.setHours(0,0,0,0);x.setHours(x.getHours()+S().dayStartHour);return x}
function sumBetween(from,to){const sid=S().currentSessionId;
 return data.records.filter(r=>r.sessionId===sid&&new Date(r.startedAt)>=from&&new Date(r.startedAt)<to)
  .reduce((a,r)=>a+r.seconds,0)}
function renderStats(){
 renderTimer();
 const now=new Date(),today=startOfDay(now),tomorrow=new Date(today.getTime()+864e5);
 const dow=(shifted(now).getDay()-S().weekStart+7)%7;
 const weekStart=new Date(today.getTime()-dow*864e5);
 const sd=shifted(now);const monthStart=startOfDay(new Date(sd.getFullYear(),sd.getMonth(),1));
 const nextMonth=startOfDay(new Date(sd.getFullYear(),sd.getMonth()+1,1));
 $("#stToday").textContent=fmtHM(sumBetween(today,tomorrow));
 $("#stWeek").textContent=fmtHM(sumBetween(weekStart,new Date(weekStart.getTime()+7*864e5)));
 $("#stMonth").textContent=fmtHM(sumBetween(monthStart,nextMonth));
 $("#st7").textContent=fmtHM(sumBetween(new Date(today.getTime()-6*864e5),tomorrow));
 $("#st28").textContent=fmtHM(sumBetween(new Date(today.getTime()-27*864e5),tomorrow));
 const sid=S().currentSessionId;
 const recent=data.records.filter(r=>r.sessionId===sid).slice().sort((a,b)=>new Date(b.startedAt)-new Date(a.startedAt)).slice(0,3);
 $("#reviewCard").innerHTML=recent.length?recent.map(r=>{const d=new Date(r.startedAt);
  const h=d.getHours(),ampm=h<12?"오전":"오후",h12=h%12||12;
  const dur=r.seconds>=3600?`${Math.floor(r.seconds/3600)}<small>시간</small>${r.seconds%3600>=60?" "+Math.round(r.seconds%3600/60)+"<small>분</small>":""}`:`${Math.max(1,Math.round(r.seconds/60))}<small>분</small>`;
  return`<div class="review-cell"><div class="review-date">${d.getMonth()+1}월 ${d.getDate()}일</div><div class="review-dur">${dur}</div><div class="review-time">${ampm} ${h12}:${String(d.getMinutes()).padStart(2,"0")}</div>${r.note?`<div class="note" style="margin:0">${esc(r.note)}</div>`:""}</div>`}).join("")
  :`<div class="review-empty">아직 기록이 없어</div>`;
 /* 월간 차트 */
 const daysInMonth=new Date(sd.getFullYear(),sd.getMonth()+1,0).getDate();
 const perDay={};let count=0,total=0;
 data.records.filter(r=>r.sessionId===sid&&new Date(r.startedAt)>=monthStart&&new Date(r.startedAt)<nextMonth)
  .forEach(r=>{const k=shifted(r.startedAt).getDate();perDay[k]=(perDay[k]||0)+r.seconds;count++;total+=r.seconds});
 const W=640,H=340,padL=44,padB=64,plotH=H-padB-10,maxH=8;
 let svg=`<svg viewBox="0 0 ${W} ${H}" style="width:100%">`;
 for(let h=0;h<=maxH;h++){const y=10+plotH-(h/maxH)*plotH;
  svg+=`<text x="${padL-14}" y="${y+6}" fill="var(--fg)" font-size="19" text-anchor="end">${h}</text><line x1="${padL}" y1="${y}" x2="${W}" y2="${y}" stroke="var(--fg)" stroke-width="${h===0?2.5:1}" opacity="${h===0?1:.55}"/>`}
 const bw=(W-padL)/daysInMonth;
 for(let d=1;d<=daysInMonth;d++){const sec=perDay[d]||0;if(sec>0){const bh=Math.min(1,sec/3600/maxH)*plotH;
   svg+=`<rect x="${padL+(d-1)*bw+1}" y="${10+plotH-bh}" width="${Math.max(2,bw-2)}" height="${bh}" fill="var(--fg)"/>`}
  if(d===1||d%2===1||d===daysInMonth)svg+=`<text x="${padL+(d-.5)*bw}" y="${H-padB+30}" fill="var(--fg)" font-size="18" text-anchor="middle">${d}</text>`}
 svg+=`<text x="${W/2}" y="${H-4}" fill="var(--fg)" font-size="23" text-anchor="middle">${sd.getFullYear()}년 ${sd.getMonth()+1}월</text></svg>`;
 $("#chart").innerHTML=svg;
 $("#sumCount").textContent=count+"회";$("#sumTotal").textContent=fmtDuration(total);
}
/* ---------- 오디오 ---------- */
let AC=null,ambientNodes=null,ambientTimers=[];
function initAudio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}
 if(AC&&AC.state==="suspended")AC.resume()}
function tone(freq,dur=1.2,type="sine",gain=.25,when=0,partials=[]){
 if(!AC)return;const t=AC.currentTime+when;
 [[freq,1],...partials].forEach(([f,g])=>{const o=AC.createOscillator(),gn=AC.createGain();
  o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(gain*g,t);
  gn.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(gn).connect(AC.destination);o.start(t);o.stop(t+dur+.05)});
}
function playAlarm(kind=S().alarm){
 initAudio();if(!AC&&kind!=="vibrate")return;
 switch(kind){
  case"mute":break;
  case"vibrate":vibrate([300,120,300,120,300]);break;
  case"clearBell":tone(1568,2.2,"sine",.28,0,[[3136,.35],[4704,.12]]);break;
  case"warmBell":tone(880,2.6,"sine",.3,0,[[1320,.4],[1760,.2]]);tone(660,2.6,"sine",.18,.15);break;
  case"brightBell":tone(2093,1.8,"triangle",.3,0,[[4186,.3]]);tone(2637,1.6,"triangle",.2,.12);break;
  case"softPiano":[523,659,784].forEach((f,i)=>tone(f,1.8,"triangle",.24,i*.18,[[f*2,.25]]));break;
  case"brightGlass":[2637,3136,3520].forEach((f,i)=>tone(f,1.4,"sine",.18,i*.1,[[f*2.7,.15]]));break;
  case"softGlass":tone(1760,2.4,"sine",.16,0,[[2637,.3]]);tone(2217,2.2,"sine",.1,.25);break;
  case"sparkleGlass":[2093,2637,3136,4186].forEach((f,i)=>tone(f,1.1,"sine",.15,i*.09));break;
  case"marimba":[784,988,1175].forEach((f,i)=>tone(f,.55,"sine",.34,i*.16,[[f*3.9,.18]]));break;
  case"cosmic":[392,587,880,1175].forEach((f,i)=>tone(f,2.4,"sine",.13,i*.22,[[f*1.5,.3]]));break;
  case"digital":[988,988,1319].forEach((f,i)=>tone(f,.28,"square",.07,i*.22));break;
 }
}
function noiseBuffer(){const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=Math.random()*2-1;return buf}
function stopAmbient(){ambientTimers.forEach(clearInterval);ambientTimers=[];
 if(ambientNodes){ambientNodes.forEach(n=>{try{n.stop()}catch(e){}try{n.disconnect()}catch(e){}});ambientNodes=null}}
function startAmbient(kind){
 stopAmbient();initAudio();if(!AC||kind==="mute")return;
 const src=AC.createBufferSource();src.buffer=noiseBuffer();src.loop=true;
 const filter=AC.createBiquadFilter(),gain=AC.createGain();gain.gain.value=.12;
 src.connect(filter).connect(gain).connect(AC.destination);ambientNodes=[src,gain];
 const lfo=(rate,depth,base)=>{const o=AC.createOscillator(),g=AC.createGain();
  o.frequency.value=rate;g.gain.value=depth;o.connect(g).connect(gain.gain);gain.gain.value=base;o.start();ambientNodes.push(o)};
 if(kind==="rain"){filter.type="lowpass";filter.frequency.value=1400;gain.gain.value=.14}
 else if(kind==="stream"){filter.type="bandpass";filter.frequency.value=900;filter.Q.value=.6;lfo(.4,.035,.09)}
 else if(kind==="shore"){filter.type="lowpass";filter.frequency.value=520;lfo(.09,.075,.1)}
 else if(kind==="forest"){filter.type="lowpass";filter.frequency.value=420;lfo(.05,.03,.055);
  ambientTimers.push(setInterval(()=>{if(Math.random()<.65){const f=2400+Math.random()*1400;
   tone(f,.16,"sine",.035);tone(f*1.18,.13,"sine",.028,.19)}},3400))}
 else if(kind==="fireplace"){filter.type="lowpass";filter.frequency.value=300;gain.gain.value=.05;
  ambientTimers.push(setInterval(()=>{if(Math.random()<.8){
   const b=AC.createBufferSource();b.buffer=noiseBuffer();
   const bf=AC.createBiquadFilter();bf.type="highpass";bf.frequency.value=1800;
   const bg=AC.createGain();const t=AC.currentTime;
   bg.gain.setValueAtTime(.12+Math.random()*.15,t);bg.gain.exponentialRampToValueAtTime(.0001,t+.05+Math.random()*.06);
   b.connect(bf).connect(bg).connect(AC.destination);b.start();b.stop(t+.15)}},260))}
 src.start();
}
function updateAmbient(){
 const should=S().ambient!=="mute"&&(!S().ambientOnlyRunning||timer.state==="running");
 if(should)startAmbient(S().ambient);else stopAmbient();
}
/* Wake Lock / 전체화면 */
let wakeLockObj=null;
async function applyWakeLock(){if(!S().wakeLock||timer.state!=="running")return;
 try{wakeLockObj=await navigator.wakeLock.request("screen")}catch(e){}}
function releaseWakeLock(){if(wakeLockObj){wakeLockObj.release().catch(()=>{});wakeLockObj=null}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){applyWakeLock();pullRemote({quiet:true})}});
/* ---------- 설정 ---------- */
let activeTab="session";
function toggleRow(label,key,extra=""){return`<div class="set-row"><span>${label}${extra}</span><button class="toggle ${S()[key]?"on":""}" data-toggle="${key}" aria-label="${label}"></button></div>`}
function wheelRow(label,cur,prev,next,dataAttr){return`<div class="set-row"><span>${label}</span><span class="wheel"><span class="dim">${prev}</span><button class="cur" ${dataAttr}>${cur}</button><span class="dim">${next}</span></span></div>`}
function renderSettings(){
 $("#settingsTabs").innerHTML=TABS.map(([id,label])=>`<button class="tab ${id===activeTab?"active":""}" data-tab="${id}">${label}</button>`).join("");
 document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{activeTab=b.dataset.tab;renderSettings();
  b.scrollIntoView({inline:"center",block:"nearest"})});
 const body=$("#settingsBody");let h="";
 if(activeTab==="session"){
  h=`<h2>세션</h2><div class="set-card">`+data.sessions.map(s=>
   `<div class="set-row"><span><span class="session-dot" style="background:${s.color}"></span>${esc(s.name)}</span><button class="gear" data-edit-session="${s.id}">⚙</button></div>`).join("")+
   `<button class="set-row center" id="addSession">+ 세션 추가</button></div>`;
 }
 else if(activeTab==="theme"){
  h=`<h2>테마</h2><div class="theme-grid">`+THEMES.map((t,i)=>
   `<button class="swatch ${S().theme[0]===t[0]&&S().theme[1]===t[1]?"selected":""}" data-theme="${i}" style="background:linear-gradient(to bottom right,${t[0]} 50%,${t[1]} 50%)" aria-label="테마 ${i+1}"></button>`).join("")+`</div>`;
 }
 else if(activeTab==="alarm"){
  h=`<h2>알림음</h2><div class="set-card"><div class="sound-grid">`+ALARMS.map(([id,label])=>
   `<button class="set-row ${id==="mute"||id==="vibrate"?"wide":""} ${S().alarm===id?"selected":""}" data-alarm="${id}">${label}</button>`).join("")+`</div></div>`;
 }
 else if(activeTab==="ambient"){
  h=`<h2>배경음악</h2><div class="set-card">`+AMBIENTS.map(([id,label])=>
   `<button class="set-row center ${S().ambient===id?"selected":""}" data-ambient="${id}">${label}</button>`).join("")+
   toggleRow("타이머 실행 중에만 재생","ambientOnlyRunning")+`</div>
   <div class="note">소리는 기기에서 직접 합성해서 재생해. 선택하면 바로 미리 들려줘.</div>`;
 }
 else if(activeTab==="timer"){
  const pieSvg=(fill)=>`<svg viewBox="0 0 100 100"><path d="M50 50 L50 6 A44 44 0 1 1 19 81 Z" fill="${fill}"/></svg>`;
  h=`<h2>타이머</h2><div class="set-card">
   <div class="pie-choice">
    <button data-pie="filling" class="${S().pieDirection==="filling"?"selected":""}">${pieSvg(S().pieDirection==="filling"?"var(--bg)":"var(--fg)")}</button>
    <button data-pie="emptying" class="${S().pieDirection==="emptying"?"selected":""}">${pieSvg(S().pieDirection==="emptying"?"var(--bg)":"var(--fg)")}</button>
   </div>
   ${toggleRow("실행 중 텍스트 숨기기","hideTextRunning")}
   ${wheelRow("0분 시작 동작",S().zeroStart==="quick"?"빠른 시작":"누적 타이머",S().zeroStart==="quick"?"":"빠른 시작",S().zeroStart==="quick"?"누적 타이머":"",'data-cycle="zeroStart"')}
   ${wheelRow("숫자 크기",S().numberSize==="normal"?"기본":"크게",S().numberSize==="normal"?"":"기본",S().numberSize==="normal"?"크게":"",'data-cycle="numberSize"')}
   ${wheelRow("햅틱 강도",{off:"끔",weak:"약함",normal:"보통",strong:"강함"}[S().haptic],"","",'data-cycle="haptic"')}
  </div><div class="note">왼쪽 파이는 시간이 갈수록 채워지고, 오른쪽은 비워져. 햅틱은 진동을 지원하는 기기에서만 동작해.</div>`;
 }
 else if(activeTab==="habit"){
  const dayNames=["일","월","화","수","목","금","토"];
  h=`<h2>습관</h2><div class="set-card">${toggleRow("습관 알림 허용","habitNotify")}
   <button class="set-row center" id="addHabit">습관 목록 · 추가</button></div>`+
   (data.habits.length?`<div class="set-card">`+data.habits.map(hb=>
    `<div class="set-row"><span>${esc(hb.name)}<span class="sub">${hb.days.map(d=>dayNames[d]).join(" ")} · ${hb.time}</span></span><button class="gear" data-del-habit="${hb.id}">🗑</button></div>`).join("")+`</div>`:"")+
   `<div class="note">웹앱이라 알림은 이 페이지가 열려 있을 때만 와. 브라우저 알림 권한을 허용해줘.</div>`;
 }
 else if(activeTab==="pomodoro"){
  h=`<h2>뽀모도로</h2><div class="set-card">${toggleRow("뽀모도로 모드","pomodoro")}
   ${wheelRow("집중 시간",S().pomoFocus+"분","","",'data-cycle="pomoFocus"')}
   ${wheelRow("휴식 시간",S().pomoBreak+"분","","",'data-cycle="pomoBreak"')}
   ${wheelRow("긴 휴식 시간",S().pomoLong+"분","","",'data-cycle="pomoLong"')}
   ${wheelRow("반복 횟수",S().pomoRounds+"회","","",'data-cycle="pomoRounds"')}
  </div><div class="note">값을 누르면 다음 값으로 바뀌어. 집중이 끝나면 휴식으로 자동 진행돼.</div>`;
 }
 else if(activeTab==="calendar"){
  h=`<h2>캘린더</h2><div class="set-card"><button class="set-row center" id="exportIcs">완료 세션 .ics 파일로 내보내기</button></div>
  <div class="note">웹앱은 아이폰 캘린더에 직접 동기화할 수 없어서, 완료한 세션을 .ics 파일로 내려받아 캘린더 앱에 가져오는 방식으로 구현했어.</div>`;
 }
 else if(activeTab==="appblock"){
  h=`<h2>앱 차단</h2><div class="set-card">${toggleRow("앱 차단 모드","appBlock")}</div>
  <div class="note">웹앱에서는 다른 앱을 막을 수 없어요. 이 토글은 설정만 저장되고 실제로 앱을 차단하지는 않아. 앱 차단은 아이폰 설정의 스크린 타임 &gt; 앱 시간 제한을 이용해줘.</div>`;
 }
 else if(activeTab==="stats"){
  const hourLabel=x=>x===0?"오전 12시":x<12?`오전 ${x}시`:x===12?"오후 12시":`오후 ${x-12}시`;
  h=`<h2>통계</h2><div class="set-card">
   ${wheelRow("하루 시작 시간",hourLabel(S().dayStartHour),hourLabel((S().dayStartHour+23)%24),hourLabel((S().dayStartHour+1)%24),'data-cycle="dayStartHour"')}
   ${wheelRow("한 주의 첫째 날",S().weekStart===0?"일요일":"월요일",S().weekStart===0?"":"일요일",S().weekStart===0?"월요일":"",'data-cycle="weekStart"')}
  </div><div class="note">값을 누르면 바뀌고, 통계 계산에 바로 반영돼.</div>`;
 }
 else if(activeTab==="etc"){
  h=`<h2>기타</h2><div class="set-card">
   ${toggleRow("실시간 현황","liveStatus",'<span class="sub">실행 중 탭 제목에 남은 시간 표시</span>')}
   ${toggleRow("회고 자동 팝업","reviewPopup")}
   ${toggleRow("화면 꺼짐 방지","wakeLock")}
   ${toggleRow("상태 막대 숨기기 (전체화면)","fullscreen")}
  </div>
  <h2>GitHub 동기화</h2><div class="set-card"><div style="padding:8px 28px 28px">
   <div class="field"><label>이름 (예: haedo)</label><input id="syncName" value="${esc(config.name||"")}" autocomplete="off"></div>
   <div class="field"><label>토큰</label><input id="syncToken" type="password" value="${esc(config.token||"")}" autocomplete="off"></div>
   <div class="note" id="syncStatus">${config.name&&config.token?"연결 정보가 저장돼 있어.":"동기화 없이도 이 기기에 기록이 저장돼."}</div>
   <div class="actions" style="display:flex;gap:12px;margin-top:20px">
    <button class="pill-btn" id="syncSave" style="flex:1">저장하고 동기화</button>
    <button class="pill-btn" id="syncNow" style="flex:1">지금 동기화</button>
   </div>
  </div></div>
  <div class="note">토큰은 이 기기 브라우저에만 저장돼. 토큰이 접근할 수 있는 비공개 레포 하나를 찾아서 그 안에 기록을 저장해. 다른 기기에서도 같은 이름과 토큰을 넣으면 이어져.</div>
  <button class="set-row center" id="backTimer" style="margin-top:40px">← 타이머로 돌아가기</button>
  <div class="version">집중 타이머 v1</div>`;
 }
 body.innerHTML=h;
 bindSettings();
}
function bindSettings(){
 document.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=async()=>{
  const k=b.dataset.toggle;S()[k]=!S()[k];save();
  if(k==="habitNotify"&&S()[k]&&"Notification"in window)await Notification.requestPermission();
  if(k==="fullscreen"){try{S()[k]?await document.documentElement.requestFullscreen():await document.exitFullscreen()}catch(e){toast("이 브라우저에서는 전체화면을 쓸 수 없어")}}
  if(k==="ambientOnlyRunning")updateAmbient();
  if(k==="wakeLock")S()[k]?applyWakeLock():releaseWakeLock();
  renderSettings();renderTimer()});
 document.querySelectorAll("[data-theme]").forEach(b=>b.onclick=()=>{S().theme=THEMES[+b.dataset.theme];save();applyTheme();renderSettings();renderTimer()});
 document.querySelectorAll("[data-alarm]").forEach(b=>b.onclick=()=>{S().alarm=b.dataset.alarm;save();renderSettings();playAlarm()});
 document.querySelectorAll("[data-ambient]").forEach(b=>b.onclick=()=>{S().ambient=b.dataset.ambient;save();renderSettings();
  if(S().ambient==="mute")stopAmbient();else startAmbient(S().ambient)});
 document.querySelectorAll("[data-pie]").forEach(b=>b.onclick=()=>{S().pieDirection=b.dataset.pie;save();renderSettings();renderTimer()});
 const cycles={zeroStart:["quick","cumulative"],numberSize:["normal","large"],haptic:["off","weak","normal","strong"],
  pomoFocus:[15,20,25,30,45,50,60],pomoBreak:[3,5,10,15],pomoLong:[10,15,20,30],pomoRounds:[2,3,4,5,6],
  dayStartHour:[0,1,2,3,4,5,6],weekStart:[0,1]};
 document.querySelectorAll("[data-cycle]").forEach(b=>b.onclick=()=>{const k=b.dataset.cycle,arr=cycles[k];
  S()[k]=arr[(arr.indexOf(S()[k])+1)%arr.length];save();renderSettings();renderTimer();if(k==="haptic")vibrate(60)});
 document.querySelectorAll("[data-edit-session]").forEach(b=>b.onclick=()=>openSessionEditor(b.dataset.editSession));
 const addS=$("#addSession");if(addS)addS.onclick=()=>openSessionEditor(null);
 const addH=$("#addHabit");if(addH)addH.onclick=openHabitEditor;
 document.querySelectorAll("[data-del-habit]").forEach(b=>b.onclick=()=>{
  const hb=data.habits.find(x=>x.id===b.dataset.delHabit);
  confirmModal("습관 삭제",`'${hb.name}' 습관을 삭제할까?`,"삭제",()=>{
   data.habits=data.habits.filter(x=>x.id!==hb.id);data.deleted[hb.id]=new Date().toISOString();save();renderSettings()},true)});
 const ics=$("#exportIcs");if(ics)ics.onclick=exportIcs;
 const back=$("#backTimer");if(back)back.onclick=()=>showScreen("timer");
 const ss=$("#syncSave");if(ss)ss.onclick=async()=>{
  config={name:$("#syncName").value.trim(),token:$("#syncToken").value.trim()};saveConfig();
  $("#syncStatus").textContent="동기화 중…";
  const ok=await syncNow();$("#syncStatus").textContent=ok?"동기화 완료":"동기화 실패 — 이름과 토큰, 레포 권한을 확인해줘"};
 const sn=$("#syncNow");if(sn)sn.onclick=async()=>{$("#syncStatus").textContent="동기화 중…";
  const ok=await syncNow();$("#syncStatus").textContent=ok?"동기화 완료":"동기화 실패 — 이름과 토큰을 확인해줘"};
}
function openSessionEditor(id){
 const ses=id?data.sessions.find(s=>s.id===id):{name:"",color:SESSION_COLORS[0]};
 let color=ses.color;
 openModal(`<h3>${id?"세션 편집":"세션 추가"}</h3>
  <div class="field"><label>이름</label><input id="sesName" value="${esc(ses.name)}" placeholder="세션 이름"></div>
  <div class="field"><label>색상</label><div class="color-row">${SESSION_COLORS.map(c=>
   `<button class="color-chip ${c===color?"selected":""}" data-color="${c}" style="background:${c}"></button>`).join("")}</div></div>
  <div class="actions">${id&&data.sessions.length>1?'<button id="mDel" class="danger">삭제</button>':""}
  <button id="mCancel">취소</button><button id="mSave" class="primary">저장</button></div>`);
 document.querySelectorAll("[data-color]").forEach(b=>b.onclick=()=>{color=b.dataset.color;
  document.querySelectorAll("[data-color]").forEach(x=>x.classList.toggle("selected",x===b))});
 $("#mCancel").onclick=closeModal;
 $("#mSave").onclick=()=>{const name=$("#sesName").value.trim();if(!name){toast("이름을 입력해줘");return}
  if(id){ses.name=name;ses.color=color}else{const ns={id:uid(),name,color};data.sessions.push(ns);S().currentSessionId=ns.id}
  save();closeModal();renderSettings();renderTimer()};
 const del=$("#mDel");if(del)del.onclick=()=>confirmModal("세션 삭제",`'${ses.name}' 세션을 삭제할까? 기록은 남아 있어.`,"삭제",()=>{
  data.sessions=data.sessions.filter(s=>s.id!==id);
  if(S().currentSessionId===id)S().currentSessionId=data.sessions[0].id;
  save();renderSettings();renderTimer()},true);
}
function openHabitEditor(){
 let days=[1,2,3,4,5];const dayNames=["일","월","화","수","목","금","토"];
 openModal(`<h3>습관 추가</h3>
  <div class="field"><label>이름</label><input id="habitName" placeholder="예: 보안 공부"></div>
  <div class="field"><label>요일</label><div class="day-row">${dayNames.map((d,i)=>
   `<button class="day-chip ${days.includes(i)?"on":""}" data-day="${i}">${d}</button>`).join("")}</div></div>
  <div class="field"><label>시간</label><input id="habitTime" type="time" value="09:00"></div>
  <div class="actions"><button id="mCancel">취소</button><button id="mSave" class="primary">저장</button></div>`);
 document.querySelectorAll("[data-day]").forEach(b=>b.onclick=()=>{const d=+b.dataset.day;
  days=days.includes(d)?days.filter(x=>x!==d):[...days,d].sort();b.classList.toggle("on")});
 $("#mCancel").onclick=closeModal;
 $("#mSave").onclick=async()=>{const name=$("#habitName").value.trim();if(!name){toast("이름을 입력해줘");return}
  data.habits.push({id:uid(),name,days,time:$("#habitTime").value||"09:00",updatedAt:new Date().toISOString()});
  save();closeModal();renderSettings();
  if(S().habitNotify&&"Notification"in window&&Notification.permission==="default")await Notification.requestPermission()};
}
/* 습관 알림 (페이지 열려 있을 때) */
setInterval(()=>{if(!S().habitNotify)return;const now=new Date();
 const hhmm=`${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
 data.habits.forEach(hb=>{if(hb.days.includes(now.getDay())&&hb.time===hhmm&&hb._last!==now.toDateString()){
  hb._last=now.toDateString();
  if("Notification"in window&&Notification.permission==="granted")new Notification("습관 시간",{body:hb.name});
  toast(`습관 시간: ${hb.name}`);playAlarm()}})},20000);
/* .ics 내보내기 */
function exportIcs(){
 if(!data.records.length){toast("아직 완료한 세션이 없어");return}
 const fmt=d=>new Date(d).toISOString().replace(/[-:]/g,"").split(".")[0]+"Z";
 const events=data.records.map(r=>["BEGIN:VEVENT",`UID:${r.id}@focus-timer`,`DTSTAMP:${fmt(new Date())}`,
  `DTSTART:${fmt(r.startedAt)}`,`DTEND:${fmt(r.endedAt)}`,`SUMMARY:${r.sessionName} 집중${r.note?" - "+r.note:""}`,"END:VEVENT"].join("\r\n"));
 const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//focus-timer//KO",...events,"END:VCALENDAR"].join("\r\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));
 a.download="focus-sessions.ics";a.click();URL.revokeObjectURL(a.href);toast(".ics 파일을 내려받았어");
}
/* ---------- GitHub 동기화 (타임일기와 같은 방식) ---------- */
let remoteSha="",syncTimer=0,syncing=false;
function isConfigured(){return Boolean(config.name&&config.token)}
function ghHeaders(){return{"Accept":"application/vnd.github+json","Authorization":`Bearer ${config.token.trim()}`,"X-GitHub-Api-Version":"2022-11-28"}}
async function ensureRepo(){
 if(config.repoFullName)return;
 const res=await fetch("https://api.github.com/user/repos?visibility=private&affiliation=owner&per_page=100",{headers:ghHeaders(),cache:"no-store"});
 if(!res.ok)throw new Error("repo list "+res.status);
 let candidates=(await res.json()).filter(r=>r.private);
 if(candidates.length>1){const named=candidates.filter(r=>/focus|timer|data/i.test(r.name));
  if(named.length===1)candidates=named}
 if(candidates.length!==1)throw new Error("토큰을 비공개 레포 하나에만 허용해줘");
 config.repoFullName=candidates[0].full_name;config.branch=candidates[0].default_branch||"main";saveConfig();
}
function dataPath(){return`focus-timer/${config.name.trim()}/data.json`}
function encodePath(p){return p.split("/").map(encodeURIComponent).join("/")}
function utf8ToBase64(t){const b=new TextEncoder().encode(t);let s="";b.forEach(x=>s+=String.fromCharCode(x));return btoa(s)}
function base64ToUtf8(b){const bin=atob(b.replace(/\s/g,""));return new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0)))}
async function ghContents(path,options={}){
 await ensureRepo();const[owner,repo]=config.repoFullName.split("/");
 const res=await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodePath(path)}${options.query||""}`,
  {method:options.method||"GET",headers:{...ghHeaders(),...(options.body?{"Content-Type":"application/json"}:{})},
   body:options.body?JSON.stringify(options.body):undefined,cache:"no-store"});
 if(res.status===404&&options.allow404)return null;
 if(!res.ok)throw new Error("github "+res.status);
 return res.status===204?null:res.json();
}
function mergeData(local,remote){
 if(!remote)return local;
 const deleted={...(remote.deleted||{}),...(local.deleted||{})};
 const mergeList=(a,b)=>{const m=new Map();
  [...(b||[]),...(a||[])].forEach(x=>{const e=m.get(x.id);
   if(!e||(x.updatedAt||"")>(e.updatedAt||""))m.set(x.id,x)});
  return[...m.values()].filter(x=>!deleted[x.id]||(x.updatedAt||"")>deleted[x.id])};
 const sessions=mergeList(local.sessions,remote.sessions);
 return{version:1,updatedAt:new Date().toISOString(),
  sessions:sessions.length?sessions:local.sessions,
  records:mergeList(local.records,remote.records).sort((a,b)=>new Date(a.startedAt)-new Date(b.startedAt)),
  habits:mergeList(local.habits,remote.habits),deleted,
  settings:(local.updatedAt||"")>=(remote.updatedAt||"")?local.settings:{...local.settings,...remote.settings}};
}
async function pullRemote({quiet=false}={}){
 if(!isConfigured()||syncing)return false;syncing=true;
 try{const file=await ghContents(dataPath(),{query:`?ref=${encodeURIComponent(config.branch||"main")}`,allow404:true});
  if(file){let content=file.content;
   if(!content){const[owner,repo]=config.repoFullName.split("/");
    const blob=await(await fetch(`https://api.github.com/repos/${owner}/${repo}/git/blobs/${file.sha}`,{headers:ghHeaders(),cache:"no-store"})).json();
    content=blob.content}
   data=mergeData(data,JSON.parse(base64ToUtf8(content)));remoteSha=file.sha;
   localStorage.setItem(DATA_KEY,JSON.stringify(data));applyTheme();renderTimer()}
  syncing=false;return true;
 }catch(e){syncing=false;if(!quiet)console.warn(e);return false}
}
async function pushRemote(){
 if(!isConfigured())return false;
 try{const body={message:"focus timer sync",content:utf8ToBase64(JSON.stringify(data)),branch:config.branch||"main"};
  if(remoteSha)body.sha=remoteSha;
  const res=await ghContents(dataPath(),{method:"PUT",body});
  if(res&&res.content)remoteSha=res.content.sha;
  return true;
 }catch(e){console.warn(e);return false}
}
async function syncNow(){if(!isConfigured())return false;
 const pulled=await pullRemote();if(!pulled)return false;return pushRemote()}
function scheduleSync(){if(!isConfigured())return;clearTimeout(syncTimer);
 syncTimer=setTimeout(()=>pushRemote(),2500)}
/* ---------- 초기화 ---------- */
buildDial();applyTheme();renderTimer();
if(isConfigured())pullRemote({quiet:true});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
