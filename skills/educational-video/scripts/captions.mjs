import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {validate} from './check-timeline.mjs';
const stamp=s=>{let m=Math.round(s*1000);let h=Math.floor(m/3600000);m%=3600000;let min=Math.floor(m/60000);m%=60000;let sec=Math.floor(m/1000);m%=1000;return `${String(h).padStart(2,'0')}:${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')},${String(m).padStart(3,'0')}`;};
try{
 const args=process.argv.slice(2), [input,output]=args.filter(x=>!x.startsWith('--'));
 if(!input||!output)throw Error('Usage: node captions.mjs timeline.json output.srt [--allow-fixture]');
 const t=JSON.parse(readFileSync(input,'utf8')); const errors=validate(t,{allowFixture:args.includes('--allow-fixture')});if(errors.length)throw Error(errors.join('\n'));
 if(!t.captions.length)throw Error('No verified caption cues');
 const s=t.captions.map((c,i)=>`${i+1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text.trim().replace(/\r\n?/g,'\n').replace(/\n\s*\n/g,'\n')}\n`).join('\n');
 mkdirSync(dirname(output),{recursive:true});writeFileSync(output,s,'utf8');console.log(`Wrote ${t.captions.length} cues to ${output}`);
}catch(e){console.error(e.message);process.exitCode=1;}
