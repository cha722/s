/** Atelier Course — fonctions métier pures. Aucun accès au réseau. */
export const VERSION=1;
export const STATUSES=[['','À saisir'],['ok','Temps'],['dq','Disqualifié'],['disp','Dispensé'],['exc','Excusé'],['abs','ABS'],['star','★']];
export const uuid=()=>globalThis.crypto?.randomUUID?.()||`ac-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,11)}`;
export const clone=x=>JSON.parse(JSON.stringify(x));
export const clean=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim().replace(/\s+/g,' ');
export const norm=s=>clean(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function parseTime(value){
 let s=clean(value).toLowerCase();if(!s)return null;
 let m=s.match(/^(\d{1,3})\s*[:'’]\s*(\d{1,2})(?:\s*(?:s|sec|secondes?|["″]))?$/);
 if(!m)m=s.match(/^(\d{1,3})\s*(?:min(?:utes?)?|m)\s*(\d{1,2})\s*(?:s|sec|secondes?)?$/);
 if(m){let sec=+m[2];return sec<60 ? +m[1]*60+sec : NaN;}
 m=s.match(/^(\d{1,5})(?:\s*(?:s|sec|secondes?))?$/);return m ? +m[1] : NaN;
}
export const timeText=s=>Number.isFinite(s)?`${Math.floor(Math.round(s)/60)}:${String(Math.round(s)%60).padStart(2,'0')}`:'';
export const emptyResult=()=>({status:'',seconds:null,reason:'',laps:[false,false,false,false]});
export function result(status='',seconds=null,reason='',laps=0){return {status,seconds,reason,laps:Array.from({length:4},(_,i)=>i<laps)};}
export function ensureRecord(session,id){return session.records[id]??=(Array.from({length:3},emptyResult));}
export function statusText(r){if(!r)return '';if(r.status==='ok')return timeText(r.seconds);const s={dq:'Disqualifié',disp:'Dispensé',exc:r.label||'Excusé',abs:'ABS',star:'★'}[r.status]||'';return s+(s&&clean(r.reason)?` (${clean(r.reason)})`:'');}
export function totalFor(session,id){
 if(!session)return {text:'',seconds:null,kind:''};
 if(session.overrides?.[id])return session.overrides[id];
 const rr=session.records[id]||[];
 for(const kind of ['dq','disp','abs','exc']){
  const rs=rr.filter(r=>r.status===kind);if(!rs.length)continue;
  const reasons=[...new Set(rs.map(r=>clean(r.reason)).filter(Boolean))];
  const base={dq:'Disqualifié',disp:'Dispensé',abs:'ABS',exc:rs[0].label||'Excusé'}[kind];
  return {text:base+(reasons.length?` (${reasons.join(' ; ')})`:'')+(rr.some(r=>r.status==='star')?' ★':''),seconds:null,kind};
 }
 if(rr.length===3&&rr.every(r=>r.status==='ok'&&Number.isFinite(r.seconds))){const seconds=rr.reduce((s,r)=>s+r.seconds,0);return {text:timeText(seconds),seconds,kind:'ok'};}
 if(rr.some(r=>r.status==='star'))return {text:'★',seconds:null,kind:'star'};
 return {text:rr.some(r=>r.status)?'Incomplet':'',seconds:null,kind:rr.some(r=>r.status)?'incomplete':''};
}
// A partial record remains editable; official totals never show a partial time.
export function reportTotalFor(session,id){const t=totalFor(session,id);if(!['incomplete','star'].includes(t.kind))return t;const reasons=[...new Set((session?.records?.[id]||[]).map(r=>clean(r?.reason)).filter(Boolean))];return {text:'Disqualifié'+(reasons.length?' ('+reasons.join(' ; ')+')':''),seconds:null,kind:'dq'};}
export function ranksFor(session,students){const a=students.map(s=>({id:s.id,t:totalFor(session,s.id).seconds})).filter(s=>Number.isFinite(s.t)).sort((a,b)=>a.t-b.t);let prev=null,rank=0;return Object.fromEntries(a.map((x,i)=>{if(x.t!==prev)rank=i+1;prev=x.t;return [x.id,rank]}));}
export function fullName(s,order='last'){return clean(s.displayName)||clean(order==='first'?`${s.firstName} ${s.lastName}`:`${s.lastName} ${s.firstName}`);}
export function setFullName(s,value){s.displayName=clean(value);return s;}
export function dateValid(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return false;const d=new Date(s+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s;}
export function displayDate(s){if(!dateValid(s))return '';return s.split('-').reverse().join('/');}
export function dayName(s){return dateValid(s)?['DIMANCHE','LUNDI','MARDI','MERCREDI','JEUDI','VENDREDI','SAMEDI'][new Date(s+'T12:00:00Z').getUTCDay()]:'';}
export function schedule(start,end,weekday=2,exclusions=[]){if(!dateValid(start)||!dateValid(end)||start>end)throw Error('Vérifiez les dates de début et de fin.');let d=new Date(start+'T12:00:00Z'),out=[];for(let n=0;n<1100&&d.toISOString().slice(0,10)<=end;n++,d.setUTCDate(d.getUTCDate()+1)){const s=d.toISOString().slice(0,10);if(d.getUTCDay()===+weekday&&!exclusions.some(x=>s>=x.start&&s<=(x.end||x.start)))out.push(s);}return out;}
export const CPF_HOLIDAYS=[
  {
    "start": "2026-12-19",
    "end": "2027-01-03",
    "label": "Vacances de Noël"
  },
  {
    "start": "2027-01-06",
    "end": "2027-01-06",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-02-09",
    "end": "2027-02-09",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-02-13",
    "end": "2027-02-21",
    "label": "Vacances d’hiver"
  },
  {
    "start": "2027-03-09",
    "end": "2027-03-10",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-03-25",
    "end": "2027-03-26",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-03-29",
    "end": "2027-03-29",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-04-10",
    "end": "2027-04-25",
    "label": "Vacances de printemps"
  },
  {
    "start": "2027-04-30",
    "end": "2027-05-01",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-05-03",
    "end": "2027-05-03",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-05-16",
    "end": "2027-05-17",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-05-25",
    "end": "2027-05-25",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-06-06",
    "end": "2027-06-06",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-06-15",
    "end": "2027-06-15",
    "label": "Vacances ou jour férié"
  },
  {
    "start": "2027-07-01",
    "end": "2027-07-03",
    "label": "Vacances ou jour férié"
  }
];
export function calendarExclusions(c){return [...CPF_HOLIDAYS,...(c.exclusions||[])];}
export function isExcluded(c,date){return calendarExclusions(c).some(x=>date>=x.start&&date<=(x.end||x.start));}
export function calendarDates(c){const q=c.settings?.calendar,source=q&&dateValid(q.start)&&dateValid(q.end)&&q.start<=q.end?[...schedule(q.start,q.end,q.weekday,calendarExclusions(c)),...(q.extra||[])]:[...(c.dates||[])];return [...new Set([...source,...(c.sessions||[]).map(s=>s.date)])].filter(d=>dateValid(d)&&!isExcluded(c,d)).sort();}
export function validSportDate(c,d){return dateValid(d)&&!isExcluded(c,d)&&(!c.settings?.calendar||calendarDates(c).includes(d));}
export function detailedSessions(c){return (c.sessions||[]).filter(s=>validSportDate(c,s.date)&&(Object.values(s.records||{}).some(rr=>Array.isArray(rr)&&rr.some(r=>r?.status))||Object.values(s.overrides||{}).some(r=>r?.kind&&r.kind!=='incomplete'))).sort((a,b)=>a.date.localeCompare(b.date));}
export function makeClass(name){return {id:uuid(),name:clean(name)||'Nouvelle classe',students:[],sessions:[],dates:[],exclusions:[],settings:{school:'Collège Protestant Français',logo:'assets/logo-cpf.png',color:'#087bb2',nameOrder:'first',groupSize:5}};}
export function sessionHasEntries(s){return !!s&&(Object.values(s.records||{}).some(rr=>Array.isArray(rr)&&rr.some(r=>r&&(r.status||r.reason||Number.isFinite(r.seconds)||r.manualLaps||r.laps?.some(Boolean))))||Object.values(s.overrides||{}).some(o=>o&&(o.kind||o.text||Number.isFinite(o.seconds)))||Object.values(s.places||{}).some(Boolean));}
export function sessionRoster(c,s){if(!s)return [...c.students];const ids=Array.isArray(s.studentOrder)&&s.studentOrder.length?s.studentOrder:Object.keys(s.groupSnapshot||{});if(!ids.length)return [...c.students];const byId=new Map(c.students.map(st=>[st.id,st]));return ids.map(id=>byId.get(id)).filter(Boolean);}
export function syncUnstartedSessions(c){const ids=c.students.map(s=>s.id),groups=Object.fromEntries(c.students.map(s=>[s.id,s.group||1]));for(const s of c.sessions||[]){if(sessionHasEntries(s))continue;s.studentOrder=[...ids];s.groupSnapshot={...groups};}return c;}
export function prepareSession(c,date){if(!validSportDate(c,date))throw Error('Cette date ne correspond pas à une séance de sport autorisée.');syncUnstartedSessions(c);let s=c.sessions.find(x=>x.date===date);if(!s){s=makeSession(c,date);c.sessions.push(s);}c.dates=calendarDates(c);return s;}
export function groupsForDate(c,date){const s=c.sessions.find(x=>x.date===date);const historical=sessionHasEntries(s);return (historical?sessionRoster(c,s):c.students).map(st=>({...st,group:historical?(s.groupSnapshot?.[st.id]||st.group||1):st.group||1}));}
export function makeSession(c,date){if(!dateValid(date))throw Error('La date de séance est incorrecte.');return {id:uuid(),date,records:{},places:{},studentOrder:c.students.map(s=>s.id),groupSnapshot:Object.fromEntries(c.students.map(s=>[s.id,s.group||1])),overrides:{}};}
export function student(name,last='',group=1){return {id:uuid(),firstName:clean(name),lastName:clean(last),group:+group||1,pinnedGroup:null};}
export function normalizeBackup(raw){
 if(!raw||raw.app!=='atelier-course'||raw.version!==VERSION||!Array.isArray(raw.classes)||raw.classes.length>100)throw Error('Ce fichier n’est pas une sauvegarde Atelier Course compatible.');
 const classes=raw.classes.map(c=>{
  const n=makeClass(c.name);n.id=uuid();
  if(!Array.isArray(c.students)||c.students.length>1000||!Array.isArray(c.sessions)||c.sessions.length>300)throw Error('Classe invalide ou trop volumineuse.');
  const map=new Map();n.students=c.students.map(s=>{const t=student(s.firstName,s.lastName,Math.min(100,Math.max(1,+s.group||1)));t.displayName=clean(s.displayName)||fullName(t,c.settings?.nameOrder||'first');if(!fullName(t))throw Error('Un nom d’élève est vide.');if(typeof s.id!=='string'||map.has(s.id))throw Error('Identifiant élève absent ou en double.');map.set(s.id,t.id);t.pinnedGroup=s.pinnedGroup?Math.min(100,Math.max(1,+s.pinnedGroup||1)):null;return t;});
  n.settings={...n.settings,school:clean(c.settings?.school||n.settings.school),nameOrder:c.settings?.nameOrder==='last'?'last':'first',groupSize:Math.max(2,Math.min(40,+c.settings?.groupSize||5)),color:/^#[a-fA-F0-9]{6}$/.test(c.settings?.color)?c.settings.color:n.settings.color};
  if(/^data:image\/(png|jpeg);base64,/.test(c.settings?.logo||'')&&c.settings.logo.length<3000000)n.settings.logo=c.settings.logo;
  else if(c.settings?.logo==='')n.settings.logo='';
  const cal=c.settings?.calendar;if(cal&&dateValid(cal.start)&&dateValid(cal.end)&&cal.start<=cal.end&&Number.isInteger(cal.weekday)&&cal.weekday>=0&&cal.weekday<=6)n.settings.calendar={start:cal.start,end:cal.end,weekday:cal.weekday,extra:(cal.extra||[]).filter(dateValid)};
  n.dates=[...new Set((c.dates||[]).filter(dateValid))].sort();
  n.exclusions=(c.exclusions||[]).filter(x=>dateValid(x.start)&&dateValid(x.end||x.start)).map(x=>({start:x.start,end:x.end||x.start,label:clean(x.label)}));
  n.sessions=c.sessions.map(s=>{
   const t=makeSession(n,s.date);t.studentOrder=(Array.isArray(s.studentOrder)?s.studentOrder:[]).filter(id=>map.has(id)).map(id=>map.get(id));if(!t.studentOrder.length)t.studentOrder=n.students.map(x=>x.id);t.groupSnapshot={};
   for(const [old,id] of map){const rs=s.records?.[old];if(Array.isArray(rs)){t.records[id]=Array.from({length:3},(_,i)=>{let r=rs[i]||{},status=STATUSES.some(([k])=>k===r.status)?r.status:'';let seconds=r.seconds===null?null:+r.seconds;if(status==='ok'&&(!Number.isFinite(seconds)||seconds<0||seconds>86400))throw Error('Un temps importé est invalide.');return {status,seconds:status==='ok'?seconds:null,reason:clean(r.reason).slice(0,180),label:clean(r.label).slice(0,30),manualLaps:!!r.manualLaps,laps:Array.from({length:4},(_,j)=>!!r.laps?.[j])};});}
    if(s.places?.[old])t.places[id]=clean(s.places[old]).slice(0,10);
    t.groupSnapshot[id]=Math.min(100,Math.max(1,+s.groupSnapshot?.[old]||n.students.find(x=>x.id===id).group));
    if(s.overrides?.[old]){const o=s.overrides[old];t.overrides[id]={text:clean(o.text).slice(0,180),seconds:Number.isFinite(o.seconds)?o.seconds:null,kind:clean(o.kind)};}
   }return t;
  });return n;
 });return {app:'atelier-course',version:VERSION,classes,activeId:classes[0]?.id||null};
}
export function backupOf(classes){return {app:'atelier-course',version:VERSION,createdAt:new Date().toISOString(),classes:clone(classes)};}
export function grouping(c,session,{min=4,max=5,gap=3,allowReason='injurié',metric='mean'}={}){
 min=Math.max(1,Math.min(20,+min||4));max=Math.max(min,Math.min(20,+max||5));gap=Math.max(0,+gap||0);
 const scored=[],apart=[];
 for(const s of c.students){const rr=session?.records[s.id]||[],times=rr.filter(r=>r.status==='ok'&&Number.isFinite(r.seconds)).map(r=>r.seconds);const special=rr.some(r=>['dq','disp','exc','abs','star'].includes(r.status)&&!(r.status==='dq'&&allowReason&&norm(r.reason)===norm(allowReason)));
  if(!times.length||special){apart.push({student:s,score:null,reason:totalFor(session,s.id).text||'Aucun temps'});continue;}
  const score=metric==='best'?Math.min(...times):metric==='sum'?times.reduce((a,b)=>a+b,0):times.reduce((a,b)=>a+b,0)/times.length;scored.push({student:s,score});
 }
 scored.sort((a,b)=>a.score-b.score||fullName(a.student).localeCompare(fullName(b.student),'fr'));
 const memo=new Map();function solve(i){if(i===scored.length)return {cost:0,sizes:[]};if(memo.has(i))return memo.get(i);let best=null;for(let size=min;size<=max&&i+size<=scored.length;size++){const next=solve(i+size);if(!next)continue;const vals=scored.slice(i,i+size);let cost=0;for(let j=1;j<vals.length;j++)cost+=Math.max(0,vals[j].score-vals[j-1].score-gap)**2;cost+=.002*(vals.at(-1).score-vals[0].score);if(!best||cost+next.cost<best.cost)best={cost:cost+next.cost,sizes:[size,...next.sizes]};}memo.set(i,best);return best;}
 let solution=solve(0),warning='';if(!solution&&scored.length){const count=Math.ceil(scored.length/max),base=Math.floor(scored.length/count),extra=scored.length%count;solution={sizes:Array.from({length:count},(_,i)=>base+(i<extra?1:0))};warning=`Avec ${scored.length} élèves chronométrés, un groupe de moins de ${min} est nécessaire.`;}
 let groups=[],i=0;for(const n of solution?.sizes||[]){groups.push(scored.slice(i,i+n));i+=n;}
 const activeCount=groups.length;
 for(let j=0;j<apart.length;j+=max)groups.push(apart.slice(j,j+max));
 const assign=Object.fromEntries(groups.flatMap((g,i)=>g.map(x=>[x.student.id,i+1])));
 for(const s of c.students)if(s.pinnedGroup)assign[s.id]=s.pinnedGroup;
 return {assign,scores:Object.fromEntries(scored.map(x=>[x.student.id,x.score])),activeCount,warning,apart:apart.length};
}
export function demoClass(){const c=makeClass('Classe découverte');const first=['Camille','Alex','Lina','Noé','Emma','Louis','Inès','Adam','Lou','Malo','Jade','Hugo','Anna','Léo','Nina','Eden','Zoé','Paul','Mila','Tom'];const last=['Martin','Bernard','Dubois','Thomas','Robert','Richard','Petit','Durand','Leroy','Moreau','Simon','Laurent','Lefebvre','Michel','Garcia','Roux','Vincent','Fournier','Morel','Girard'];c.students=first.map((f,i)=>student(f,last[i],Math.floor(i/5)+1));c.dates=['2026-11-24','2026-12-01','2026-12-08','2026-12-15','2027-01-05','2027-01-12','2027-01-19','2027-01-26'];c.exclusions=[{start:'2026-12-19',end:'2027-01-03',label:'Vacances de Noël'}];for(const [j,date]of c.dates.slice(0,2).entries()){let se=makeSession(c,date);c.students.forEach((s,i)=>{se.records[s.id]=[0,1,2].map(k=>result('ok',101+i*3+k*4-j*2,'',4));});if(j){se.records[c.students[17].id][1]=result('disp');se.records[c.students[18].id]=[result('ok',160,'',4),result('dq',null,'injurié'),result('dq',null,'injurié')];se.records[c.students[19].id]=[0,1,2].map(()=>result('abs'));}c.sessions.push(se);}return c;}
