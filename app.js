const N=120, CFG=window.WISHING_CONFIG||{}, LIVE=!!(CFG.supabaseUrl&&CFG.supabaseAnonKey);
const COLORS=["#E4572E","#F2B705","#2E933C","#1B7F9E","#F4EDE3","#E86AA8","#7BC950","#FFD166"];
let claims=JSON.parse(localStorage.getItem("twiw_claims")||"[]"), myId=localStorage.getItem("twiw_my")||null;
let size=1,color=COLORS[0],spot=null,rot=0;
// Rough continent polygons [lon,lat]
const LAND=[
[[-168,66],[-140,70],[-125,72],[-110,68],[-95,80],[-85,70],[-80,73],[-76,62],[-65,60],[-55,52],[-65,45],[-70,42],[-74,39],[-76,35],[-80,32],[-81,26],[-84,30],[-89,30],[-94,29],[-97,26],[-97,22],[-94,18],[-90,21],[-87,21],[-88,16],[-83,9],[-79,9],[-83,15],[-92,15],[-97,16],[-102,20],[-105,23],[-110,24],[-114,29],[-117,33],[-122,37],[-124,46],[-130,55],[-150,60],[-165,60]],
[[-79,9],[-72,12],[-64,10],[-52,5],[-44,-3],[-35,-8],[-39,-15],[-40,-22],[-48,-26],[-52,-33],[-58,-39],[-65,-41],[-65,-45],[-67,-50],[-69,-54],[-71,-54],[-74,-50],[-73,-44],[-73,-37],[-71,-30],[-70,-20],[-70,-18],[-75,-15],[-79,-8],[-81,-4],[-80,1],[-77,4]],
[[-17,15],[-16,21],[-13,28],[-9,32],[-6,35],[10,37],[11,34],[20,32],[30,31],[32,31],[35,28],[38,22],[40,15],[43,12],[48,11],[51,12],[48,5],[42,-2],[40,-10],[38,-18],[35,-24],[32,-29],[27,-34],[20,-35],[17,-32],[15,-27],[12,-18],[13,-10],[9,-1],[9,4],[4,6],[-2,5],[-8,5],[-13,8],[-17,12]],
[[-9,43],[-2,44],[0,46],[-5,48],[0,50],[5,53],[8,55],[8,57],[12,56],[18,56],[21,60],[25,66],[30,70],[40,68],[50,69],[60,70],[75,72],[90,75],[105,77],[120,73],[135,72],[150,70],[165,69],[178,66],[170,60],[158,52],[150,45],[142,42],[140,38],[129,33],[122,31],[120,25],[110,20],[109,12],[104,8],[100,7],[98,10],[94,17],[92,21],[89,22],[86,20],[80,15],[77,8],[72,20],[66,25],[61,25],[57,27],[52,26],[50,29],[48,30],[43,12],[39,21],[35,28],[34,31],[36,36],[30,36],[27,37],[23,36],[19,40],[15,38],[16,40],[12,44],[7,44],[3,43],[-2,37],[-6,36],[-9,37],[-9,43]],
[[113,-22],[114,-28],[115,-34],[118,-35],[124,-33],[130,-32],[136,-35],[140,-38],[145,-38],[150,-37],[153,-30],[153,-25],[150,-22],[146,-19],[142,-11],[142,-14],[136,-15],[136,-12],[132,-11],[126,-14],[122,-17],[118,-20],[113,-22]],
[[-45,60],[-30,68],[-22,70],[-20,76],[-30,82],[-50,80],[-58,76],[-55,70],[-52,64]],
[[130,31],[133,34],[137,35],[140,36],[141,40],[142,44],[140,45],[138,40],[135,34],[131,32]],
[[167,-45],[172,-41],[174,-37],[176,-38],[174,-41],[169,-46]]];
function inPoly(x,y,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const xi=p[i][0],yi=p[i][1],xj=p[j][0],yj=p[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c}
function isLand(lon,lat){return LAND.some(p=>inPoly(lon,lat,p))}
const cellLon=x=>x/N*360-180, cellLat=y=>90-y/N*180;
const occupied=new Map();
function rebuild(){occupied.clear();claims.forEach(c=>{for(let dy=0;dy<c.size;dy++)for(let dx=0;dx<c.size;dx++)occupied.set((c.x+dx)+","+(c.y+dy),c)})}
const seed=[["Cipher","Pakistan","Pakistan","May 2027 be the year small builders with big dreams change the world.",86,36],["Aleeza","Pakistan","Lahore","May everyone find a reason to smile this year.",85,37],["Yuki","Japan","Tokyo","A quiet year, full of good mornings.",104,33],["Mateo","Spain","Madrid","Health for my family, courage for me.",57,30],["Amara","Nigeria","Lagos","Let our work speak louder than our fears.",60,52],["Sofia","Brazil","São Paulo","More time with the people I love.",44,72],["Liam","Ireland","Dublin","Finish the thing I keep starting.",55,24],["Noor","UAE","Dubai","Peace, in every home on this map.",78,38]];
if(!localStorage.getItem("twiw_seeded")){seed.forEach((s,i)=>claims.push({id:"seed"+i,name:s[0],country:s[1],city:s[2],wish:s[3],x:s[4],y:s[5],size:1,color:COLORS[i%COLORS.length],at:Date.now()-i*36e5,seed:true}));localStorage.setItem("twiw_seeded","1");save()}
function save(){localStorage.setItem("twiw_claims",JSON.stringify(claims))}
async function loadRemote(){if(!LIVE)return;try{const r=await fetch(CFG.supabaseUrl+"/rest/v1/claims?select=*&order=created_at.asc",{headers:{apikey:CFG.supabaseAnonKey,Authorization:"Bearer "+CFG.supabaseAnonKey}});if(r.ok){const rows=await r.json();claims=rows.map(r=>({id:r.id,name:r.name,country:r.country,city:r.city,wish:r.wish,x:r.x,y:r.y,size:r.size,color:r.color,at:+new Date(r.created_at)}));rebuild();renderAll()}}catch(e){}}
const BASE=[];for(let y=0;y<N;y++){BASE[y]=[];for(let x=0;x<N;x++)BASE[y][x]=isLand(cellLon(x),cellLat(y))}
let shiftCells=0;
function draw(cv,t){if(!cv)return;const ctx=cv.getContext("2d"),W=cv.width,s=W/N;
 shiftCells=Math.floor(((t/1400)%360)/3)%N;
 ctx.fillStyle="#FFFCF4";ctx.fillRect(0,0,W,W);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const land=BASE[y][(x+shiftCells)%N],lat=cellLat(y);
  const cx=x*s+s/2,cy=y*s+s/2;
  if(land){const sh=.82+.18*Math.sin(t/1100+x*.3+y*.18);
   ctx.fillStyle=Math.abs(lat)>72?"#9DB9E8":`rgba(36,86,200,${sh})`;
   ctx.beginPath();ctx.arc(cx,cy,s*.42,0,7);ctx.fill()}
  else if((x+y)%2===0){ctx.fillStyle="rgba(36,86,200,.13)";
   ctx.beginPath();ctx.arc(cx,cy,s*.16,0,7);ctx.fill()}}
 claims.forEach((c,i)=>{const dx=((c.x-shiftCells)%N+N)%N,pulse=1+.35*Math.sin(t/350+i);
  ctx.fillStyle=c.color;ctx.shadowColor=c.color;ctx.shadowBlur=10*pulse;
  ctx.beginPath();ctx.arc(dx*s+c.size*s/2,c.y*s+c.size*s/2,Math.max(3.2,c.size*s*.62*pulse),0,7);ctx.fill();ctx.shadowBlur=0;
  ctx.strokeStyle="#FFFCF4";ctx.lineWidth=1.6;ctx.stroke()});
 if(spot){const dx=((spot.x-shiftCells)%N+N)%N;ctx.strokeStyle="#E4572E";ctx.lineWidth=3;ctx.setLineDash([5,4]);ctx.strokeRect(dx*s-4,spot.y*s-4,size*s+8,size*s+8);ctx.setLineDash([])}}
