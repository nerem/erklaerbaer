import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {renderEntry} from '../render-entry.mjs';
test('Jede Produktion verwendet ausschließlich ihren eigenen Filmcode',()=>{
 assert.equal(renderEntry(resolve('videos/franzoesische-revolution')),resolve('videos/franzoesische-revolution/src/index.ts'));
 assert.throws(()=>renderEntry(resolve('.cache/produktion-ohne-filmcode')),/Filmspezifischer Renderer fehlt/);
});
