import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
import {resolve, relative, isAbsolute, dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
export const read = p => JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
export function write(p, data) { mkdirSync(dirname(p), {recursive:true}); writeFileSync(p, typeof data === 'string' ? data : JSON.stringify(data,null,2)+'\n'); }
export const hash = data => createHash('sha256').update(data).digest('hex');
export const fileHash = p => hash(readFileSync(p));
export function inside(root, path) {
  const p=resolve(root,path), r=relative(resolve(root),p);
  if(r.startsWith('..') || isAbsolute(r)) throw Error('Path must remain within production: '+path);
  return p;
}
export function run(command,args, options={}) {
  const {returnStderr=false,...spawnOptions}=options;
  const r=spawnSync(command,args,{encoding:'utf8',windowsHide:true,maxBuffer:16*1024*1024,...spawnOptions});
  if(r.error) throw Error(`${command}: ${r.error.code}`);
  if(r.status!==0) throw Error(`${command} exited ${r.status}: ${(r.stderr||r.stdout||'').slice(-4000)}`);
  return returnStderr?r.stderr:r.stdout;
}
export const ffmpeg=()=>{if(process.env.FFMPEG_PATH)return process.env.FFMPEG_PATH;try{const p=require('ffmpeg-static');if(existsSync(p))return p;}catch{}return 'ffmpeg';};
export const ffprobe=()=>{if(process.env.FFPROBE_PATH)return process.env.FFPROBE_PATH;try{const p=require('ffprobe-static').path;if(existsSync(p))return p;}catch{}return 'ffprobe';};
export const probe=p=>JSON.parse(run(ffprobe(),['-v','error','-show_format','-show_streams','-of','json',p]));
export function duration(p) {
  const n=Number(probe(p).format.duration);
  if(!Number.isFinite(n)||n<=0)throw Error('Invalid measured audio duration: '+p);
  return n;
}
export async function request(url, options) {
  const r=await fetch(url,{...options,signal:AbortSignal.timeout(180000)});
  // Provider response bodies can contain user input. Do not log them or credentials.
  if(!r.ok) throw Error(`Provider HTTP ${r.status}; request-id=${r.headers.get('x-request-id')||r.headers.get('request-id')||'unavailable'}`);
  return r;
}
export function required(name) {if(!process.env[name])throw Error('Set '+name+' locally; do not paste secrets into chat.');return process.env[name];}
export function cached(path,key) {
  return existsSync(path)&&existsSync(path+'.json')&&read(path+'.json').key===key&&read(path+'.json').sha256===fileHash(path);
}

