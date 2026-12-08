import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {exportFiles} from '../export-files.mjs';
test('Wiederholte Exporte verwenden denselben sprechenden Namen',()=>{
 const root=resolve('videos/franzoesische-revolution'),first=exportFiles(root),second=exportFiles(root);
 assert.deepEqual(first,second);
 assert.equal(first.name,'ursachen-der-franzoesischen-revolution.mp4');
 assert.notEqual(first.staged,first.output);
});
test('Vorschauen und Szenenausschnitte überschreiben keinen finalen Film',()=>{
 const root=resolve('videos/franzoesische-revolution');
 assert.notEqual(exportFiles(root).output,exportFiles(root,{preview:true}).output);
 assert.equal(exportFiles(root,{preview:true,scene:'s03'}).name,'ursachen-der-franzoesischen-revolution-vorschau-s03.mp4');
 assert.throws(()=>exportFiles(root,{scene:'../../fremd'}),/Szenen-ID/);
});

