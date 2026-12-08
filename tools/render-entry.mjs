import {existsSync} from 'node:fs';
import {inside} from './core.mjs';
export function renderEntry(root){
 const entry=inside(root,'src/index.ts');
 if(!existsSync(entry))throw Error('Filmspezifischer Renderer fehlt: src/index.ts in dieser Produktion erstellen. Nicht den Renderer eines anderen Themas übernehmen.');
 return entry;
}
