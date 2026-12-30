/* ---------- songs, links, lyrics ---------- */
let AC=null,song=null,cand=[],busyId=0;
/* the iPhone app works offline: words come from the file itself, from pasting, or from listening on the phone */
const APP=!!window.INK_APP;
/* listening needs a lot of memory; if it took the page down last time, don't start it again unasked */
const CRASHED=store.get('busy','');store.set('busy','');
const buzz=()=>{const n=window.Capacitor?.nativePromise;n?n('Haptics','impact',{style:'LIGHT'}).catch(()=>{}):navigator.vibrate?.(8)};
/* Phones pause a page's sound after a file picker, a call or a voice chat, and may leave it stuck. */
const mkAC=()=>new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
let hush=null;function loud(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 /* a silent looping clip makes an iPhone play sound even with the ring switch off */
 if(!hush&&/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1){const n=4410,b=new Uint8Array(44+n),v=new DataView(b.buffer),s=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8820,true);v.setUint32(28,8820,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);b.fill(128,44);hush=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));hush.loop=true;hush.setAttribute('playsinline','')}hush?.play().catch(()=>{})}
const audio=()=>{if(!AC||AC.state==='closed'){AC=mkAC();tk=null}if(AC.state!=='running')AC.resume().catch(()=>{});return AC};
const moving=async ms=>{const c=AC,t=c.currentTime,e=performance.now()+ms;while(performance.now()<e){await new Promise(r=>setTimeout(r,40));if(c.state==='running'&&c.currentTime>t+.01)return true}return false};
/* true once sound is really running; call inside a tap */
async function wake(){loud();audio();if(await moving(700))return true;try{AC.close().catch(()=>{})}catch{}AC=null;audio();return moving(1200)}
/* some windows (Claude's preview) forbid a page from contacting other sites; say so instead of blaming the connection */
let shut=/claude/.test(location.hostname);document.addEventListener('securitypolicyviolation',e=>{if(/connect|script/.test(e.effectiveDirective))shut=true});
const nonet=()=>shut?'Lyrics are blocked in this window. Your internet is fine. Open the game from its own web link to get lyrics. You can still play, or paste lyrics below.':'Can\'t reach the lyrics library right now. You can still play, or paste lyrics below.';
const say=t=>{$('say').textContent=t;$('say').className=t?'msg bad':'msg'};
const tidy=s=>(s||'').replace(/\s*[([][^)\]]*(official|video|audio|lyric|visuali|remaster|\bm\/?v\b|\bhd\b|\b4k\b|feat|ft\.)[^)\]]*[)\]]/gi,'').replace(/\s+-\s+(\d{4} )?remaster.*$/i,'').replace(/ - Topic$/,'').trim();
function parseLRC(s){const o=[];let off=0;for(const ln of(s||'').split(/\r?\n/)){const f=ln.match(/^\[offset:\s*([+-]?\d+)/i);if(f)off=f[1]/1000;const ts=[...ln.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];if(!ts.length)continue;const text=ln.replace(/\[[^\]]*\]|<\d+:[\d.]+>/g,'').trim();for(const t of ts)o.push({t:Math.max(0,+t[1]*60+ +t[2].replace(':','.')-off),text})}return o.sort((a,b)=>a.t-b.t)}
const spread=(s,dur)=>{const L=s.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!/^\[.*\]$/.test(x)),a=Math.min(12,dur*.08),k=(dur*.94-a)/Math.max(1,L.length);return L.map((text,i)=>({t:a+i*k,text}))};
/* LRCLIB asks apps to name themselves, and to wait when it says so. Phones often share an address, so waiting is normal. */
async function lrclib(path){let named=true;for(let i=0;i<7;i++){let r=null;const c=new AbortController(),k=setTimeout(()=>c.abort(),14000);
  try{r=await fetch('https://lrclib.net/api/'+path,{signal:c.signal,headers:named?{'X-User-Agent':'Ink Riot (https://github.com/HassanNasir-Code/ink-riot)'}:{}});if(r.ok)return await r.json()}catch(e){named=false;if(i>1)throw e}finally{clearTimeout(k)}
  if(r&&r.status!==429&&r.status<500)return null;
  await new Promise(z=>setTimeout(z,Math.min(10,+r?.headers.get('retry-after')||1)*(1+Math.random()*.3)*1000))}
 throw new Error('busy')}
const ws=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.]/g,'').match(/[\p{L}\p{N}]+/gu)||[];
/* what a downloaded file's name says once the site names, video labels, bitrates and features are gone */
const bare=s=>{s=(s||'').replace(/\s*[([{][^)\]}]*[)\]}]/g,' ').replace(/\s+(feat|ft|featuring)\b.*?(?=\s+[-–—]\s+|$)/gi,'');for(let i=0;i<4;i++)s=s.replace(/[\s-]+((official\s+)?((music|lyrics?)\s+)?(video|audio|visuali[sz]er|clip|m\/?v)|official|lyrics?|hd|hq|4k|explicit|\d{2,3}\s?kbps)\s*$/i,'');return s.replace(/\s+/g,' ').trim()};
const lead=s=>bare(s).replace(/vevo$/i,'').replace(/ - Topic$/i,'').split(/\s*[,;\/&]\s*|\s+x\s+/i)[0];
function nameParts(f){let s=f.replace(/\.\w{2,4}$/,'').replace(/[-_ ][\w-]{11}-\d+k(-\d+)?$/,'').replace(/\s*\(\d+\)$/,'').replace(/_/g,' ').trim();if(!/\s/.test(s))s=s.replace(/[-.+]/g,' ');
 s=s.replace(/^\W*(www\.)?[\w-]+\.(com|net|io|is|org|info|app|cc|co|me|to|mobi|biz|in|nu|fm)\b\W*/i,'').replace(/^(0\d|\d{1,3}(?=[.)]|\s+-\s))[\s.)-]+/,'').replace(/\s*[|｜].*$/,'');
 return s.split(/\s+[-–—]\s+/).map(bare).filter(Boolean)}
/* find the song from its tags and file name; the best match comes first */
async function lookUp(fname,tag,dur){const T=bare(tag.title),A=lead(tag.artist),P=nameParts(fname),all=P.join(' '),spread1=all.replace(/([a-z])([A-Z])/g,'$1 $2');
 const Q=[T&&A&&`${A} ${T}`,all,P.length>1&&`${lead(P[0])} ${P[1]}`,spread1,T,P.length>1&&P.at(-1)].filter(q=>q&&!/^(audio|video|videoplayback|track|untitled|recording|voice|song|music|download|file|new)[\s\d]*$/i.test(q)).filter((q,i,a)=>a.findIndex(x=>ws(x).join()===ws(q).join())===i).slice(0,5);
 const known=new Set(ws([T,A,all,spread1].join(' '))),pool=new Map();let best=[],fail=0;const part=(w,s)=>w.length?w.filter(x=>s.has(x)).length/w.length:0;
 const add=r=>{for(const x of r||[])pool.set(x.id,x);const by=new Map(),n={};for(const x of pool.values()){const a=(x.artistName||'').toLowerCase();n[a]=(n[a]||0)+1}
  for(const x of pool.values()){const t=ws(bare(x.trackName)||x.trackName),a=ws(lead(x.artistName)),tc=part(t,known),ac=part(a,known),kc=part([...known],new Set([...t,...a,...ws(x.artistName)])),d=dur&&x.duration?Math.abs(x.duration-dur):0;
   const s=3*tc+2*ac+2*kc+(x.syncedLyrics?2:x.plainLyrics?.5:-3)+(x.hasWordSync?.5:0)+n[(x.artistName||'').toLowerCase()]/pool.size-Math.min(3,d/5),ok=tc>=.6&&(ac>=.5||kc>=.7)||tc===1&&t.length>1&&d<3,k=a.join()+'|'+t.join(),o=by.get(k);if(!o||s>o.s)by.set(k,{x,s,ok,d})}
  best=[...by.values()].sort((a,b)=>b.ok-a.ok||b.s-a.s)};
 for(const q of APP?[]:Q){try{add(await lrclib('search?q='+encodeURIComponent(q)))}catch{fail++;continue}
  const b=best[0];if(b?.ok&&b.x.syncedLyrics&&b.d<4)break}
 const b=best.find(o=>o.ok&&(o.x.syncedLyrics||o.x.plainLyrics));return{cand:best.slice(0,8).map(o=>o.x),pick:b?.x,off:!best.length&&fail>0,title:tidy(tag.title)||P.at(-1)||fname,artist:tag.artist||(P.length>1?P[0]:'')}}

