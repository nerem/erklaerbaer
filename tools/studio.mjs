import {existsSync, readFileSync, copyFileSync, mkdirSync} from 'node:fs';
import {resolve,dirname,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,write,hash,fileHash,inside,run,ffmpeg,ffprobe,probe,duration,cached} from './core.mjs';
import {speechSettings,speak,align,transcribe} from './providers.mjs';
import {resolveTimeline,groupWords} from './timing.mjs';
import {validate} from '../.agents/skills/educational-video/scripts/check-timeline.mjs';
import {archiveRender} from './archive-render.mjs';
import {exportFiles,publishExport} from './export-files.mjs';
import {renderEntry} from './render-entry.mjs';
import {renderSettings} from './render-settings.mjs';

const [command,folder,...args]=process.argv.slice(2);
const option=(name,fallback)=>{const i=args.indexOf('--'+name);return i<0?fallback:args[i+1];};
const flag=name=>args.includes('--'+name);
const root=resolve(folder||'.');
const p=path=>inside(root,path);
const plan=()=>read(p('production/plan.json'));
const timeline=()=>read(p('production/timeline.json'));
function help(){console.log(`erklärbär – dateibasierte Videoproduktion
  node tools/studio.mjs doctor
  node tools/studio.mjs voice videos/NAME --provider openai|elevenlabs|piper [--allow-paid] [--scene s03]
  node tools/studio.mjs prepare videos/NAME
  node tools/studio.mjs mix videos/NAME
  node tools/studio.mjs render videos/NAME [--preview] [--scene s03] [--full-hd]
  node tools/studio.mjs register videos/NAME --id a01 --file BILD --metadata METADATEN.json
  node tools/studio.mjs recording videos/NAME --file AUFNAHME --allow-upload [--transcript TEXTDATEI]
  node tools/studio.mjs recording-timeline videos/NAME --reviewed
  node tools/studio.mjs qa videos/NAME
Kostenpflichtige Aufrufe erfordern --allow-paid. Aufnahmen werden nur mit --allow-upload hochgeladen.
Exporte haben feste sprechende Namen; erfolgreiche Korrekturen ersetzen die vorige Ausgabe.`);}

