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
const dates=p=>Object.entries(p.sched).flatMap(([ym,s])=>s.split(" ").map(t=>{const[y,m]=ym.split("-").map(Number);return{d:new Date(y,m-1,parseInt(t)),peak:t.endsWith("*")}})).filter(x=>x.d>=today).sort((a,b)=>a.d-b.d);
const label=d=>`${d.getDate()} ${MONTH[d.getMonth()]} ${d.getFullYear()}`;
const minPrice=p=>p.price.length?`<small>Harga mulai dari</small><b>${rp(Math.min(...p.price.map(x=>x[1])))}</b><small>/orang</small>`:`<small>Harga mulai dari</small><b>Hubungi admin</b>`;
const card=p=>`<article class="card"><div class="top has-img" style="background-image:linear-gradient(180deg,rgba(11,36,71,.1),rgba(11,36,71,.82)),url('${p.foto}');background-position:${p.pos}"><span>${p.type}</span><strong>${p.route}</strong></div><div class="body"><h3>${p.name}</h3><p class="muted">${p.days}</p><div class="price">${minPrice(p)}</div><a class="btn" href="detail?p=${p.slug}">Lihat detail</a></div></article>`;
function schedule(p){
  const g={};dates(p).forEach(x=>{const k=`${MONTH[x.d.getMonth()]} ${x.d.getFullYear()}`;(g[k]=g[k]||[]).push(x)});
  return Object.entries(g).map(([k,a],i)=>`<details${i<2?" open":""}><summary>${k}</summary><div class="dates">${a.map(x=>`<a class="date${x.peak?" peak":""}" target="_blank" rel="noopener" href="${wa(`Halo Konsorsium Nasional, saya agent. Mohon cek seat ${p.name} tanggal ${label(x.d)}.`)}">${x.d.getDate()}<small>${["Min","Sen","Sel","Rab","Kam","Jum","Sab"][x.d.getDay()]}</small></a>`).join("")}</div></details>`).join("")||"<p>Jadwal baru segera diumumkan.</p>";
}
const NAV=[["./","Beranda"],["paket","Paket"],["kontak","Kontak Kami"],["materi","Materi Jualan"],["agent","Daftar Agent"]];
const here0=location.pathname.split("/").pop().replace(/\.html$/,""),here=(here0==""||here0=="index")?"./":here0;
$("#head").innerHTML=`<div class="wrap nav"><a class="brand" href="./" aria-label="Konsorsium Nasional, beranda"><img src="logo.png" alt="Konsorsium Nasional" width="120" height="45"></a><button id="mt" aria-label="Menu" aria-expanded="false">☰</button><nav id="mn">${NAV.map(([h,t])=>`<a href="${h}"${h==here?' class="on"':""}>${t}</a>`).join("")}</nav></div>`;
$("#mt").onclick=e=>{const o=$("#mn").classList.toggle("open");e.target.setAttribute("aria-expanded",o)};
$("#foot").innerHTML=`<div class="wrap fgrid2"><div><img class="flogo" src="logo.png" alt="Konsorsium Nasional" width="150" height="57"><p>${SITE.tagline}</p></div><div><h4>Paket</h4>${PACKAGES.map(p=>`<a href="detail?p=${p.slug}">${p.name}</a>`).join("")}</div><div><h4>Menu</h4>${NAV.map(([h,t])=>`<a href="${h}">${t}</a>`).join("")}</div><div><h4>Kontak</h4><a href="${wa("Halo Konsorsium Nasional")}">WhatsApp ${SITE.waDisplay}</a><span>${SITE.domain}</span>${(SITE.kantor||[]).map(k=>`<div class="fk"><b>${k.nama}</b><span>${k.alamat.replace(/\n/g,", ")}</span><a href="tel:${k.telp.replace(/[^\d+]/g,"")}">☎ ${k.telp}</a></div>`).join("")}</div></div><div class="wrap copy"><span>Harga dan seat berlaku selama persediaan masih ada.</span><span>&copy; ${new Date().getFullYear()} Konsorsium Nasional</span></div>`;
document.body.insertAdjacentHTML("afterbegin",`<div class="ticker" aria-hidden="true"><div class="mq">${[0,1].map(()=>SITE.ticker.map(t=>`<span>${t}</span>`).join("")).join("")}</div></div>`);
document.querySelectorAll("[data-wa]").forEach(a=>{a.href=wa(a.dataset.wa);a.target="_blank";a.rel="noopener"});