/* exact word timings, for the songs that have them */
async function wordLines(x){if(!x.hasWordSync||!x.lyricsfile)return null;
 try{const y=(await import('https://cdn.jsdelivr.net/npm/js-yaml@4.3.3/dist/js-yaml.mjs')).load(x.lyricsfile),o=[];
  for(const l of y.lines||[]){const w=[];let open=false;for(const k of l.words||[]){const s=String(k.text??'');if(!s.trim())continue;if(open&&!/^\s/.test(s))w.at(-1).x+=s;else w.push({x:s,t:k.start_ms/1000});open=!/\s$/.test(s)}
   const text=w.length?w.map(k=>k.x.trim()).join(' '):String(l.text??'').trim();if(text)o.push({t:l.start_ms/1000,end:l.end_ms/1000,text,words:w.length?w.map(k=>k.t):null})}
  return o.length?o:null}catch{return null}}
async function useRecord(x){const s=song;s.title=tidy(x.trackName||x.name)||s.title;s.artist=x.artistName||s.artist;s.remix=null;s.lo=null;wk?.terminate();$('whisper').disabled=false;
 const off=x.duration&&s.file?Math.round(x.duration-s.file.duration):0,far=Math.abs(off)>8,warn=Math.abs(off)>2?` They come from a version ${Math.abs(off)} seconds ${off>0?'longer':'shorter'}, so check the timing.`:'';
 if(x.syncedLyrics){const w=await wordLines(x);s.lines=w||parseLRC(x.syncedLyrics);s.timed=!far;s.lyr=(w?'Timed word by word, from LRCLIB, a free community library.':'Timed line by line, from LRCLIB, a free community library.')+warn}
 else if(x.plainLyrics){s.lines=spread(x.plainLyrics,s.dur||200);s.timed=false;s.lyr='LRCLIB has the words but no timings, so the lines are spaced evenly.'}
 else{s.lines=[];s.timed=false;s.lyr=x.instrumental?'This one is listed as instrumental.':'No lyrics listed for this version.'}}
/* when each word is sung: known times first, otherwise shared out by syllables */
function timed(L){const o=[];L.forEach((l,i)=>{if(!l.text)return;const W=l.text.split(/\s+/);let w=l.words,end=l.end;
 if(!w||w.length!==W.length){const s=W.map(x=>Math.max(1,syll(x).length)),n=s.reduce((a,b)=>a+b,0),nx=L[i+1]?.t??l.t+8,d=Math.min(Math.max(.3,nx-l.t-.05),.3+n*.27);let a=0;w=s.map(k=>{const t=l.t+d*a/n;a+=k;return t});end=end??l.t+d}
 o.push({t:Math.min(l.t,w[0]),end:Math.max(end||0,w.at(-1)+.3),text:l.text,words:w,W})});return o}
/* line up known words with the words heard in the recording */
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]/gu,'');
function align(lines,heard){const A=[];lines.forEach((l,i)=>l.text.split(/\s+/).forEach(x=>A.push({i,k:plain(x),t:null})));const B=heard.map(x=>({t:x.t,k:plain(x.text)})),n=A.length,m=B.length,w=m+1,S=new Float32Array((n+1)*w);
 const sim=(a,b)=>!a||!b?-1:a===b?2+Math.min(a.length,6)*.15:a.length>3&&b.length>3&&(a.slice(0,3)===b.slice(0,3)||a.slice(-3)===b.slice(-3))?1:-1;
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)S[i*w+j]=Math.max(S[(i-1)*w+j],S[i*w+j-1],S[(i-1)*w+j-1]+sim(A[i-1].k,B[j-1].k));
 for(let i=n,j=m;i&&j;){const v=S[i*w+j];if(v===S[(i-1)*w+j])i--;else if(v===S[i*w+j-1])j--;else{A[i-1].t=B[j-1].t;i--;j--}}
 /* drop matches that no nearby match agrees with, then give the rest of the words a natural pace beside their own line */
 const ok=A.map((x,k)=>x.t!=null&&A.some((y,q)=>q!==k&&Math.abs(q-k)<4&&y.t!=null&&(y.t-x.t)/(q-k)>.05&&(y.t-x.t)/(q-k)<1.5));A.forEach((x,k)=>{if(!ok[k])x.t=null});
 if(ok.filter(Boolean).length<Math.max(3,n*.2))return null;
 const pace=.32;let q=-1;for(let i=0;i<=n;i++)if(i===n||A[i].t!=null){const a=A[q],b=A[i],g=a&&b?(b.t-a.t)/(i-q):pace;
  for(let k=q+1;k<i;k++){const x=A[k];x.t=!a?Math.max(0,b.t-pace*(i-k)):!b?a.t+pace*(k-q):g>pace*1.6&&x.i===b.i?b.t-pace*(i-k):g>pace*1.6&&x.i===a.i?a.t+pace*(k-q):a.t+g*(k-q)}q=i}
 for(let k=1;k<n;k++)A[k].t=Math.max(A[k].t,A[k-1].t+.02);
 return lines.map((l,i)=>{const t=A.filter(x=>x.i===i).map(x=>x.t);return{t:t[0],end:t.at(-1)+.5,text:l.text,words:t}})}
const fit=()=>{if(song.file&&!song.timed&&song.id!==CRASHED)transcribe()};

$('find').onsubmit=async e=>{e.preventDefault();const s=song,q=$('q').value.trim();if(!q)return $('q').focus();$('qgo').disabled=true;$('lyrmsg').textContent='Searching.';
 try{const f=await lookUp(q,{},s.dur),r=f.cand;if(song!==s)return;if(f.off)throw 0;if(r.length){wk?.terminate();cand=r;await useRecord(f.pick||r[0]);if(song!==s)return;setup();fit()}else $('lyrmsg').textContent='Nothing found. Check the spelling, or paste lyrics below.'}catch{await tick();$('lyrmsg').textContent=nonet()}finally{$('qgo').disabled=false}};

