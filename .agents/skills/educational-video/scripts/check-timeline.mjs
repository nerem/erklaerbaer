import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const EPS=1e-6;
export function validate(t,{allowFixture=false}={}) {
  const errors=[]; const fail=s=>errors.push(s);
  const pos=x=>Number.isFinite(x)&&x>0;
  if(!t||typeof t!=='object'||Array.isArray(t)) return ['Expected a timeline object'];
  if(t.version!==1) fail('version must be 1');
  for(const k of ['fps','width','height']) if(!Number.isInteger(t[k])||t[k]<=0) fail(`${k} must be a positive integer`);
  if(!pos(t.duration)) fail('duration must be positive');
  if(t.timingStatus!=='verified' && !(allowFixture&&t.timingStatus==='fixture')) fail('timingStatus must be verified (fixture only with --allow-fixture)');
  if(!['recording','tts','none'].includes(t.voiceMode)) fail('Invalid voiceMode');
  function ranges(items,label,contiguous=false){
    if(!Array.isArray(items)){fail(`${label} must be an array`);return [];} let prev=0;
    for(const [i,x] of items.entries()){
      const p=`${label}[${i}]`;
      if(!x||!Number.isFinite(x.start)||!Number.isFinite(x.end)||x.start<0||x.end<=x.start||x.end>t.duration+EPS){fail(`${p}: invalid range`);continue;}
      if(x.start<prev-EPS) fail(`${p}: overlapping or unsorted`);
      if(contiguous&&Math.abs(x.start-prev)>EPS) fail(`${p}: gap or overlap`);
      if(contiguous&&Math.round(x.end*t.fps)<=Math.round(x.start*t.fps)) fail(`${p}: zero frames`);
      prev=x.end;
    }
    if(contiguous&&Math.abs(prev-t.duration)>EPS) fail(`${label}: must cover full duration`);
    return items.filter(x=>x&&typeof x==='object');
  }
  const scenes=ranges(t.scenes,'scenes',true); const ids=new Set();
  if(!scenes.length) fail('At least one scene required');
  for(const s of scenes){if(typeof s.id!=='string'||!s.id.trim()||ids.has(s.id))fail('Scene IDs must be unique nonempty strings');ids.add(s.id); if(!Array.isArray(s.assetIds)||!Array.isArray(s.claimIds))fail(`${s.id}: assetIds and claimIds must be arrays`);}
  const voice=ranges(t.voiceClips,'voiceClips');
  if(t.voiceMode==='none'&&voice.length) fail('Silent mode cannot have voice clips');
  if(t.voiceMode!=='none'&&!voice.length) fail('Voice mode requires voice clips');
  for(const v of voice){if(typeof v.path!=='string'||!v.path.trim())fail('Voice clip missing path');if(!Number.isFinite(v.sourceStart)||!Number.isFinite(v.sourceEnd)||v.sourceStart<0||v.sourceEnd<=v.sourceStart||Math.abs((v.sourceEnd-v.sourceStart)-(v.end-v.start))>EPS)fail('Voice clip source offsets invalid or imply retiming');}
  const cues=ranges(t.captions,'captions');
  if(t.voiceMode==='none'&&cues.length)fail('Silent mode cannot have speech captions');
  for(const c of cues){if(typeof c.text!=='string'||!c.text.trim())fail('Empty caption');if(Math.round(c.end*1000)<=Math.round(c.start*1000))fail('Caption rounds to zero milliseconds');if(!voice.some(v=>c.start>=v.start-EPS&&c.end<=v.end+EPS)) {
    // Allow spanning adjacent voice clips, not arbitrary gaps or captions outside narration.
    let cursor=c.start; for(const v of voice){if(v.end<=cursor+EPS)continue;if(v.start>cursor+EPS)break;cursor=Math.max(cursor,v.end);if(cursor>=c.end-EPS)break;} if(cursor<c.end-EPS)fail('Caption not covered by voice clips');
  }}
  if(t.music!=null){ranges([t.music],'music');if(typeof t.music.path!=='string'||!t.music.path.trim()||typeof t.music.assetId!=='string'||!t.music.assetId.trim())fail('Music requires path and assetId');}
  return errors;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try {const args=process.argv.slice(2);const path=args.find(x=>!x.startsWith('--'));if(!path)throw Error('Usage: node check-timeline.mjs timeline.json [--allow-fixture]');const t=JSON.parse(readFileSync(path,'utf8'));const e=validate(t,{allowFixture:args.includes('--allow-fixture')});if(e.length)throw Error(e.join('\n'));console.log('Structural timeline validation passed; media and rights not verified.');}
  catch(e){console.error(e.message);process.exitCode=1;}
}
