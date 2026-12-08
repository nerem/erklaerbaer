import {basename} from 'node:path';
import {existsSync,renameSync,mkdirSync} from 'node:fs';
import {read,inside,probe} from './core.mjs';
export function exportFiles(root,{preview=false,scene=null}={}){
 const brief=inside(root,'production/brief.json');
 const stem=(existsSync(brief)?read(brief).exportName:null)||basename(root);
 if(!/^[a-z0-9][a-z0-9-]*$/.test(stem))throw Error('exportName muss ein sprechender Dateiname aus Kleinbuchstaben, Zahlen und Bindestrichen sein.');
 if(scene&&!/^[a-zA-Z0-9_-]+$/.test(scene))throw Error('Ungültige Szenen-ID');
 const name=stem+(preview?'-vorschau':'')+(scene?'-'+scene:'')+'.mp4';
 const folder=preview||scene?'production/previews/':'out/';
 mkdirSync(inside(root,folder),{recursive:true});mkdirSync(inside(root,'production/work'),{recursive:true});
 return {name,output:inside(root,folder+name),staged:inside(root,'production/work/'+name.replace(/\.mp4$/,'.pending.mp4'))};
}
export function publishExport(staged,output,timeline,{preview=false,scene=null}={}){
 const media=probe(staged),v=media.streams.find(s=>s.codec_type==='video'),a=media.streams.find(s=>s.codec_type==='audio');
 const fps=v?.r_frame_rate.split('/').map(Number);
 if(v?.codec_name!=='h264'||a?.codec_name!=='aac'||v.width!==(preview?Math.round(timeline.width*2/3):timeline.width)||v.height!==(preview?Math.round(timeline.height*2/3):timeline.height)||Math.abs(fps[0]/fps[1]-timeline.fps)>.001||(!scene&&Math.abs(Number(media.format.duration)-timeline.duration)>.15))throw Error('Neue Datei hat die Exportprüfung nicht bestanden; bestehender Export bleibt erhalten.');
 renameSync(staged,output);
}

