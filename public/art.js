/* ---------- helpers ---------- */
const $=id=>document.getElementById(id),clamp=(x,a,b)=>x<a?a:x>b?b:x;
const COL=['#ff2e88','#ffd400','#00bdf2','#ff6a13'];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('inkriot.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('inkriot.'+k,JSON.stringify(v))}catch{}}};
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const tick=()=>new Promise(r=>setTimeout(r,0));
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const show=id=>{for(const s of['title','setup','play','result'])$(s).hidden=s!==id;scrollTo(0,0)};
const loading=(t,p)=>{$('load').hidden=t==null;if(t!=null){$('loadt').textContent=t;$('loadb').style.width=Math.round((p||0)*100)+'%'}};

/* ---------- drawing: heroine, focus lines, splats ---------- */
function focus(cx,cy,R,n,seed,inner,fill){const r=rng(seed);let d='';for(let i=0;i<n;i++){const a=(i+r()*.9)/n*Math.PI*2,w=(.004+r()*r()*.034),q=inner*(.8+r()*.75);
 d+=`M${(cx+Math.cos(a)*q).toFixed(1)} ${(cy+Math.sin(a)*q*1.1).toFixed(1)}L${(cx+Math.cos(a-w)*R).toFixed(1)} ${(cy+Math.sin(a-w)*R).toFixed(1)}L${(cx+Math.cos(a+w)*R).toFixed(1)} ${(cy+Math.sin(a+w)*R).toFixed(1)}Z`}return`<path d="${d}" fill="${fill}"/>`}
function splat(cx,cy,r0,seed){const r=rng(seed),n=18;let p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,q=r0*(i%2?.62+r()*.16:.9+r()*r()*.95);p.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q])}
 let d='';for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];d+=(i?'Q'+a.map(v=>v.toFixed(1)).join(' ')+' ':'M')+m.map(v=>v.toFixed(1)).join(' ')}
 const a=p[0],b=p[1];d+=`Q${a.map(v=>v.toFixed(1)).join(' ')} ${(a[0]+b[0])/2} ${(a[1]+b[1])/2}Z`;
 for(let i=0;i<9;i++){const t=r()*7,q=r0*(1.25+r()*.7),s=r0*(.03+r()*.09),x=cx+Math.cos(t)*q,y=cy+Math.sin(t)*q;d+=`M${(x-s).toFixed(1)} ${y.toFixed(1)}a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(2*s).toFixed(1)} 0a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(-2*s).toFixed(1)} 0Z`}return d}
