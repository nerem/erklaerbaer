import {existsSync,readFileSync} from 'node:fs';
import {inside,read,write} from './core.mjs';
const plain=text=>text.replace(/\[([^\]]+)\]\(([^)]+)\)/g,'$1 ($2)').replace(/^#{1,6}\s*/gm,'').replace(/\*\*|`/g,'');
export function writeAttribution(root){
 const sections=['Quellen, Lizenzen und Herkunft\n\nDiese Begleitdatei gehört zum Video. Bei Weitergabe mitliefern; bei einem Upload die erforderlichen Namensnennungen und Lizenzlinks in die Beschreibung übernehmen.'];
 for(const [path,title] of [['production/sources.md','Sachquellen'],['production/reports/credits.md','Mitwirkende und Hinweise']]){
  const file=inside(root,path);if(existsSync(file)){
   let text=readFileSync(file,'utf8');
   if(path==='production/sources.md')text=text.split(/^## Technische Quellen/m)[0];
   sections.push(title+'\n\n'+plain(text));
  }
 }
 const manifest=inside(root,'production/assets.json');
 if(existsSync(manifest)){
  const assets=read(manifest).filter(a=>a.kind!=='music'||a.selected);
  sections.push('Medienherkunft und Nutzungsbedingungen\n\n'+assets.map(a=>[
   `${a.title||a.id} (${a.kind})`,
   a.creator&&`Urheber: ${a.creator}`,a.provider&&`Provider: ${a.provider}`,
   a.sourceUrl&&`Quelle: ${a.sourceUrl}`,a.license&&`Lizenz / Bedingungen: ${a.license}`,
   a.licenseUrl&&`Lizenzlink: ${a.licenseUrl}`,a.changes&&`Bearbeitung: ${a.changes}`
  ].filter(Boolean).join('\n')).join('\n\n'));
 }
 write(inside(root,'out/quellen-und-lizenzen.txt'),sections.join('\n\n')+'\n');
}
