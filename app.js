document.documentElement.classList.add('js');
const $=s=>document.querySelector(s);
const FOTO_BAWAAN=["galeri/hero.jpg","galeri/hero.jpg","galeri/hero.jpg","galeri/hero.jpg"];
const POS=["50% 25%","15% 70%","85% 70%","50% 85%"];
PACKAGES.forEach((p,i)=>{p.foto=p.img||FOTO_BAWAAN[i%4];p.pos=p.img?"center":POS[i%4]});
const wa=m=>`https://wa.me/${SITE.wa}?text=${encodeURIComponent(m)}`;
const rp=n=>"Rp "+n.toLocaleString("id-ID");
const li=a=>a.map(x=>`<li>${x}</li>`).join("");
const MONTH=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const today=new Date();today.setHours(0,0,0,0);
const dates=p=>Object.entries(p.sched).flatMap(([ym,s])=>s.split(" ").map(t=>{const[y,m]=ym.split("-").map(Number),dd=parseInt(t),d=new Date(y,m-1,dd);return{d,peak:t.endsWith("*"),promo:promoDates(p).some(q=>+q.d==+d)}})).filter(x=>x.d>=today).sort((a,b)=>a.d-b.d);
const promoDates=p=>(p.hh||[]).filter(q=>q.promo);
const label=d=>`${d.getDate()} ${MONTH[d.getMonth()]} ${d.getFullYear()}`;
const splitKota=s=>String(s||"").split(/\s*\/\s*/).map(x=>x.trim()).filter(Boolean);
const kotaOf=p=>{
  if(p.price&&p.price.length){const o=[];p.price.forEach(x=>splitKota(x[0]).forEach(c=>{if(!o.includes(c))o.push(c)}));return o.filter(c=>!/land\s*tour/i.test(c)).concat(o.filter(c=>/land\s*tour/i.test(c)))}
  return p.start=='jakarta'?[(SITE.kota.find(k=>/jakarta/i.test(k))||'Jakarta')]:SITE.kota};
