import {cpSync,copyFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,write,inside,fileHash} from './core.mjs';
import {writeAttribution} from './attribution.mjs';
// Nur ein aktueller, kleiner Quellstand. Medien bleiben einmalig in der Produktion.
export function archiveRender(root,output,props){
 const target=inside(root,'production/render-source');
 mkdirSync(target,{recursive:true});cpSync(inside(root,'src'),target+'/renderer/src',{recursive:true});
 for(const name of ['package.json','package-lock.json'])copyFileSync(resolve(name),target+'/'+name);
 write(target+'/props.json',props);
 for(const name of ['brief.json','plan.json','sources.md','style-bible.md','assets.json','timeline.json','mix-settings.json','mix.json']){
   if(existsSync(inside(root,'production/'+name)))copyFileSync(inside(root,'production/'+name),target+'/'+name);
 }
 write(target+'/render.json',{output:basename(output),sha256:fileHash(output),publicDir:'../../public',note:'Aktueller Quellstand; Medien liegen einmalig in public/. Bei Korrekturen aktualisiert, keine Versionsarchive.'});
 const costsFile=inside(root,'production/reports/api-costs.json');
 if(existsSync(costsFile)){
  const c=read(costsFile);
  write(inside(root,'out/kosten.txt'),`API-Kosten\n\nSchätzung: ${c.estimatedTotalUSD??'nicht erfasst'} US-Dollar.\nBudget: ${c.budgetEUR??'nicht erfasst'} Euro.\nTatsächlich abgerechnet: ${c.actualBilledAmount??'nicht abgefragt'}.\n\n${c.note||'Verbindlich ist die Abrechnung des API-Anbieters.'}\n`);
 }
 console.log('Aktueller Quellstand aktualisiert: '+target);
 writeAttribution(root);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]),render=read(inside(root,'production/reports/last-render.json'));
 if(render.preview||render.scene)throw Error('Nur vollständige finale Exporte sichern.');
 archiveRender(root,inside(root,render.path),{timeline:read(inside(root,'production/timeline.json')),assets:read(inside(root,'production/assets.json'))});
}