/* song name, artist and lyrics stored inside MP3, M4A and FLAC files */
function readTags(ab){const u=new Uint8Array(ab),v=new DataView(ab),o={},td=(e,b)=>{try{return new TextDecoder(e).decode(b)}catch{return''}},clean=s=>s.replace(/^\uFEFF/,'').replace(/\0+$/,'').trim();
 const dec=(enc,b)=>enc===1?td(b[0]===254?'utf-16be':'utf-16le',b):enc===2?td('utf-16be',b):td(enc===3?'utf-8':'windows-1252',b);
 try{
  if(td('latin1',u.subarray(0,3))==='ID3'){const ver=u[3],ss=i=>u[i]<<21|u[i+1]<<14|u[i+2]<<7|u[i+3],end=Math.min(u.length,10+ss(6)),h=ver===2?6:10;let i=10;if(u[5]&64&&ver>2)i+=ver===4?ss(10):v.getUint32(10)+4;
   while(i+h<end&&u[i]){const id=td('latin1',u.subarray(i,i+(ver===2?3:4))),n=ver===2?u[i+3]<<16|u[i+4]<<8|u[i+5]:ver===4?ss(i+4):v.getUint32(i+4);if(n<=0||i+h+n>end)break;const b=u.subarray(i+h,i+h+n);
    if(/^(TIT2|TT2)$/.test(id))o.title=clean(dec(b[0],b.subarray(1)));else if(/^(TPE1|TP1)$/.test(id))o.artist=clean(dec(b[0],b.subarray(1))).replace(/\0/g,', ');
    else if(/^(USLT|ULT)$/.test(id)){const w=b[0]===1||b[0]===2;let k=4;if(w){while(k+1<b.length&&(b[k]||b[k+1]))k+=2;k+=2}else{while(k<b.length&&b[k])k++;k++}o.lyrics=clean(dec(b[0],b.subarray(k)))}i+=h+n}}
  else if(td('latin1',u.subarray(4,8))==='ftyp'){const walk=(a,b)=>{while(a+8<=b){let n=v.getUint32(a),hd=8;const id=td('latin1',u.subarray(a+4,a+8));if(n===1){n=Number(v.getBigUint64(a+8));hd=16}if(n===0)n=b-a;if(n<hd||a+n>b)break;if(['moov','udta','ilst'].includes(id))walk(a+hd,a+n);else if(id==='meta')walk(a+hd+4,a+n);else{const k={'©nam':'title','©ART':'artist','©lyr':'lyrics'}[id];if(k)o[k]=clean(td('utf-8',u.subarray(a+hd+16,a+n)))}a+=n}};walk(0,u.length)}
  else if(td('latin1',u.subarray(0,4))==='fLaC'){let i=4,last=0;while(!last&&i+4<u.length){last=u[i]&128;const ty=u[i]&127,n=u[i+1]<<16|u[i+2]<<8|u[i+3];i+=4;if(ty===4){let k=i+4+v.getUint32(i,true),c=v.getUint32(k,true);k+=4;while(c--){const m=v.getUint32(k,true),s=td('utf-8',u.subarray(k+4,k+4+m)),e=s.indexOf('=');k+=4+m;const nm={TITLE:'title',ARTIST:'artist',LYRICS:'lyrics',UNSYNCEDLYRICS:'lyrics'}[s.slice(0,e).toUpperCase()];if(nm)o[nm]=s.slice(e+1).trim()}}i+=n}}
 }catch{}return o}
function useOwn(s,tx,dur){const L=parseLRC(tx);s.lines=L.length?L:spread(tx,dur);s.timed=!!L.length;s.lyr=L.length?'Timed lyrics stored inside your file.':'Lyrics stored inside your file, spaced evenly.'}
async function takeFile(f){if(!f)return;say('');loading('Reading the beat',.05);
 try{const ac=audio(),raw=await f.arrayBuffer(),tag=readTags(raw),buf=await ac.decodeAudioData(raw);if(buf.duration<8)throw{m:'That clip is too short. Use one of at least 8 seconds.'};if(buf.duration>900)throw{m:'That file is over 15 minutes. Use a single song.'};
  const ch=[];for(let i=0;i<Math.min(2,buf.numberOfChannels);i++)ch.push(buf.getChannelData(i));const an=await analyse(ch,buf.sampleRate,p=>loading('Reading the beat',.1+.8*p));
  if(an.cands.length<8)throw{m:'No clear beat in that file. Try a different song.'};
  loading('Finding lyrics',.95);const look=await lookUp(f.name,tag,buf.duration);cand=look.cand;const off=look.off;if(off)await tick();
  song={kind:'file',id:f.name+'|'+f.size,raw:f,file:buf,fname:f.name,an,src:'file',dur:buf.duration,title:look.title,artist:look.artist,lines:[],lyr:''};
  if(look.pick)await useRecord(look.pick);
   if(!song.lines.length&&tag.lyrics)useOwn(song,tag.lyrics,song.dur);
   if(!song.lines.length){song.lyr=song.id===CRASHED?'Listening to this song stopped part way last time. Press Transcribe to try again, or paste lyrics below.':APP?'No words stored in this file.':off?nonet():cand.length?'Not sure which song this is. Pick one above, or wait for the transcription.':'No match in the lyrics library, so the game will transcribe your file.'}
   song.auto=!song.timed&&song.id!==CRASHED&&!navigator.connection?.saveData;
  setup();if(song.auto){song.auto=false;transcribe()}}
 catch(x){const m=x.m||'That file can\'t be played here. Try an MP3, M4A or WAV.';if($('setup').hidden)say(m);else $('lyrmsg').textContent=m}finally{loading(null)}}
$('file').onchange=e=>{takeFile(e.target.files[0]);e.target.value=''};
for(const t of['dragover','dragleave','drop'])addEventListener(t,e=>{e.preventDefault();$('drop').classList.toggle('over',t==='dragover');if(t==='drop'&&$('play').hidden)takeFile(e.dataTransfer.files[0])});

/* the last few songs stay on this device (IndexedDB), with their beat and lyrics already worked out */
const KEEP=8,VER=2,db=(mode,f)=>new Promise((ok,no)=>{const r=indexedDB.open('inkriot',1);r.onupgradeneeded=()=>{r.result.createObjectStore('songs',{keyPath:'id'});r.result.createObjectStore('files')};r.onerror=()=>no(r.error);
 r.onsuccess=()=>{const d=r.result,t=d.transaction(['songs','files'],mode),q=f(t.objectStore('songs'),t.objectStore('files'));t.oncomplete=()=>{d.close();ok(q?.result)};t.onabort=()=>{d.close();no(t.error)}}});
const savedSongs=async()=>(await db('readonly',a=>a.getAll())).sort((a,b)=>b.at-a.at);
const forget=id=>db('readwrite',(a,b)=>{a.delete(id);b.delete(id)});
async function keep(){const s=song;if(!s?.file)return;const{id,fname,title,artist,dur,an,lines,timed,lyr}=s;
 try{await db('readwrite',(a,b)=>{a.put({v:VER,id,fname,title,artist,dur,an,lines,timed,lyr,cand:cand.slice(0,6),at:Date.now()});if(!s.kept)b.put(s.raw,id)});s.kept=true;for(const x of(await savedSongs()).slice(KEEP))await forget(x.id)}catch{/* private window or full disk: the song still plays */}}
async function reopen(r){say('');loading('Opening your song',.4);try{const ac=audio(),raw=await db('readonly',(a,b)=>b.get(r.id));if(r.v!==VER||!r.lines.length)return await takeFile(new File([raw],r.fname));const file=await ac.decodeAudioData(await raw.arrayBuffer());cand=r.cand;song={...r,kind:'file',src:'file',raw,file,kept:true};setup();fit()}catch{say('That song couldn\'t be opened. Drop the file in again.')}finally{loading(null)}}
async function mine(){let L=[];try{L=await savedSongs()}catch{}$('mine').hidden=!L.length;$('songs').replaceChildren(...L.map((r,i)=>{const w=el('div','saved'),b=el('button'),t=el('span'),x=el('button','','✕');b.innerHTML=`<svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="${splat(0,0,31,i*5+2)}" fill="${COL[(i+3)%4]}"/><path d="M-11 -17L18 0L-11 17Z"/></svg>`;t.append(el('b','',r.title),el('small','',[r.artist,mmss(r.dur)].filter(Boolean).join(', ')));b.append(t);b.onclick=()=>reopen(r);x.setAttribute('aria-label',`Remove ${r.title}`);x.onclick=async()=>{await forget(r.id).catch(()=>{});mine()};w.append(b,x);return w}))}

