import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const fsrs=await readFile(new URL('./node_modules/ts-fsrs/dist/index.mjs',import.meta.url));
const browser=await chromium.launch({headless:true});
const url='http://127.0.0.1:8765/index.html';
const wait=async (page,selector)=>page.locator(selector).waitFor({state:'visible'});
try{
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await browser.newContext({viewport});
  await context.route('https://unpkg.com/ts-fsrs@5.4.1/dist/index.mjs',route=>route.fulfill({body:fsrs,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}}));
  await context.route('https://fonts.googleapis.com/**',r=>r.abort());
  await context.addInitScript(()=>{if(!localStorage.getItem('recall:guest'))localStorage.setItem('recall:guest',JSON.stringify({version:1,settings:{retention:.9,theme:'dark'},logs:[],sets:[{id:'set-a',title:'Französisch',direction:'f',cards:[{id:'a',front:'la maison',back:'das Haus',states:{}},{id:'b',front:'le chien',back:'der Hund',states:{}}]}]}))});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(url);await wait(page,'.deck');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'no horizontal overflow');
  await page.locator('.deck [data-action=learn]').click();
  await wait(page,'.five-learn .flash');
  assert.equal(await page.locator('#modal').evaluate(d=>d.open),false,'direct learning');
  const first=await page.locator('.flash strong').textContent();
  const rate=async good=>{await page.locator('.flash').click();await page.locator('.rating [data-action='+ (good?'right':'wrong') +']').click()};
  await rate(true);
  assert.notEqual(await page.locator('.flash strong').textContent(),first,'interleaved cards');
  assert.ok((await page.locator('.five-learn').innerText()).includes('10% Gesamtfortschritt'));
  const missed=await page.locator('.flash strong').textContent();await rate(false);
  await page.locator('[data-action=exit]').click();
  await page.reload();await wait(page,'[data-action=resume-five]');
  await page.locator('[data-action=resume-five]').click();await wait(page,'.five-learn .flash');
  assert.ok((await page.locator('.five-learn').innerText()).includes('10% Gesamtfortschritt'));
  await page.locator('[data-action=exit]').click();
  await page.locator('nav [data-action=nav-errors]').click();
  assert.ok((await page.locator('main.main').innerText()).includes('Offene Fehler · 1'));
  assert.ok((await page.locator('main.main').innerText()).includes(missed));
  await page.locator('[data-action=learn-errors]').click();await wait(page,'.five-learn .flash');
  for(let i=0;i<5;i++)await rate(true);
  await wait(page,'.five-finish');
  await page.locator('[data-action=exit]').click();await page.locator('nav [data-action=nav-errors]').click();
  assert.ok((await page.locator('main.main').innerText()).includes('Offene Fehler · 0'));
  assert.ok((await page.locator('main.main').innerText()).includes('Fehlerhistorie · 1'));
  await page.locator('nav [data-action=nav-home]').click();await page.locator('.deck [data-action=learn]').click();
  for(let i=0;i<4;i++)await rate(true);
  await wait(page,'.five-finish');assert.ok((await page.locator('.five-finish').innerText()).includes('100 % erreicht.'));
  await page.locator('[data-action=exit]').click();await page.reload();await wait(page,'.deck');
  assert.ok((await page.locator('.deck').innerText()).includes('100%'));
  await page.locator('.deck [data-action=review-five]').click();await rate(false);
  await page.locator('[data-action=exit]').click();await page.locator('nav [data-action=nav-errors]').click();assert.ok((await page.locator('main.main').innerText()).includes('Offene Fehler · 1'));
  await page.locator('nav [data-action=nav-settings]').click();
  assert.equal(await page.locator('#theme').count(),1,'unique settings controls');
  assert.deepEqual(errors,[],'no uncaught page errors');
  console.log('Passed viewport '+viewport.width+'×'+viewport.height);
  await context.close();
 }
 // CDN unavailable: standard learning still starts.
 const context=await browser.newContext();await context.route('https://unpkg.com/**',r=>r.abort());await context.route('https://fonts.googleapis.com/**',r=>r.abort());
 await context.addInitScript(()=>localStorage.setItem('recall:guest',JSON.stringify({version:1,settings:{retention:.9,theme:'dark'},logs:[],sets:[{id:'s',title:'Test',cards:[{id:'c',front:'a',back:'b',states:{}}]}]})));
 const page=await context.newPage();await page.goto(url);await wait(page,'.deck');await page.locator('.deck [data-action=learn]').click();await page.locator('.flash').click();await page.locator('.rating [data-action=right]').click();
 assert.ok((await page.locator('.five-learn').innerText()).includes('20% Gesamtfortschritt'));await context.close();console.log('Passed without FSRS CDN');
}finally{await browser.close()}
