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

export function archiveEntry(workspace,kind,setId,cardId){
 const s=workspace.sets.find(x=>x.id===setId);if(!s)return false;
 const item=kind==='set'?s:s.cards.find(c=>c.id===cardId);if(!item)return false;
 const bin=Array.isArray(workspace.bin)?workspace.bin:(workspace.bin=[]);
 if(bin.some(e=>e.item.id===item.id))return false;
 bin.push({kind,setId,item,deletedAt:new Date().toISOString()});
 if(kind==='set')workspace.sets=workspace.sets.filter(x=>x.id!==setId);
 else s.cards=s.cards.filter(c=>c.id!==cardId);
 return true;
}

export function restoreEntry(workspace,id,targetId){
 const bin=Array.isArray(workspace.bin)?workspace.bin:[],e=bin.find(x=>x.item.id===id);if(!e)return false;
 const ids=new Set(workspace.sets.flatMap(s=>[s.id,...s.cards.map(c=>c.id)]));
 if(e.kind==='set'){if([e.item.id,...e.item.cards.map(c=>c.id)].some(k=>ids.has(k)))return false;workspace.sets.push(e.item)}
 else if(e.kind==='card'){const s=workspace.sets.find(x=>x.id===(targetId||e.setId));if(!s||ids.has(e.item.id))return false;s.cards.push(e.item)}
 else return false;
 workspace.bin=bin.filter(x=>x!==e);return true;
}

