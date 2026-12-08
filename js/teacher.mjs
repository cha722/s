import {clean,norm,isExcluded,sessionRoster} from './core.mjs?v=17';
import {loadPdf} from './deps.mjs';
import {extractPacket} from './pdf.mjs?v=17';
import {plausibleName} from './imports.mjs';
export function readRows(items,clean,norm,plausibleName){
 const tokens=items.map(z=>({s:clean(z.str),x:z.transform[4],y:z.transform[5],w:Number(z.width)||0})).filter(z=>z.s&&Number.isFinite(z.x)&&Number.isFinite(z.y));
 const rows=[];for(const z of tokens.sort((a,b)=>b.y-a.y||a.x-b.x)){let r=rows.find(r=>Math.abs(r.y-z.y)<3.4);if(!r){r={y:z.y,a:[]};rows.push(r);}r.a.push(z);}
 for(const r of rows){r.a.sort((a,b)=>a.x-b.x);const merged=[];for(let i=0;i<r.a.length;i++){const a=r.a[i],b=r.a[i+1],c=r.a[i+2];if(b&&c&&/^(nom|prenom)$/.test(norm(a.s))&&/^(et|&|\/)$/.test(norm(b.s))&&/^(nom|prenom)s?$/.test(norm(c.s))&&b.x-a.x<90&&c.x-b.x<60){merged.push({...a,s:a.s+' '+b.s+' '+c.s,w:c.x+c.w-a.x});i+=2;}else merged.push(a);}r.a=merged;}
 const its=rows.flatMap(r=>r.a);
 const key=s=>norm(s).replace(/[^a-z0-9]+/g,' ').trim();
 const fullHeader=s=>/^(?:nom(?:s)? (?:et )?prenom(?:s)?|prenom(?:s)? (?:et )?nom(?:s)?|nom complet|noms complets|eleve(?:s)?|nom de l eleve|nom des eleves|identite|student name|full name|name of student)$/.test(key(s));
 const lastHeader=s=>/^(?:nom(?:s)?|nom de famille|last name|surname|family name)$/.test(key(s));
 const firstHeader=s=>/^(?:prenom(?:s)?|first name|given name)$/.test(key(s));
 const groupHeader=s=>/^(?:groupe(?:s)?|group|n groupe|no groupe|numero de groupe|n du groupe)$/.test(key(s));
 const strongHeader=s=>fullHeader(s)||lastHeader(s)||firstHeader(s)||groupHeader(s)||/^(?:place|rang|classement|temps|total|resultat(?:s)?|course(?: \d+)?|note(?:s)?|classe|sexe|age|date|matricule|numero|n|id|commentaire(?:s)?|remarque(?:s)?|statut|absence(?:s)?|mardi|mercredi|jeudi|lundi|vendredi|samedi|dimanche)$/.test(key(s))||/^\d{1,2}[/.-]\d{1,2}[/.-]\d{2,4}$/.test(s);
 const groups=its.map(z=>({...z,n:+(key(z.s).match(/^(?:groupe|group) (\d{1,2})$/)?.[1]||0)})).filter(z=>z.n>0);
 for(const r of rows)for(let j=0;j<r.a.length-1;j++){const a=r.a[j],b=r.a[j+1];if(groupHeader(a.s)&&/^\d{1,2}$/.test(b.s)&&b.x-a.x<65)groups.push({...a,n:+b.s});}
 const headers=its.filter(z=>fullHeader(z.s)||lastHeader(z.s)||firstHeader(z.s));
 const output=[];
 const read=(r,lo,hi)=>clean(r.a.filter(z=>z.x>=lo&&z.x<hi).map(z=>z.s).join(' ')).replace(/[★☆]/g,'').trim();
 const nameOK=s=>plausibleName(s)&&!/\b(?:tres bien|assez bien|non classe|non note|bon travail|a verifier|en cours|a confirmer|non renseigne|classe de|liste de|bonne participation|sans objet|aucun resultat)\b/.test(norm(s));
 const singleOK=s=>/^[\p{L}\p{M} .’'\-]+$/u.test(s)&&s.length<=90&&!strongHeader(s);
 for(const h of headers){
  const near=its.filter(z=>Math.abs(z.y-h.y)<=9&&z!==h);
  const right=near.filter(z=>z.x>h.x+10).sort((a,b)=>a.x-b.x);
  const left=near.filter(z=>z.x<h.x-10).sort((a,b)=>b.x-a.x);
  const pair=lastHeader(h.s)?right.find(z=>firstHeader(z.s)):firstHeader(h.s)?right.find(z=>lastHeader(z.s)):null;
  if((lastHeader(h.s)&&left.some(z=>firstHeader(z.s)))||(firstHeader(h.s)&&left.some(z=>lastHeader(z.s)))){if(!pair)continue;}
  if(!fullHeader(h.s)&&!pair)continue;
  const second=pair||h;
  // A named column ends at the next actual heading, not at a guessed 180-point width.
  const nextBoundary=(z,exclude=[])=>{
   const candidates=near.filter(q=>q.x>z.x+12&&!exclude.includes(q)&&Math.abs(q.y-z.y)<=9&&!/^\d{1,2}$/.test(q.s)).sort((a,b)=>a.x-b.x);
   return candidates[0]?.x??Infinity;
  };
  const edge=nextBoundary(second);
  const prior=left.find(z=>strongHeader(z.s));
  const broadLeft=prior?Math.min(h.x-9,prior.x+Math.max(10,prior.w)+2):Math.max(0,h.x-150);
  const nameRun=(r,lo,hi,anchor)=>{
   const values=r.a.filter(z=>z.x>=lo&&z.x<hi),runs=[];
   for(const z of values){const tail=runs.at(-1);if(tail&&z.x-(tail.x+tail.w)<=14&&z.x>tail.x){tail.s+=' '+z.s;tail.w=z.x+z.w-tail.x;}else runs.push({...z});}
   const names=runs.map(z=>({...z,s:z.s.replace(/^\s*\d+[.)]\s*/,'').replace(/[★☆]/g,'').trim()})).filter(z=>nameOK(z.s));
   names.sort((a,b)=>Math.max(0,a.x-anchor,anchor-a.x-a.w)-Math.max(0,b.x-anchor,anchor-b.x-b.w));
   return names[0]?.s||'';
  };
  const gcol=near.filter(z=>groupHeader(z.s)&&Math.abs(z.y-h.y)<=5).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x))[0];
  const groupNext=gcol?nextBoundary(gcol):Infinity;
  const ghead=groups.filter(z=>z.y>h.y+4&&z.y-h.y<90&&Math.abs(z.x-h.x)<55).sort((a,b)=>a.y-b.y)[0];
  const below=its.filter(z=>z.y<h.y-9&&Math.abs(z.x-h.x)<22&&(fullHeader(z.s)||lastHeader(z.s)||firstHeader(z.s))).sort((a,b)=>b.y-a.y)[0];
  const belowGroup=groups.filter(z=>z.y<h.y-4&&Math.abs(z.x-h.x)<55).sort((a,b)=>b.y-a.y)[0];
  const bottom=Math.max(below?.y??-Infinity,belowGroup?.y??-Infinity);
  for(const r of rows){if(r.y>=h.y-6||r.y<=bottom+4)continue;
   let last='',first='',full='',group=ghead?.n||null;
   if(pair){const a=read(r,h.x-9,pair.x-9),b=read(r,pair.x-9,edge-6);if(!singleOK(a)||!singleOK(b)||!nameOK(a+' '+b))continue;[last,first]=lastHeader(h.s)?[a,b]:[b,a];}
   else{full=read(r,h.x-9,edge-6).replace(/^\s*\d+[.)]\s*/,'');if(!nameOK(full))full=nameRun(r,broadLeft,edge-6,h.x+Math.max(h.w,10)/2);if(!nameOK(full))continue;}
   if(gcol){const vals=r.a.filter(z=>z.x>=gcol.x-10&&z.x<Math.min(groupNext-5,gcol.x+Math.max(75,gcol.w+25))).map(z=>z.s).filter(s=>/^\d{1,2}$/.test(s));if(vals.length===1&&+vals[0]>0)group=+vals[0];}
   output.push({last,first,full,group,order:lastHeader(h.s)||/^(?:nom(?:s)? (?:et )?prenom)/.test(key(h.s))?'last':'first'});
  }
 }
 if(output.length)return output;
 // No recognisable heading: identify a repeating, aligned column of plausible full names.
 // Never concatenate unrelated result/remark columns; fail safely if two columns look equally likely.
 const columns=[];
 for(const r of rows)for(const z of r.a){const s=z.s.replace(/^\d+[.)]\s*/,'').replace(/[★☆]/g,'').trim();if(!nameOK(s))continue;let col=columns.find(c=>Math.abs(c.x-z.x)<18);if(!col){col={x:z.x,values:[]};columns.push(col);}col.values.push({s,r,z});}
 columns.sort((a,b)=>b.values.length-a.values.length);
 if(!columns.length)return [];
 if(columns[1]&&columns[1].values.length>=Math.max(2,columns[0].values.length*.75))throw Error('Deux colonnes ressemblent à une liste de noms. Pour éviter une erreur, exportez un PDF avec un en-tête « Nom et prénom » ou « Nom » et « Prénom ».');
 const col=columns[0];if(col.values.length<2&&rows.length>3)return [];
 for(const {s,r,z} of col.values){const g=groups.filter(q=>q.y>r.y&&Math.abs(q.x-z.x)<55).sort((a,b)=>a.y-b.y)[0];output.push({last:'',first:'',full:s,group:g?.n||null,order:'first'});}
 return output;
}
export function recordedSessions(c){return c.sessions.filter(s=>!isExcluded(c,s.date)&&(Object.values(s.records||{}).some(rr=>Array.isArray(rr)&&rr.some(r=>r&&r.status))||Object.values(s.overrides||{}).some(r=>r&&r.kind&&r.kind!=='incomplete'))).sort((a,b)=>b.date.localeCompare(a.date));}
export function balancedSizes(n,max=5){if(n<=0)return [];const groups=Math.ceil(n/max),base=Math.floor(n/groups),extra=n%groups;return Array.from({length:groups},(_,i)=>base+(i<extra?1:0));}
export function capGroups(students,max=5){const groups=new Map();for(const st of students){const g=Math.max(1,Math.floor(+st.group)||1);if(!groups.has(g))groups.set(g,[]);groups.get(g).push(st);st.group=g;}let next=Math.max(0,...groups.keys())+1,changed=false;for(const [g,list] of groups){if(list.length<=max)continue;let offset=0;for(const [i,n] of balancedSizes(list.length,max).entries()){const num=i===0?g:next++;for(const st of list.slice(offset,offset+n))st.group=num;offset+=n;}changed=true;}return changed;}
export function planGroups(c,size,random,api,rng=Math.random){
 size=Math.max(2,Math.min(40,Math.floor(+size)||5));const students=c.students,assign={},notes={},ranked=[],unavailable=[],fixed=[],demoted=[];
 const sessions=recordedSessions(c);const latest=sessions[0],prev=sessions[1];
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
 const reserve=(st,g)=>{assign[st.id]=g;slots.set(g,(slots.get(g)||0)+1);};
 fixed.forEach(x=>{let g=x.g;while((slots.get(g)||0)>=size)g++;if(g!==x.g){warning='Un groupe est complet : un élève a dû être déplacé pour respecter la limite.';notes[x.st.id]='Groupe complet : déplacement nécessaire';}reserve(x.st,g);});
 demoted.forEach(x=>{let g=x.g;while((slots.get(g)||0)>=size)g++;reserve(x.st,g);});
 let g=1;const activeCount=ranked.length+fixed.length+demoted.length,baseCount=Math.ceil(activeCount/size),balancedCount=baseCount?Math.floor(activeCount/baseCount):size,extra=baseCount?activeCount%baseCount:0;
 for(const {st} of ranked){while((slots.get(g)||0)>=(g<=baseCount?balancedCount+(g<=extra?1:0):size))g++;reserve(st,g);}
 let next=Math.max(0,...Object.values(assign))+1,offset=0;for(const n of balancedSizes(unavailable.length,size)){for(const st of unavailable.slice(offset,offset+n))assign[st.id]=next;offset+=n;next++;}
 return {assign,notes,latest:latest.date,warning};
}
export function updateRanksAndLaps(c,s,api){
 const roster=sessionRoster(c,s),rank=api.ranksFor(s,roster);s.places=rank;
 const groups=new Map();for(const st of roster){const g=s.groupSnapshot?.[st.id]||st.group||1;if(!groups.has(g))groups.set(g,[]);groups.get(g).push(st);}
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
 if(packet?.classes?.length===1)return packet.classes[0].students.map(st=>({last:st.lastName,first:st.firstName,full:clean(st.displayName),group:st.group,order:packet.classes[0].settings?.nameOrder||'first'}));
 const doc=await loadPdf(bytes),out=[];try{if(doc.numPages>50)throw Error('50 pages maximum.');for(let p=1;p<=doc.numPages;p++){const page=await doc.getPage(p),content=await page.getTextContent();out.push(...readRows(content.items,clean,norm,plausibleName));}}finally{await doc.destroy();}
 if(!out.length)throw Error('Aucun nom détecté. Le PDF doit contenir du texte sélectionnable. Les PDF scannés ne sont pas reconnus.');
 return out;
}
