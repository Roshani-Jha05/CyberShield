"use strict";
const $ = id => document.getElementById(id);
const COMMON = ["password","123456","12345678","123456789","qwerty","abc123","111111","iloveyou","admin","welcome","letmein","monkey","dragon","football","login","master","sunshine","princess","passw0rd","trustno1","shadow","superman","batman","qwerty123","1q2w3e4r","000000","654321","hello","freedom","whatever","india","cricket","mumbai","krishna","password1","password123","admin123","root","test","guest"];
const KEYROWS = ["qwertyuiop","asdfghjkl","zxcvbnm","1234567890"];
const WORDS = ["river","falcon","orange","maple","thunder","pixel","garden","rocket","violet","canyon","lantern","meadow","cobalt","harbor","jungle","summit","walnut","breeze","copper","galaxy","tiger","anchor","ember","glacier","hazel","island","jasmine","kettle","marble","nebula","oasis","pepper"];

function randInt(n){ const a=new Uint32Array(1); const lim=Math.floor(0x100000000/n)*n; do{crypto.getRandomValues(a);}while(a[0]>=lim); return a[0]%n; }

function hasSequence(p){
  const s=p.toLowerCase();
  for(let i=0;i<s.length-2;i++){
    const a=s.charCodeAt(i),b=s.charCodeAt(i+1),c=s.charCodeAt(i+2);
    if((b-a===1&&c-b===1)||(a-b===1&&b-c===1)) return true;
  }
  return false;
}
function hasKeyboardPattern(p){
  const s=p.toLowerCase();
  return KEYROWS.some(r=>{const rev=[...r].reverse().join("");
    for(let i=0;i<=r.length-4;i++){ if(s.includes(r.slice(i,i+4))||s.includes(rev.slice(i,i+4))) return true;} return false;});
}
const hasRepeat = p => /(.)\1{2,}/.test(p) || /(.{2,})\1/.test(p);
const isCommon = p => { const l=p.toLowerCase().replace(/[^a-z0-9]/g,""); return COMMON.some(w=>l===w||(w.length>=5&&l.includes(w))); };

