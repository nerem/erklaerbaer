// Zusätzliche automatische Inhaltskontrolle. Kein Ersatz für das Abhören.
import {resolve} from 'node:path';
import {read,write,fileHash,inside} from './core.mjs';
import {transcribe} from './providers.mjs';
const root=resolve(process.argv[2]||'');
if(!process.argv.includes('--allow-paid'))throw Error('API-Prüfung benötigt --allow-paid.');
const audio=inside(root,'audio/narration.wav'),output=inside(root,'audio/qa-transcription.json');
const expected=read(inside(root,'production/plan.json')).scenes.flatMap(s=>s.cues.map(c=>c.text)).join(' ');
const result=await transcribe(audio,output);
const normalize=s=>s.toLocaleLowerCase('de-DE').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
write(inside(root,'production/reports/speech-content-check.json'),{audioSha256:fileHash(audio),expected,recognized:result.text,normalizedExactMatch:normalize(expected)===normalize(result.text),note:'Automatische Zweittranskription; Abweichungen manuell prüfen. Keine Hörfreigabe.'});
console.log('Automatische Sprachinhaltsprüfung gespeichert.');