/* in-browser transcription (Whisper) for files with no lyrics */
let wk=null;$('whisper').onclick=()=>transcribe();
async function transcribe(){const b=$('whisper'),s=song,m={set textContent(t){s.lyr=t;if(song===s)$('lyrmsg').textContent=t}};if(!s?.file)return;wk?.terminate();b.disabled=true;m.textContent=(s.lines.length?'Lining the words up with the singing.':'Transcribing the song.')+(APP?'':' The first time needs a large download.')+' You can start playing now.';store.set('busy',s.id);
 const src=`onmessage=async e=>{try{const{pipeline,env}=await import('${APP?location.origin+'/lib/transformers.min.js':'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1'}');${APP?`env.allowRemoteModels=false;env.allowLocalModels=true;env.useBrowserCache=false;env.localModelPath='${location.origin}/models/';env.backends.onnx.wasm.wasmPaths='${location.origin}/lib/';`:'env.allowLocalModels=false;'}const p=await pipeline('automatic-speech-recognition','onnx-community/whisper-base_timestamped',{dtype:'q8',progress_callback:x=>x.status==='progress'&&postMessage({p:x.progress,f:x.file})});postMessage({go:1});
  const pcm=e.data.pcm,len=pcm.length/16000;
  /* a word after a pause is reported as starting too early, so trust its end */
  const listen=async(a,b)=>((await p(pcm.subarray(a*16000|0,b*16000|0),{language:e.data.lang,task:'transcribe',return_timestamps:'word',chunk_length_s:30,stride_length_s:5})).chunks||[]).map(c=>{const t=c.timestamp[0]||0,z=c.timestamp[1]??t+.4;return{t:a+Math.max(t,z-.5),end:a+z,text:c.text.trim()}}).filter(x=>x.text&&!/^[[(♪*]/.test(x.text));
  let W=await listen(0,len);postMessage({again:1});
  /* it can skip a whole stretch of singing: listen again to long gaps, from a slightly different place */
  const A=[0,...W.map(x=>x.end)],B=[...W.map(x=>x.t),len];let tries=8;
  for(let i=0;i<A.length;i++)if(B[i]-A[i]>8)for(let s=A[i];s<B[i]-3;s+=28)for(const d of[5,0]){if(tries--<1)break;const g=(await listen(Math.min(s+d,len-2),Math.min(s+d+29,B[i]+1,len))).filter(x=>x.t>=A[i]&&x.end<B[i]+.5);if(g.length>3){W=W.concat(g);break}}
  postMessage({heard:W.sort((a,b)=>a.t-b.t)})}catch(x){postMessage({err:String(x)})}}`;
 try{const n=Math.floor(s.file.duration*16000),oc=new OfflineAudioContext(1,n,16000),q=oc.createBufferSource();q.buffer=s.file;q.connect(oc.destination);q.start();const pcm=(await oc.startRendering()).getChannelData(0).slice();
  const w=wk=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
  const heard=await new Promise((ok,no)=>{/* a classic worker: module workers don't start from a file on disk */w.onerror=()=>no(new Error('load'));w.onmessage=({data:d})=>{if(d.heard)ok(d.heard);else if(d.again)m.textContent='Listening again to the parts it missed.';else if(d.err)no(new Error(d.err));else if(d.go)m.textContent='Listening to the song. This can take a few minutes.';else m.textContent=APP?'Getting ready to listen.':`Downloading the model: ${Math.round(d.p||0)}% of ${String(d.f).split('/').pop()}`};w.postMessage({pcm,lang:$('lang').value},[pcm.buffer])}).finally(()=>w.terminate());
  if(s.lines.length&&!s.timed){const L=align(s.lines.filter(l=>l.text),heard);if(L){s.lines=L;s.timed=true;s.lyr='Lined up with the singing automatically.'}else s.lyr='Couldn\'t match these words to the singing. Press Check the timing to line them up yourself.'}
  else{const L=[];for(const x of heard){const g=L.at(-1);if(!g||x.t-g.end>.7||g.words.length>7||/[.?!,]$/.test(g.text)&&g.words.length>3)L.push({t:x.t,end:x.end,text:x.text,words:[x.t]});else{g.text+=' '+x.text;g.end=x.end;g.words.push(x.t)}}
   s.lines=L;s.timed=!!L.length;s.lyr=L.length?'Transcribed from your file by Whisper. Sung words can come out wrong.':'No words were heard in this file.'}s.remix=null}
 catch(x){s.lyr=shut?nonet():APP?'Listening didn\'t work on this phone. You can paste lyrics below.':'Transcription couldn\'t load. Check your connection, or paste lyrics below.'}
 if(store.get('busy','')===s.id)store.set('busy','');
 b.disabled=false;if(song!==s)return;if(!$('setup').hidden)setup();else if(G&&G.src!=='remix'&&s.lines.length){G.lines=timed(s.lines);G.line=-2;shown=''}}

/* ---------- setup screen ---------- */
const val=n=>document.querySelector(`input[name=${n}]:checked`)?.value;
const setv=(n,v)=>{const i=document.querySelector(`input[name=${n}][value="${v}"]`);if(i)i.checked=true};
setv('mode',store.get('mode','tiles'));setv('diff',store.get('diff',1));setv('speed',store.get('speed','1'));setv('tick',store.get('tick','1'));$('offset').value=store.get('offset',0);
const sourceNow=()=>song.kind==='orig'?'orig':song.src;
const bestKey=()=>`best.${song.title}|${song.artist}|${sourceNow()}|${val('mode')}|${val('diff')}`;
/* hear the song with its words, and tap a line to pull them into time */
const loKey=()=>`sync.${song.title}|${song.artist}`,getLo=()=>song.lo??store.get(loKey(),0),setLo=v=>{song.lo=Math.round(v*100)/100;store.set(loKey(),song.lo)};
let pv=null;function unhear(){if(!pv)return;clearInterval(pv.id);const n=pv.node;pv=null;try{n.stop()}catch{}n.disconnect();hush?.pause();$('hear').textContent='Check the timing';$('heartip').hidden=true;$('lyrprev').classList.remove('live');$('lyrprev').querySelector('.now')?.classList.remove('now')}
$('hear').onclick=async()=>{if(pv)return unhear();const s=song;$('hear').disabled=true;const ok=await wake();$('hear').disabled=false;if(!ok||song!==s||$('setup').hidden)return;
 const L=timed(s.lines),P=[...$('lyrprev').children],box=$('lyrprev'),from=clamp((L[0]?.t??0)-getLo()-3,0,s.file.duration-1),node=AC.createBufferSource(),t0=AC.currentTime+.05;node.buffer=s.file;node.connect(AC.destination);node.start(t0,from);
 pv={node,L,i:-2,at:()=>AC.currentTime-t0-lat()+from,id:setInterval(()=>{const t=pv.at()+getLo();let i=-1;while(i+1<L.length&&L[i+1].t<=t)i++;if(i===pv.i)return;P[pv.i]?.classList.remove('now');pv.i=i;if(P[i]){P[i].classList.add('now');box.scrollTo({top:P[i].offsetTop-box.clientHeight/2+16,behavior:calm?'auto':'smooth'})}},50)};
 node.onended=()=>{if(pv?.node===node)unhear()};$('hear').textContent='Stop';$('heartip').hidden=false;$('heartip').textContent='Words early or late? Tap a line at the moment you hear it.';box.classList.add('live')};
$('lyrprev').onclick=e=>{if(!pv)return;const i=[...$('lyrprev').children].indexOf(e.target.closest('p'));if(i<0)return;const was=getLo();setLo(pv.L[i].t-(pv.at()-.15));const d=getLo()-was;$('heartip').textContent=Math.abs(d)<.1?'That line is already in time.':`Moved the words ${Math.abs(d).toFixed(1)} seconds ${d>0?'earlier':'later'}. Tap again any time.`};
function setup(){unhear();show('setup');$('s-title').textContent=song.title;$('s-artist').textContent=[song.artist||(song.kind==='orig'?song.feel:''),song.dur?mmss(song.dur):'',song.an?'about '+Math.round(song.an.bpm)+' beats a minute':song.kind==='orig'?song.bpm+' beats a minute':''].filter(Boolean).join(' / ');
 $('b-src').hidden=song.kind==='orig';$('find').hidden=APP||song.kind==='orig';if(song.src)setv('src',song.src);
 $('b-ver').hidden=cand.length<2||song.kind==='orig';$('versions').replaceChildren(...cand.slice(0,6).map((x,i)=>{const l=el('label','opt'),r=el('input');r.type='radio';r.name='ver';r.checked=x.artistName===song.artist&&tidy(x.trackName)===song.title;r.onchange=async()=>{const s=song;await useRecord(x);if(song===s){setup();fit()}};l.append(r,document.createTextNode(tidy(x.trackName)),el('small','',x.artistName+(x.syncedLyrics?'':', untimed')));return l}));
 $('lyrmsg').textContent=song.lyr||'';const L=song.lines.filter(l=>l.text);$('lyrprev').replaceChildren(...(L.length?L.map(l=>el('p','',l.text)):[el('p','no','No lyrics yet')]));$('wbox').hidden=!song.file;$('hear').hidden=!song.file||!L.length;$('filelab').textContent='My audio file: '+song.fname;how();keep()}
