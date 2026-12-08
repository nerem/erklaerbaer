import {resolve} from 'node:path';
import {mkdirSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill,openBrowser} from '@remotion/renderer';
import {read,write,inside,fileHash} from './core.mjs';
import {renderEntry} from './render-entry.mjs';
const root=resolve(process.argv[2]||'');
const timeline=read(inside(root,'production/timeline.json'));
const props={timeline,assets:read(inside(root,'production/assets.json'))};
const serveUrl=await bundle({entryPoint:renderEntry(root),publicDir:inside(root,'public')});
const browser=await openBrowser('chrome');
try{
 const composition=await selectComposition({serveUrl,id:'EducationalFilm',inputProps:props,puppeteerInstance:browser});
 const samples=timeline.scenes.map(s=>({id:s.id,frame:Math.round((s.start+Math.min(4,(s.end-s.start)/2))*timeline.fps)}));
 if(timeline.endCardSeconds)samples.push({id:'credits',frame:Math.round((timeline.duration-3)*timeline.fps)});
 const folder=inside(root,'production/reports/frames');mkdirSync(folder,{recursive:true});
 for(const sample of samples){
   const output=inside(root,`production/reports/frames/${sample.id}.png`);
   await renderStill({serveUrl,composition,inputProps:props,frame:sample.frame,output,imageFormat:'png',puppeteerInstance:browser});
   sample.sha256=fileHash(output);console.log('Prüfbild: '+sample.id);
 }
 write(inside(root,'production/reports/frame-samples.json'),samples);
}finally{await browser.close({silent:true});}

