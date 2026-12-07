import {clean,norm} from './core.mjs';
import {loadPdf} from './deps.mjs';
import {extractPacket} from './pdf.mjs';
import {plausibleName} from './imports.mjs';
export function readRows(items,clean,norm,plausibleName){
 const its=items.map(z=>({s:clean(z.str),x:z.transform[4],y:z.transform[5]})).filter(z=>z.s);
 const rows=[];for(const z of its.sort((a,b)=>b.y-a.y||a.x-b.x)){let r=rows.find(r=>Math.abs(r.y-z.y)<3);if(!r){r={y:z.y,a:[]};rows.push(r);}r.a.push(z);}
 for(const r of rows)r.a.sort((a,b)=>a.x-b.x);
 const headers=its.filter(z=>/^(nom(?: de famille)?|nom et prenom|nom complet|nom prenom|prenom nom|eleve)$/.test(norm(z.s)));
 const groups=its.map(z=>({...z,n:+(norm(z.s).match(/^groupe\s*(\d{1,2})$/)?.[1]||0)})).filter(z=>z.n>0);
 for(const r of rows)for(let j=0;j<r.a.length-1;j++){const a=r.a[j],b=r.a[j+1];if(norm(a.s)==='groupe'&&/^\d{1,2}$/.test(b.s)&&b.x-a.x<80)groups.push({...a,n:+b.s});}
 const output=[];const read=(r,lo,hi)=>clean(r.a.filter(z=>z.x>=lo&&z.x<hi).map(z=>z.s).join(' '));
 for(const h of headers){
  const same=its.filter(z=>Math.abs(z.y-h.y)<5&&z.x>h.x+10).sort((a,b)=>a.x-b.x);
  const first=same.find(z=>norm(z.s)==='prenom'),split=/^nom(?: de famille)?$/.test(norm(h.s))&&first;
  const nextHeader=headers.filter(z=>Math.abs(z.y-h.y)<5&&z.x>h.x+10).sort((a,b)=>a.x-b.x)[0];
  const limit=nextHeader?.x-4||Infinity;
  const groupCol=same.find(z=>norm(z.s)==='groupe'&&z.x<limit);
  const nextCol=same.find(z=>/^(place|rang|temps|course(?: \d)?|mardi|mercredi|jeudi|lundi|vendredi|groupe)$/.test(norm(z.s))&&z.x<(limit));
  const end=Math.min(limit,nextCol?.x-5||Infinity,split?Infinity:h.x+180);
  const groupHead=groups.filter(z=>z.y>h.y+4&&Math.abs(z.x-h.x)<45).sort((a,b)=>a.y-b.y)[0];
  const belowHead=headers.filter(z=>z.y<h.y-7&&Math.abs(z.x-h.x)<18).sort((a,b)=>b.y-a.y)[0];
  const belowGroup=groups.filter(z=>z.y<h.y-4&&Math.abs(z.x-h.x)<45).sort((a,b)=>b.y-a.y)[0];
  const bottom=Math.max(belowHead?.y||-Infinity,belowGroup?.y||-Infinity);
  for(const r of rows){if(r.y>=h.y-5||r.y<=bottom+4)continue;
   let last='',firstName='',full='',g=groupHead?.n||null;
   if(split){last=read(r,h.x-8,first.x-7);firstName=read(r,first.x-7,Math.min(limit,groupCol?.x-7||Infinity,nextCol?.x-7||Infinity,first.x+210));if(!last||!firstName||!plausibleName(last+' '+firstName))continue;}
   else{full=read(r,h.x-8,end).replace(/[★☆]/g,'').trim();if(!plausibleName(full))continue;}
   if(groupCol){const v=read(r,groupCol.x-10,groupCol.x+55);if(/^\d{1,2}$/.test(v)&&+v>0)g=+v;}
   output.push({last,first:firstName,full,group:g,order:/^nom (?:et )?prenom$/.test(norm(h.s))?'last':'first'});
  }
 }
 if(!headers.length){let active=null;for(const r of rows){const heading=groups.find(g=>Math.abs(g.y-r.y)<3);if(heading){active=heading.n;continue;}let value=read(r,-Infinity,Infinity).replace(/^\d+[.)]\s*/,'');const trailing=value.match(/\s+(\d{1,2})$/);if(trailing)value=value.slice(0,trailing.index).trim();if(plausibleName(value))output.push({last:'',first:'',full:value,group:trailing?+trailing[1]:active,order:'first'});}}
 return output;
}
export function planGroups(c,size,random,api,rng=Math.random){
 size=Math.max(2,Math.min(40,Math.floor(+size)||5));const students=c.students,assign={},notes={},ranked=[],unavailable=[],fixed=[],demoted=[];
 const sessions=[...c.sessions].sort((a,b)=>b.date.localeCompare(a.date));const latest=sessions[0],prev=sessions[1];
 const injured=(s,id)=>(s?.records?.[id]||[]).some(r=>r.status==='dq'&&/^(injuri|bless)/.test(api.norm(r.reason)));
 const valid=(s,id)=>{const t=api.totalFor(s,id);return t.kind==='ok'&&Number.isFinite(t.seconds)&&t.seconds>0?t.seconds:null;};
 if(random||!latest){const shuffled=[...students];for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}const n=Math.ceil(shuffled.length/size),b=n?Math.floor(shuffled.length/n):0,extra=n?shuffled.length%n:0;let k=0;for(let g=1;g<=n;g++)for(let j=0;j<b+(g<=extra?1:0);j++)assign[shuffled[k++].id]=g;return {assign,notes,latest:null,warning:''};}
 for(const st of students){const id=st.id,t=valid(latest,id),rr=latest.records?.[id]||[],old=Math.max(1,latest.groupSnapshot?.[id]||st.group||1),firstInjury=injured(latest,id),second=firstInjury&&injured(prev,id);
  if(second){demoted.push({st,g:old+1});notes[id]='2 séances de suite : groupe suivant';}
  else if(firstInjury){fixed.push({st,g:old});notes[id]='1 blessure : groupe conservé';}
  else if(t!==null){ranked.push({st,t});notes[id]=api.timeText(t);}
  else{unavailable.push(st);notes[id]=api.totalFor(latest,id).text||'Sans temps';}
 }
 ranked.sort((a,b)=>a.t-b.t||a.st.id.localeCompare(b.st.id));
 const slots=new Map();let warning='';
 const reserve=(st,g)=>{assign[st.id]=g;slots.set(g,(slots.get(g)||0)+1);if(slots.get(g)>size)warning='Un groupe conservé dépasse la taille choisie : ajustez-le manuellement.';};
 fixed.forEach(x=>reserve(x.st,x.g));
 demoted.forEach(x=>{let g=x.g;while((slots.get(g)||0)>=size)g++;reserve(x.st,g);});
 let g=1;const activeCount=ranked.length+fixed.length+demoted.length,baseCount=Math.ceil(activeCount/size),balancedCount=baseCount?Math.floor(activeCount/baseCount):size,extra=baseCount?activeCount%baseCount:0;
 for(const {st} of ranked){while((slots.get(g)||0)>=(g<=baseCount?balancedCount+(g<=extra?1:0):size))g++;reserve(st,g);}
 let next=Math.max(0,...Object.values(assign))+1;for(let i=0;i<unavailable.length;i++)assign[unavailable[i].id]=next+Math.floor(i/size);
 return {assign,notes,latest:latest.date,warning};
}
export function updateRanksAndLaps(c,s,api){
 const rank=api.ranksFor(s,c.students);s.places=rank;
 const groups=new Map();for(const st of c.students){const g=s.groupSnapshot?.[st.id]||st.group||1;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(st);}
 for(const list of groups.values())for(let k=0;k<3;k++){
  const times=list.map(st=>s.records?.[st.id]?.[k]).filter(r=>r?.status==='ok'&&Number.isFinite(r.seconds)).map(r=>r.seconds);
  const fastest=times.length?Math.min(...times):null;
  for(const st of list){const r=s.records?.[st.id]?.[k];if(!r||r.status!=='ok'||r.manualLaps||fastest===null)continue;r.laps=[true,true,true,r.seconds===fastest];}
 }
}
export async function readRoster(file){
 if(!file||!file.name.toLowerCase().endsWith('.pdf'))throw Error('Choisissez uniquement un PDF.');
 if(file.size>25*1024*1024)throw Error('PDF trop volumineux (25 Mo maximum).');
 const bytes=new Uint8Array(await file.arrayBuffer()),packet=extractPacket(bytes);
 if(packet?.classes?.length===1)return packet.classes[0].students.map(st=>({last:st.lastName,first:st.firstName,full:'',group:st.group,order:'first'}));
 const doc=await loadPdf(bytes),out=[];try{if(doc.numPages>50)throw Error('50 pages maximum.');for(let p=1;p<=doc.numPages;p++){const page=await doc.getPage(p),content=await page.getTextContent();out.push(...readRows(content.items,clean,norm,plausibleName));}}finally{await doc.destroy();}
 if(!out.length)throw Error('Aucun nom détecté. Le PDF doit contenir du texte sélectionnable. Les PDF scannés ne sont pas reconnus.');
 return out;
}