const touch=matchMedia('(pointer:coarse)').matches;
function how(){const c=val('mode')==='circles';$('howto').textContent=touch?(c?'Tap each circle as its ring closes.':'Tap the lanes as tiles reach the brush line. Hold the long ones.'):c?'Click or tap each circle as its ring closes. On a keyboard, aim with the mouse and press D, F, J or K.':'Press D, F, J and K, or tap the lanes, as tiles reach the brush line. Hold the long ones.';$('offlab').textContent=+$('offset').value===0?'No shift. If hits register early or late, move this.':`Notes judged ${Math.abs($('offset').value)} ms ${$('offset').value>0?'later':'earlier'}`}
document.querySelectorAll('input[name=speed],input[name=tick]').forEach(i=>i.onchange=()=>store.set(i.name,i.value));
document.querySelectorAll('input[name=mode],input[name=diff]').forEach(i=>i.onchange=()=>{store.set('mode',val('mode'));store.set('diff',+val('diff'));how()});
$('offset').oninput=()=>{store.set('offset',+$('offset').value);how()};
document.querySelectorAll('input[name=src]').forEach(i=>{i.onchange=()=>{song.src=i.value}});
$('pastego').onclick=()=>{const t=$('paste').value;if(!t.trim())return $('paste').focus();const L=parseLRC(t);song.lines=L.length?L:spread(t,song.dur||200);song.lyr=L.length?'Using your timed lyrics.':'Using your lyrics, spaced evenly through the song.';song.timed=!!L.length;song.lo=0;song.remix=null;setup();fit()};
$('back').onclick=()=>{unhear();show('title');tracks()};
function tracks(){mine();$('tracks').replaceChildren(...ORIG.map((o,i)=>{const b=el('button'),t=el('span'),ks=[];for(const m of['tiles','circles'])for(const d of[0,1,2])ks.push(store.get(`best.${o.title}||orig|${m}|${d}`,{s:0}).s);const best=Math.max(...ks);
 b.innerHTML=`<svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="${splat(0,0,31,i*7+3)}" fill="${COL[i]}"/><path d="M-11 -17L18 0L-11 17Z"/></svg>`;t.append(el('b','',o.title),el('small','',`${o.feel}, ${o.bpm} beats a minute`));b.append(t,el('small','',best?'Best '+best.toLocaleString():''));
 b.onclick=()=>{audio();cand=[];const s=origSpec(o);song={kind:'orig',title:o.title,artist:'',feel:o.feel,bpm:o.bpm,spec:s,lines:s.lines,dur:s.dur,lyr:'Written for Ink Riot.'};setup()};return b}))}

/* ---------- playing ---------- */
const cv=$('cv'),cx=cv.getContext('2d');let G=null,VW=0,VH=0,bg=null,fev=null,raf=0;const KEYS={d:0,f:1,j:2,k:3},mouse={x:0,y:0};
const WIN=[.048,.095,.145],SFX=['ドン!','バン!','ズバッ','キラッ','ガッ!','ドカン'];
$('stage').innerHTML=scene(4,'','20 20 560 640');const hero=$('stage').querySelector('.girl'),head=hero.querySelector('.head-g');
$('start').onclick=async()=>{unhear();const src=sourceNow();
 $('start').disabled=true;const ok=await wake();$('start').disabled=false;if(!ok){$('howto').textContent='Your device is holding the sound. End any call or voice chat, then press Play again.';$('howto').className='msg bad';$('howto').scrollIntoView({block:'center'});return}$('howto').className='sm';
 const ac=AC,d=+val('diff'),mode=val('mode');
 const g={mode,d,src,o:{...DIFF[d],app:DIFF[d].app*val('speed')},tick:val('tick')==='1',errs:[],notes:[],score:0,combo:0,max:0,n:[0,0,0,0],ink:0,fever:0,fx:[],pop:[],lo:0,line:-2,down:[0,0,0,0],hold:[null,null,null,null],i0:0,acc:0,judged:0,shake:0,seed:hash(song.title+song.artist),lines:timed(song.lines),dur:song.dur,spb:.5,beat0:0,state:'play',missT:-9};
 if(src==='orig'||src==='remix'){try{if(!song.remix){loading(src==='orig'?'Inking':'Writing your track',0);await tick();const c=await compose(song.kind==='orig'?song.spec:remixSpec(song),p=>loading(src==='orig'?'Inking':'Writing your track',p));const b=ac.createBuffer(2,c.ch[0].length,c.sr);b.copyToChannel(c.ch[0],0);b.copyToChannel(c.ch[1],1);song.remix={buf:b,...c,ch:null}}}finally{loading(null)}const c=song.remix;g.buf=c.buf;g.spb=c.spb;g.dur=c.dur;g.notes=chart(c.cands,c.spb,d,g.seed);g.lines=timed(c.sung)}
 else if(src==='file'){g.lo=getLo();g.buf=song.file;g.spb=song.an.spb;g.dur=song.file.duration;g.beat0=song.an.cands[0].t-song.an.cands[0].q*song.an.spb/4;g.notes=chart(song.an.cands,song.an.spb,d,g.seed)}
 G=g;shown='';$('kara').hidden=true;show('play');$('play').classList.toggle('circles',mode==='circles');$('play').classList.remove('fever');$('p-title').textContent=song.title;$('pause').textContent='Pause';hero.setAttribute('class','girl');size();hud();lyric(-9);await wake();
 {const ac=AC;g.t0=ac.currentTime+2.4;g.node=ac.createBufferSource();g.node.buffer=g.buf;g.node.connect(ac.destination);g.node.start(g.t0);$('over').hidden=true;stayOn()}
 cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)};
const lat=()=>Math.min(.25,AC.outputLatency||AC.baseLatency||0);
const now=()=>AC.currentTime-G.t0-lat();
const jnow=()=>now()-+$('offset').value/1000;

function overlay(...k){const o=$('over');o.replaceChildren(...k);o.hidden=false}
function pause(on){if(!G||G.state==='done')return;const p=G.state==='paused';if(on===p)return;
 if(on){G.state='paused';AC.suspend();$('pause').textContent='Resume';const r=el('button','go','Resume'),s=el('button','','Start over'),q=el('button','','Leave song');r.onclick=()=>pause(false);s.onclick=()=>{stop();AC.resume();$('start').click()};q.onclick=quit;const w=el('div','row');w.append(s,q);overlay(el('h2','','Paused'),el('p','','Take a breath.'),r,w);r.focus()}
 else{AC.resume();moving(1500).then(k=>{if(!G||G.state!=='paused')return;if(!k)return $('over').querySelector('p').textContent='Your device is holding the sound. End any call or voice chat, then press Resume.';rewind();stayOn();G.state='play';$('over').hidden=true;$('pause').textContent='Pause'})}}
let awake=null;const stayOn=()=>navigator.wakeLock?.request('screen').then(w=>{awake?.release();awake=w}).catch(()=>{});
function rewind(){const at=AC.currentTime-G.t0;if(at<=0)return;const from=Math.max(0,at-2),n=AC.createBufferSource();try{G.node.stop()}catch{}G.node.disconnect();n.buffer=G.buf;n.connect(AC.destination);G.t0=AC.currentTime+.05-from;n.start(AC.currentTime+.05,from);G.node=n;G.hold.fill(null);G.down.fill(0);G.line=-2;shown='';word(VW/2,VH*.55,'Ready',COL[1],Math.min(54,VW/6))}
let seen=0,still=0;setInterval(()=>{if(!G||G.state!=='play'||!AC||$('play').hidden){still=0;return}if(AC.currentTime===seen){if(++still>2){still=0;pause(true);const q=$('over').querySelector('p');if(q)q.textContent='Something else took over the sound. Press Resume to go on.'}}else still=0;seen=AC.currentTime},250);
function stop(){cancelAnimationFrame(raf);awake?.release();awake=null;hush?.pause();if(G?.node){try{G.node.stop()}catch{}G.node.disconnect()}}
function quit(){stop();AC.resume();G=null;setup()}
$('pause').onclick=()=>pause(G.state!=='paused');document.addEventListener('visibilitychange',()=>{if(document.hidden&&G?.state==='play'&&!$('play').hidden)pause(true)});
const nudge=d=>{G.lo+=d;G.line=-2;shown='';if(G.src==='file')setLo(G.lo)};$('n-').onclick=()=>nudge(.25);$('n+').onclick=()=>nudge(-.25);