const startTag=p=>p.start=='jakarta'?'<span class="stb jkt">✈ Berangkat hanya dari Jakarta</span>':'<span class="stb">✈ Berangkat dari seluruh kota di Indonesia</span>';
const rowMin=p=>p.price.reduce((m,x)=>x[1]<m[1]?x:m,p.price[0]);
const strike=x=>x&&x[2]>x[1]?`<s class="coret">${rp(x[2])}</s>`:"";
const hemat=x=>x&&x[2]>x[1]?x[2]-x[1]:0;
const minPrice=p=>{if(!p.price.length)return`<small>Harga mulai dari</small><b>Hubungi admin</b>`;const m=rowMin(p);return`<small>Harga mulai dari</small>${strike(m)}<b${hemat(m)?` class="pr"`:""}>${rp(m[1])}</b><small>/orang</small>${hemat(m)?`<em class="hemat">Hemat ${rp(hemat(m))}</em>`:""}`};
const promoTag=p=>{const m=p.price.length?rowMin(p):null,h=hemat(m);return(h||p.promo||promoDates(p).length)?`<span class="pbadge">PROMO</span>`:""};
const isPromo=p=>!!(p.promo||(p.price||[]).some(x=>hemat(x))||promoDates(p).length);
const tglPromo=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?`${+m[3]} ${MONTH[+m[2]-1]} ${m[1]}`:""};
const dmy=d=>`${d.getDate()} ${MONTH[d.getMonth()].slice(0,3)} ${d.getFullYear()}`;
const cityTxt=r=>`${E0(r[0])} ${r[2]>r[1]?`<s>${rp(r[2])}</s> `:""}<b>${rp(r[1])}</b>`;
const promoLines=(p,n)=>promoDates(p).slice(0,n||99).map(q=>{const m=q.rows.reduce((a,r)=>r[1]<a[1]?r:a,q.rows[0]);return `<p class="ppl">🔥 <b>Promo ${dmy(q.d)}</b><span>mulai <b>${rp(m[1])}</b>/orang</span></p>`}).join("");
const E0=s=>String(s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const card=p=>`<article class="card">${promoTag(p)}<div class="top has-img" style="background-image:linear-gradient(180deg,rgba(11,36,71,.1),rgba(11,36,71,.82)),url('${p.foto}');background-position:${p.pos}"><span>${p.type}</span><strong>${p.route}</strong></div><div class="body"><h3>${p.name}</h3><p class="muted">${p.days}</p>${startTag(p)}<div class="price">${minPrice(p)}</div>${promoLines(p,2)}<a class="btn" href="detail?p=${p.slug}">Lihat detail</a></div></article>`;
const pcard=p=>{
  const cap=s=>String(s||"").replace(/\b\p{L}/gu,m=>m.toUpperCase());
  const parts=String(p.route||"").split(/\s+-\s+/).filter(Boolean);
  let chip;
  if(/3/.test(p.type)&&parts.length>=3){const last=parts.slice(2).join(" + "),c=/bangkok|pattaya/i.test(last)?"r":"g";chip=`<span class="rc">${parts.slice(0,2).join(" – ")}</span><span class="rc ${c}">${last}</span>`}
  else chip=`<span class="rc">${parts.join(" – ")}</span>`;
  const pin='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',cal='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',pl='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 3 10.5l6 2.5 2.5 6z"/></svg>',tg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/></svg>';
  return `<article class="card pcard">${promoTag(p)}<div class="pci" style="background-image:linear-gradient(180deg,rgba(11,36,71,0) 45%,rgba(11,36,71,.35)),url('${p.foto}');background-position:${p.pos}"><span class="pct">${p.type}</span><div class="pcr">${chip}</div></div><div class="pcb"><p class="pcrt">${pin}${String(p.route||"").replace(/ - /g," – ")}</p><h3>${p.name}</h3><p class="pcl">${cal}${cap(p.days)}</p><p class="pcl pcs">${pl}${p.start=="jakarta"?"Berangkat hanya dari Jakarta":"Berangkat dari seluruh kota di Indonesia"}</p><div class="pcp">${tg}<div class="price">${minPrice(p)}</div></div>${promoLines(p,2)}<a class="pcbtn" href="detail?p=${p.slug}">Lihat detail <span aria-hidden="true">→</span></a></div></article>`};
const seatFor=(p,d)=>{const it=(window.SEAT&&SEAT.items||[]).find(x=>+x.d==+d);if(!it)return null;const t=String(p.type||"");return it.baris.filter(b=>/^2\s*dan\s*3/i.test(b.jenis)||(/^3/.test(b.jenis)&&/3/.test(t))||(/^2/.test(b.jenis)&&/2/.test(t)&&!/^2\s*dan/i.test(b.jenis)))};
const chip=b=>`<span class="sc ${b.full?"f":"o"}">${E0(b.bus)} ${b.full?"FULL":"sisa "+b.sisa}</span>`;
const seatCell=(p,q)=>{const s=seatFor(p,q.d);return s&&s.length?s.map(chip).join(""):E0(q.seat)};
function schedule(p){
  const hh=p.hh||[],has=d=>hh.some(q=>+q.d==+d),mk=d=>`${MONTH[d.getMonth()]} ${d.getFullYear()}`,g={},DY=["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
  const slot=k=>(g[k]=g[k]||{t:[],r:[]});
  dates(p).filter(x=>!has(x.d)).forEach(x=>slot(mk(x.d)).t.push(x));
  hh.forEach(q=>slot(mk(q.d)).r.push(q));
  const cities=[...new Set(hh.flatMap(q=>q.rows.map(r=>r[0])))];
  const cell=(q,c)=>{const r=q.rows.find(x=>x[0]==c);return r?`<span class="hhp">${r[2]>r[1]?`<s>${rp(r[2])}</s>`:""}<b>${rp(r[1])}</b></span>`:`<span class="hhp na">Tanya admin</span>`};
  const body=Object.entries(g).sort((a,b)=>(a[1].r[0]||a[1].t[0]).d-(b[1].r[0]||b[1].t[0]).d).map(([k,o],i)=>{
   const pr=o.r.filter(q=>q.promo).length+o.t.filter(x=>x.promo).length;
   const tbl=o.r.length?`<div class="hht"><div class="hhr hhh"><span>Tanggal</span><span>Season</span>${cities.map(c=>`<span>${E0(c)}</span>`).join("")}<span>Sisa seat</span><span></span></div>${o.r.map(q=>`<div class="hhr${q.promo?" promo":""}"><span class="hhd"><b>${q.d.getDate()} ${MONTH[q.d.getMonth()].slice(0,3)}</b><small>${DY[q.d.getDay()]}</small>${q.promo?'<em>🔥 Promo</em>':""}</span><span class="hhs">${E0(q.season)}</span>${cities.map(c=>`<span data-k="${E0(c)}">${cell(q,c)}</span>`).join("")}<span class="hhq">${seatCell(p,q)}</span><a class="btn sm" target="_blank" rel="noopener" href="${wa(`Halo Konsorsium Nasional, saya agent. Mohon cek seat dan harga pasti ${p.name} tanggal ${label(q.d)}.`)}">Cek seat</a></div>`).join("")}</div>`:"";
   const tiles=o.t.length?`<div class="dates">${o.t.map(x=>`<a class="date${x.peak?" peak":""}" target="_blank" rel="noopener" href="${wa(`Halo Konsorsium Nasional, saya agent. Mohon cek seat ${p.name} tanggal ${label(x.d)}.`)}">${x.d.getDate()}<small>${DY[x.d.getDay()]}</small></a>`).join("")}</div>`:"";
   return `<details${i<2||pr?" open":""}><summary>${k}${pr?' <span class="dpb">🔥 Promo</span>':""}</summary>${tbl}${tiles}</details>`}).join("");
  const note=hh.length?`<p class="hhn">Harga tiket FIT berubah setiap hari${p.hhUpdate?`, update ${E0(tglPromo(p.hhUpdate))}`:""}. Harga untuk keberangkatan ${cities.map(E0).join(", ")}. Kota lain mengikuti "Harga mulai dari", hubungi admin untuk harga pasti. Harga Land Tour terpisah, hubungi admin. Harga dapat berubah mengikuti sub class.</p>`:"";
  return (body||"<p>Jadwal baru segera diumumkan.</p>")+note;
}
const NAV=[["./","Beranda"],["paket","Paket"],...(PACKAGES.some(isPromo)?[["promo","Promo"]]:[]),["info-product","Info Product"],["dokumentasi","Dokumentasi"],["kontak","Kontak Kami"],["agent","Daftar Agent"]];
const here0=location.pathname.split("/").pop().replace(/\.html$/,""),here=(here0==""||here0=="index")?"./":here0;
$("#head").innerHTML=`<div class="wrap nav"><a class="brand" href="./" aria-label="Konsorsium Nasional, beranda"><img src="logo.png" alt="Konsorsium Nasional" width="120" height="45"></a><nav id="mn">${NAV.filter(n=>n[0]!="agent").map(([h,t])=>`<a href="${h}"${h==here?' class="on"':""}>${t}</a>`).join("")}<a class="mcta" href="agent">Daftar Agent</a></nav><div class="hact"><a class="hwa" href="${wa("Halo Konsorsium Nasional")}" target="_blank" rel="noopener" aria-label="Chat WhatsApp"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.1A8.5 8.5 0 1 1 21 11.5z"/></svg></a><a class="hcta${here=="agent"?" on":""}" href="agent">Daftar Agent</a><button id="mt" aria-label="Menu" aria-expanded="false">☰</button></div></div>`;
const TABI={"promo":"<path d=\"M3 12V4h8l10 10-8 8z\"/><circle cx=\"7.5\" cy=\"8.5\" r=\"1.3\"/>","./": "<path d=\"M3 11.5 12 4l9 7.5\"/><path d=\"M5 10v10h5v-6h4v6h5V10\"/>", "paket": "<rect x=\"3\" y=\"3\" width=\"7.5\" height=\"7.5\" rx=\"1.5\"/><rect x=\"13.5\" y=\"3\" width=\"7.5\" height=\"7.5\" rx=\"1.5\"/><rect x=\"3\" y=\"13.5\" width=\"7.5\" height=\"7.5\" rx=\"1.5\"/><rect x=\"13.5\" y=\"13.5\" width=\"7.5\" height=\"7.5\" rx=\"1.5\"/>", "info-product": "<path d=\"M7 3h8l4 4v14H7z\"/><path d=\"M15 3v4h4M10 12h6M10 16h6\"/>", "dokumentasi": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"15\" rx=\"2\"/><circle cx=\"12\" cy=\"12.5\" r=\"3.5\"/><path d=\"M8 5l1.5-2h5L16 5\"/>", "kontak": "<path d=\"M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z\"/><circle cx=\"12\" cy=\"9.5\" r=\"2.5\"/>", "agent": "<circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5\"/><path d=\"M18 8v6M15 11h6\"/>"},TABL={"./": "Beranda", "paket": "Paket", "info-product": "Info", "dokumentasi": "Dokumentasi", "kontak": "Kontak", "agent": "Agent"};
document.body.insertAdjacentHTML("beforeend",`<nav id="tabbar" aria-label="Menu utama">${NAV.filter(n=>n[0]!="promo").map(([h])=>`<a href="${h}"${h==here?' class="on" aria-current="page"':""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TABI[h]||""}</svg><span>${TABL[h]||h}</span></a>`).join("")}</nav>`);
$("#mt").onclick=e=>{const o=$("#mn").classList.toggle("open");e.target.setAttribute("aria-expanded",o)};
$("#foot").innerHTML=`<div class="wrap fgrid2"><div><img class="flogo" src="logo.png" alt="Konsorsium Nasional" width="150" height="57"><p>${SITE.tagline}</p></div><div><h4>Menu</h4>${NAV.map(([h,t])=>`<a href="${h}">${t}</a>`).join("")}</div><div><h4>Kontak</h4><a href="${wa("Halo Konsorsium Nasional")}">WhatsApp ${SITE.waDisplay}</a><span>${SITE.domain}</span>${(SITE.kantor||[]).map(k=>`<div class="fk"><b>${k.nama}</b><span>${k.alamat.replace(/\n/g,", ")}</span><a href="tel:${k.telp.replace(/[^\d+]/g,"")}">☎ ${k.telp}</a></div>`).join("")}</div></div><div class="wrap copy"><span>Harga dan seat berlaku selama persediaan masih ada.</span><span>&copy; ${new Date().getFullYear()} Konsorsium Nasional</span></div>`;
document.body.insertAdjacentHTML("afterbegin",`<div class="ticker" aria-hidden="true"><div class="mq">${[0,1].map(()=>SITE.ticker.map(t=>`<span>${t}</span>`).join("")).join("")}</div></div>`);
document.querySelectorAll("[data-wa]").forEach(a=>{a.href=wa(a.dataset.wa);a.target="_blank";a.rel="noopener"});

if($("#cards")&&!$("#filter")){const F=PACKAGES.filter(p=>p.unggulan);$("#cards").innerHTML=(F.length?F:PACKAGES).map(card).join("")}
if($("#filter")){
 const dest=destOf;
 const hari=p=>(String(p.days||"").match(/\d+/)||[0])[0]*1;
 const uniq=(arr)=>[...new Set(arr)];
 const T=uniq(PACKAGES.flatMap(dest)),R=uniq(PACKAGES.map(p=>p.route).filter(Boolean)),D=uniq(PACKAGES.map(p=>hari(p)).filter(Boolean)).sort((x,y)=>x-y);
 const fill=(id,vals,fmt)=>{$(id).insertAdjacentHTML("beforeend",vals.map(v=>`<option value="${String(v).replace(/"/g,"&quot;")}">${fmt?fmt(v):v}</option>`).join(""))};
 fill("#f-tujuan",T);fill("#f-rute",R);fill("#f-durasi",D,v=>v+" hari");
 const run=()=>{const t=$("#f-tujuan").value,r=$("#f-rute").value,d=$("#f-durasi").value;
  const L=PACKAGES.filter(p=>(!t||dest(p).includes(t))&&(!r||p.route==r)&&(!d||hari(p)==d));
  $("#cards").innerHTML=L.map(pcard).join("");$("#f-kosong").hidden=L.length>0;
  $("#f-info").textContent=(t||r||d)?`Menampilkan ${L.length} dari ${PACKAGES.length} paket`:"";
  if(window.revealAll)window.revealAll()};
 ["#f-tujuan","#f-rute","#f-durasi"].forEach(s=>$(s).onchange=run);
 $("#f-reset").onclick=()=>{$("#f-tujuan").value=$("#f-rute").value=$("#f-durasi").value="";run()};
 run();
}

if($("#pcards")){
 const L=PACKAGES.filter(isPromo),hari=p=>p.type;
 const chips=p=>{const parts=String(p.route||"").split(/\s+-\s+/).filter(Boolean);if(/3/.test(p.type)&&parts.length>=3){const last=parts.slice(2).join(" + "),c=/bangkok|pattaya/i.test(last)?"r":"g";return `<span class="rc">${parts.slice(0,2).join(" – ")}</span><span class="rc ${c}">${last}</span>`}return `<span class="rc">${parts.join(" – ")}</span>`};
 const per=p=>{if(p.promoPeriode)return p.promoPeriode;if(p.promoSampai)return"Sampai "+tglPromo(p.promoSampai);const d=promoDates(p);return d.length?`${d.length} tanggal berangkat (mulai ${d[0].d.getDate()} ${MONTH[d[0].d.getMonth()]} ${d[0].d.getFullYear()})`:"Terbatas"};
 const prc=p=>{const m=p.price.length?rowMin(p):null;return `<article class="prc"><a class="prci" href="detail?p=${p.slug}" style="background-image:linear-gradient(180deg,rgba(11,36,71,0) 50%,rgba(11,36,71,.4)),url('${p.foto}');background-position:${p.pos}"><span class="prb">${E0(p.promo||(promoDates(p).length?"Promo Tanggal Tertentu":"PROMO"))}</span><span class="pct">${p.type}</span><div class="pcr">${chips(p)}</div></a><div class="prcb"><h3><a href="detail?p=${p.slug}">${p.name}</a></h3><p class="prper"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>Periode Promo: ${E0(per(p))}</p>${promoLines(p,2)}<a class="prk" href="detail?p=${p.slug}"><span>🔥 ${E0(p.promoKet||"Harga Spesial Terbatas!")}</span><i aria-hidden="true">→</i></a></div></article>`};
 const fill=(id,vals)=>$(id).insertAdjacentHTML("beforeend",vals.map(v=>`<option value="${String(v).replace(/"/g,"&quot;")}">${v}</option>`).join(""));
 fill("#pf-tujuan",[...new Set(L.flatMap(destOf))]);fill("#pf-periode",[...new Set(L.map(per))]);
 const run=()=>{const t=$("#pf-tujuan").value,r=$("#pf-periode").value,X=L.filter(p=>(!t||destOf(p).includes(t))&&(!r||per(p)==r));
  $("#pcards").innerHTML=X.map(prc).join("");$("#p-kosong").hidden=L.length>0&&X.length>0;if(window.revealAll)window.revealAll()};
 $("#pf-btn").onclick=run;["#pf-tujuan","#pf-periode"].forEach(s=>$(s).onchange=run);
 if(!L.length){$(".prlist").hidden=true}
 run();
}
if($("#filter")&&window.SEAT&&SEAT.items.length){$("#filter").insertAdjacentHTML("afterend",`<details class="seatbox" open><summary>📢 Update seat terbaru${SEAT.update?` <small>${E0(tglPromo(SEAT.update))}</small>`:""}</summary>${SEAT.judul?`<p class="muted">${E0(SEAT.judul)}</p>`:""}<div class="seatgrid">${SEAT.items.map(x=>`<div class="seati"><b>✈️ ${dmy(x.d)}</b>${x.baris.map(b=>`<span class="sc ${b.full?"f":"o"}">${E0(b.jenis)} ${E0(b.bus)}: ${b.full?"FULL":"sisa "+b.sisa+" seat"}</span>`).join("")}</div>`).join("")}</div><p class="muted">Seat berlaku selama persediaan masih ada. Daftar mulai 1 orang berangkat.</p></details>`)}
if($("#filter")&&PACKAGES.some(isPromo)){$("#filter").insertAdjacentHTML("afterend",`<a class="plink" href="promo">🔥 Ada ${PACKAGES.filter(isPromo).length} paket promo saat ini <span>Lihat promo →</span></a>`)}
if($("#detail")){
  const p=PACKAGES.find(x=>x.slug==new URLSearchParams(location.search).get("p"))||PACKAGES[0];
  document.title=`${p.name} | Konsorsium Nasional`;{const d=`${p.name}, ${p.days}. Rute ${p.route}. Paket tour B2B Konsorsium Nasional lengkap dengan harga, jadwal, dan itinerary.`,u="https://konsorsiumnasional.com/detail?p="+p.slug,set=(s,v)=>{const e=document.querySelector(s);e&&e.setAttribute(e.tagName=="LINK"?"href":"content",v)};set('meta[name="description"]',d);set('link[rel="canonical"]',u);set('meta[property="og:title"]',document.title);set('meta[property="og:description"]',d);set('meta[property="og:url"]',u);set('meta[name="twitter:title"]',document.title);set('meta[name="twitter:description"]',d)}
  $("#detail").innerHTML=`<p class="eyebrow">${p.type} · ${p.days}</p><h1>${p.name}</h1><p>${p.route}. ${p.note}.</p><p>${startTag(p)}</p><img class="pimg" src="${p.foto}" alt="${p.name}" style="object-position:${p.pos}">
  <div class="box">${p.price.length?`<h2>Harga mulai dari (per orang)</h2><table>${p.price.map(x=>`<tr><td>Start ${x[0]}</td><td>${strike(x)} <b>${rp(x[1])}</b></td></tr>`).join("")}</table>${p.promo||p.price.some(x=>hemat(x))?`<p class="promonote">${p.promo?E0(p.promo):"Harga promo, jumlah seat terbatas."}</p>`:""}`:`<h2>Harga mulai dari</h2><p>Hubungi admin untuk harga terbaru.</p>`}
  ${promoDates(p).length?`<div class="ppbox"><h3>🔥 Harga promo tanggal tertentu</h3><p class="muted">Berlaku untuk keberangkatan Jakarta, Surabaya, dan Medan. Tidak berlaku untuk Land Tour. Tiket pesawat FIT, harga berubah setiap hari. Kota lain mengikuti harga mulai dari di atas. Harga pasti hubungi admin.</p>${promoDates(p).map(q=>`<div class="pdr"><b>${dmy(q.d)}</b><div>${q.rows.map(r=>`<span>${cityTxt(r)}</span>`).join("")}</div><a class="btn sm" target="_blank" rel="noopener" href="${wa(`Halo Konsorsium Nasional, saya agent. Mohon harga pasti ${p.name} tanggal ${label(q.d)} (promo).`)}">Cek harga pasti</a></div>`).join("")}</div>`:""}<p><a class="btn gold" target="_blank" rel="noopener" href="${wa(`Halo Konsorsium Nasional, saya agent. Mohon harga net dan komisi ${p.name}.`)}">Minta harga agent</a> <a class="btn" href="${p.pdf||"materi/itinerary-"+p.slug+".pdf"}" download>Download itinerary PDF</a></p></div>
  <h2>Itinerary</h2>${p.it.map((d,i)=>`<details${i?"":" open"}><summary>Hari ${i+1}: ${d[0]} (${d[1]})</summary><p>${d[2]}</p>${d[3]?`<p class="muted">Hotel: ${d[3]}</p>`:""}</details>`).join("")}
  <div class="cols"><div class="box"><h2>Termasuk</h2><ul>${li(p.inc)}</ul></div><div class="box"><h2>Tidak termasuk</h2><ul>${li(p.exc)}</ul></div></div>
  <div class="box"><h2>DP dan biaya</h2><ul>${li(p.costs)}</ul></div>
  <h2>Jadwal keberangkatan</h2><p class="muted">Tanggal merah = high season. Tanggal bertanda 🔥 = promo. Ketuk tanggal atau tombol Cek seat untuk tanya admin.</p>${schedule(p)}
  ${p.terms&&p.terms.length?`<h2>Syarat dan ketentuan</h2><details><summary>Baca selengkapnya</summary><ol>${li(p.terms)}</ol></details>`:""}`;
}
if($("#jadwal")){
  const sel=$("#pick");sel.innerHTML=PACKAGES.map(p=>`<option value="${p.slug}">${p.name}</option>`).join("");
  const draw=()=>$("#jadwal").innerHTML=schedule(PACKAGES.find(p=>p.slug==sel.value));sel.onchange=draw;draw();
}
if($("#materi")){
  const cap=s=>String(s||"").replace(/\b\p{L}/gu,m=>m.toUpperCase()),pin='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',cal='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',doc='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/></svg>',dl='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>';
  $("#materi").innerHTML=PACKAGES.map(p=>`<div class="ipr"><div class="ipimg" style="background-image:url('${p.foto}');background-position:${p.pos}"></div><div class="ipmain"><span class="ipt">${p.type}</span><h3>${p.name}</h3><p>${pin}${String(p.route||"").replace(/ - /g," – ")}</p></div><div class="ipcol">${cal}<div><small>Durasi</small><b>${cap(p.days)}</b></div></div><div class="ipcol ipc2">${doc}<div><b>Itinerary PDF</b><small>Siap diteruskan ke pelanggan</small></div></div><a class="ipdl" download href="${p.pdf||"materi/itinerary-"+p.slug+".pdf"}">${dl}Download</a></div>`).join("");
  $("#flyers").innerHTML=FLYERS.length?FLYERS.map(f=>`<div class="ipr ipf"><div class="ipmain"><span class="ipt">Flyer</span><h3>${f.judul}</h3></div><a class="ipdl" download href="${f.file}">${dl}Download</a></div>`).join(""):`<div class="ipr ipf"><div class="ipmain"><h3>Flyer terbaru</h3><p>Flyer terbaru dikirim lewat WhatsApp.</p></div><a class="ipdl gold" target="_blank" rel="noopener" href="${wa("Halo Konsorsium Nasional, saya agent. Mohon kirim flyer terbaru.")}">Minta flyer</a></div>`;
}
if($("#form"))$("#form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
  const url=wa("Halo Konsorsium Nasional, saya ingin daftar sebagai mitra agent.\n"+[...f].map(([k,v])=>`${k}: ${v||"-"}`).join("\n"));
  if(!window.open(url,"_blank"))location.href=url;};

if($("#slider")){
  const S=$("#slider");
  S.innerHTML=`<div class="track">${GALERI.map((g,i)=>`<figure class="slide" role="group" aria-roledescription="slide" aria-label="${i+1} dari ${GALERI.length}" style="${g.img?`background-image:url('${g.img}')`:`background:linear-gradient(135deg,${g.warna||"#19457d,#0b2447"})`}"><figcaption><strong>${g.judul}</strong>${g.ket?`<span>${g.ket}</span>`:""}</figcaption></figure>`).join("")}</div>
  <button class="nv prev" aria-label="Sebelumnya">‹</button><button class="nv next" aria-label="Berikutnya">›</button>
  <div class="dots">${GALERI.map((_,i)=>`<button aria-label="Slide ${i+1}"></button>`).join("")}</div>`;
  const tr=S.querySelector(".track"),dots=[...S.querySelectorAll(".dots button")];let i=0,t;
  const go=n=>{i=(n+GALERI.length)%GALERI.length;tr.style.transform=`translateX(-${i*100}%)`;dots.forEach((d,k)=>d.classList.toggle("on",k==i))};
  const play=()=>{clearInterval(t);if(!matchMedia("(prefers-reduced-motion:reduce)").matches)t=setInterval(()=>go(i+1),4500)};
  S.querySelector(".prev").onclick=()=>{go(i-1);play()};S.querySelector(".next").onclick=()=>{go(i+1);play()};
  dots.forEach((d,k)=>d.onclick=()=>{go(k);play()});
  S.onmouseenter=()=>clearInterval(t);S.onmouseleave=play;
  let x0=null;S.addEventListener("touchstart",e=>{x0=e.touches[0].clientX;clearInterval(t)},{passive:true});
  S.addEventListener("touchend",e=>{if(x0!==null){const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)go(i+(dx<0?1:-1));x0=null}play()});
  go(0);play();
}

/* animasi: muncul saat discroll + hitung angka */
(()=>{
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  document.querySelectorAll(".card").forEach((c,i)=>{c.classList.add("rv");c.style.setProperty("--d",i*.07+"s")});
  const els=document.querySelectorAll(".rv");
  const count=el=>{const to=+el.dataset.count,from=+(el.dataset.from||0);if(calm){el.textContent=to;return}
    const t0=performance.now(),dur=1400;const f=t=>{const p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,3);el.textContent=Math.round(from+(to-from)*e);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");e.target.querySelectorAll("[data-count]").forEach(count);io.unobserve(e.target)}}),{threshold:.15});
  els.forEach(e=>io.observe(e));
})();

/* kalkulator pesanan */
if($("#c-paket")){
  let cur=PACKAGES[0],list=PACKAGES,pax=1;
  $("#c-kota").insertAdjacentHTML("afterend",'<small id="c-knote" class="muted"></small>');
  const kfill=()=>{const prev=$("#c-kota").value,K=kotaOf(cur);$("#c-kota").innerHTML=K.map(k=>`<option>${k}</option>`).join("");if(K.includes(prev))$("#c-kota").value=prev;
    $("#c-knote").textContent=cur.start=="jakarta"?"Paket ini hanya berangkat dari Jakarta.":(cur.price&&cur.price.length?"Pilihan kota sesuai daftar harga paket ini. Kota lain? Tanyakan ke admin.":"Paket ini bisa berangkat dari seluruh kota di Indonesia.")};
  const TUJ=[...new Set(PACKAGES.flatMap(destOf))];
  $("#c-tujuan").innerHTML=TUJ.map(t=>`<option>${t}</option>`).join("")+'<option value="*">Semua tujuan</option>';
  const draw=()=>{const t=$("#c-tujuan").value;list=t=="*"?PACKAGES:PACKAGES.filter(p=>destOf(p).includes(t));if(!list.length)list=PACKAGES;cur=list[0];kfill();
    $("#c-paket").innerHTML=list.map((p,i)=>`<button type="button" class="opt${i?"":" on"}" data-i="${i}"><b>${p.name}</b><span>${p.days}</span></button>`).join("");
    $("#c-jml").textContent=list.length+" paket";};
  const tgl=()=>{const d=dates(cur).slice(0,40);$("#c-tgl").innerHTML=d.map(x=>`<option value="${label(x.d)}">${label(x.d)}${x.peak?" (high season)":""}</option>`).join("")||"<option>Tanyakan admin</option>"};
  const upd=()=>{
    const kota=$("#c-kota").value,tg=$("#c-tgl").value,single=$("#c-single").checked,note=$("#c-note").value.trim();
    $("#c-pax").textContent=pax;
    const rows=[["Paket",cur.name],["Berangkat dari",kota],["Tanggal",tg],["Peserta",pax+" orang"]];if(single)rows.push(["Kamar","Sendiri (single supplement)"]);
    $("#c-sum").innerHTML=rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    const hit=cur.price.find(x=>splitKota(x[0]).includes(kota));
    $("#c-est").textContent=hit?`${hit[2]>hit[1]?`Harga promo ${rp(hit[1])} (normal ${rp(hit[2])})`:`Harga mulai dari ${rp(hit[1])}`} x ${pax} = ${rp(hit[1]*pax)} (estimasi, belum termasuk tipping dan biaya lain).`:"Harga untuk pilihan ini dikonfirmasi admin.";
    $("#c-send").href=wa(`Halo Konsorsium Nasional, saya agent. Mohon cek seat dan harga:\nPaket: ${cur.name}\nBerangkat dari: ${kota}\nTanggal: ${tg}\nPeserta: ${pax} orang${single?"\nKamar sendiri (single supplement)":""}${note?"\nCatatan: "+note:""}`);
    $("#c-send").target="_blank";$("#c-send").rel="noopener";
  };
  $("#c-paket").onclick=e=>{const b=e.target.closest(".opt");if(!b)return;document.querySelectorAll(".opt").forEach(x=>x.classList.remove("on"));b.classList.add("on");cur=list[+b.dataset.i];kfill();tgl();upd()};
  $("#c-tujuan").onchange=()=>{draw();tgl();upd()};
  $("#c-min").onclick=()=>{pax=Math.max(1,pax-1);upd()};$("#c-plus").onclick=()=>{pax=Math.min(50,pax+1);upd()};
  ["c-kota","c-tgl","c-single","c-note"].forEach(id=>$("#"+id).addEventListener("input",upd));
  draw();tgl();upd();
}
if($("#cta-wa")){$("#cta-wa").href=wa("Halo Konsorsium Nasional, saya ingin bertanya tentang harga agent dan jadwal.");$("#cta-wa").target="_blank";$("#cta-wa").rel="noopener"}

/* teks hero dari pengaturan */
if($("#hstats")&&(SITE.hero.stats||[]).length){const E=s=>String(s==null?"":s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
  $("#hstats").innerHTML=SITE.hero.stats.filter(x=>x.angka||x.label).map(x=>{const n=/^\d+$/.test(String(x.angka).trim());const big=n&&+x.angka>=1000;return `<div><b${n?` data-count="${E(x.angka)}"${big?` data-from="${Math.round(x.angka*.985)}"`:""}`:""}>${E(x.angka)}</b><span>${E(x.label)}</span></div>`}).join("")}
if($("#h-title")&&SITE.hero.heroA){const h=$("#h-title");h.textContent=SITE.hero.heroA+" ";const em=document.createElement("em");em.textContent=SITE.hero.heroB||"";h.append(em);$("#h-sub").textContent=SITE.hero.heroSub||""}

if($("#qform"))$("#qform").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
  const url=wa(`Halo Konsorsium Nasional, saya ${f.get("Nama")||"calon mitra"}.\n${f.get("Pesan")||""}`);
  if(!window.open(url,"_blank"))location.href=url;};
if($("#kwa")){$("#kwa").href=wa("Halo Konsorsium Nasional, saya ingin bertanya.");$("#kwa").target="_blank";$("#kwa").rel="noopener";$("#kno").textContent=SITE.waDisplay;$("#kweb").textContent=SITE.domain}

if($("#kantor")){const E=s=>String(s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
$("#kantor").innerHTML=(SITE.kantor||[]).map(k=>{const q=encodeURIComponent(k.peta||k.alamat);return `<article class="box kt"><span class="tag">${E(k.jenis)}</span><h3>${E(k.nama)}</h3><p>${E(k.alamat).replace(/\n/g,"<br>")}</p><p><a class="tel" href="tel:${E(k.telp).replace(/[^\d+]/g,"")}">☎ ${E(k.telp)}</a></p><div class="mapbox"><iframe loading="lazy" title="Peta ${E(k.nama)}" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${q}&output=embed&z=16"></iframe></div><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Buka di Google Maps</a></article>`}).join("")}

/* tombol melayang: WhatsApp + media sosial */
(()=>{const IC={"siWhatsapp": "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z", "siInstagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "siTiktok": "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z", "siThreads": "M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z", "siFacebook": "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"};
const svg=k=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const S=SITE.sosmed||{};
const list=[["instagram","siInstagram","Instagram"],["tiktok","siTiktok","TikTok"],["threads","siThreads","Threads"],["facebook","siFacebook","Facebook"]].filter(x=>S[x[0]]);
const d=document.createElement("div");d.className="fab";
d.innerHTML=list.map(([k,i,n])=>`<a class="fab-s fab-${k}" href="${S[k]}" target="_blank" rel="noopener" aria-label="${n}" title="${n}">${svg(i)}</a>`).join("")+
`<a class="fab-wa" href="${wa("Halo Konsorsium Nasional, saya ingin bertanya.")}" target="_blank" rel="noopener" aria-label="Chat WhatsApp" title="Chat WhatsApp">${svg("siWhatsapp")}<span>Chat admin</span></a>`;
document.body.appendChild(d);
const fc=document.querySelector("#foot .fgrid2>div:last-child");
if(fc&&list.length){const r=document.createElement("div");r.className="fsoc";r.innerHTML=list.map(([k,i,n])=>`<a href="${S[k]}" target="_blank" rel="noopener" aria-label="${n}" title="${n}">${svg(i)}</a>`).join("");fc.appendChild(r)}
})();

/* halaman dokumentasi */
if($("#dok")){
 const E=s=>String(s==null?"":s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
 const ALL=(window.DOKUM||[]).filter(d=>d.img),LAIN="Lainnya",tr=d=>(d.trip||"").trim()||LAIN;
 const trips=[...new Set(ALL.map(tr))].sort((a,b)=>(a==LAIN)-(b==LAIN)),hasTrip=ALL.some(d=>(d.trip||"").trim());
 let list=ALL,cur=0,open=null,flat=false;
 const bar=document.createElement("div");bar.id="dokbar";$("#dok").before(bar);
 const draw=()=>{
  const g=$("#dok");
  if(!ALL.length){bar.innerHTML="";g.className="dok";g.innerHTML=`<p class="empty">Dokumentasi segera hadir.</p>`;return}
  if(!hasTrip||flat||open){
   list=open?ALL.filter(d=>tr(d)==open):ALL;
   bar.innerHTML=hasTrip?`<div class="dcrumb"><button type="button" data-t="">&larr; Semua folder trip</button>${open?`<b>${E(open)}</b><span>${list.length} foto</span>`:`<b>Semua foto</b><span>${list.length} foto</span>`}</div><div class="dchips">${trips.map(t=>`<button type="button" class="${open==t?"on":""}" data-t="${E(t)}">${E(t)}</button>`).join("")}</div>`:"";
   g.className="dok";
   g.innerHTML=list.map((d,i)=>`<button type="button" class="dk" data-i="${i}" aria-label="Perbesar foto ${E(d.judul)}"><img src="${E(d.img)}" alt="${E(d.judul)}" loading="lazy"><span><b>${E(d.judul)}</b>${d.ket?`<small>${E(d.ket)}</small>`:""}</span></button>`).join("");
  }else{
   bar.innerHTML=`<div class="dchips"><button type="button" class="on" data-t="">Semua</button>${trips.map(t=>`<button type="button" data-t="${E(t)}">${E(t)}</button>`).join("")}</div><p class="dhint">Pilih album untuk melihat fotonya. <button type="button" class="dall" data-all="1">Lihat semua foto</button></p>`;
   g.className="dfolders";
   g.innerHTML=trips.map(t=>{const f=ALL.filter(d=>tr(d)==t);return `<article class="alb" data-t="${E(t)}"><div class="albi"><img src="${E(f[0].img)}" alt="" loading="lazy"></div><div class="albb"><h3>${E(t)}</h3><p><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8 5l1.5-2h5L16 5"/></svg>${f.length} Foto</p><button type="button" class="albbtn">Lihat Album <span aria-hidden="true">→</span></button></div></article>`}).join("");
  }
 };
 draw();
 {const c=$("#dkcol");if(c){const fx3=(SITE.dokhero||[]).filter(Boolean),im=fx3.length?fx3.slice(0,3):[...new Set(ALL.map(d=>d.img))].slice(0,3);while(im.length&&im.length<3)im.push(im[im.length%im.length]);c.innerHTML=im.map((u,i)=>`<img src="${E(u)}" alt="" style="--r:${[-5,3,-3][i]}deg;--y:${[8,-6,10][i]}px">`).join("")}}
 bar.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.all){flat=true;open=null}else{flat=false;open=b.dataset.t||null}draw();window.scrollTo({top:Math.max(0,bar.getBoundingClientRect().top+scrollY-110),behavior:"smooth"})};
 const lb=document.createElement("div");lb.className="lb";lb.hidden=true;
 lb.innerHTML=`<button class="lb-x" aria-label="Tutup">×</button><button class="lb-p" aria-label="Sebelumnya">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-n" aria-label="Berikutnya">›</button>`;
 document.body.appendChild(lb);
 const show=i=>{cur=(i+list.length)%list.length;const d=list[cur];lb.querySelector("img").src=d.img;lb.querySelector("img").alt=d.judul||"";lb.querySelector("figcaption").textContent=[d.judul,d.ket].filter(Boolean).join(" · ");lb.hidden=false;document.body.style.overflow="hidden"};
 const close=()=>{lb.hidden=true;document.body.style.overflow=""};
 $("#dok").onclick=e=>{const f=e.target.closest(".alb");if(f){open=f.dataset.t;draw();window.scrollTo({top:Math.max(0,bar.getBoundingClientRect().top+scrollY-110),behavior:"smooth"});return}const b=e.target.closest(".dk");if(b)show(+b.dataset.i)};
 lb.querySelector(".lb-x").onclick=close;lb.querySelector(".lb-p").onclick=()=>show(cur-1);lb.querySelector(".lb-n").onclick=()=>show(cur+1);
 lb.onclick=e=>{if(e.target===lb)close()};
 addEventListener("keydown",e=>{if(lb.hidden)return;if(e.key=="Escape")close();if(e.key=="ArrowLeft")show(cur-1);if(e.key=="ArrowRight")show(cur+1)});
}

function destOf(p){const t=String(p.type||"").trim();return t?[t]:[]}

if($("#kform")){const E=s=>String(s==null?"":s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
 const ik=(d)=>`<span class="kib"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg></span>`;
 const K=SITE.kantor||[],rows=[];
 K.forEach(k=>rows.push([ik('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>').replace('class="kib"','class="kib r"'),E(k.jenis||"Alamat Kantor"),`<b>${E(k.nama)}</b><br>${E(k.alamat).replace(/\n/g,"<br>")}`]));
 const tels=K.filter(k=>k.telp);if(tels.length)rows.push([ik('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>').replace('class="kib"','class="kib y"'),"Telepon",tels.map(k=>`<a href="tel:${E(k.telp).replace(/[^\d+]/g,"")}">${E(k.telp)}</a>${tels.length>1?` <small>(${E(k.jenis||k.nama)})</small>`:""}`).join("<br>")]);
 rows.push([ik('<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.1A8.5 8.5 0 1 1 21 11.5z"/>').replace('class="kib"','class="kib g"'),"WhatsApp (Fast Response)",`<a href="${wa("Halo Konsorsium Nasional")}" target="_blank" rel="noopener">${E(SITE.waDisplay)}</a>`]);
 if(SITE.email)rows.push([ik('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>').replace('class="kib"','class="kib b"'),"Email",`<a href="mailto:${E(SITE.email)}">${E(SITE.email)}</a>`]);
 rows.push([ik('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>').replace('class="kib"','class="kib p"'),"Website",`<a href="https://${E(SITE.domain).replace(/^https?:\/\//,"")}" target="_blank" rel="noopener">${E(SITE.domain)}</a>`]);
 $("#k-info").innerHTML=rows.map(r=>`<li>${r[0]}<div><strong>${r[1]}</strong><span>${r[2]}</span></div></li>`).join("");
 $("#k-wa").href=wa("Halo Konsorsium Nasional, saya ingin bertanya.");
 $("#kform").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),g=n=>(f.get(n)||"").toString().trim();
  const m=`Halo Konsorsium Nasional, saya ingin menghubungi.\nNama: ${g("Nama")}\nNo. WhatsApp: ${g("WhatsApp")}${g("Email")?"\nEmail: "+g("Email"):""}\nKeperluan: ${g("Keperluan")}\nPesan: ${g("Pesan")}`;
  track("kontak_submit",{keperluan:g("Keperluan")});window.open(wa(m),"_blank","noopener")};
 const mp=k=>{const q=encodeURIComponent(k.peta||k.alamat);return `<iframe loading="lazy" title="Peta ${E(k.nama)}" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${q}&output=embed&z=16"></iframe><a class="kopen" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Buka di Google Maps</a>`};
 const tabs=$("#k-tabs"),show=i=>{$("#k-map").innerHTML=K[i]?mp(K[i]):"";[...tabs.children].forEach((b,j)=>b.classList.toggle("on",j==i))};
 tabs.innerHTML=K.map((k,i)=>`<button type="button" data-i="${i}">${E(k.jenis||k.nama)}</button>`).join("");
 tabs.onclick=e=>{const b=e.target.closest("button");if(b)show(+b.dataset.i)};show(0);if(K.length<2)tabs.hidden=true;
 const J=(SITE.jam&&SITE.jam.length?SITE.jam:[{hari:"Senin - Jumat",jam:"09.00 - 17.00 WIB"},{hari:"Sabtu",jam:"09.00 - 15.00 WIB"},{hari:"Minggu & Hari Libur",jam:"Tutup"}]);
 $("#k-jam").innerHTML=J.filter(x=>x.hari).map(x=>`<tr><td>${E(x.hari)}</td><td>${E(x.jam)}</td></tr>`).join("");
}

(()=>{const s=document.createElement("script");s.src="fx.js";document.body.appendChild(s)})();
