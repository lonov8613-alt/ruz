let schedule=[],weekOffset=0,groupMode="all",viewMode="week",dayOffset=0,nextLesson=null;
const $=id=>document.getElementById(id);
const ruDate=d=>new Date(d+"T12:00:00").toLocaleDateString("ru-RU",{day:"numeric",month:"long"});
const dayNames=["Воскресенье","Понедельник","Вторник","Среда","Четверг","Пятница","Суббота"];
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
function renderDay(d,data,today){
 const key=localISO(d),items=data.filter(x=>x.date===key).sort((a,b)=>a.start.localeCompare(b.start));
 return `<article class="day-card day-card-single ${key===today?"today":""}"><div class="day-title"><b>${dayNames[d.getDay()]}</b><span>${d.toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"})}</span></div>${items.length?items.map(x=>`<div class="lesson lesson--${lessonKind(x.type)}"><time>${x.start}–${x.end}</time><strong>${esc(x.subject)}</strong><div class="meta">${esc(x.type)}<br>${esc(x.room)}<br>${esc(x.teacher)}<br>${esc(x.group)}</div></div>`).join(""):'<div class="empty">На этот день занятий нет</div>'}</article>`;
}
function render(){
 const now=new Date(),today=localISO(now),data=filtered();
 const weekStart=mondayOf(now);weekStart.setDate(weekStart.getDate()+weekOffset*7);
 const weekDays=Array.from({length:7},(_,i)=>{let d=new Date(weekStart);d.setDate(weekStart.getDate()+i);return d});
 const selectedDay=new Date(now);selectedDay.setHours(12,0,0,0);selectedDay.setDate(selectedDay.getDate()+dayOffset);
 const shownWeekStart=localISO(weekDays[0]),shownWeekEnd=localISO(weekDays[6]);
 if(viewMode==="day"){
   const key=localISO(selectedDay);
   $("calendarTitle").textContent="Расписание на день";
   $("weekLabel").textContent=`${dayNames[selectedDay.getDay()]}, ${ruDate(key)} ${selectedDay.getFullYear()} г.`;
   $("weekGrid").classList.add("day-mode");
   $("weekGrid").innerHTML=renderDay(selectedDay,data,today);
 }else{
   $("calendarTitle").textContent="Учебная неделя";
   $("weekLabel").textContent=`${ruDate(shownWeekStart)} — ${ruDate(shownWeekEnd)}`;
   $("weekGrid").classList.remove("day-mode");
   $("weekGrid").innerHTML=weekDays.map(d=>{
     const key=localISO(d),items=data.filter(x=>x.date===key).sort((a,b)=>a.start.localeCompare(b.start));
     return `<article class="day-card ${key===today?"today":""}"><div class="day-title"><b>${["Вс","Пн","Вт","Ср","Чт","Пт","Сб"][d.getDay()]}</b><span>${d.toLocaleDateString("ru-RU",{day:"numeric",month:"short"})}</span></div>${items.length?items.map(x=>`<div class="lesson lesson--${lessonKind(x.type)}"><time>${x.start}–${x.end}</time><strong>${esc(x.subject)}</strong><div class="meta">${esc(x.type)}<br>${esc(x.room)}<br>${esc(x.teacher)}<br>${esc(x.group)}</div></div>`).join(""):'<div class="empty">Занятий нет</div>'}</article>`;
   }).join("");
 }
 const todayItems=data.filter(x=>x.date===today);
 const statsWeekStart=viewMode==="day"?localISO(mondayOf(selectedDay)):shownWeekStart;
 const statsWeekEnd=viewMode==="day"?(()=>{const d=mondayOf(selectedDay);d.setDate(d.getDate()+6);return localISO(d)})():shownWeekEnd;
 const weekItems=data.filter(x=>x.date>=statsWeekStart&&x.date<=statsWeekEnd);
 $("todayCount").textContent=todayItems.length;$("weekCount").textContent=weekItems.length;
 $("examCount").textContent=schedule.filter(isExam).length;
 const upcoming=data.filter(x=>new Date(x.date+"T"+x.start+":00")>now).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start))[0];
 nextLesson=upcoming||null;
 if(upcoming){$("nextTitle").textContent=upcoming.subject;$("nextDetails").textContent=`${ruDate(upcoming.date)} · ${upcoming.start} · ${upcoming.room} · ${upcoming.teacher}`;countdown(upcoming)}
 else{$("nextTitle").textContent="Ближайших занятий нет";$("nextDetails").textContent="В загруженном расписании больше нет предстоящих занятий.";$("countdown").textContent="—"}
 $("prevPeriod").textContent=viewMode==="day"?"← Предыдущий день":"← Предыдущая неделя";
 $("nextPeriod").textContent=viewMode==="day"?"Следующий день →":"Следующая неделя →";
 $("weekViewBtn").classList.toggle("active",viewMode==="week");$("dayViewBtn").classList.toggle("active",viewMode==="day");
 $("weekViewBtn").setAttribute("aria-pressed",String(viewMode==="week"));$("dayViewBtn").setAttribute("aria-pressed",String(viewMode==="day"));
}
function countdown(x){let target=new Date(x.date+"T"+x.start+":00");let diff=Math.max(0,target-new Date());let h=Math.floor(diff/36e5),m=Math.floor(diff%36e5/6e4),s=Math.floor(diff%6e4/1e3);$("countdown").textContent=[h,m,s].map(v=>String(v).padStart(2,"0")).join(":")}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("prevPeriod").onclick=()=>{if(viewMode==="day")dayOffset--;else weekOffset--;render()};
$("nextPeriod").onclick=()=>{if(viewMode==="day")dayOffset++;else weekOffset++;render()};
$("weekViewBtn").onclick=()=>{viewMode="week";render()};
$("dayViewBtn").onclick=()=>{viewMode="day";dayOffset=0;render()};
$("todayBtn").onclick=()=>{weekOffset=0;dayOffset=0;render()};
$("groupFilter").onchange=e=>{groupMode=e.target.value;render()};
$("themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("ruz-dark",document.body.classList.contains("dark")?"1":"0")};
if(localStorage.getItem("ruz-dark")==="1")document.body.classList.add("dark");
fetch("./schedule.json").then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()}).then(data=>{schedule=data;$("dataInfo").textContent=`Загружено занятий: ${schedule.length}`;render();
 // Обновляем только таймер каждую секунду, не перерисовывая весь календарь.
 setInterval(()=>{
   if(!nextLesson)return;
   if(new Date(nextLesson.date+"T"+nextLesson.start+":00")<=new Date())render();
   else countdown(nextLesson);
 },1000);
}).catch(err=>{$("nextTitle").textContent="Не удалось загрузить расписание";$("nextDetails").textContent="Проверь, что schedule.json загружен рядом с index.html."; $("dataInfo").textContent=err.message;console.error(err)});