if($("#cards"))$("#cards").innerHTML=PACKAGES.map(card).join("");
if($("#detail")){
  const p=PACKAGES.find(x=>x.slug==new URLSearchParams(location.search).get("p"))||PACKAGES[0];
  document.title=`${p.name} | Konsorsium Nasional`;
  $("#detail").innerHTML=`<p class="eyebrow">${p.type} · ${p.days}</p><h1>${p.name}</h1><p>${p.route}. ${p.note}.</p><img class="pimg" src="${p.foto}" alt="${p.name}" style="object-position:${p.pos}">
  <div class="box">${p.price.length?`<h2>Harga mulai dari (per orang)</h2><table>${p.price.map(([k,v])=>`<tr><td>Start ${k}</td><td><b>${rp(v)}</b></td></tr>`).join("")}</table>`:`<h2>Harga mulai dari</h2><p>Hubungi admin untuk harga terbaru.</p>`}
  <p><a class="btn gold" target="_blank" rel="noopener" href="${wa(`Halo Konsorsium Nasional, saya agent. Mohon harga net dan komisi ${p.name}.`)}">Minta harga agent</a> <a class="btn" href="${p.pdf||"materi/itinerary-"+p.slug+".pdf"}" download>Download itinerary PDF</a></p></div>
  <h2>Itinerary</h2>${p.it.map((d,i)=>`<details${i?"":" open"}><summary>Hari ${i+1}: ${d[0]} (${d[1]})</summary><p>${d[2]}</p>${d[3]?`<p class="muted">Hotel: ${d[3]}</p>`:""}</details>`).join("")}
  <div class="cols"><div class="box"><h2>Termasuk</h2><ul>${li(p.inc)}</ul></div><div class="box"><h2>Tidak termasuk</h2><ul>${li(p.exc)}</ul></div></div>
  <div class="box"><h2>DP dan biaya</h2><ul>${li(p.costs)}</ul></div>
  <h2>Jadwal keberangkatan</h2><p class="muted">Tanggal merah = high season. Ketuk tanggal untuk cek seat.</p>${schedule(p)}
  <h2>Syarat dan ketentuan</h2><details><summary>Baca selengkapnya</summary><ol>${li(TERMS)}</ol></details>`;
}
if($("#jadwal")){
  const sel=$("#pick");sel.innerHTML=PACKAGES.map(p=>`<option value="${p.slug}">${p.name}</option>`).join("");
  const draw=()=>$("#jadwal").innerHTML=schedule(PACKAGES.find(p=>p.slug==sel.value));sel.onchange=draw;draw();
}
if($("#materi")){
  $("#materi").innerHTML=PACKAGES.map(p=>`<div class="row"><div><strong>${p.name}</strong><br><span class="muted">Itinerary PDF tanpa harga, siap diteruskan ke pelanggan</span></div><a class="btn" download href="${p.pdf||"materi/itinerary-"+p.slug+".pdf"}">Download</a></div>`).join("");
  $("#flyers").innerHTML=FLYERS.length?FLYERS.map(f=>`<div class="row"><strong>${f.judul}</strong><a class="btn" download href="${f.file}">Download</a></div>`).join(""):`<p>Flyer terbaru dikirim lewat WhatsApp.</p><a class="btn gold" target="_blank" rel="noopener" href="${wa("Halo Konsorsium Nasional, saya agent. Mohon kirim flyer terbaru.")}">Minta flyer</a>`;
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
  let cur=PACKAGES[0],pax=1;
  const KOTA=SITE.kota;
  $("#c-kota").innerHTML=KOTA.map(k=>`<option>${k}</option>`).join("");
  $("#c-paket").innerHTML=PACKAGES.map((p,i)=>`<button type="button" class="opt${i?"":" on"}" data-i="${i}"><b>${p.name}</b><span>${p.days}</span></button>`).join("");
  const tgl=()=>{const d=dates(cur).slice(0,40);$("#c-tgl").innerHTML=d.map(x=>`<option value="${label(x.d)}">${label(x.d)}${x.peak?" (high season)":""}</option>`).join("")||"<option>Tanyakan admin</option>"};
  const upd=()=>{
    const kota=$("#c-kota").value,tg=$("#c-tgl").value,single=$("#c-single").checked,note=$("#c-note").value.trim();
    $("#c-pax").textContent=pax;
    const rows=[["Paket",cur.name],["Berangkat dari",kota],["Tanggal",tg],["Peserta",pax+" orang"]];if(single)rows.push(["Kamar","Sendiri (single supplement)"]);
    $("#c-sum").innerHTML=rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    const hit=cur.price.find(x=>x[0]==kota);
    $("#c-est").textContent=hit?`Harga mulai dari ${rp(hit[1])} x ${pax} = ${rp(hit[1]*pax)} (estimasi, belum termasuk tipping dan biaya lain).`:"Harga untuk pilihan ini dikonfirmasi admin.";
    $("#c-send").href=wa(`Halo Konsorsium Nasional, saya agent. Mohon cek seat dan harga:\nPaket: ${cur.name}\nBerangkat dari: ${kota}\nTanggal: ${tg}\nPeserta: ${pax} orang${single?"\nKamar sendiri (single supplement)":""}${note?"\nCatatan: "+note:""}`);
    $("#c-send").target="_blank";$("#c-send").rel="noopener";
  };
  document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{document.querySelectorAll(".opt").forEach(x=>x.classList.remove("on"));b.classList.add("on");cur=PACKAGES[+b.dataset.i];tgl();upd()});
  $("#c-min").onclick=()=>{pax=Math.max(1,pax-1);upd()};$("#c-plus").onclick=()=>{pax=Math.min(50,pax+1);upd()};
  ["c-kota","c-tgl","c-single","c-note"].forEach(id=>$("#"+id).addEventListener("input",upd));
  tgl();upd();
}
if($("#cta-wa")){$("#cta-wa").href=wa("Halo Konsorsium Nasional, saya ingin bertanya tentang harga agent dan jadwal.");$("#cta-wa").target="_blank";$("#cta-wa").rel="noopener"}