function size(){const r=$('field').getBoundingClientRect(),b=G?.mode==='circles',q=Math.min(2,devicePixelRatio||1);VW=$('field').clientWidth;VH=$('field').clientHeight;if(!VW)return;cv.width=VW*q;cv.height=VH*q;cx.setTransform(q,0,0,q,0,0);
 const mk=f=>{const c=document.createElement('canvas');c.width=VW*q;c.height=VH*q;const x=c.getContext('2d');x.scale(q,q);f(x);return c};
 const rays=(x,col,n,sd,inner)=>{const R=rng(sd),D=Math.hypot(VW,VH);x.fillStyle=col;for(let i=0;i<n;i++){const a=(i+R())/n*6.2832,w=.003+R()*R()*.02,p=inner*(.85+R()*.5);x.beginPath();x.moveTo(VW/2+Math.cos(a)*p*VW,VH/2+Math.sin(a)*p*VH);x.lineTo(VW/2+Math.cos(a-w)*D,VH/2+Math.sin(a-w)*D);x.lineTo(VW/2+Math.cos(a+w)*D,VH/2+Math.sin(a+w)*D);x.fill()}};
 bg=mk(x=>{x.fillStyle='#fff';x.fillRect(0,0,VW,VH);rays(x,'#0b0b0c',b?120:90,2,b?.52:.55);if(!b){x.fillStyle='rgba(255,255,255,.86)';x.fillRect(VW*.03,0,VW*.94,VH);x.fillStyle='#e4e4e7';for(const l of[1,2])for(let y=0,k=0;y<VH;y+=8,k++)for(let u=k%2*4;u<VW/4-2;u+=8){x.beginPath();x.arc(l*VW/4+u+4,y,1.700,0,7);x.fill()}x.strokeStyle='#0b0b0c';x.lineWidth=2;for(const l of[1,2,3]){x.beginPath();x.moveTo(l*VW/4,0);x.lineTo(l*VW/4,VH);x.stroke()}}});
 fev=mk(x=>{const D=Math.hypot(VW,VH)/2;for(let y=0,k=0;y<VH+14;y+=14,k++)for(let u=k%2*7;u<VW+14;u+=14){const d=Math.hypot(u-VW/2,y-VH/2)/D,z=clamp((d-.25)*9,0,7);if(z>.4){x.fillStyle=COL[((Math.atan2(y-VH/2,u-VW/2)/6.2832+.5)*8|0)%4];x.beginPath();x.arc(u,y,z,0,7);x.fill()}}})}
new ResizeObserver(()=>{if(!$('play').hidden)size()}).observe($('field'));

const splats=[1,2,3,4].map(i=>new Path2D(splat(0,0,30,i*13)));
function burst(x,y,c,big){const R=Math.random;G.fx.push({k:'s',x,y,c,t:0,L:.42,a:R()*6,z:big?1.5:1,i:R()*4|0});for(let i=0;i<(big?13:7);i++){const a=R()*6.283,v=(big?420:270)*(.5+R());G.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-130,c:R()<.25?'#0b0b0c':R()<.7?c:COL[R()*4|0],t:0,L:.35+R()*.3,z:3+R()*6})}if(G.fx.length>260)G.fx.splice(0,G.fx.length-260)}
function word(x,y,s,c,z=30){G.pop.push({x,y,s,c,z,t:0,a:(Math.random()-.5)*.3});if(G.pop.length>5)G.pop.shift()}
let tk=null;function click(){if(!G.tick)return;if(!tk){tk=AC.createBuffer(1,900,44100);const a=tk.getChannelData(0);for(let i=0;i<900;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/110)*.5}const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=.28;s.buffer=tk;s.connect(g).connect(AC.destination);s.start()}
const lineY=()=>VH*.83,notePos=n=>G.mode==='tiles'?[(n.l+.5)*VW/4,lineY()]:[n.x*VW,n.y*VH];
function judge(n,e){const a=Math.abs(e),j=a<WIN[0]?0:a<WIN[1]?1:2;n.done=1;G.errs.push(e);G.n[j]++;G.judged++;G.acc+=[1,.65,.3][j];G.combo++;G.max=Math.max(G.max,G.combo);const mul=Math.min(4,1+Math.floor(G.combo/15))*(G.fever>0?2:1);G.score+=[300,180,80][j]*mul;
 if(G.fever<=0){G.ink+=[2.6,1.5,.5][j]*[1.9,1.15,.8][G.d];if(G.ink>=100){G.fever=10;G.ink=100;$('play').classList.add('fever');word(VW/2,VH*.5,'インク暴動!',COL[0],Math.min(58,VW/7.5))}}
 const[x,y]=notePos(n),c=COL[n.l];if(j<2)burst(x,y,c,j===0);if(j===0&&(G.combo%8===0||n.ch))word(x,y-70,SFX[Math.random()*6|0],c,38);else word(x,y-58,['Perfect','Great','Late'][j]==='Late'?(e<0?'Early':'Late'):['Perfect','Great'][j],j?'#fff':c,20);
 if(j===0&&G.fever>0&&!calm)G.shake=5;click();buzz();hud()}
function miss(n){n.done=2;G.n[3]++;G.judged++;if(G.combo>9){const[x,y]=notePos(n);word(x,y-50,'スカッ','#fff',30)}G.combo=0;G.missT=now();if(G.fever<=0)G.ink=Math.max(0,G.ink-6);hud()}
function hud(){$('score').textContent=G.score.toLocaleString();$('mbar').style.width=(G.fever>0?G.fever*10:G.ink)+'%';$('mlab').textContent=G.fever>0?'Riot! Double score':'Ink'}
function press(l){if(G?.state!=='play')return;G.down[l]=1;const t=jnow();let b=null,bd=WIN[2];for(let i=G.i0;i<G.notes.length;i++){const n=G.notes[i];if(n.t-t>.2)break;if(n.done||n.l!==l)continue;const d=Math.abs(n.t-t);if(d<bd){bd=d;b=n;break}}if(b){judge(b,t-b.t);if(b.len)G.hold[l]=b}}
function release(l){if(!G)return;G.down[l]=0;const n=G.hold[l];if(n){G.hold[l]=null;const t=jnow();if(t<n.t+n.len-.2)n.drop=1}}
function poke(x,y){if(G?.state!=='play')return;const t=jnow(),R=rad()*1.35;for(let i=G.i0;i<G.notes.length;i++){const n=G.notes[i];if(n.t-t>.2)break;if(n.done)continue;if(Math.abs(n.t-t)<WIN[2]&&Math.hypot(n.x*VW-x,n.y*VH-y)<R)return judge(n,t-n.t)}}
const rad=()=>clamp(Math.min(VW,VH)*.088,30,58);
const ptr=new Map();cv.addEventListener('pointerdown',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;mouse.x=x;mouse.y=y;if(!G)return;if(G.mode==='circles')return poke(x,y);const l=clamp(x/VW*4|0,0,3);ptr.set(e.pointerId,l);press(l)});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top});for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(ptr.has(e.pointerId)){release(ptr.get(e.pointerId));ptr.delete(e.pointerId)}});
addEventListener('keydown',e=>{if($('play').hidden||!G||e.repeat||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();if(k==='escape')return pause(G.state!=='paused');if(k in KEYS&&G.state==='play'){e.preventDefault();G.mode==='circles'?poke(mouse.x,mouse.y):press(KEYS[k])}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k in KEYS)release(KEYS[k])});