function doctor(){
  const checks={node:process.version,networkRestricted:process.env.CODEX_SANDBOX_NETWORK_DISABLED==='1',providers:{openai:Boolean(process.env.OPENAI_API_KEY),elevenlabs:Boolean(process.env.ELEVENLABS_API_KEY),piperModel:Boolean(process.env.PIPER_MODEL)},checks:{}};
  for(const [name,bin,a] of [['ffmpeg',ffmpeg(),['-version']],['ffprobe',ffprobe(),['-version']]]) {
    try {checks.checks[name]={ok:true,version:run(bin,a).split('\n')[0]};}catch(e){checks.checks[name]={ok:false,reason:e.message};}
  }
  checks.checks.remotion={ok:existsSync('node_modules/@remotion/renderer/package.json')};
  checks.checks.lockfile={ok:existsSync('package-lock.json')};
  checks.checks.officialSkills={ok:existsSync('.agents/skills/remotion-best-practices/SKILL.md')};
  write('.cache/doctor.json',checks);console.log(JSON.stringify(checks,null,2));
}
async function voice(){
  const provider=option('provider',process.env.SPEECH_PROVIDER);
  const s=speechSettings(provider);
  if(provider!=='piper'&&!flag('allow-paid'))throw Error('Für API-Kosten ist --allow-paid erforderlich.');
  if(provider==='piper') s.modelRevision=fileHash(s.model);
  // Fail before paid requests if the measurement/mixing toolchain is missing.
  run(ffprobe(),['-version']);run(ffmpeg(),['-version']);
  const indexPath=p('production/voice-index.json');
  const index=existsSync(indexPath)?read(indexPath):{};
  if(option('scene')&&!plan().scenes.some(s=>s.id===option('scene')))throw Error('Unbekannte Szene: '+option('scene'));
  for(const scene of plan().scenes){
    if(option('scene')&&scene.id!==option('scene'))continue;
    for(const cue of scene.cues){
      const key=hash(JSON.stringify({text:cue.text,settings:s}));
      const file=`audio/generated/${cue.id}-${key.slice(0,16)}.${provider==='piper'?'wav':'mp3'}`;
      const path=p(file);mkdirSync(dirname(path),{recursive:true});
      if(!cached(path,key)){
        await speak(cue.text,path,s);
        write(path+'.json',{key,sha256:fileHash(path),text:cue.text,settings:s,createdAt:new Date().toISOString()});
      }
      // MP3 container duration includes encoder padding. Time the decoded PCM
      // used by the mixer, retaining the provider original for provenance.
      let renderFile=file;
      if(provider!=='piper'){
        renderFile=file.replace(/\.mp3$/,'.pcm.wav');
        const pcm=p(renderFile),decodeKey=hash(fileHash(path)+':pcm48k-stereo-v1');
        if(!cached(pcm,decodeKey)){
          run(ffmpeg(),['-y','-i',path,'-ar','48000','-ac','2','-c:a','pcm_s16le',pcm]);
          write(pcm+'.json',{key:decodeKey,sha256:fileHash(pcm),source:file});
        }
      }
      index[cue.id]={path:renderFile,originalPath:file,text:cue.text,duration:duration(p(renderFile)),sha256:fileHash(p(renderFile)),settings:s};
      write(indexPath,index);console.log('Sprechersegment bereit: '+cue.id);
    }
  }
}
function prepare(){
  const t=resolveTimeline(plan(),read(p('production/voice-index.json')));
  const index=read(p('production/voice-index.json'));
  for(const clip of Object.values(index))if(!existsSync(p(clip.path))||fileHash(p(clip.path))!==clip.sha256)throw Error('Audiodatei fehlt oder wurde verändert: '+clip.path);
  write(p('production/timeline.json'),t);
  write(p('production/render-props.json'),{timeline:t,assets:read(p('production/assets.json'))});
  run(process.execPath,['.agents/skills/educational-video/scripts/captions.mjs',p('production/timeline.json'),exportFiles(root).output.replace(/\.mp4$/,'.srt')]);
  console.log(`Timeline auf gemessene ${t.duration.toFixed(2)} Sekunden aufgelöst.`);
}
function mix(){
  const t=timeline(),narration=p('audio/narration.wav');
  const errors=validate(t);if(errors.length)throw Error(errors.join('\n'));
  if(t.voiceMode==='recording'){
    run(ffmpeg(),['-y','-i',p(t.voiceClips[0].path),'-ar','48000','-ac','2','-af',`apad,atrim=duration=${t.duration}`,narration]);
  }else{
    // Resample each input before concatenation. No lossy stream-copy or path-quoted concat files.
    const inputs=t.voiceClips.flatMap(c=>['-i',p(c.path)]);
    const filters=t.voiceClips.map((_,i)=>`[${i}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[a${i}]`);
    filters.push(t.voiceClips.map((_,i)=>`[a${i}]`).join('')+`concat=n=${t.voiceClips.length}:v=0:a=1,apad,atrim=duration=${t.duration}[v]`);
    run(ffmpeg(),['-y',...inputs,'-filter_complex',filters.join(';'),'-map','[v]','-c:a','pcm_s16le',narration]);
  }
  const assets=read(p('production/assets.json'));
  const music=assets.find(a=>a.kind==='music'&&a.selected);
  const mixSettings=existsSync(p('production/mix-settings.json'))?read(p('production/mix-settings.json')):{musicGainDb:0};
  const musicGainDb=mixSettings.musicGainDb??0;
  if(!Number.isFinite(musicGainDb)||musicGainDb < -30||musicGainDb > 20)throw Error('musicGainDb muss zwischen -30 und 20 liegen.');
  const musicVolume=0.07*10**(musicGainDb/20);
  let pre=p('audio/pre-normalized.wav');
  if(music){
    if(music.rightsStatus!=='verified'||!music.license||!music.sourceUrl)throw Error('Musikrechte sind nicht vollständig dokumentiert.');
    const fade=Math.max(0,t.duration-2);
    const filter=`[0:a]asplit=2[voice][side];[1:a]volume=${musicVolume},afade=t=in:d=2,afade=t=out:st=${fade}:d=2[music];[music][side]sidechaincompress=threshold=0.025:ratio=6:attack=80:release=650[duck];[voice][duck]amix=inputs=2:duration=first:normalize=0[mix]`;
    run(ffmpeg(),['-y','-i',narration,'-stream_loop','-1','-i',p(music.path),'-filter_complex',filter,'-map','[mix]','-t',String(t.duration),pre]);
    t.music={path:music.path,start:0,end:t.duration,assetId:music.id};
  }else{copyFileSync(narration,pre);t.music=null;}
  normalize(pre,p('public/assets/mix.wav'));
  write(p('production/timeline.json'),t);
  write(p('production/render-props.json'),{timeline:t,assets});
  write(p('production/mix.json'),{timelineHash:fileHash(p('production/timeline.json')),sha256:fileHash(p('public/assets/mix.wav')),musicId:music?.id||null,musicGainDb,musicVolume});
  console.log('Mischung mit Ducking und Zweipass-Normalisierung erstellt.');
}
function normalize(input,output){
  const log=run(ffmpeg(),['-hide_banner','-i',input,'-af','loudnorm=I=-17:TP=-1.5:LRA=11:print_format=json','-f','null','-'],{encoding:'utf8',returnStderr:true});
  const match=log.match(/\{\s*"input_i"[\s\S]*?\}/);
  if(!match)throw Error('Lautheitsmessung lieferte keine Daten.');
  const x=JSON.parse(match[0]);
  for(const key of ['input_i','input_tp','input_lra','input_thresh','target_offset'])if(!Number.isFinite(Number(x[key])))throw Error('Ungültige Lautheitsmessung');
  write(p('audio/loudness-input.json'),x);
  const f=`loudnorm=I=-17:TP=-1.5:LRA=11:measured_I=${x.input_i}:measured_TP=${x.input_tp}:measured_LRA=${x.input_lra}:measured_thresh=${x.input_thresh}:offset=${x.target_offset}:linear=true`;
  run(ffmpeg(),['-y','-i',input,'-af',f,'-ar','48000','-c:a','pcm_s16le',output]);
}
function assertAssets(t){
  const assets=read(p('production/assets.json'));
  for(const id of new Set(t.scenes.flatMap(s=>s.assetIds))){
    const a=assets.find(a=>a.id===id);
    if(!a||a.rightsStatus!=='verified'||!a.visualReviewed)throw Error('Asset fehlt oder ist ungeprüft: '+id);
    if(!existsSync(p(a.path))||fileHash(p(a.path))!==a.sha256)throw Error('Assetdatei fehlt oder wurde verändert: '+id);
  }
  return assets;
}
async function render(){
  const t=timeline(),errors=validate(t);if(errors.length)throw Error(errors.join('\n'));
  const assets=assertAssets(t),m=read(p('production/mix.json'));
  if(m.timelineHash!==fileHash(p('production/timeline.json'))||m.sha256!==fileHash(p('public/assets/mix.wav')))throw Error('Mischung ist veraltet; mix erneut ausführen.');
  if(!existsSync('package-lock.json'))throw Error('Zuerst npm install ausführen; Lockfile fehlt.');
  const {bundle}=await import('@remotion/bundler');
  const {selectComposition,renderMedia}=await import('@remotion/renderer');
  const props={timeline:t,assets};
  const serveUrl=await bundle({entryPoint:renderEntry(root),publicDir:p('public')});
  const composition=await selectComposition({serveUrl,id:'EducationalFilm',inputProps:props});
  const preview=flag('preview'),scene=option('scene');
  const settings=renderSettings({preview,fullHd:flag('full-hd'),width:t.width,height:t.height});
  const selected=scene?t.scenes.find(s=>s.id===scene):null;
  if(scene&&!selected)throw Error('Unbekannte Szene: '+scene);
  const {name,output,staged}=exportFiles(root,{preview,scene});
  let lastProgress=-1;
  await renderMedia({composition,serveUrl,inputProps:props,codec:'h264',audioCodec:'aac',outputLocation:staged,...settings,concurrency:2,onProgress:({progress})=>{const step=Math.floor(progress*10);if(step>lastProgress){lastProgress=step;console.log(`Render: ${step*10}%`);}},...(selected?{frameRange:[Math.round(selected.start*t.fps),Math.round(selected.end*t.fps)-1]}:{})});
  publishExport(staged,output,t,{preview,scene,scale:settings.scale});
  write(p('production/reports/last-render.json'),{path:(preview||scene?'production/previews/':'out/')+name,preview,scene:scene||null,scale:settings.scale,crf:settings.crf,audioBitrate:settings.audioBitrate,timelineHash:fileHash(p('production/timeline.json')),sha256:fileHash(output)});
  const subtitle=exportFiles(root).output.replace(/\.mp4$/,'.srt');
  if(!scene&&subtitle!==output.replace(/\.mp4$/,'.srt')&&existsSync(subtitle))copyFileSync(subtitle,output.replace(/\.mp4$/,'.srt'));
  if(!preview&&!scene)archiveRender(root,output,props);
  console.log('Export erstellt: '+output);
}
function register(){
  const id=option('id'),input=option('file'),metadata=option('metadata');
  if(!id||!input||!metadata)throw Error('--id, --file und --metadata fehlen');
  if(!/^[a-zA-Z0-9_-]+$/.test(id))throw Error('Ungültige Asset-ID');
  const meta=read(metadata),sha256=fileHash(input),path=`public/assets/${id}-${sha256.slice(0,12)}${extname(input).toLowerCase()}`;
  mkdirSync(dirname(p(path)),{recursive:true});copyFileSync(input,p(path));
  const listPath=p('production/assets.json'),assets=existsSync(listPath)?read(listPath):[];
  const old=assets.findIndex(a=>a.id===id);
  if(old>=0){write(p(`production/history/${id}-${Date.now()}.json`),assets[old]);assets.splice(old,1);}
  assets.push({...meta,id,path,sha256});write(listPath,assets);
  console.log('Asset registriert: '+id);
}
async function recording(){
  if(!option('file'))throw Error('--file fehlt');
  if(!flag('allow-upload'))throw Error('Externe Transkription/Alignment benötigt --allow-upload und --allow-paid.');
  if(!flag('allow-paid'))throw Error('--allow-paid fehlt');
  const input=option('file'),sha256=fileHash(input),file=p(`audio/original-${sha256.slice(0,16)}${extname(input)}`);
  copyFileSync(input,file);const seconds=duration(file);
  let transcript;
  if(option('transcript'))transcript=readFileSync(option('transcript'),'utf8');
  else transcript=(await transcribe(file,p('audio/transcription.json'))).text;
  write(p('audio/transcript.txt'),transcript);
  await align(file,transcript,p('audio/alignment.json'));
  write(p('production/recording.json'),{path:file.slice(root.length+1).replaceAll('\\','/'),sha256,duration:seconds,reviewed:false});
  console.log('Original, Transkript und Alignment gespeichert. Inhalt prüfen und Szenen im plan.json an den gesprochenen Text anpassen; dann recording-timeline --reviewed.');
}
function recordingTimeline(){
  if(!flag('reviewed'))throw Error('Transkript und Alignment zuerst prüfen; dann --reviewed.');
  const r=read(p('production/recording.json')),a=read(p('audio/alignment.json')),b=plan();
  const norm=s=>s.toLocaleLowerCase('de-DE').replace(/[^\p{L}\p{N}]/gu,'');
  const words=a.words.filter(w=>norm(w.text));
  if(norm(words.map(w=>w.text).join(' '))!==norm(b.scenes.flatMap(s=>s.cues.map(c=>c.text)).join(' ')))throw Error('Szenentext stimmt nicht vollständig mit dem Audio-Alignment überein. Original nicht verändern.');
  let count=0,target=0,previousEnd=0;
  const scenes=b.scenes.map((s,i)=>{
    target+=norm(s.cues.map(c=>c.text).join(' ')).length;
    while(count<words.length&&norm(words.slice(0,count).map(w=>w.text).join(' ')).length<target)count++;
    const end=i===b.scenes.length-1?Math.ceil(r.duration*b.format.fps)/b.format.fps:words[count-1].end;
    const scene={...s,start:previousEnd,end,narration:s.cues.map(c=>c.text).join(' ')};previousEnd=end;return scene;
  });
  const t={version:1,...b.format,duration:previousEnd,voiceMode:'recording',timingStatus:'verified',scenes,voiceClips:[{path:r.path,start:0,end:r.duration,sourceStart:0,sourceEnd:r.duration}],captions:groupWords(words),music:null};
  const errors=validate(t);if(errors.length)throw Error(errors.join('\n'));
  write(p('production/timeline.json'),t);write(p('production/recording.json'),{...r,reviewed:true});
  run(process.execPath,['.agents/skills/educational-video/scripts/captions.mjs',p('production/timeline.json'),exportFiles(root).output.replace(/\.mp4$/,'.srt')]);
}
function qa(){
  const r=read(p('production/reports/last-render.json')),file=p(r.path),media=probe(file),t=timeline();
  const video=media.streams.find(s=>s.codec_type==='video'),audio=media.streams.find(s=>s.codec_type==='audio');
  const full=!r.preview&&!r.scene;
  const scale=r.scale??(r.preview?2/3:1);
  const checks={hash:fileHash(file)===r.sha256,videoCodec:video?.codec_name==='h264',audioCodec:audio?.codec_name==='aac',dimensions:video?.width===Math.round(t.width*scale)&&video?.height===Math.round(t.height*scale),fps:video&&Math.abs(Number(video.r_frame_rate.split('/')[0])/Number(video.r_frame_rate.split('/')[1])-t.fps)<0.001,duration:full?Math.abs(Number(media.format.duration)-t.duration)<0.15:null};
  const loudness=run(ffmpeg(),['-hide_banner','-i',file,'-af','loudnorm=I=-17:TP=-1:LRA=11:print_format=json','-f','null','-'],{returnStderr:true});
  const measured=JSON.parse(loudness.match(/\{\s*"input_i"[\s\S]*?\}/)?.[0]||'{}');
  checks.loudness=Number.isFinite(Number(measured.input_i))&&Number(measured.input_i)>=-18&&Number(measured.input_i)<=-16;
  checks.truePeak=Number.isFinite(Number(measured.input_tp))&&Number(measured.input_tp)<=-1;
  write(p('production/reports/media-probe.json'),media);write(p('production/reports/loudness.txt'),loudness);
  write(p('production/reports/qa-machine.json'),{checks,render:r});
  write(p('production/reports/qa.md'),`# Qualitätssicherung\n\nDatei: ${r.path}\n\n${Object.entries(checks).map(([k,v])=>`- ${v===null?'SKIP':v?'PASS':'FAIL'}: ${k}`).join('\n')}\n\n- UNVERIFIED: vollständiges Abhören, Aussprache, Musikwirkung.\n- UNVERIFIED: Sichtprüfung gerenderter Bilder, Übergänge und Untertitel.\n- ${full?'UNVERIFIED':'SKIP'}: finale Freigabe. Maschinenprüfungen ersetzen keine Bild- und Tonkontrolle.\n`);
  if(Object.values(checks).includes(false))throw Error('Technische QA fehlgeschlagen; siehe production/reports/qa.md');
}
try{
  switch(command){case 'doctor':doctor();break;case 'voice':await voice();break;case 'prepare':prepare();break;case 'mix':mix();break;case 'render':await render();break;case 'register':register();break;case 'recording':await recording();break;case 'recording-timeline':recordingTimeline();break;case 'qa':qa();break;default:help();}
}catch(e){console.error(e.message);process.exitCode=1;}

