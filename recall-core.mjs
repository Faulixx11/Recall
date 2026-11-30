export function planSchedule(entries, options={}){
  const now=new Date(options.now??Date.now()), seconds=Math.max(3,Math.min(120,Number(options.seconds)||12)), minutes=Math.max(1,Math.min(180,Number(options.minutes)||15)), capacity=Math.max(1,Math.floor(minutes*60/seconds)), newLimit=Math.max(0,Math.min(200,Number.isFinite(options.newLimit)?Math.floor(options.newLimit):20)), weekdays=Array.isArray(options.weekdays)?options.weekdays:[0,1,2,3,4,5,6], days=[], used=new Set();
  const valid=entries.filter(e=>e&&typeof e.key==='string');
  const reviews=valid.filter(e=>!e.fresh&&Number.isFinite(e.due)).sort((a,b)=>a.due-b.due||a.key.localeCompare(b.key));
  const fresh=valid.filter(e=>e.fresh).sort((a,b)=>(a.exam||Infinity)-(b.exam||Infinity)||a.key.localeCompare(b.key));
  let r=0,n=0;
  for(let i=0;i<14;i++){
    const date=new Date(now);date.setDate(date.getDate()+i);date.setHours(0,0,0,0);const end=new Date(date);end.setDate(end.getDate()+1);
    const active=weekdays.includes(date.getDay()), reviewKeys=[], newKeys=[];
    if(active){
      while(r<reviews.length&&reviews[r].due<end.getTime()&&reviewKeys.length<capacity){const x=reviews[r++];if(!used.has(x.key)){used.add(x.key);reviewKeys.push(x.key)}}
      const cap=Math.min(capacity-reviewKeys.length,Math.max(0,newLimit-(i===0?Number(options.newDone)||0:0)));
      while(n<fresh.length&&newKeys.length<cap){const x=fresh[n++];if(!used.has(x.key)){used.add(x.key);newKeys.push(x.key)}}
    }
    const outstanding=reviews.slice(r).filter(x=>x.due<end.getTime()).length;
    days.push({date:[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-'),active,reviewKeys,newKeys,minutes:Math.ceil((reviewKeys.length+newKeys.length)*seconds/60),outstanding});
  }
  return {days,capacity,remaining:valid.length-used.size};
}

export function qualityIssues(cards){
  const norm=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase();
  const byFront=new Map(), pairs=new Set(), out=[];
  for(const c of cards){
    const f=norm(c.front),b=norm(c.back), flags=[];
    const key=JSON.stringify([f,b]);
    if(!f||!b)flags.push('Leere Seite');
    if(pairs.has(key))flags.push('Exaktes Duplikat');pairs.add(key);
    if(byFront.has(f)&&byFront.get(f)!==b)flags.push('Gleiche Frage mit anderer Antwort – Kontext prüfen');
    if(!byFront.has(f))byFront.set(f,b);
    if(f&&f===b)flags.push('Frage und Antwort identisch');
    if(String(c.front??'').length>180||String(c.back??'').length>300)flags.push('Lange Karte – Aufteilung prüfen');
    if(flags.length)out.push({id:c.id,flags});
  }return out;
}

export function makeChoices(correct,alternatives,pool,seed){
  const norm=s=>String(s??'').normalize('NFC').trim().toLocaleLowerCase().replace(/\s+/g,' ');
  const excluded=new Set([correct,...alternatives].map(norm)), options=[correct];
  let h=2166136261;for(const c of String(seed)){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0}
  const random=()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296};
  const items=pool.slice();
  for(let i=items.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}
  for(const item of items){const k=norm(item);if(k&&!excluded.has(k)){excluded.add(k);options.push(item);if(options.length===4)break}}
  if(options.length<3)return [];
  for(let i=options.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}return options;
}

export function csvCell(value){let s=String(value??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