let spans=[],shown='';
function lyric(t){const L=G.lines,k=$('kara');let i=-1;t+=.05;while(i+1<L.length&&L[i+1].t<=t)i++;
 if(i!==G.line){G.line=i;$('lines').replaceChildren(...(L.length?L.slice(Math.max(0,i-2),i+8).map(l=>el('p',l===L[i]?'now':L.indexOf(l)<i?'past':'next',l.text)):[el('p','next','No lyrics for this one')]))}
 /* the line being sung, or a countdown to the next one */
 const c=L[i],n=L[i+1],on=c&&(t<c.end+.8||n&&n.t-c.end<2),w=n?Math.ceil(n.t-t):0,key=on?'l'+i:w>0?'n'+i+'.'+w:'';
 if(key!==shown){shown=key;spans=[];k.replaceChildren();k.hidden=!key;k.className=on?'':w>3?'soon wait':'soon';
  if(on){k.style.setProperty('--c',COL[i%4]);spans=c.W.map((x,q)=>{const s=el('span','',x);k.append(s,' ');return[c.words[q],s]})}
  else if(w>3)k.textContent=`Lyrics in ${w}`;else if(w>0)k.append(n.text,el('b','','●'.repeat(w)))}
 for(const s of spans)if(t>=s[0]&&!s[2]){s[1].className='on';s[2]=1}}

let lt=0;
function frame(ts){raf=requestAnimationFrame(frame);if(!G||!VW)return;const dt=Math.min(.05,(ts-lt)/1000||0);lt=ts;if(G.state==='paused')return;
 const live=G.state==='play',raw=now(),t=jnow(),o=G.o;if(live)lyric(raw+G.lo);
 if(live){if(G.fever>0){G.fever-=dt;if(G.fever<=0){G.fever=0;G.ink=0;$('play').classList.remove('fever')}hud()}
  while(G.i0<G.notes.length&&G.notes[G.i0].done&&G.notes[G.i0].t+G.notes[G.i0].len<t-.3)G.i0++;for(let i=G.i0;i<G.notes.length&&G.notes[i].t<t-WIN[2];i++)if(!G.notes[i].done)miss(G.notes[i]);
  for(let l=0;l<4;l++){const n=G.hold[l];if(n){if(t>n.t+n.len){G.hold[l]=null;G.score+=200;burst((l+.5)*VW/4,lineY(),COL[l],1);hud()}else{G.score+=Math.round(dt*300);if(Math.random()<dt*22)burst((l+.5)*VW/4+(Math.random()-.5)*30,lineY(),COL[l]);hud()}}}
  if(raw>G.dur+.8)return done()}
 const ph=((raw-G.beat0)/G.spb%1+1)%1,cl='girl'+(G.fever>0?' fev':raw-G.missT<.45?' miss':'');if(hero.getAttribute('class')!==cl)hero.setAttribute('class',cl);if(!calm&&live)head.style.transform=`translateY(${(ph<.3?10:0)}px) rotate(${Math.floor((raw-G.beat0)/G.spb)%2?2.5:-2.5}deg)`;
 cx.save();if(G.shake>.2){cx.translate((Math.random()-.5)*G.shake,(Math.random()-.5)*G.shake);G.shake*=.8}
 cx.drawImage(bg,0,0,VW,VH);if(G.fever>0){cx.globalAlpha=calm?.6:.65+.35*(1-ph);cx.drawImage(fev,0,0,VW,VH);cx.globalAlpha=1}
 G.mode==='tiles'?tiles(t,o,ph):circles(t,o);
 for(const f of G.fx){f.t+=dt;const q=f.t/f.L;if(q>=1)continue;cx.save();if(f.k==='s'){cx.translate(f.x,f.y);cx.rotate(f.a);const z=f.z*(.5+1.1*Math.min(1,q*4));cx.scale(z,z);cx.globalAlpha=q<.6?1:1-(q-.6)/.4;cx.fillStyle=f.c;cx.fill(splats[f.i]);cx.lineWidth=2;cx.strokeStyle='#0b0b0c';cx.stroke(splats[f.i])}
  else{f.vy+=900*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;const a=Math.atan2(f.vy,f.vx);cx.translate(f.x,f.y);cx.rotate(a);cx.fillStyle=f.c;cx.beginPath();cx.moveTo(f.z*2.4*(1-q),0);cx.lineTo(0,f.z*.6*(1-q));cx.lineTo(-f.z*2.4,0);cx.lineTo(0,-f.z*.6*(1-q));cx.fill()}cx.restore()}G.fx=G.fx.filter(f=>f.t<f.L);
 cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
 for(const p of G.pop){p.t+=dt;const q=p.t/.6;if(q>=1)continue;cx.save();cx.font=`${p.z}px "Dela Gothic One","Noto Sans CJK JP",Impact,sans-serif`;const w=cx.measureText(p.s).width/2+12;cx.translate(clamp(p.x,w,VW-w),p.y-q*26);cx.rotate(p.a);const z=1.35-.35*Math.min(1,q*7);cx.scale(z,z);cx.globalAlpha=q<.7?1:(1-q)/.3;cx.strokeStyle='#0b0b0c';cx.lineWidth=p.z*.26;cx.strokeText(p.s,0,0);cx.fillStyle=p.c;cx.fillText(p.s,0,0);cx.restore()}G.pop=G.pop.filter(p=>p.t<.6);
 if(G.combo>4){const z=Math.min(VW*.2,92);cx.save();cx.translate(VW/2,VH*.33);cx.rotate(-.07);cx.font=`${z}px "Dela Gothic One",Impact,sans-serif`;cx.lineWidth=z*.17;cx.strokeStyle='#fff';cx.strokeText(G.combo,0,0);cx.fillStyle='#0b0b0c';cx.fillText(G.combo,0,0);cx.font='18px "Dela Gothic One",Impact,sans-serif';cx.lineWidth=7;cx.strokeText('combo',0,z*.62);cx.fillText('combo',0,z*.62);cx.restore()}
 if(live&&t<0){const c=Math.ceil(-t);cx.font='120px "Dela Gothic One",Impact,sans-serif';cx.lineWidth=22;cx.strokeStyle='#fff';const s=c>2?'Set':String(c);cx.save();cx.translate(VW/2,VH*.55);if(c>2)cx.scale(.7,.7);cx.strokeText(s,0,0);cx.fillStyle='#0b0b0c';cx.fillText(s,0,0);cx.restore()}
 if(live){cx.fillStyle='#fff';cx.fillRect(0,0,VW,9);cx.fillStyle='#0b0b0c';cx.fillRect(0,0,VW*clamp(raw/G.dur,0,1),7)}
 cx.restore()}