function analyse(p){
  const r={len:p.length, up:/[A-Z]/.test(p), lo:/[a-z]/.test(p), di:/\d/.test(p), sy:/[^A-Za-z0-9]/.test(p)};
  r.common=isCommon(p); r.seq=hasSequence(p); r.kb=hasKeyboardPattern(p); r.rep=hasRepeat(p);
  let pool=0; if(r.lo)pool+=26; if(r.up)pool+=26; if(r.di)pool+=10; if(r.sy)pool+=33;
  let ent = p.length*Math.log2(pool||1);
  const unique=new Set(p).size; if(unique<p.length) ent*= (0.5+0.5*unique/p.length);
  if(r.common) ent=Math.min(ent,15);
  if(r.seq) ent-=8; if(r.kb) ent-=8; if(r.rep) ent-=8;
  r.entropy=Math.max(0,ent);
  let score=Math.min(100,Math.round(r.entropy/80*100));
  if(!p) score=0; if(r.len<8) score=Math.min(score,25);
  r.score=score;
  r.label = !p?"Enter a password": score<25?"Very Weak": score<45?"Weak": score<65?"Fair": score<85?"Strong":"Very Strong";
  r.color = score<25?"#ef4444": score<45?"#f97316": score<65?"#eab308": score<85?"#22c55e":"#10b981";
  r.seconds = Math.pow(2,r.entropy)/2/1e10;
  return r;
}
function fmtTime(s){
  if(s<1) return "Instantly";
  const u=[["seconds",60],["minutes",60],["hours",24],["days",365],["years",100],["centuries",1e3],["millennia",1e9]];
  let v=s; for(const [n,d] of u){ if(v<d) return Math.round(v)+" "+n; v/=d; }
  return "Billions of years";
}
function suggestions(p,r){
  const t=[]; if(!p) return ["Start typing to receive suggestions."];
  if(r.len<12) t.push(`Increase length to at least 12–16 characters (currently ${r.len}).`);
  if(!r.up) t.push("Add uppercase letters (A–Z).");
  if(!r.lo) t.push("Add lowercase letters (a–z).");
  if(!r.di) t.push("Add numbers (0–9).");
  if(!r.sy) t.push("Add symbols such as ! @ # $ % ^ &.");
  if(r.common) t.push("This resembles a very common password. Choose something unique.");
  if(r.seq) t.push("Avoid sequences like abc or 123.");
  if(r.kb) t.push("Avoid keyboard patterns like qwerty or asdf.");
  if(r.rep) t.push("Avoid repeated characters or repeated chunks.");
  if(!t.length) t.push("Great password! Store it in a password manager and enable 2FA.");
  return t;
}
function render(){
  const p=$("pw").value, r=analyse(p);
  $("bar").style.width=r.score+"%"; $("bar").style.background=r.color;
  $("label").textContent=r.label; $("label").style.color=p?r.color:"";
  $("score").textContent=`Score: ${r.score}/100`;
  $("s-len").textContent=r.len; $("s-ent").textContent=Math.round(r.entropy)+" bits";
  $("s-time").textContent=p?fmtTime(r.seconds):"–";
  const items=[["At least 12 characters",r.len>=12],["Uppercase letter",r.up],["Lowercase letter",r.lo],["Number",r.di],["Special symbol",r.sy],["Not a common password",p&&!r.common],["No sequences (abc, 123)",p&&!r.seq],["No keyboard pattern (qwerty)",p&&!r.kb],["No repeated characters",p&&!r.rep]];
  $("checks").innerHTML=items.map(([t,ok])=>`<li class="${ok?"ok":"bad"}">${t}</li>`).join("");
  $("tips").innerHTML=suggestions(p,r).map(t=>`<li>${t}</li>`).join("");
  return r;
}
function generate(){
  const sets=[["o-up","ABCDEFGHIJKLMNOPQRSTUVWXYZ"],["o-lo","abcdefghijklmnopqrstuvwxyz"],["o-di","0123456789"],["o-sy","!@#$%^&*()-_=+[]{};:,.?"]].filter(([id])=>$(id).checked).map(x=>x[1]);
  if(!sets.length){ $("gen").value="Select at least one option"; return; }
  const n=+$("len").value, all=sets.join(""); const out=sets.map(s=>s[randInt(s.length)]);
  while(out.length<n) out.push(all[randInt(all.length)]);
  for(let i=out.length-1;i>0;i--){const j=randInt(i+1);[out[i],out[j]]=[out[j],out[i]];}
  $("gen").value=out.join("");
}
function passphrase(){
  const w=[0,1,2,3].map(()=>{const x=WORDS[randInt(WORDS.length)];return x[0].toUpperCase()+x.slice(1);});
  $("gen").value=w.join("-")+"-"+(10+randInt(90))+["!","#","$","%"][randInt(4)];
}
function improve(){
  const p=$("pw").value; if(!p){ $("improved").value="Type a password first"; return; }
  const map={a:"@",s:"$",i:"!",o:"0",e:"3",l:"1"};
  let q=[...p].map((c,i)=>{const m=map[c.toLowerCase()]; return (m&&randInt(2))?m:(i%3===0?c.toUpperCase():c);}).join("");
  q=q.replace(/(.)\1+/g,"$1");
  const extra="!@#$%^&*", chars="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  while(q.length<16) q+= q.length%4===0?extra[randInt(extra.length)]:chars[randInt(chars.length)];
  $("improved").value=q;
}
/* history: strength data only, never the password */
const KEY="cybershield_log";
const getLog=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]");}catch(e){return [];}};
function saveLog(r){ if(!r.len) return; const l=getLog(); l.unshift({t:new Date().toLocaleTimeString(),len:r.len,score:r.score,label:r.label}); try{localStorage.setItem(KEY,JSON.stringify(l.slice(0,10)));}catch(e){} drawLog(); }
function drawLog(){ const l=getLog(); $("log").innerHTML=l.length?l.map((x,i)=>`<tr><td>${i+1}</td><td>${x.t}</td><td>${x.len}</td><td>${x.score}/100</td><td>${x.label}</td></tr>`).join(""):`<tr><td colspan="5">No analyses yet.</td></tr>`; }

let timer; $("pw").addEventListener("input",()=>{ const r=render(); clearTimeout(timer); timer=setTimeout(()=>saveLog(r),1200); });
$("toggle").onclick=()=>{ const h=$("pw").type==="password"; $("pw").type=h?"text":"password"; $("toggle").textContent=h?"Hide":"Show"; };
$("len").oninput=()=>{ $("lenval").textContent=$("len").value; };
$("btn-gen").onclick=generate; $("btn-phrase").onclick=passphrase; $("btn-improve").onclick=improve;
$("btn-use").onclick=()=>{ if($("gen").value){ $("pw").value=$("gen").value; render(); saveLog(analyse($("pw").value)); scrollTo({top:0,behavior:"smooth"}); } };
$("copy").onclick=async()=>{ if(!$("gen").value) return; try{await navigator.clipboard.writeText($("gen").value); $("copy").textContent="Copied!";}catch(e){$("copy").textContent="Select & copy";} setTimeout(()=>$("copy").textContent="Copy",1500); };
$("clear").onclick=()=>{ try{localStorage.removeItem(KEY);}catch(e){} drawLog(); };
render(); drawLog(); generate();
