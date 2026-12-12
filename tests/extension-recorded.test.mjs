import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
for (const file of ['popup','background']) {
  const src=readFileSync(`extension/${file}.js`,'utf8');
  const recorded=vm.runInNewContext('('+src.match(/function recorded\(b\)\{[^\n]+\}/)[0]+')');
  test(`${file}: saved partial and zero records are finished, untouched tasks are not`,()=>{
    for(const pct of [0,25,50,75,100]) assert.equal(recorded({recorded:true,progressPercent:pct}),true);
    assert.equal(recorded({progressPercent:0,actualMinutes:0,completed:false}),false);
    assert.equal(recorded({progressPercent:50,completed:false}),true);
    assert.equal(recorded({actualMinutes:45,progressPercent:0}),true);
  });
}
const src=readFileSync('extension/background.js','utf8');
const eligible=vm.runInNewContext(src.match(/function recorded\(b\)\{[^\n]+\}/)[0]+'\n'+src.match(/function eligible\(snapshot,pending\)\{[^\n]+\}/)[0]+'\neligible');
test('alarm candidates exclude saved partial records and fixed tasks',()=>{
 const result=eligible({blocks:[{id:'a',progressPercent:50},{id:'b',progressPercent:0},{id:'c',fixed:true},{id:'d',progressPercent:0}]},{d:{recorded:true,progressPercent:0}});
 assert.equal(JSON.stringify(result.map(b=>b.id)), '["b"]');
});