let gid=0;
function girl(){const k='g'+(++gid);
 const eye=(x,f)=>`<g transform="translate(${x} 372) scale(${f} 1)">
  <path d="M-42 -8C-30 -38 18 -44 42 -10C44 14 32 34 6 38C-18 40 -36 20 -42 -8Z" fill="#fff"/>
  <clipPath id="${k}e${f}"><path d="M-42 -8C-30 -38 18 -44 42 -10C44 14 32 34 6 38C-18 40 -36 20 -42 -8Z"/></clipPath>
  <g clip-path="url(#${k}e${f})"><ellipse cx="2" cy="2" rx="25" ry="35" fill="#0b0b0c"/><ellipse cx="2" cy="16" rx="18" ry="18" fill="url(#${k}t)"/><ellipse cx="2" cy="0" rx="9" ry="14" fill="#0b0b0c"/>
  <ellipse cx="${-8*f}" cy="-13" rx="9" ry="11" fill="#fff"/><circle cx="${10*f}" cy="18" r="5" fill="#fff"/></g>
  <path d="M-46 2C-42 -34 14 -56 50 -16L62 -30L58 -8L70 -12L52 8C34 -28 -14 -34 -46 2Z" fill="#0b0b0c"/>
  <path d="M-14 41C4 46 26 40 38 24" fill="none" stroke="#0b0b0c" stroke-width="4" stroke-linecap="round"/>
  <path d="M-34 -34C-14 -50 18 -50 36 -40" fill="none" stroke="#0b0b0c" stroke-width="2.500"/></g>`;
 const star=x=>{let d='';for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?17:41;d+=(i?'L':'M')+(x+Math.cos(a)*r).toFixed(1)+' '+(372+Math.sin(a)*r).toFixed(1)}return d+'Z'};
 return`<g class="girl"><defs><pattern id="${k}t" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><circle cx="3" cy="3" r="1.700" fill="#0b0b0c"/></pattern>
 <pattern id="${k}d" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="11" height="11" fill="#fff"/><circle cx="5.500" cy="5.500" r="3.100" fill="#0b0b0c"/></pattern></defs>
 <g stroke-linejoin="round">
 <path d="M36 760C44 640 130 596 250 566L350 566C470 596 556 640 564 760Z" fill="#0b0b0c" stroke="#fff" stroke-width="12" paint-order="stroke"/>
 <path d="M92 760C98 690 118 650 150 622L196 760Z" fill="url(#${k}d)" stroke="#0b0b0c" stroke-width="5"/><path d="M508 760C502 690 482 650 450 622L404 760Z" fill="url(#${k}d)" stroke="#0b0b0c" stroke-width="5"/>
 <path d="M246 566L300 700L354 566L336 548H264Z" fill="#fff" stroke="#0b0b0c" stroke-width="6"/>
 <path d="M238 556L206 618L268 688L296 640ZM362 556L394 618L332 688L304 640Z" fill="#fff" stroke="#0b0b0c" stroke-width="6"/>
 <g class="head-g"><path d="M300 52C206 34 128 92 106 196L44 176L88 246L10 282L84 306L18 392L92 382L40 478L112 452L78 556L156 508L150 590L214 540H386L450 590L444 508L522 556L488 452L560 478L508 382L582 392L516 306L590 282L512 246L556 176L494 196C472 92 394 34 300 52Z" fill="#0b0b0c" stroke="#fff" stroke-width="14" paint-order="stroke"/>
 <path d="M262 470L256 572C284 600 316 600 344 572L338 470Z" fill="#fff" stroke="#0b0b0c" stroke-width="6"/><path d="M262 500C288 532 318 528 338 500L340 536C318 556 284 552 260 536Z" fill="url(#${k}d)"/>
 <path d="M178 270C174 364 188 424 230 468C258 498 284 516 302 518C320 514 346 496 372 466C412 422 426 364 422 270C410 194 360 166 300 166C240 166 190 194 178 270Z" fill="#fff" stroke="#0b0b0c" stroke-width="7"/>
 <g class="n">${eye(238,-1)}${eye(362,1)}<path d="M196 312L272 330L270 318L198 298ZM404 312L328 330L330 318L402 298Z" fill="#0b0b0c"/>
  <path d="M254 454C282 462 322 460 350 446C344 494 270 506 254 454Z" fill="#0b0b0c" stroke="#0b0b0c" stroke-width="5"/><path d="M262 457L270 474L280 461ZM276 484C292 472 318 472 330 480C316 494 292 496 276 484Z" fill="#fff"/></g>
 <g class="m" fill="none" stroke="#0b0b0c" stroke-width="10" stroke-linecap="round"><path d="M204 348L268 374L206 398M396 348L332 374L394 398"/><path d="M262 474Q275 452 288 472T314 472T340 466" stroke-width="7"/><path d="M436 214C424 236 420 250 432 258C446 262 454 246 436 214Z" fill="#fff" stroke-width="5"/></g>
 <g class="f"><path d="${star(238)}" fill="#ffd400" stroke="#0b0b0c" stroke-width="7"/><path d="${star(362)}" fill="#ffd400" stroke="#0b0b0c" stroke-width="7"/><path d="M196 306L268 316M404 306L332 316" stroke="#0b0b0c" stroke-width="10"/><path d="M246 440C280 450 324 450 356 440C360 510 246 516 246 440Z" fill="#0b0b0c"/><path d="M266 488C288 466 318 468 336 486C318 504 286 506 266 488Z" fill="#ff2e88"/></g>
 <path d="M298 420L306 430L296 432" fill="none" stroke="#0b0b0c" stroke-width="4" stroke-linecap="round"/>
 <path d="M196 428L208 414M207 434L219 420M218 440L230 426M372 440L384 426M383 434L395 420M394 428L406 414" stroke="#0b0b0c" stroke-width="3" stroke-linecap="round"/>
 <path d="M300 92C196 84 150 176 160 300L152 392L186 470L190 380L208 300L222 344L256 246L272 362L306 232L322 342L346 250L374 344L392 296L410 380L416 470L448 392L440 300C450 176 404 84 300 92Z" fill="#0b0b0c"/>
 <path d="M188 226L204 178L212 214L234 158L240 200L266 146L268 186L296 140L300 180L328 142L334 186L362 152L366 198L392 170L396 220L412 206L414 244L394 262L384 226L362 252L352 212L330 238L318 206L298 236L286 208L262 244L252 214L230 254L222 226L200 268Z" fill="#fff"/>
 <path d="M150 340C118 34 482 34 450 340" fill="none" stroke="#0b0b0c" stroke-width="42"/><path d="M150 340C118 34 482 34 450 340" fill="none" stroke="#fff" stroke-width="28"/><path d="M176 180C214 84 386 84 424 180" fill="none" stroke="#0b0b0c" stroke-width="5" stroke-dasharray="3 9"/>
 <g stroke="#0b0b0c" stroke-width="7"><ellipse cx="142" cy="360" rx="40" ry="66" fill="#fff"/><ellipse cx="132" cy="360" rx="26" ry="48" fill="#0b0b0c"/><ellipse cx="458" cy="360" rx="40" ry="66" fill="#fff"/><ellipse cx="468" cy="360" rx="26" ry="48" fill="#0b0b0c"/></g>
 <path d="M139 322L116 366H131L124 402L150 352H134ZM475 322L452 366H467L460 402L486 352H470Z" fill="#ff2e88" class="bolt"/></g></g></g>`}