let lastDraw=0;function loop(t){if(t-lastDraw<50){requestAnimationFrame(loop);return}lastDraw=t;rot=(t/1400)%360;draw(document.getElementById("earth"),t);const e2=document.getElementById("earth2");if(document.getElementById("v-explore").classList.contains("on"))draw(e2,t);requestAnimationFrame(loop)}
function toast(m){const el=document.getElementById("toast");el.textContent=m;el.classList.add("on");setTimeout(()=>el.classList.remove("on"),3400)}
const views=[["home","Home"],["explore","Explore"],["wishes","Wishes"],["my","My Pixel"],["about","About"]];
function nav(el){el.innerHTML=views.map(v=>`<button data-v="${v[0]}" onclick="go('${v[0]}')">${v[1]}</button>`).join("")}
nav(document.getElementById("topnav"));nav(document.getElementById("botnav"));
function go(v){views.forEach(x=>document.getElementById("v-"+x[0]).classList.toggle("on",x[0]===v));
 document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===v));scrollTo({top:0,behavior:"smooth"})}
function stats(){const used=claims.reduce((a,c)=>a+c.size*c.size,0);
 sWish.textContent=claims.length;sCountry.textContent=new Set(claims.map(c=>c.country.toLowerCase())).size;
 sLeft.textContent=(14400-used).toLocaleString();
 ticker.innerHTML=(claims.slice(-14).map(c=>` ✦ ${c.name.toUpperCase()} · ${c.country.toUpperCase()} — “${c.wish}”`).join("")||" ✦ THE WORLD IS WISHING").repeat(2);
 counterline.innerHTML=`<b>${claims.length}</b> wish${claims.length===1?"":"es"} \u00b7 <b>${new Set(claims.map(c=>c.country.toLowerCase())).size}</b> countries \u00b7 one Earth \u00b7 Dear 2027`;
 mode.innerHTML=LIVE?"● <b>LIVE</b> — one shared Earth for everyone.":"● <b>LOCAL DEMO</b> — connect Supabase (README, 5 minutes) to make one shared Earth for the world."}