export function activitySummary(logs,days=30,now=Date.now()){
 const from=new Date(now);from.setHours(0,0,0,0);if(days!==0)from.setDate(from.getDate()-(days-1));
 const selected=logs.filter(l=>{const at=Date.parse(l.at);return Number.isFinite(at)&&at<=now&&(days===0||at>=from.getTime())});
 let seconds=0,correct=0,methods={};const perDay=new Map();
 for(const l of selected){const d=new Date(l.at),key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');perDay.set(key,(perDay.get(key)||0)+1);seconds+=Number.isFinite(l.seconds)?Math.max(0,l.seconds):0;correct+=l.good===true?1:0;const k=['classic','written','listen','mc','cloze'].includes(l.method)?l.method:'other';if(!methods[k])methods[k]={total:0,correct:0};methods[k].total++;if(l.good===true)methods[k].correct++}
 return {total:selected.length,correct,seconds,perDay:[...perDay],methods};
}

export function portableSet(s){
 const fields=['front','back','altFront','altBack','example','hint','tags','source','explanation'];
 return {format:'recall-set-v1',title:s.title,direction:s.direction,category:s.category||'',frontLang:s.frontLang||'',backLang:s.backLang||'',cards:s.cards.map(c=>Object.fromEntries(fields.filter(k=>typeof c[k]==='string').map(k=>[k,c[k]])))};
}

export function parsePortableSet(text){
 const x=JSON.parse(text),fields=['front','back','altFront','altBack','example','hint','tags','source','explanation'];
 if(!x||x.format!=='recall-set-v1'||typeof x.title!=='string'||!x.title.trim()||x.title.length>120||!Array.isArray(x.cards)||x.cards.length>50000)throw Error('Ungültiges Recall-Set.');
 const cards=x.cards.map((c,i)=>{if(!c||typeof c.front!=='string'||typeof c.back!=='string'||!c.front.trim()||!c.back.trim())throw Error('Ungültige Karte '+(i+1));const out={};for(const k of fields){if(c[k]!==undefined){if(typeof c[k]!=='string'||c[k].length>10000)throw Error('Ungültiges Feld in Karte '+(i+1));out[k]=c[k]}}return out});
 const safeStr=(v,max)=>typeof v==='string'?v.slice(0,max):'';
 return {title:x.title.trim(),direction:['f','r','both'].includes(x.direction)?x.direction:'f',category:safeStr(x.category,80),frontLang:safeStr(x.frontLang,35),backLang:safeStr(x.backLang,35),cards};
}

export function uniqueSuccess(logs,since,until=Date.now()){
 return new Set(logs.filter(l=>l.good===true&&l.kind!=='test'&&l.kind!=='drill'&&l.method!=='mc'&&Date.parse(l.at)>=since&&Date.parse(l.at)<=until&&typeof l.card==='string').map(l=>l.card+':'+l.direction)).size;
}


// Recall 3: independent five-step mastery; legacy FSRS records stay untouched.
export function fiveDirections(s){return s.direction==='both'?['f','r']:[s.direction==='r'?'r':'f']}

export function fiveState(c,d){
 const a=c.five?.[d],num=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0?Math.min(max,v):0;
 return {level:num(a?.level,5),right:num(a?.right),wrong:num(a?.wrong),lastAt:typeof a?.lastAt==='string'?a.lastAt:null,lastWrong:typeof a?.lastWrong==='string'?a.lastWrong:null};
}

export function fiveCard(s,c){
 const states=fiveDirections(s).map(d=>fiveState(c,d)),level=Math.min(...states.map(x=>x.level)),wrong=states.reduce((n,x)=>n+x.wrong,0),right=states.reduce((n,x)=>n+x.right,0);
 return {level,wrong,right,error:wrong>0&&level<5,history:wrong>0&&level===5};
}

export function fiveMetrics(sets){
 let total=0,known=0,points=0,errors=0,paused=0,remaining=0;
 for(const s of sets)for(const c of s.cards){const x=fiveCard(s,c);total++;points+=x.level;if(x.level===5)known++;else if(c.paused)paused++;else remaining++;if(x.error)errors++}
 return {total,known,points,errors,paused,remaining,percent:total?Math.floor(points*100/(5*total)):0};
}

export function fiveEntries(sets,scope,now=Date.now()){
 if(!scope||!['all','set','errors','review','due'].includes(scope.mode))return [];
 const out=[];
 for(const s of sets){
  if(s.archived||(scope.setId&&s.id!==scope.setId))continue;
  for(const c of s.cards){if(c.paused)continue;const card=fiveCard(s,c);
   if(scope.mode==='errors'&&!card.error)continue;
   for(const d of fiveDirections(s)){const a=fiveState(c,d),key=c.id+':'+d;
    if(scope.mode==='review'||scope.mode==='due'){
      if(card.level!==5||a.level!==5||Object.hasOwn(scope.seen||{},key))continue;
      if(scope.mode==='due'&&c.states?.[d]&&Date.parse(c.states[d].card?.due)>now)continue;
    }else if(a.level===5)continue;
    out.push({s,c,d,key,a,card});
   }
  }
 }return out;
}

export function chooseFive(entries,scope){
 if(!entries.length)return null;
 const alternatives=entries.filter(x=>x.c.id!==scope.lastCard);
 const pool=alternatives.length?alternatives:entries;
 const seen=x=>Object.hasOwn(scope.seen||{},x.key)?scope.seen[x.key]:-1;
 const score=x=>[seen(x),x.a.lastWrong&&x.a.lastWrong===x.a.lastAt?0:1,-x.card.wrong,x.a.level,x.key];
 return pool.slice().sort((a,b)=>{const x=score(a),y=score(b);for(let i=0;i<x.length;i++){if(x[i]===y[i])continue;return x[i]<y[i]?-1:1}return 0})[0];
}

export function applyFive(c,d,good,at){
 const old=fiveState(c,d),next={...old,level:good?Math.min(5,old.level+1):0,right:old.right+(good?1:0),wrong:old.wrong+(good?0:1),lastAt:at,lastWrong:good?old.lastWrong:at};
 c.five={...c.five,[d]:next};return next;
}

export function newFiveSession(mode,setId=null){
 return {version:1,mode,setId,seen:{},lastCard:null,current:null,count:0,correct:0,seconds:0,done:false};
}

export function fiveCurrent(sets,scope,now=Date.now()){
 const candidates=fiveEntries(sets,scope,now);
 return candidates.find(x=>x.key===scope.current)||chooseFive(candidates,scope);
}

export function advanceFive(sets,scope,x,good,seconds,at){
 const next=applyFive(x.c,x.d,good,at);
 scope.count++;if(good)scope.correct++;scope.seconds+=Math.max(0,Math.min(120,Number(seconds)||0));
 scope.seen[x.key]=scope.count;scope.lastCard=x.c.id;scope.current=null;
 const chosen=chooseFive(fiveEntries(sets,scope,Date.parse(at)),scope);scope.current=chosen?.key??null;scope.done=!chosen;
 return next;
}

export function validFiveSession(s){
 return !!s&&s.version===1&&['all','set','errors','review','due'].includes(s.mode)&&(s.setId===null||typeof s.setId==='string')&&(s.mode!=='set'||!!s.setId)&&s.seen&&typeof s.seen==='object'&&!Array.isArray(s.seen)&&Object.values(s.seen).every(v=>Number.isSafeInteger(v)&&v>=0)&&Number.isSafeInteger(s.count)&&s.count>=0&&Number.isSafeInteger(s.correct)&&s.correct>=0&&s.correct<=s.count&&Number.isFinite(s.seconds)&&s.seconds>=0&&(s.current===null||typeof s.current==='string')&&(s.lastCard===null||typeof s.lastCard==='string')&&typeof s.done==='boolean';
}
