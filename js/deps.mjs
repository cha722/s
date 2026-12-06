/** PDF avancé : bibliothèques publiques, chargées seulement à la demande.
 * Aucun document ni nom d'élève n'est envoyé à ces serveurs. */
let pdfjsPromise;
const CDN='https://cdn.jsdelivr.net/npm/';
async function localExists(url){try{let r=await fetch(url,{method:'HEAD'});return r.ok&&!r.headers.get('content-type')?.includes('text/html');}catch{return false;}}
export function pdfjs(){return pdfjsPromise??=(async()=>{
 const local=new URL('../vendor/pdf.mjs',import.meta.url).href;
 let mod,worker;
 try{if(await localExists(local)){mod=await import(local);worker=new URL('../vendor/pdf.worker.mjs',import.meta.url).href;}else{mod=await import(CDN+'pdfjs-dist@4.10.38/build/pdf.mjs');worker=CDN+'pdfjs-dist@4.10.38/build/pdf.worker.mjs';}}
 catch(e){pdfjsPromise=null;throw Error('Le lecteur PDF n’a pas pu être chargé. Vérifiez la connexion Internet ou installez les bibliothèques locales (LISEZ-MOI.md).');}
 mod.GlobalWorkerOptions.workerSrc=worker;return mod;
})();}
export async function loadPdf(bytes){const p=await pdfjs();return p.getDocument({data:bytes.slice(),isEvalSupported:false,useSystemFonts:true}).promise;}