const scene=(burst,extra='',vb='0 0 600 720')=>`<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-900" y="-600" width="2400" height="2000" fill="#fff"/>${focus(300,360,1500,150,burst,275,'#0b0b0c')}${extra}${girl()}</svg>`;

/* ---------- synth: writes original music ---------- */
const SR=44100,mid=n=>440*2**((n-69)/12);
const MIN=[0,2,3,5,7,8,10],MAJ=[0,2,4,5,7,9,11];
const VOW={a:[800,1200,2700],e:[520,1900,2550],i:[300,2300,3000],o:[480,860,2500],u:[340,900,2300]};
function syll(text){const out=[];const words=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z']+|[^\x00-\x7f]/g)||[];
 for(const w of words){if(!/[a-z]/.test(w)){out.push({v:'aeiou'[w.codePointAt(0)%5],end:0});continue}
  const g=w.replace(/([^aeiouyl])e(s|d)?$/,'$1$2').match(/[aeiouy]+/g)||['a'];g.forEach((x,i)=>out.push({v:/^(oo|ou|ew)/.test(x)?'u':/^(ee|ea|y|i[^aeiou]?$)/.test(x)?'i':'aeiou'.includes(x[0])?x[0]:'i',end:i===g.length-1?1:0}))}return out}
const cache=new Map(),memo=(k,f)=>{let v=cache.get(k);if(!v)cache.set(k,v=f());return v};
const D={
 kick:()=>gen(.34,(t,i,s)=>{s.p=(s.p||0)+(46+190*Math.exp(-t*34))/SR;return Math.sin(s.p*6.2832)*Math.exp(-t*9)+(t<.004?.5:0)}),
 snare:()=>{const r=rng(5);return gen(.24,(t,i,s)=>{const n=r()*2-1;s.h=(s.h||0)*.55+n*.45;return(n-s.h*.6)*.62*Math.exp(-t*17)+Math.sin(6.2832*196*t)*.5*Math.exp(-t*26)})},
 hat:()=>{const r=rng(9);return gen(.07,(t,i,s)=>{const n=r()*2-1,o=n-(s.l||0);s.l=n;return o*.36*Math.exp(-t*62)})},
 open:()=>{const r=rng(8);return gen(.3,(t,i,s)=>{const n=r()*2-1,o=n-(s.l||0);s.l=n;return o*.3*Math.exp(-t*13)})},
 crash:()=>{const r=rng(3);return gen(1.6,(t,i,s)=>{const n=r()*2-1,o=n-(s.l||0)*.8;s.l=n;return o*.32*Math.exp(-t*3.2)})}};
function gen(sec,f){const n=sec*SR|0,b=new Float32Array(n),s={};for(let i=0;i<n;i++)b[i]=f(i/SR,i,s);for(let i=0;i<200&&i<n;i++)b[n-1-i]*=i/200;return b}
const env=(t,len,a,r)=>Math.min(1,t/a)*Math.min(1,Math.max(0,(len-t)/r));
const bass=(n,len)=>memo(`b${n}|${len.toFixed(3)}`,()=>{const f=mid(n);return gen(len,(t,i,s)=>{s.p=((s.p||0)+f/SR)%1;const x=(s.p*2-1)*.6+Math.sin(6.2832*f*t)*.7;const c=.05+.3*Math.exp(-t*11);s.l=(s.l||0)+c*(x-(s.l||0));return Math.tanh(s.l*1.8)*.55*env(t,len,.004,.03)})});
const stack=(ns,len,drive,bright,rel)=>memo(`c${ns}|${len.toFixed(3)}|${drive}|${bright}`,()=>{const o=[];for(const n of ns)for(const d of[-.09,0,.08])o.push({f:mid(n+d)/SR,p:(n*.37+d*5+9)%1});return gen(len,(t,i,s)=>{let x=0;for(const v of o){v.p+=v.f;if(v.p>1)v.p--;x+=v.p*2-1}x/=o.length;x=drive>1?Math.tanh(x*drive)*.55:x;s.a=(s.a||0)+bright*(x-(s.a||0));s.b=(s.b||0)+bright*(s.a-(s.b||0));s.h=(s.h||0)+.012*(s.b-(s.h||0));return(s.b-s.h)*env(t,len,.006,rel)})});
const pluck=(n,len)=>memo(`p${n}|${len.toFixed(3)}`,()=>{const f=mid(n);return gen(len,t=>(Math.sin(6.2832*f*t+1.6*Math.exp(-t*14)*Math.sin(12.566*f*t))*.6+Math.sin(18.85*f*t)*.12*Math.exp(-t*20))*Math.exp(-t*7)*env(t,len,.002,.02))});
const table=(n,v)=>memo(`w${n}${v}`,()=>{const f=mid(n),T=new Float32Array(1025),F=VOW[v];let pk=0;for(let h=1;h*f<5200;h++){const q=h*f;let a=.12/h;for(let j=0;j<3;j++){const w=[95,130,190][j];a+=[1,.62,.34][j]*Math.exp(-(((q-F[j])/w/1.7)**2))}a+=.32/h;for(let i=0;i<1024;i++)T[i]+=a*Math.sin(6.28319*h*i/1024+h*h*.31)}for(const x of T)pk=Math.max(pk,Math.abs(x));for(let i=0;i<1024;i++)T[i]/=pk;T[1024]=T[0];return T});
const voice=(n,v,len,from)=>{const T=table(n,v),f=mid(n);return gen(len,(t,i,s)=>{const vib=t>.18?Math.sin(t*36)*.007*Math.min(1,(t-.18)*4):0,gl=from?(mid(from)/f-1)*Math.exp(-t*45):0;s.p=((s.p||0)+f*(1+vib+gl)/SR)%1;const x=s.p*1024,k=x|0;return(T[k]+(T[k+1]-T[k])*(x-k))*env(t,len,.014,.05)*(.86+.14*Math.exp(-t*9))})};

