// Poster VS hasil battle, berdiri sendiri (tidak mengubah page.js)
(function(){
if(window.__poster)return;window.__poster=true;
let hasil=null,nama0=[],w=0,mulai=0,diam=false,jalan=false,r=null,c,x,a,b,foto=[null,null];
const qr=new Image();qr.src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQgAAAEIAQAAAACLjVdSAAABgUlEQVR4nO2ZwY7DQAhD7Sr//8tvD8BkspeelqKdplGlUB9cZMBMjN5cr3eAL+IfI0QJBIGoyIoyhWkP4lL+d0syEnJEKjqFaV8+MgMIGUlYd3QM08Z8xGUsZOFHj53CtB2RssDIn+TxUcQlreaJQySZDjp5TEE85svjUz9PYdqD2HqFo51awrrDU5j26QOV76BkstzIifqwwnZkH6W6KZIZw7TTjzmqRfGAicZqMYdpmz4cPizNx56ZU/VRGUhNGCRZFsfp4xX9gpy7pAuRjJCP218EeeeIJQfNGjpTmDYjwCByeXHuumfWi6My4rLk8B7u5TEGQXrS3Pal8qru5TEEEe3U5c32WXve+cfrFkQmA8zKSSePEYiyoikJ5fjNbnKePn7tt5tHrcKZwrT//GPd29dp/uNxvp6FUk41nPwUpn35WOfrzh3fODrJef1jQ3gpgzsxI5n+IeLaH5ZZzxdSPrReapPzKh0LjtVHmo3tPaXvQ8MxTNv9x0d5fBEzET9qlte6VSNJ0AAAAABJRU5ErkJggg==";
const petir=[[640,0],[790,0],[610,640],[720,640],[540,960],[650,1160],[500,1160],[380,1920],[290,1920],[420,1260],[330,1260],[460,960],[380,780],[530,780]];
function jalur(t){x.beginPath();t.forEach(([p,q],k)=>k?x.lineTo(p,q):x.moveTo(p,q));x.closePath()}
const kiri=[[0,0],[715,0],[540,960],[335,1920],[0,1920]],kanan=[[715,0],[1080,0],[1080,1920],[335,1920],[540,960]];
function teks(t,X,Y,uk,warna,garis="#111",lebar=980){x.font=uk+"px Bangers,Impact";x.textAlign="center";x.lineJoin="round";x.lineWidth=uk/6;x.strokeStyle=garis;x.strokeText(t,X,Y,lebar);x.fillStyle=warna;x.fillText(t,X,Y,lebar)}
function bintang(X,Y,r,isi){x.beginPath();for(let i=0;i<28;i++){const s=i%2?r*.68:r*(1+.2*(i%4==0)),s2=i/28*6.283;x.lineTo(X+Math.cos(s2)*s*1.3,Y+Math.sin(s2)*s)}x.closePath();x.fillStyle=isi;x.fill();x.lineWidth=12;x.strokeStyle="#111";x.stroke()}
const pegas=p=>p<=0?0:p>=1?1:1+2.7*(p-1)**3+1.7*(p-1)**2;
function gambar(now){const d=diam?9:(now-mulai)/1000,nama=[a.value||"?",b.value||"?"];
[[kiri,"#d90d1c","#ff3b30",270,520],[kanan,"#0b5ed7","#2f9bff",830,1360]].forEach(([bentuk,dasar,sinar,X,Y],i)=>{
x.save();jalur(bentuk);x.clip();x.fillStyle=dasar;x.fillRect(0,0,1080,1920);
x.translate(540,960);x.rotate((i?-1:1)*(diam?0:now/9000));x.fillStyle=sinar;for(let k=0;k<24;k++){x.rotate(Math.PI/12);x.beginPath();x.moveTo(0,0);x.lineTo(1500,-80);x.lineTo(1500,80);x.fill()}x.restore();
x.save();jalur(bentuk);x.clip();x.fillStyle="#0003";for(let p=0;p<1080;p+=26)for(let q=i?1300:0;q<(i?1920:620);q+=26){x.beginPath();x.arc(p,q,5,0,7);x.fill()}
const masuk=pegas((d-.1-i*.15)/.6),geser=(1-masuk)*(i?900:-900),apung=diam?0:Math.sin(now/600+i*3)*12,menang=i===w;
x.translate(X+geser,Y+apung);x.rotate(i?.05:-.05);const W=460,H=500;
x.fillStyle="#111";x.fillRect(-W/2+18,-H/2+18,W,H);x.fillStyle="#fff";x.fillRect(-W/2-16,-H/2-16,W+32,H+32);x.fillStyle="#222";x.fillRect(-W/2,-H/2,W,H);
x.save();x.beginPath();x.rect(-W/2,-H/2,W,H);x.clip();const g=foto[i];
if(g){const k=Math.max(W/g.width,H/g.height);x.filter=menang?"none":"grayscale(1) brightness(.6)";x.drawImage(g,-g.width*k/2,-g.height*k/2,g.width*k,g.height*k);x.filter="none"}else teks(nama[i][0].toUpperCase(),0,110,340,menang?"#fff":"#777");x.restore();
teks(nama[i],0,H/2+20,90,"#fff","#111",520);
const cap=pegas((d-1.3)/.4);if(cap){x.save();x.translate(0,-H/2+40);x.rotate(-.2);x.scale(cap,cap);teks(menang?"WINNER!":"K.O.",0,0,150,menang?"#ffd400":"#fff",menang?"#111":"#d90d1c");x.restore()}
x.restore()});
jalur(petir);x.fillStyle="#111";x.fill();x.lineWidth=10;x.strokeStyle="#fff";x.stroke();
const v=pegas((d-.7)/.45),den=diam?1:1+Math.sin(now/180)*.05;if(v){x.save();x.translate(540,960);x.scale(v*den,v*den);bintang(0,0,130,"#fff");teks("VS",0,55,170,"#111","#fff");x.restore()}
teks("ZASWINDBA",330,140,130,"#fff");
x.fillStyle="#111";x.fillRect(0,1745,1080,175);x.fillStyle="#fff";x.fillRect(880,1750,165,165);if(qr.complete&&qr.width)x.drawImage(qr,880,1750,165,165);
teks(nama[w]+" MENANG!",440,1830,90,"#ffd400","#111",800);teks("Ga setuju? Protes di zaswindba.vercel.app",440,1890,40,"#fff")}

function siapkan(){if(r)return;
const f=document.createElement("link");f.rel="stylesheet";f.href="https://fonts.googleapis.com/css2?family=Bangers&display=swap";document.head.append(f);
const h=document.createElement("div");document.body.append(h);r=h.attachShadow({mode:"open"});r.innerHTML="<style>:host{all:initial}button{font:18px Bangers,Impact;letter-spacing:.04em;border:3px solid #111;border-radius:999px;background:#e8192c;color:#fff;padding:10px 18px}#buka{position:fixed;right:12px;bottom:96px;z-index:2147482000;box-shadow:3px 3px 0 #111;display:none}#lapis{position:fixed;inset:0;z-index:2147482001;background:#000e;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:10px}canvas{max-width:100%;max-height:calc(100% - 70px)}</style><button id=\"buka\">Poster</button><div id=\"lapis\" role=\"dialog\" aria-label=\"Poster duel\"><canvas width=\"1080\" height=\"1920\"></canvas><div id=\"info\" style=\"color:#fff;font:12px sans-serif\"></div><div><button id=\"bagi\">Simpan / bagikan</button> <button id=\"tutup\">Tutup</button></div></div>";
c=r.querySelector("canvas");x=c.getContext("2d");
r.getElementById("buka").onclick=bukaPoster;
r.getElementById("tutup").onclick=()=>{jalan=false;r.getElementById("lapis").style.display="none"};
r.getElementById("bagi").onclick=bagikan}
const ingat={};
function catat(){document.querySelectorAll("img[alt]").forEach(g=>{if(g.alt&&g.src)ingat[g.alt.toLowerCase()]=g.src})}
function muat(nama,i){catat();
let url="";for(const n of nama){url=url||ingat[n.toLowerCase()]||"";try{url=url||localStorage.getItem("foto:"+n)||""}catch(e){}}
const lapor=t=>{const p=r.getElementById("info");p.textContent+=" Foto "+nama[0]+": "+t+"."};
if(!url)return lapor("tidak ketemu");
const penuh=new URL(url,location.href),luar=penuh.origin!==location.origin&&/^https?:/.test(penuh.protocol);
const g=new Image();g.onload=()=>{foto[i]=g};g.onerror=()=>lapor("ditolak ("+penuh.hostname+")");
g.src=luar?"/api/img?u="+encodeURIComponent(penuh.href):penuh.href}
function bukaPoster(){
a={value:hasil.p1.name};b={value:hasil.p2.name};w=hasil.winner==="p2"?1:0;foto=[null,null];r.getElementById("info").textContent="";
[hasil.p1,hasil.p2].forEach((p,i)=>muat([nama0[i],p.name].filter(Boolean),i));
r.getElementById("lapis").style.display="flex";mulai=performance.now();
if(!jalan){jalan=true;requestAnimationFrame(putar)}}
function putar(now){if(!jalan)return;gambar(now);requestAnimationFrame(putar)}
function bagikan(){diam=true;gambar(performance.now());c.toBlob(async blob=>{diam=false;const f=new File([blob],"zaswindba.png",{type:"image/png"});
try{if(navigator.canShare&&navigator.canShare({files:[f]}))return await navigator.share({files:[f]})}catch(e){if(e.name==="AbortError")return}
const l=document.createElement("a");l.href=URL.createObjectURL(blob);l.download=f.name;l.click()})}
function terima(d){const h=d&&d.hasil?d.hasil:d;if(!h||!h.p1||!h.p2||!h.winner)return;hasil=h;siapkan();r.getElementById("buka").style.display="block"}
const asli=window.fetch;
window.fetch=async function(u,o){const url=String(u&&u.url||u);
if(url.includes("/api/battle")||url.includes("/api/room"))catat();
if(url.includes("/api/battle")){if(r)r.getElementById("buka").style.display="none";
try{const q=JSON.parse(o.body);nama0=[q.p1&&q.p1.name,q.challenge?"":q.p2&&q.p2.name]}catch(e){}}
if(url.includes("/api/room"))nama0=[];
const res=await asli.apply(this,arguments);
if(res.ok&&(url.includes("/api/battle")||url.includes("/api/room")))res.clone().json().then(terima).catch(()=>{});
return res};
})();
