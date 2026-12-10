import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderSettings} from '../render-settings.mjs';
test('Kompakter Standard und optionale Originalauflösung bleiben getrennt',()=>{
 const canvas={width:1920,height:1080};
 assert.deepEqual([canvas.width*renderSettings().scale,canvas.height*renderSettings().scale],[1440,810]);
 assert.equal(renderSettings({fullHd:true}).scale,1);
 assert.equal(renderSettings({width:1280,height:720}).scale,1);
 assert.equal(renderSettings({preview:true}).scale,2/3);
 assert.throws(()=>renderSettings({preview:true,fullHd:true}),/nicht mit/);
});
