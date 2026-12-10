import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {exportFiles} from '../export-files.mjs';
const root=mkdtempSync(join(tmpdir(),'erklaerbaer-export-test-'));
mkdirSync(join(root,'production'),{recursive:true});
writeFileSync(join(root,'production','brief.json'),JSON.stringify({exportName:'testfilm'}));
after(()=>rmSync(root,{recursive:true,force:true}));
test('Wiederholte Exporte verwenden denselben sprechenden Namen',()=>{
 const first=exportFiles(root),second=exportFiles(root);
 assert.deepEqual(first,second);
 assert.equal(first.name,'testfilm.mp4');
 assert.notEqual(first.staged,first.output);
});
test('Vorschauen und Szenenausschnitte überschreiben keinen finalen Film',()=>{
 assert.notEqual(exportFiles(root).output,exportFiles(root,{preview:true}).output);
 assert.equal(exportFiles(root,{preview:true,scene:'s03'}).name,'testfilm-vorschau-s03.mp4');
 assert.throws(()=>exportFiles(root,{scene:'../../fremd'}),/Szenen-ID/);
});

