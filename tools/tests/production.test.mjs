import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveTimeline,groupWords} from '../timing.mjs';
import {inside} from '../core.mjs';
import {validate} from '../../.agents/skills/educational-video/scripts/check-timeline.mjs';

const plan={format:{width:1920,height:1080,fps:30},scenes:[{id:'s01',assetIds:[],claimIds:[],cues:[{id:'a',text:'Ein Satz.'}]},{id:'s02',assetIds:[],claimIds:[],cues:[{id:'b',text:'Ein anderer Satz.'}]}]};
const clips={a:{path:'a.wav',text:'Ein Satz.',duration:3.141},b:{path:'b.wav',text:'Ein anderer Satz.',duration:2.717}};
test('Audiolängen bestimmen lückenlose Szenen und Bildraster',()=>{
 const t=resolveTimeline(plan,clips);assert.deepEqual(validate(t),[]);
 assert.equal(t.scenes[1].start,3.141);assert.equal(t.duration,176/30);
 assert.equal(t.voiceClips[1].end,5.8580000000000005);
 assert.ok(t.captions[1].end<=t.duration);
});
test('Geänderter Sprechertext verwirft veraltete Segmente',()=>{
 assert.throws(()=>resolveTimeline(plan,{...clips,a:{...clips.a,text:'Alt'}}),/stale/);
});
test('Fehlende Aufnahme wird nicht durch geschätzte Dauer ersetzt',()=>{
 assert.throws(()=>resolveTimeline(plan,{a:clips.a}),/Missing/);
});
test('Doppelte Sprechersegment-IDs werden nicht versehentlich wiederverwendet',()=>{
 const broken=structuredClone(plan);broken.scenes[1].cues[0].id='a';assert.throws(()=>resolveTimeline(broken,clips),/duplicate/);
});
test('Audioänderung verschiebt nur nachfolgende Szenen',()=>{
 const before=resolveTimeline(plan,clips),after=resolveTimeline(plan,{...clips,a:{...clips.a,duration:4}});
 assert.equal(after.scenes[0].start,before.scenes[0].start);assert.equal(after.scenes[1].start,4);
 assert.ok(Math.abs((after.captions[1].end-after.captions[1].start)-clips.b.duration)<1e-9);
});
test('Untertitel übernehmen tatsächliche Wortgrenzen und Sprachpausen',()=>{
 const words=[{text:'Ein',start:.4,end:.8},{text:'Satz.',start:.85,end:1.5},{text:'Weiter.',start:2.5,end:3}];
 assert.deepEqual(groupWords(words),[{text:'Ein Satz.',start:.4,end:1.5},{text:'Weiter.',start:2.5,end:3}]);
});
test('Überlappende Alignmentdaten werden abgewiesen',()=>{
 assert.throws(()=>groupWords([{text:'A',start:0,end:2},{text:'B',start:1,end:3}]),/Overlapping/);
});
test('Produktion darf nicht durch relative Pfade verlassen werden',()=>{
 assert.throws(()=>inside('videos/beispiel','../../anderes'),/within/);
 assert.ok(inside('videos/beispiel','public/assets/a.png').endsWith('a.png'));
});
test('Synthetische Zeitdaten werden standardmäßig abgelehnt',()=>{
 const t=resolveTimeline(plan,clips);t.timingStatus='fixture';assert.ok(validate(t).length);assert.deepEqual(validate(t,{allowFixture:true}),[]);
});
test('Untertitel außerhalb der Stimme werden abgewiesen',()=>{
 const t=resolveTimeline(plan,clips);t.captions[0].start=0;t.captions[0].end=2;t.voiceClips[0].start=.5;t.voiceClips[0].sourceStart=.5;
 assert.ok(validate(t).some(e=>e.includes('Caption not covered')));
});
test('Gerundete Szenen dürfen nicht auf null Bilder schrumpfen',()=>{
 const t=resolveTimeline(plan,clips);t.scenes[0].end=.001;t.scenes[1].start=.001;
 assert.ok(validate(t).some(e=>e.includes('zero frames')));
});
test('Abspann verlängert den Film ohne erfundene Sprachzeit',()=>{
 const t=resolveTimeline({...plan,endCardSeconds:6},clips);
 assert.deepEqual(validate(t),[]);assert.equal(t.duration,356/30);
 assert.ok(t.captions.at(-1).end<t.duration-5.9);assert.equal(t.endCardSeconds,6);
});