async function compose(o,prog=()=>{}){
 const spb=60/o.bpm,bar=spb*4,N=Math.ceil((o.dur+1.8)*SR),r=rng(o.seed),sc=o.minor?MIN:MAJ;
 const S=[new Float32Array(N),new Float32Array(N)],K=[new Float32Array(N),new Float32Array(N)],ev=[];
 const add=(B,b,t,g,pan=0)=>{let p=Math.round(t*SR);if(p<0)return;const gl=g*Math.min(1,1-pan),gr=g*Math.min(1,1+pan),n=Math.min(b.length,N-p),L=B[0],R=B[1];for(let i=0;i<n;i++){L[p+i]+=b[i]*gl;R[p+i]+=b[i]*gr}};
 const deg=d=>o.root+sc[((d%7)+7)%7]+12*Math.floor(d/7);
 const sw=q=>(q%2?(o.swing||0):0)*spb/4,at=(b,q)=>b*bar+q*spb/4+sw(q);
 const chord=b=>o.prog[Math.floor(b/(o.hold||1))%o.prog.length];
 const bars=Math.ceil(o.dur/bar),hit=(t,s,p,len=0)=>ev.push({t,s,p,len});
 for(let b=0;b<bars;b++){
  const e=o.energy(b),c=chord(b),last=b%8===7,t0=b*bar;
  if(b%8===0&&e>.5)add(K,memo('crash',D.crash),t0,.5,.2);
  const kp=o.style==='dnb'?[0,10]:o.style==='funk'?[0,3,8,11]:e>.8?[0,4,8,12]:[0,6,8,14],sp=[4,12];
  if(e>.3)for(const q of kp){add(K,memo('kick',D.kick),at(b,q),.95);hit(at(b,q),q%4?.42:.6,.08)}
  if(e>.45)for(const q of sp){add(K,memo('snare',D.snare),at(b,q),.62);hit(at(b,q),.72,.5)}
  if(last&&e>.45)for(const q of[13,14,15]){add(K,memo('snare',D.snare),at(b,q),.3+.12*(q-13));hit(at(b,q),.5,.3+(q-13)*.25)}
  for(let q=0;q<16;q+=e>.8||o.style!=='punk'?1:2){const g=q%4===2?.55:q%2?.2:.32;if(e>.25)add(K,q%4===2&&e>.8?memo('open',D.open):memo('hat',D.hat),at(b,q),g*.8,.25)}
  const bp=o.style==='funk'?[[0,2],[3,1],[6,2],[8,2],[11,1],[14,2]]:o.style==='dnb'?[[0,4],[6,2],[10,4],[14,2]]:[0,2,4,6,8,10,12,14].map(q=>[q,2]);
  if(e>.3)for(const[q,l]of bp){const d=deg(c+(o.style==='funk'&&q===14?4:0))-24;add(S,bass(d<28?d+12:d,l*spb/4*.92),at(b,q),.62)}
  const tri=[0,2,4].map(k=>deg(c+k)),lo=[deg(c)-12,deg(c)-5,deg(c)];
  if(o.style==='punk'){if(e>.8)add(S,stack(lo,bar*.98,5,.34,.05),t0,.5,-.35),add(S,stack(lo.map(x=>x+.07),bar*.98,5,.3,.05),t0,.5,.35);else if(e>.3)for(const q of[0,2,4,6,8,10,12,14])add(S,stack(lo,spb/2*.55,5,.16,.03),at(b,q),.42,q%4?-.2:.2)}
  if(o.style==='funk'){const sev=[...tri,deg(c+6)];for(const q of[2,7,10])if(e>.3)add(S,stack(sev,spb*.42,1,.2,.06),at(b,q),.62,-.2)}
  if(o.style==='dnb')add(S,stack([...tri,deg(c)+12],bar*.99,1,e>.8?.3:.12,.2),t0,e>.8?.72:.5);
  const arp=[0,2,4,7,4,2,4,7];if(o.style!=='punk'||e>.8||e<.45)for(let q=0;q<16;q+=2){const n=deg(c+arp[q/2])+12;add(S,pluck(n,spb*.9),at(b,q),.2,q%4?.45:-.45);if(!o.sung(b))hit(at(b,q),.5+(q%4?0:.12),((arp[q/2]+c)%8)/8)}
  if(!o.sung(b)&&e<.95){const m=rng(o.seed+b%4);let d=7+c%3;for(let q=0;q<16;){const l=[2,2,4,3][m()*4|0];if(q+l>16)break;d=clamp(d+(m()*5|0)-2,6,13);add(S,stack([deg(d)],l*spb/4*.9,2.5,.22,.04),at(b,q),.34);hit(at(b,q),.78,(d-6)/8,l*spb/4);q+=l}}
  if(b%6===0){prog(.75*b/bars);await tick()}
 }
 /* the synth voice sings each lyric line */
 const sung=[];let prev=0;
 for(let i=0;i<o.lines.length;i++){const l=o.lines[i],sy=syll(l.text);if(!sy.length)continue;
  const u=spb/2,st=Math.round(l.t/u)*u,nx=i+1<o.lines.length?o.lines[i+1].t:Math.min(o.dur,l.t+bar*2);
  let slots=clamp(Math.floor((nx-st)/u)-1,3,14),div=1;if(sy.length>slots){div=2;slots*=2}const ns=sy.slice(0,slots),unit=u/div;
  const du=ns.map(()=>1);let ex=slots-ns.length;const add1=[ns.length-1,...ns.map((x,j)=>x.end?j:-1).filter(j=>j>=0&&j<ns.length-1)];for(let q=0;ex>0&&q<30;q++){const j=add1[q%add1.length];if(du[j]<(j===ns.length-1?4*div:2*div)){du[j]++;ex--}}
  const m=rng(o.seed^hash(l.motif||l.text));let d=(l.chorus?9:7)+(m()*3|0),q=0,end=st;const wt=[];
  for(let j=0;j<ns.length;j++){const t=st+q*unit;if(!j||ns[j-1].end)wt.push(t);const b=Math.floor(t/bar+.001),c=chord(b),strong=q%(4*div)===0;d+=[-1,1,-2,2,1,-1,0][m()*7|0];d=clamp(d,l.chorus?7:5,l.chorus?13:11);
   if(strong||j===ns.length-1){let best=d,bd=9;for(const k of[0,2,4,7,9,11,14])for(const oc of[-7,0]){const x=c+k+oc,z=Math.abs(x-d);if(z<bd&&x>=4&&x<=14)bd=z,best=x}d=best}
   const len=du[j]*unit*.93,n=deg(d),v=voice(n,ns[j].v,len,prev);add(S,v,t,.44);add(S,v,t+spb*.75,.09,.6);add(S,v,t+spb*1.5,.05,-.6);if(l.chorus)add(S,voice(deg(d+2),ns[j].v,len),t,.17,-.3);
   prev=n;hit(t,.86,clamp((d-5)/9,0,1),len);end=t+len;q+=du[j]}
  sung.push({t:st,end,text:l.text,words:l.text.split(/\s+/).map((x,j)=>wt[Math.min(j,wt.length-1)])});
  if(i%4===0){prog(.75+.2*i/o.lines.length);await tick()}}
 /* duck under the kick, glue, normalise */
 const kt=ev.filter(e=>e.p===.08).map(e=>e.t).sort((a,b)=>a-b);let k=0,pk=0;
 for(let i=0;i<N;i++){const t=i/SR;while(k+1<kt.length&&kt[k+1]<=t)k++;const dt=kt.length&&kt[k]<=t?t-kt[k]:9,du=1-.42*Math.exp(-dt*11),fade=clamp((o.dur+1.6-t)/1.6,0,1);for(let c=0;c<2;c++){const x=Math.tanh((S[c][i]*du*.8+K[c][i]*.85)*1.05)*fade;S[c][i]=x;pk=Math.max(pk,Math.abs(x))}}
 const g=.9/(pk||1);for(const B of S)for(let i=0;i<N;i++)B[i]*=g;
 cache.clear();
 const m=new Map();for(const e of ev){if(e.t<.2||e.t>o.dur-.3)continue;const k=Math.round(e.t/(spb/4)),x=m.get(k);if(!x)m.set(k,{...e,q:((k%4)+4)%4,beat:k/4});else{if(e.s>x.s){x.p=e.p;x.t=e.t}x.s=Math.min(1,Math.max(x.s,e.s)+.1);x.len=Math.max(x.len,e.len)}}
 return{ch:S,sung,sr:SR,cands:[...m.values()].sort((a,b)=>a.t-b.t),bpm:o.bpm,spb,dur:o.dur}}

