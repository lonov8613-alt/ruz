let schedule=[],weekOffset=0,groupMode="all";
const $=id=>document.getElementById(id);
const ruDate=d=>new Date(d+"T12:00:00").toLocaleDateString("ru-RU",{day:"numeric",month:"long"});
const dayNames=["Вс","Пн","Вт","Ср","Чт","Пт","Сб"];
function localISO(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function mondayOf(d){let x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x}
function filtered(){return schedule.filter(x=>groupMode==="all"||x.group==="МС241"||x.group==="Поток: МС241; МС2"||x.group===groupMode)}
function isExam(x){return /зач[её]т|экзамен|консультац/i.test(x.type)}
function lessonKind(type){
 const t=String(type||'').toLowerCase();
 if(/лекц/.test(t)) return 'lecture';
 if(/практич/.test(t)) return 'practice';
 if(/лаборатор/.test(t)) return 'lab';
 if(/зач[её]т/.test(t)) return 'credit';
 return 'default';
}
function render(){
 const now=new Date(),today=localISO(now),m=mondayOf(now);m.setDate(m.getDate()+weekOffset*7);
 const days=Array.from({length:7},(_,i)=>{let d=new Date(m);d.setDate(m.getDate()+i);return d});
 const data=filtered();
 $("weekLabel").textContent=`${ruDate(localISO(days[0]))} — ${ruDate(localISO(days[6]))}`;
 $("weekGrid").innerHTML=days.map(d=>{
   const key=localISO(d),items=data.filter(x=>x.date===key).sort((a,b)=>a.start.localeCompare(b.start));
   return `<article class="day-card ${key===today?"today":""}"><div class="day-title"><b>${dayNames[d.getDay()]}</b><span>${d.toLocaleDateString("ru-RU",{day:"numeric",month:"short"})}</span></div>${items.length?items.map(x=>`<div class="lesson lesson--${lessonKind(x.type)}"><time>${x.start}–${x.end}</time><strong>${esc(x.subject)}</strong><div class="meta">${esc(x.type)}<br>${esc(x.room)}<br>${esc(x.teacher)}<br>${esc(x.group)}</div></div>`).join(""):'<div class="empty">Занятий нет</div>'}</article>`;
 }).join("");
 const todayItems=data.filter(x=>x.date===today);
 const weekItems=data.filter(x=>x.date>=localISO(days[0])&&x.date<=localISO(days[6]));
 $("todayCount").textContent=todayItems.length;$("weekCount").textContent=weekItems.length;
 $("examCount").textContent=schedule.filter(isExam).length;
 const upcoming=data.filter(x=>new Date(x.date+"T"+x.start+":00")>=now).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))[0];
 if(upcoming){$("nextTitle").textContent=upcoming.subject;$("nextDetails").textContent=`${ruDate(upcoming.date)} · ${upcoming.start} · ${upcoming.room} · ${upcoming.teacher}`;countdown(upcoming)}
 else{$("nextTitle").textContent="Ближайших занятий нет";$("nextDetails").textContent="В загруженном расписании больше нет предстоящих занятий.";$("countdown").textContent="—"}
}
function countdown(x){let target=new Date(x.date+"T"+x.start+":00");let diff=Math.max(0,target-new Date());let h=Math.floor(diff/36e5),m=Math.floor(diff%36e5/6e4),s=Math.floor(diff%6e4/1e3);$("countdown").textContent=[h,m,s].map(v=>String(v).padStart(2,"0")).join(":")}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("prevWeek").onclick=()=>{weekOffset--;render()};$("nextWeek").onclick=()=>{weekOffset++;render()};
$("todayBtn").onclick=()=>{weekOffset=0;render()};
$("groupFilter").onchange=e=>{groupMode=e.target.value;render()};
$("themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("ruz-dark",document.body.classList.contains("dark")?"1":"0")};
if(localStorage.getItem("ruz-dark")==="1")document.body.classList.add("dark");
fetch("./schedule.json").then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()}).then(data=>{schedule=data;$("dataInfo").textContent=`Загружено занятий: ${schedule.length}`;render();setInterval(()=>{if($("nextTitle").textContent!=="Ближайших занятий нет")render()},30000)}).catch(err=>{$("nextTitle").textContent="Не удалось загрузить расписание";$("nextDetails").textContent="Проверь, что schedule.json загружен рядом с index.html."; $("dataInfo").textContent=err.message;console.error(err)});
