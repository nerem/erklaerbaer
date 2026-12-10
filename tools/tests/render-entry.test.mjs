import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {renderEntry} from '../render-entry.mjs';
const root=mkdtempSync(join(tmpdir(),'erklaerbaer-entry-test-'));
const film=join(root,'film'),missing=join(root,'ohne-filmcode');
mkdirSync(join(film,'src'),{recursive:true});
writeFileSync(join(film,'src','index.ts'),'');
after(()=>rmSync(root,{recursive:true,force:true}));
test('Jede Produktion verwendet ausschließlich ihren eigenen Filmcode',()=>{
 assert.equal(renderEntry(film),join(film,'src','index.ts'));
 assert.throws(()=>renderEntry(missing),/Filmspezifischer Renderer fehlt/);
});