const ORIG=[
 {id:'tiger',title:'Paper Tiger',bpm:132,style:'punk',root:57,minor:true,prog:[5,6,2,0],feel:'Punk',
  v:['Inked my name on a borrowed wall','Paper tiger, ten feet tall','They said fold it, I said no','Watch the corners catch and glow'],c:['Roar, roar, paper tiger','Burn a little brighter, higher','Tear the page and start the fire','Roar, roar, paper tiger'],w:['Every panel holds my breath','Black and white and nothing left','Then a drop of color falls','Louder than the city walls']},
 {id:'moon',title:'Vending Machine Moon',bpm:98,style:'funk',root:60,minor:false,prog:[1,4,0,5],swing:.28,feel:'Night funk',
  v:['Two AM and the street is mine','Coins in my pocket keeping time','Cold can humming in my hand','Talking to a light that understands'],c:['Vending machine moon','Glow on me, glow on me','One more song, then home real soon','Glow on me, glow on me'],w:['Rain writes letters on the road','Shoes are squeaking out in code','Nobody knows me, that is alright','Main character tonight']},
 {id:'train',title:'Last Train Sprint',bpm:172,style:'dnb',root:55,minor:true,prog:[5,6,0,2],hold:2,x2:true,feel:'Drum and bass',
  v:['Doors are closing, so I run','Shoelace flying, come undone','Stairs in threes and lungs on fire','Heart is a snare drum climbing higher'],c:['Go, go, no looking back','Sparks are jumping off the track','Go, go, hold the line','One more second and it is mine'],w:['Ticket crumpled in my fist','Every red light that I missed','Turns to yellow, turns to green','Fastest kid you have ever seen']}];