function slab(x,y,w,h,s){const j=k=>((s*k*7919)%7)-3;cx.beginPath();cx.moveTo(x+j(1),y+j(2)*.7);cx.lineTo(x+w*.5,y+j(3)*.6);cx.lineTo(x+w+j(4),y+j(5)*.7);cx.lineTo(x+w+j(6)*.5,y+h*.5);cx.lineTo(x+w+j(7),y+h+j(8)*.7);cx.lineTo(x+w*.4,y+h+j(9)*.6);cx.lineTo(x+j(10),y+h+j(11)*.7);cx.lineTo(x+j(12)*.5,y+h*.55);cx.closePath()}
function tiles(t,o,ph){const w=VW/4,Y=lineY(),H=clamp(VH*.115,54,96),v=(Y+H)/o.app;
 for(let l=0;l<4;l++)if(G.down[l]){const g=cx.createLinearGradient(0,Y-VH*.45,0,Y);g.addColorStop(0,COL[l]+'00');g.addColorStop(1,COL[l]+'cc');cx.fillStyle=g;cx.fillRect(l*w+1,Y-VH*.45,w-2,VH*.45)}
 for(let i=G.notes.length-1;i>=G.i0;i--){const n=G.notes[i];if(n.t-t>o.app+.1)continue;const held=G.hold[n.l]===n;if(n.done&&!held&&!(n.len&&(n.done===2||n.drop)))continue;const x=n.l*w+6,q=w-12,y=Y-(n.t-t)*v,L=n.len*v;if(y-L-H>VH)continue;
  if(n.len){const y0=held?Y:y,y1=y-L;if(y1<y0){slab(x+q*.17,y1,q*.66,y0-y1,i+3);cx.fillStyle=held?COL[n.l]:n.done?'#d9d9dc':'#fff';cx.fill();cx.lineWidth=5;cx.strokeStyle=n.done&&!held?'#8b8b90':'#0b0b0c';cx.stroke();cx.save();cx.clip();cx.lineWidth=2;cx.beginPath();for(let a=y1-q-((held?t*120:0)%16);a<y0;a+=16){cx.moveTo(x,a+q);cx.lineTo(x+q,a)}cx.stroke();cx.restore()}}
  if(!n.done){slab(x,y-H/2,q,H,i+1);cx.fillStyle='#0b0b0c';cx.fill();cx.lineWidth=5;cx.strokeStyle='#fff';cx.stroke();cx.lineWidth=2.500;cx.strokeStyle='#0b0b0c';slab(x-3,y-H/2-3,q+6,H+6,i+1);cx.stroke();
   cx.fillStyle='#fff';cx.beginPath();cx.moveTo(x+q*.08,y-H*.36);cx.lineTo(x+q*.52,y-H*.36);cx.lineTo(x+q*.44,y-H*.24);cx.lineTo(x+q*.08,y-H*.2);cx.fill();cx.beginPath();cx.moveTo(x+q*.59,y-H*.36);cx.lineTo(x+q*.68,y-H*.36);cx.lineTo(x+q*.61,y-H*.25);cx.lineTo(x+q*.52,y-H*.25);cx.fill();cx.fillStyle=COL[n.l];cx.fillRect(x+q*.08,y+H*.27,q*.84,5)}}
 /* brush line and keys */
 cx.fillStyle='#0b0b0c';cx.beginPath();cx.moveTo(0,Y-4);for(let i=0;i<=24;i++)cx.lineTo(i/24*VW,Y-5-((i*37)%5)*.7);for(let i=24;i>=0;i--)cx.lineTo(i/24*VW,Y+5+((i*53)%7)*.7);cx.fill();
 for(let l=0;l<4;l++){const X=(l+.5)*w,r=Math.min(27,w*.28),d=G.down[l],yy=(Y+VH)/2+6;cx.save();cx.translate(X,yy+(d?3:0));cx.rotate(Math.PI/4);cx.fillStyle=d?COL[l]:'#fff';cx.strokeStyle='#0b0b0c';cx.lineWidth=5;cx.fillRect(-r*.75,-r*.75,r*1.5,r*1.5);cx.strokeRect(-r*.75,-r*.75,r*1.5,r*1.5);cx.restore();cx.fillStyle='#0b0b0c';cx.font=`${r*.85}px "Dela Gothic One",Impact,sans-serif`;cx.textAlign='center';cx.textBaseline='middle';if(!touch)cx.fillText('DFJK'[l],X,yy+(d?3:0))}}
function circles(t,o){const R=rad();let pv=null;const vis=[];for(let i=G.i0;i<G.notes.length;i++){const n=G.notes[i];if(n.t-t>o.app)break;if(!n.done)vis.push([n,i])}
 cx.lineWidth=5;cx.strokeStyle='#0b0b0c';cx.setLineDash([2,13]);cx.lineCap='round';for(const[n]of vis){if(pv&&n.t-pv.t<1.2){const a=Math.atan2((n.y-pv.y)*VH,(n.x-pv.x)*VW);cx.beginPath();cx.moveTo(pv.x*VW+Math.cos(a)*R*1.2,pv.y*VH+Math.sin(a)*R*1.2);cx.lineTo(n.x*VW-Math.cos(a)*R*1.2,n.y*VH-Math.sin(a)*R*1.2);cx.stroke()}pv=n}cx.setLineDash([]);
 for(const[n,i]of vis.reverse()){const X=n.x*VW,Y=n.y*VH,q=clamp((n.t-t)/o.app,0,1),a=clamp((1-q)*4,0,1);cx.save();cx.globalAlpha=a;cx.translate(X,Y);cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,R+7,0,7);cx.fill();cx.fillStyle='#0b0b0c';cx.beginPath();cx.arc(0,0,R+2,0,7);cx.fill();cx.strokeStyle=COL[n.l];cx.lineWidth=6;cx.beginPath();cx.arc(0,0,R*.82,0,7);cx.stroke();
  cx.fillStyle='#fff';cx.beginPath();cx.ellipse(-R*.36,-R*.42,R*.22,R*.1,-.7,0,7);cx.fill();cx.font=`${R*.85}px "Dela Gothic One",Impact,sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(i%4+1,0,R*.04);
  const r=R*(1+q*2.3);cx.strokeStyle='#fff';cx.lineWidth=10;cx.beginPath();cx.arc(0,0,r+3,0,7);cx.stroke();cx.strokeStyle='#0b0b0c';cx.lineWidth=5;cx.beginPath();cx.arc(0,0,r+3,0,7);cx.stroke();cx.restore()}}

/* ---------- results ---------- */
function done(){const g=G;stop();g.state='done';const tot=g.judged||1,acc=g.acc/tot,gr=acc>=.95?'S':acc>=.86?'A':acc>=.72?'B':acc>=.5?'C':'D',k=bestKey(),old=store.get(k,{s:0});if(g.score>old.s)store.set(k,{s:g.score,g:gr});
 $('grade').innerHTML=`<svg viewBox="0 0 600 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Grade ${gr}"><rect x="-900" y="-600" width="2400" height="2000" fill="#fff"/>${focus(300,360,1500,150,9,280,'#0b0b0c')}<path d="${splat(300,370,190,g.score%97+1)}" fill="${COL['SABC'.indexOf(gr)]??'#d9d9dc'}" stroke="#0b0b0c" stroke-width="9"/><text x="300" y="380" font-family="Dela Gothic One,Impact,sans-serif" font-size="330" text-anchor="middle" dominant-baseline="central" fill="#fff" stroke="#0b0b0c" stroke-width="42" stroke-linejoin="round" paint-order="stroke" transform="rotate(-7 300 380)">${gr}</text></svg>`;
 const E=g.errs.sort((a,b)=>a-b),ms=Math.round((E[E.length>>1]||0)*200)*5,fx=$('r-fix');fx.hidden=E.length<20||Math.abs(ms)<20;fx.disabled=false;fx.textContent=`Your hits land about ${Math.abs(ms)} ms ${ms>0?'late':'early'}. Fix my timing`;
 fx.onclick=()=>{$('offset').value=+$('offset').value+ms;store.set('offset',+$('offset').value);fx.disabled=true;fx.textContent='Fixed for next time'};
 $('r-title').textContent=song.title;$('r-score').textContent=g.score.toLocaleString();$('r-best').textContent=g.score>old.s?(old.s?`New best. The old one was ${old.s.toLocaleString()}.`:'First score on the board.'):`Your best is ${old.s.toLocaleString()}.`;
 $('r-bars').innerHTML=['Perfect','Great','Close','Miss'].map((n,i)=>`<div><span>${n}</span><span><i style="width:${g.n[i]/tot*100}%;background:${[COL[0],COL[1],COL[2],'#fff'][i]}"></i></span><span>${g.n[i]}</span></div>`).join('');$('r-combo').textContent=`Longest combo ${g.max}. Accuracy ${(acc*100).toFixed(1)}%.`;show('result')}
$('again').onclick=()=>$('start').click();$('r-set').onclick=setup;$('r-home').onclick=()=>{show('title');tracks()};

/* ---------- open ---------- */
$('cover').innerHTML=scene(7,`<path d="${splat(96,150,62,21)}" fill="#00bdf2" stroke="#0b0b0c" stroke-width="7"/><path d="${splat(520,610,84,33)}" fill="#ffd400" stroke="#0b0b0c" stroke-width="7"/><path d="${splat(508,120,40,41)}" fill="#ff2e88" stroke="#0b0b0c" stroke-width="7"/>`);
$('logosplat').innerHTML=`<path d="${splat(500,88,74,12)}" fill="#ff2e88" stroke="#0b0b0c" stroke-width="6"/><path d="${splat(94,196,40,17)}" fill="#ffd400" stroke="#0b0b0c" stroke-width="6"/>`;
tracks();
