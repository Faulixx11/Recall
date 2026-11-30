import assert from 'node:assert/strict';
import {test} from 'node:test';
import {planSchedule,qualityIssues,makeChoices,csvCell,archiveEntry,restoreEntry,activitySummary,portableSet,parsePortableSet,uniqueSuccess} from './recall-core.mjs';
const now=new Date(2026,10,30,12).getTime();
test('reviews first; time and new limits',()=>{const p=planSchedule([{key:'r',due:now-1000},{key:'n',fresh:true},{key:'m',fresh:true}],{now,minutes:1,seconds:30,newLimit:1});assert.deepEqual(p.days[0].reviewKeys,['r']);assert.equal(p.days[0].newKeys.length,1);assert.equal(p.days[1].newKeys.length,1)});
test('rest days and overdue carry',()=>{const p=planSchedule([{key:'r',due:now}],{now,weekdays:[]});assert.equal(p.days[0].outstanding,1);assert.equal(p.remaining,1)});
test('new quota already used',()=>{assert.equal(planSchedule([{key:'n',fresh:true}],{now,newLimit:1,newDone:1}).days[0].newKeys.length,0)});
test('quality flags duplicate and conflicting front',()=>{assert.equal(qualityIssues([{id:'a',front:'X',back:'Y'},{id:'b',front:'x',back:'y'},{id:'c',front:'X',back:'Z'}]).length,2)});
test('choice uniqueness and alternatives',()=>{const a=makeChoices('a',['A2'],['b','c','A2','a'],'seed');assert.equal(a.length,3);assert.ok(a.includes('a'));assert.ok(!a.includes('A2'));assert.deepEqual(makeChoices('a',[],['b'],'x'),[])});
test('CSV escaping and formula protection',()=>{assert.equal(csvCell('=1+1'),"\"'=1+1\"");assert.equal(csvCell('a"b'),'"a""b"')});

test('trash preserves card state and restores set',()=>{const m={sets:[{id:'s',cards:[{id:'c',states:{f:{days:['x']}}}]}]};assert.ok(archiveEntry(m,'card','s','c'));assert.equal(m.sets[0].cards.length,0);assert.ok(restoreEntry(m,'c'));assert.deepEqual(m.sets[0].cards[0].states.f.days,['x']);assert.ok(archiveEntry(m,'set','s'));assert.ok(restoreEntry(m,'s'));assert.equal(m.sets[0].id,'s')});
test('activity window and method counts',()=>{const a=activitySummary([{at:'2026-11-30T12:00:00Z',good:true,seconds:10,method:'mc'},{at:'2026-01-01T12:00:00Z',good:false}],7,Date.parse('2026-11-30T15:00:00Z'));assert.equal(a.total,1);assert.equal(a.methods.mc.correct,1);assert.equal(a.seconds,10)});

test('portable set excludes IDs, learning states and exam dates',()=>{const p=parsePortableSet(JSON.stringify(portableSet({title:'T',direction:'both',exam:'2026-12-01',cards:[{id:'secret',front:'a',back:'b',states:{secret:1},tags:'x'}]})));assert.equal(p.cards[0].id,undefined);assert.equal(p.cards[0].states,undefined);assert.equal(p.exam,undefined);assert.equal(p.cards[0].tags,'x')});
test('learning goal counts distinct successful retrievals, not drills or tests',()=>{const at='2026-11-30T12:00:00Z',base={at,good:true,card:'a',direction:'f'};assert.equal(uniqueSuccess([base,base,{...base,card:'b',kind:'test'},{...base,card:'c',kind:'drill'},{...base,card:'d',method:'mc'}],Date.parse('2026-11-30T00:00:00Z'),Date.parse('2026-12-01T00:00:00Z')),1)});