function origSpec(s){const k=s.x2?4:2,bar=240/s.bpm,sec=[['i',4,.4],['v',4*k,.7],['c',4*k,1],['b',4,.5],['w',4*k,.75],['c',4*k,1],['o',2,.6]];const lines=[],en=[],su=[];let b=0;
 for(const[t,n,e]of sec){for(let i=0;i<n;i++){en.push(e);su.push('vwc'.includes(t))}if('vwc'.includes(t))s[t].forEach((x,i)=>lines.push({t:(b+i*k)*bar,text:x,chorus:t==='c',motif:(t==='c'?'c':'v')+i}));b+=n}
 return{...s,seed:hash(s.id),lines,dur:b*bar,energy:i=>en[i]??.4,sung:i=>!!su[i]}}
function lyricTempo(lines){/* tempo whose beats best fit the line starts */let best=[-1,122];const ts=lines.map(l=>l.t).slice(0,60);for(let bpm=84;bpm<=168;bpm++){const p=60/bpm;let x=0,y=0;for(const t of ts){x+=Math.cos(6.2832*t/p);y+=Math.sin(6.2832*t/p)}const s=Math.hypot(x,y)/ts.length*Math.exp(-(((bpm-124)/70)**2));if(s>best[0])best=[s,bpm]}return ts.length>5?best[1]:0}
function remixSpec(song){const h=hash(song.title+song.artist),lines=(song.lines||[]).filter(l=>l.text&&!/^[♪\s]*$/.test(l.text)),bpm=lyricTempo(lines)||[104,118,126,132,140][h%5],bar=240/bpm,cnt={};
 for(const l of lines){const k=l.text.toLowerCase();cnt[k]=(cnt[k]||0)+1}const L=lines.map(l=>({...l,chorus:cnt[l.text.toLowerCase()]>1}));
 const dur=Math.min(song.dur||(lines.length?lines.at(-1).t+8:75),270),nb=Math.ceil(dur/bar)+1,su=Array(nb).fill(false),en=Array(nb).fill(.5);
 L.forEach((l,i)=>{const e=Math.min(L[i+1]?.t??l.t+bar*2,l.t+bar*2);for(let b=Math.floor(l.t/bar);b<e/bar&&b<nb;b++){su[b]=true;en[b]=Math.max(en[b],l.chorus?1:.72)}});if(!L.length)for(let b=4;b<nb;b++)en[b]=b%16<8?.72:.94;
 const st=['punk','funk','dnb'][bpm>150?2:h%5<3?0:1],mn=h%3>0;return{bpm,style:st,root:55+h%8,minor:mn,prog:mn?[[5,6,2,0],[0,5,2,6],[5,6,0,0]][h%3]:[[3,4,2,5],[0,4,5,3]][h%2],seed:h,lines:L,dur,swing:st==='funk'?.2:0,energy:b=>en[b]??.5,sung:b=>!!su[b]}}

