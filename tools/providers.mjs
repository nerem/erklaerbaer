import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {request,required,write,run} from './core.mjs';

export function speechSettings(provider) {
  if(provider==='openai')return {provider,model:process.env.OPENAI_TTS_MODEL||'gpt-4o-mini-tts',voice:process.env.OPENAI_TTS_VOICE||'marin',instructions:'Sprich auf Deutsch, ruhig und klar wie in einer hochwertigen Bildungsdokumentation für Jugendliche. Natürliches Tempo, warme Stimme, keine übertriebene Dramatik.'};
  if(provider==='elevenlabs')return {provider,model:process.env.ELEVENLABS_TTS_MODEL||'eleven_multilingual_v2',voice:required('ELEVENLABS_VOICE_ID')};
  if(provider==='piper')return {provider,model:required('PIPER_MODEL'),voice:'local',modelRevision:process.env.PIPER_MODEL_REVISION||'record-model-sha256'};
  throw Error('Choose speech provider: openai, elevenlabs or piper');
}
export async function speak(text,path,s) {
  mkdirSync(dirname(path),{recursive:true});
  if(s.provider==='piper') {
    run('uv',['run','--project','tools/local-audio','python','tools/local-audio/synthesize.py',s.model,path],{input:text});
    return;
  }
  const open=s.provider==='openai';
  const url=open?'https://api.openai.com/v1/audio/speech':`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(s.voice)}?output_format=mp3_44100_128`;
  const headers=open?{Authorization:`Bearer ${required('OPENAI_API_KEY')}`}:{'xi-api-key':required('ELEVENLABS_API_KEY')};
  const body=open?{model:s.model,voice:s.voice,input:text,instructions:s.instructions,response_format:'mp3'}:{text,model_id:s.model,language_code:'de',voice_settings:{stability:0.55,similarity_boost:0.75}};
  const r=await request(url,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(body)});
  writeFileSync(path,Buffer.from(await r.arrayBuffer()));
}
export async function align(audio,transcript,output) {
  const data=new FormData();data.append('file',new Blob([readFileSync(audio)]),'recording.wav');data.append('text',transcript);
  const r=await request('https://api.elevenlabs.io/v1/forced-alignment',{method:'POST',headers:{'xi-api-key':required('ELEVENLABS_API_KEY')},body:data});
  const result=await r.json();write(output,result);return result;
}
export async function transcribe(audio,output) {
  const data=new FormData();data.append('file',new Blob([readFileSync(audio)]),'recording.wav');
  data.append('model',process.env.OPENAI_STT_MODEL||'gpt-4o-transcribe');data.append('language','de');
  const r=await request('https://api.openai.com/v1/audio/transcriptions',{method:'POST',headers:{Authorization:`Bearer ${required('OPENAI_API_KEY')}`},body:data});
  const result=await r.json();write(output,result);return result;
}

