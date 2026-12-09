import {validate} from '../.agents/skills/educational-video/scripts/check-timeline.mjs';

// Every synthesized segment is one authored caption. No estimated word timings.
export function resolveTimeline(plan,clips) {
  if(plan.scenes.length===0)throw Error('Empty plan');
  const ids=new Set();
  for(const scene of plan.scenes){
    if(!scene.cues?.length)throw Error('Scene has no narration: '+scene.id);
    for(const cue of scene.cues){if(!cue.id||ids.has(cue.id)||!cue.text?.trim())throw Error('Invalid or duplicate narration ID: '+cue.id);ids.add(cue.id);}
  }
  const fps=plan.format.fps;
  let cursor=0;
  const voiceClips=[],captions=[],scenes=[];
  for(const scene of plan.scenes) {
    const start=cursor;
    for(const cue of scene.cues) {
      const clip=clips[cue.id];
      if(!clip||clip.text!==cue.text||!(clip.duration>0))throw Error('Missing or stale voice clip: '+cue.id);
      voiceClips.push({path:clip.path,start:cursor,end:cursor+clip.duration,sourceStart:0,sourceEnd:clip.duration});
      captions.push({start:cursor,end:cursor+clip.duration,text:cue.text,timingMethod:'measured-synthesis-segment'});
      cursor+=clip.duration;
    }
    scenes.push({...scene,start,end:cursor,narration:scene.cues.map(c=>c.text).join(' ')});
  }
  const endCardSeconds=plan.endCardSeconds||0;
  const duration=Math.ceil((cursor+endCardSeconds)*fps)/fps;
  scenes.at(-1).end=duration;
  const timeline={version:1,...plan.format,duration,endCardSeconds,voiceMode:'tts',timingStatus:'verified',timingEvidence:'Measured complete synthesis segment boundaries; captions include leading/trailing silence. Not word-level alignment or listening QA.',scenes,voiceClips,captions,music:null};
  const errors=validate(timeline);if(errors.length)throw Error(errors.join('\n'));
  return timeline;
}

export function groupWords(words,maxChars=72) {
  const cues=[];let current=null;
  for(const w of words) {
    if(!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.start<0||w.end<=w.start)throw Error('Invalid word timestamps');
    if(current&&w.start<current.end-0.01)throw Error('Overlapping alignment words');
    if(!current||current.text.length+w.text.length+1>maxChars||w.end-current.start>5||w.start-current.end>0.6) {
      if(current)cues.push(current);current={start:w.start,end:w.end,text:w.text};
    }else {current.end=w.end;current.text+=' '+w.text;}
  }
  if(current)cues.push(current);return cues;
}