/* ---------- beat reading for real recordings ---------- */
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let l=2;l<=n;l<<=1){const h=l>>1,s=n/l;for(let i=0;i<n;i+=l)for(let k=0;k<h;k++){const c=COS[k*s],d=SIN[k*s],a=i+k,b=a+h,x=re[b]*c+im[b]*d,y=im[b]*c-re[b]*d;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}
const W=1024,COS=new Float32Array(W/2),SIN=new Float32Array(W/2),HANN=new Float32Array(W);for(let i=0;i<W;i++){if(i<W/2){COS[i]=Math.cos(6.283185*i/W);SIN[i]=Math.sin(6.283185*i/W)}HANN[i]=.5-.5*Math.cos(6.283185*i/W)}
async function analyse(chs,sr,prog=()=>{}){
 const dec=Math.max(1,Math.round(sr/22050)),fs=sr/dec,n=Math.floor(chs[0].length/dec),x=new Float32Array(n);
 for(let i=0;i<n;i++){let s=0;for(const c of chs)for(let k=0;k<dec;k++)s+=c[i*dec+k];x[i]=s/(dec*chs.length)}
 const hop=Math.round(fs*.01),F=Math.max(8,Math.floor((n-W)/hop)),fr=hop/fs,flux=new Float32Array(F),cen=new Float32Array(F),rms=new Float32Array(F);let pm=new Float32Array(W/2);const re=new Float32Array(W),im=new Float32Array(W);
 for(let f=0;f<F;f++){const o=f*hop;let e=0;for(let i=0;i<W;i++){const v=x[o+i]||0;re[i]=v*HANN[i];im[i]=0;e+=v*v}fft(re,im);let fl=0,cn=0,cd=1e-9;const m=new Float32Array(W/2);
  for(let k=1;k<W/2;k++){const a=Math.log1p(40*Math.hypot(re[k],im[k]));m[k]=a;const d=a-pm[k];if(d>0){const w=k<10?2.4:k<90?1:.6;fl+=d*w;const lk=Math.log2(k);cn+=d*w*lk;cd+=d*w}}
  flux[f]=f?fl:0;cen[f]=cn/cd;rms[f]=Math.sqrt(e/W);pm=m;if(f%700===0){prog(.8*f/F);await tick()}}
 const env=new Float32Array(F);for(let i=0;i<F;i++){let s=0,c=0;for(let k=Math.max(0,i-60);k<Math.min(F,i+61);k++)s+=flux[k],c++;env[i]=Math.max(0,flux[i]-s/c)}
 let sd=0;for(const v of env)sd+=v*v;sd=Math.sqrt(sd/F)||1;for(let i=0;i<F;i++)env[i]/=sd;
 /* tempo */
 const mag=(f,a,b)=>{let x=0,y=0;const w=6.2831853*f*fr;for(let i=a;i<b;i++)if(env[i]){x+=env[i]*Math.cos(w*i);y+=env[i]*Math.sin(w*i)}return Math.hypot(x,y)/(b-a)};
 const win=Math.min(F,Math.round(10/fr)),segs=[];for(let a=0;a+win<=F&&segs.length<16;a+=Math.max(win,Math.floor(F/16)))segs.push(a);
 /* the song's pulse at each speed, plus twice and four times it; weights tuned on 44 real songs, checked on 48 others */
 const memoT={},pulse=b=>memoT[b]??=segs.reduce((s,a)=>s+mag(b/60,a,a+win),0);
 let best=[-1,120];for(let b=68;b<=190;b+=.5){const s=(pulse(b)+.4*pulse(2*b)+.5*pulse(4*b))*Math.exp(-.5*(Math.log2(b/94)/.51)**2);if(s>best[0])best=[s,b]}prog(.84);await tick();
 let fine=[-1,best[1]];for(let b=best[1]*.985;b<=best[1]*1.015;b+=.02){const s=mag(b/60,0,F)+mag(b/30,0,F);if(s>fine[0])fine=[s,b]}const P=60/fine[1]/fr;prog(.88);await tick();
 /* beats: dynamic programming */
 const D=new Float32Array(F),B=new Int32Array(F).fill(-1);for(let i=0;i<F;i++){let b=0,bi=-1;for(let k=Math.max(0,Math.floor(i-P*1.6));k<=i-P*.6;k++){const v=D[k]-100*Math.log((i-k)/P)**2;if(v>b)b=v,bi=k}D[i]=env[i]+b*.995;B[i]=bi}
 let e=F-1;for(let i=Math.max(0,F-Math.ceil(P*1.5));i<F;i++)if(D[i]>D[e])e=i;let bt=[];for(let i=e;i>=0;i=B[i])bt.push(i);bt=bt.reverse().map(i=>i*fr+W/2/fs);
 /* steady songs get a straight grid; others follow the drummer */
 const sc=a=>{let s=0;for(const t of a){const c=Math.round((t-W/2/fs)/fr);let m=0;for(let i=Math.max(0,c-2);i<=Math.min(F-1,c+2);i++)m=Math.max(m,env[i]);s+=m}return s/(a.length||1)};
 const s0=P*fr;let gb=[-1,[]];for(let k=0;k<48;k++){const a=k/48*s0,g=[];for(let t=a;t<n/fs-W/fs;t+=s0)g.push(t+W/2/fs);let v=0;for(const t of g){const c=Math.round((t-W/2/fs)/fr);v+=(env[c]||0)+.6*((env[c-1]||0)+(env[c+1]||0))}if(v>gb[0])gb=[v,g]}
 if(sc(gb[1])>.8*sc(bt))bt=gb[1];
 const spb=bt.length>1?(bt.at(-1)-bt[0])/(bt.length-1):P*fr,cands=[],lag=-W/2/fs+.004;
 const sorted=[...cen].filter((v,i)=>env[i]>.8).sort((a,b)=>a-b),lo=sorted[sorted.length*.08|0]||2,hi=sorted[sorted.length*.92|0]||7;
 for(let b=0;b+1<bt.length;b++){let loc=1;const a0=Math.max(0,(bt[b]-2)/fr|0),a1=Math.min(F,(bt[b]+2)/fr|0);for(let i=a0;i<a1;i++)loc=Math.max(loc,env[i]);
  for(let q=0;q<4;q++){const t=bt[b]+(bt[b+1]-bt[b])*q/4,c=(t+lag)/fr;let m=0,mi=Math.round(c);for(let i=Math.max(0,Math.round(c)-3);i<=Math.min(F-1,Math.round(c)+3);i++)if(env[i]>m)m=env[i],mi=i;const s=m/loc;if(s>.14&&t>.4&&t<n/fs-.4){let len=0,r0=rms[Math.min(F-1,mi+5)];if(s>.4)for(let i=mi+5;i<F&&i<mi+200;i++){if(rms[i]<r0*.72||(env[i]>loc*.3&&i>mi+8))break;len=(i-mi)*fr}cands.push({t,s:Math.min(1,.25+s*.8),p:clamp((cen[mi]-lo)/(hi-lo||1),0,1),len,q,beat:b+q/4})}}}
 prog(1);return{cands,bpm:60/spb,spb,dur:n/fs}}

/* ---------- charts ---------- */
const DIFF=[{gap:.95,min:.42,app:1.75,ch:2,name:'Easy'},{gap:.48,min:.24,app:1.35,ch:.93,name:'Normal'},{gap:.24,min:.125,app:1.02,ch:.84,name:'Hard'}];
function chart(c,spb,d,seed){const o=DIFF[d],r=rng(seed+d),W=[.34,0,.18,0],pick=[];const gap=Math.max(o.gap*spb,o.min);
 for(const x of c){const w=x.s+W[x.q],need=[.72,.52,.5][d];if(d===0&&x.q)continue;if(d===1&&x.q%2&&x.s<.8)continue;if(d===2&&x.q%2&&x.s<.6)continue;if(w<need)continue;const l=pick.at(-1);if(l&&x.t-l.t<gap-.012){if(w>l.w+.12&&!(l.q===0))pick[pick.length-1]={...x,w};continue}pick.push({...x,w})}
 const out=[],busy=[0,0,0,0];let last=-1,run=0;
 pick.forEach((x,i)=>{const nx=pick[i+1]?.t??x.t+2;let L=clamp(Math.floor(x.p*4+(r()-.5)*1.1),0,3);if(L===last&&(++run>(d<2?1:0)||x.t-pick[i-1].t<.22))L=(L+1+(r()*3|0))%4;if(L!==last)run=0;
  for(let k=0;k<4&&busy[L]>x.t-.05;k++)L=(L+1)%4;last=L;let len=d>0&&x.len>spb*.8&&r()<.7?Math.min(x.len,spb*2,d===1?Math.max(spb,nx-x.t-.12):9)-.06:0;if(len<.35)len=0;out.push({t:x.t,l:L,len});busy[L]=x.t+len;
  if(x.w>o.ch+.3&&x.q===0&&Math.round(x.beat)%4===0){const M=(L+2)%4;if(busy[M]<x.t-.05){out.push({t:x.t,l:M,len:0,ch:1});busy[M]=x.t}}});
 const pr=rng(seed+77);let px=.5,py=.5;for(const n of out){let k=0,x,y;do{const a=pr()*6.283,q=.2+pr()*.24;x=px+Math.cos(a)*q;y=py+Math.sin(a)*q;k++}while(k<40&&(x<.1||x>.9||y<.27||y>.88));px=n.x=clamp(x,.1,.9);py=n.y=clamp(y,.27,.88)}
 return out}