/* teks hero dari pengaturan */
if($("#h-title")&&SITE.hero.heroA){const h=$("#h-title");h.textContent=SITE.hero.heroA+" ";const em=document.createElement("em");em.textContent=SITE.hero.heroB||"";h.append(em);$("#h-sub").textContent=SITE.hero.heroSub||""}

if($("#qform"))$("#qform").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
  const url=wa(`Halo Konsorsium Nasional, saya ${f.get("Nama")||"calon mitra"}.\n${f.get("Pesan")||""}`);
  if(!window.open(url,"_blank"))location.href=url;};
if($("#kwa")){$("#kwa").href=wa("Halo Konsorsium Nasional, saya ingin bertanya.");$("#kwa").target="_blank";$("#kwa").rel="noopener";$("#kno").textContent=SITE.waDisplay;$("#kweb").textContent=SITE.domain}

if($("#kantor")){const E=s=>String(s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
$("#kantor").innerHTML=(SITE.kantor||[]).map(k=>{const q=encodeURIComponent(k.peta||k.alamat);return `<article class="box kt"><span class="tag">${E(k.jenis)}</span><h3>${E(k.nama)}</h3><p>${E(k.alamat).replace(/\n/g,"<br>")}</p><p><a class="tel" href="tel:${E(k.telp).replace(/[^\d+]/g,"")}">☎ ${E(k.telp)}</a></p><div class="mapbox"><iframe loading="lazy" title="Peta ${E(k.nama)}" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${q}&output=embed&z=16"></iframe></div><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${q}">Buka di Google Maps</a></article>`}).join("")}