const place=c=>esc(c.city&&c.city.toLowerCase()!==c.country.toLowerCase()?c.city+', '+c.country:c.country);
function renderFeed(){const q=(document.getElementById("search")?.value||"").toLowerCase();
 const list=[...claims].reverse().filter(c=>!q||(c.name+" "+c.city+" "+c.country+" "+c.wish).toLowerCase().includes(q));
 feed.innerHTML=list.map(c=>`<div class="card"><div class="poststamp">2027</div><div class="wish">Dear 2027, “${esc(c.wish)}”</div><div class="meta">${esc(c.name)} <span>· ${place(c)}</span> · Pixel #${String(c.y*N+c.x+1).padStart(5,"0")}</div></div>`).join("")||'<div class="card">No wishes found yet. Be the first.</div>'}
function esc(s){return String(s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
function renderMy(){const c=claims.find(x=>x.id===myId);if(!c)return;
 myBox.innerHTML=`<div class="card"><div class="poststamp">2027</div><p class="wish">Dear 2027, you are on Earth, ${esc(c.name)}.</p><p class="meta">${place(c)} <span>· Pixel #${String(c.y*N+c.x+1).padStart(5,"0")}</span></p>
 <canvas id="shareCv" class="shareimg" width="1080" height="1350"></canvas>
 <button class="cta" style="margin-top:16px" onclick="downloadCard()">DOWNLOAD SHARE CARD ↓</button>
 <button class="cta" style="margin-top:12px;background:var(--ink)" onclick="copyPost()">COPY LINKEDIN POST</button></div>`;
 const cv=document.getElementById("shareCv"),x=cv.getContext("2d");
 x.fillStyle="#F6F1E7";x.fillRect(0,0,1080,1350);x.strokeStyle="#2456C8";x.lineWidth=6;x.strokeRect(36,36,1008,1278);x.setLineDash([10,8]);x.lineWidth=2;x.strokeRect(60,60,960,1230);x.setLineDash([]);x.fillStyle="#2456C8";x.font="150px Anton, sans-serif";
 x.fillText("DEAR",70,220);x.fillStyle="#E4572E";x.fillText("2027,",70,370);
 x.save();x.beginPath();x.rect(240,420,600,520);x.clip();const tmp=document.createElement("canvas");tmp.width=tmp.height=720;draw(tmp,performance.now());x.drawImage(tmp,240,360,600,600);x.restore();
 x.lineWidth=5;x.strokeStyle="#2456C8";x.strokeRect(240,420,600,520);
 x.fillStyle="#16233F";x.font="60px Anton, sans-serif";x.fillText("I LEFT MY PIXEL ON EARTH.",70,1040);
 x.font="700 38px 'Space Mono', sans-serif";x.fillText(`${c.name} · ${c.country} · Pixel #${String(c.y*N+c.x+1).padStart(5,"0")}`,60,1200);
 x.font="italic 38px Newsreader, serif";x.fillText("THE WORLD IS WISHING \u2014 one world, one canvas.",70,1210)}
function downloadCard(){const a=document.createElement("a");a.download="the-world-is-wishing.png";a.href=document.getElementById("shareCv").toDataURL("image/png");a.click()}
function copyPost(){const c=claims.find(x=>x.id===myId);navigator.clipboard.writeText(`I left my pixel on Earth. 🌍\n\n${c.name} · ${c.country} · Pixel #${String(c.y*N+c.x+1).padStart(5,"0")}\nMy wish for 2027: “${c.wish}”\n\nTHE WORLD IS WISHING — people from different countries are pinning their New Year wishes onto one Earth, one pixel at a time.\n\nYou may be just one pixel in this world, but this world wouldn't be the same without you.\n\nClaim yours: ${location.href}\n\n#TheWorldIsWishing #NewYear2027`);toast("LinkedIn post copied. Go blow it up.")}
function openClaim(){sheet.classList.add("on")}function closeClaim(){sheet.classList.remove("on")}
document.querySelectorAll("#sizes button").forEach(b=>b.onclick=()=>{size=+b.dataset.s;document.querySelectorAll("#sizes button").forEach(x=>x.classList.toggle("on",x===b))});
swatches.innerHTML=COLORS.map(c=>`<div class="sw ${c===color?'on':''}" style="background:${c}" onclick="color='${c}';document.querySelectorAll('.sw').forEach(s=>s.classList.toggle('on',s.style.background))"></div>`).join("");
document.querySelectorAll(".sw").forEach((el,i)=>el.onclick=()=>{color=COLORS[i];document.querySelectorAll(".sw").forEach(s=>s.classList.remove("on"));el.classList.add("on")});
function free(x,y,s){if(x<0||y<0||x+s>N||y+s>N)return false;for(let dy=0;dy<s;dy++)for(let dx=0;dx<s;dx++)if(occupied.has((x+dx)+","+(y+dy)))return false;return true}
const CENTERS={pakistan:[86,36],india:[88,40],uae:[78,38],japan:[104,33],spain:[57,30],nigeria:[60,52],brazil:[44,72],ireland:[55,24],usa:[28,34],"united states":[28,34],uk:[57,23],"united kingdom":[57,23],canada:[26,22],australia:[102,78],china:[96,36],turkey:[72,32],egypt:[69,38],indonesia:[96,62],germany:[63,24],france:[59,26]};
function pickSpot(country){const c=CENTERS[(country||"").trim().toLowerCase()]||[60,45];
 for(let r=0;r<40;r++)for(let t=0;t<60;t++){const x=Math.max(0,Math.min(N-size,c[0]+Math.round((Math.random()-.5)*r*2))),y=Math.max(0,Math.min(N-size,c[1]+Math.round((Math.random()-.5)*r*2)));if(free(x,y,size))return{x,y}}
 return null}
async function claim(){const name=fName.value.trim(),country=fCountry.value.trim(),city=fCity.value.trim(),wish=fWish.value.trim();
 if(!name||!country||!wish)return toast("Name, country and wish — teeno chahiye.");
 if(/https?:|www\.|@\w+\.\w+/i.test(wish))return toast("Links wishes mein nahi. Sirf dil ki baat.");
 const p=(spot&&free(spot.x,spot.y,size))?spot:pickSpot(country);if(!p)return toast("Earth is full here — try another spot.");
 const c={id:Date.now()+"",name,country,city:city||country,wish,x:p.x,y:p.y,size,color,at:Date.now()};
 if(LIVE){claimBtn.textContent="PINNING…";try{const r=await fetch(CFG.supabaseUrl+"/rest/v1/claims",{method:"POST",headers:{apikey:CFG.supabaseAnonKey,Authorization:"Bearer "+CFG.supabaseAnonKey,"Content-Type":"application/json",Prefer:"return=representation"},body:JSON.stringify({name,country,city:c.city,wish,x:p.x,y:p.y,size,color})});
  if(!r.ok)throw new Error(r.status);const rows=await r.json();c.id=rows[0].id}catch(e){claimBtn.textContent="POST MY WISH ↗";return toast("That pixel was just taken — try again.")}}
 claims.push(c);myId=c.id;localStorage.setItem("twiw_my",myId);save();rebuild();closeClaim();renderAll();go("my");
 toast(`${name}, your wish is pinned on Earth.`);fireworks()}
function pinTap(e,cv){const r=cv.getBoundingClientRect(),x=(Math.floor((e.clientX-r.left)/r.width*N)+shiftCells)%N,y=Math.floor((e.clientY-r.top)/r.height*N);
 const c=occupied.get(x+","+y);
 if(c){pinCard.innerHTML=`<div class="card" style="transform:rotate(-.8deg)"><div class="poststamp">2027</div><div class="wish">Dear 2027, “${esc(c.wish)}”</div><div class="meta">${esc(c.name)} <span>· ${place(c)}</span></div></div>`;go("explore");toast(`${c.name} · ${c.country}`)}
 else{spot={x:Math.min(x,N-size),y:Math.min(y,N-size)};spotText.textContent=`Spot chosen: pixel #${String(y*N+x+1).padStart(5,"0")} — now leave your wish.`;openClaim()}}
["earth","earth2"].forEach(id=>document.getElementById(id).addEventListener("click",e=>pinTap(e,e.target)));
function fireworks(){const cv=document.createElement("canvas");cv.style.cssText="position:fixed;inset:0;z-index:90;pointer-events:none";cv.width=innerWidth;cv.height=innerHeight;document.body.append(cv);
 const x=cv.getContext("2d"),parts=[];for(let b=0;b<7;b++){const cx=Math.random()*cv.width,cy=Math.random()*cv.height*.5+80;
  for(let i=0;i<70;i++){const a=Math.random()*7,v=2+Math.random()*5;parts.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:COLORS[b%COLORS.length],l:70})}}
 (function anim(){x.clearRect(0,0,cv.width,cv.height);parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.05;p.l--;x.fillStyle=p.c;x.fillRect(p.x,p.y,4,4)});
  if(parts.some(p=>p.l>0))requestAnimationFrame(anim);else cv.remove()})()}
function tick(){const target=new Date("2027-01-01T00:00:00+05:00"),d=target-Date.now();
 if(d<=0){count.textContent="2027 IS HERE";return}
 const days=Math.floor(d/864e5),h=Math.floor(d/36e5)%24,m=Math.floor(d/6e4)%60,s=Math.floor(d/1e3)%60;
 count.textContent=`${days}d ${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`}
setInterval(tick,1000);tick();
function renderAll(){stats();renderFeed();renderMy()}
rebuild();renderAll();go("home");draw(document.getElementById("earth"),1200);requestAnimationFrame(loop);setInterval(()=>draw(document.getElementById("earth"),performance.now()),120);loadRemote();
