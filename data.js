document.documentElement.classList.add('js');
const $=s=>document.querySelector(s);
const wa=m=>`https://wa.me/${SITE.wa}?text=${encodeURIComponent(m)}`;
const rp=n=>"Rp "+n.toLocaleString("id-ID");
const li=a=>a.map(x=>`<li>${x}</li>`).join("");
const MONTH=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const today=new Date();today.setHours(0,0,0,0);
const dates=p=>Object.entries(p.sched).flatMap(([ym,s])=>s.split(" ").map(t=>{const[y,m]=ym.split("-").map(Number);return{d:new Date(y,m-1,parseInt(t)),peak:t.endsWith("*")}})).filter(x=>x.d>=today).sort((a,b)=>a.d-b.d);
const label=d=>`${d.getDate()} ${MONTH[d.getMonth()]} ${d.getFullYear()}`;
const minPrice=p=>p.price.length?`<small>Harga publish mulai</small><b>${rp(Math.min(...p.price.map(x=>x[1])))}</b><small>/orang</small>`:`<small>Harga publish</small><b>Hubungi admin</b>`;
const card=p=>`<article class="card"><div class="top ${p.type[0]=="3"?"three":""}${p.img?" has-img":""}"${p.img?` style="background-image:linear-gradient(180deg,rgba(11,36,71,.15),rgba(11,36,71,.8)),url('${p.img}')"`:""}><span>${p.type}</span><strong>${p.route}</strong></div><div class="body"><h3>${p.name}</h3><p class="muted">${p.days}</p><div class="price">${minPrice(p)}</div><a class="btn" href="detail.html?p=${p.slug}">Lihat detail</a></div></article>`;
function schedule(p){
  const g={};dates(p).forEach(x=>{const k=`${MONTH[x.d.getMonth()]} ${x.d.getFullYear()}`;(g[k]=g[k]||[]).push(x)});
  return Object.entries(g).map(([k,a],i)=>`<details${i<2?" open":""}><summary>${k}</summary><div class="dates">${a.map(x=>`<a class="date${x.peak?" peak":""}" target="_blank" rel="noopener" href="${wa(`Halo Konsorsium Nasional, saya agent. Mohon cek seat ${p.name} tanggal ${label(x.d)}.`)}">${x.d.getDate()}<small>${["Min","Sen","Sel","Rab","Kam","Jum","Sab"][x.d.getDay()]}</small></a>`).join("")}</div></details>`).join("")||"<p>Jadwal baru segera diumumkan.</p>";
}
const NAV=[["index.html","Beranda"],["paket.html","Paket"],["jadwal.html","Jadwal"],["materi.html","Materi Jualan"],["agent.html","Daftar Agent"]];
const here=location.pathname.split("/").pop()||"index.html";
$("#head").innerHTML=`<div class="wrap nav"><a class="brand" href="index.html" aria-label="Konsorsium Nasional, beranda"><img src="logo.png" alt="Konsorsium Nasional" width="120" height="45"></a><button id="mt" aria-label="Menu" aria-expanded="false">☰</button><nav id="mn">${NAV.map(([h,t])=>`<a href="${h}"${h==here?' class="on"':""}>${t}</a>`).join("")}</nav></div>`;
$("#mt").onclick=e=>{const o=$("#mn").classList.toggle("open");e.target.setAttribute("aria-expanded",o)};
$("#foot").innerHTML=`<div class="wrap"><p><strong>Konsorsium Nasional</strong><br>Tour operator 2 &amp; 3 Negara Asia untuk travel agent se-Indonesia, sejak 2017.</p><p>WhatsApp <a href="${wa("Halo Konsorsium Nasional")}">${SITE.waDisplay}</a><br>${SITE.domain}</p><p class="muted">Harga dan seat berlaku selama persediaan masih ada.</p></div>`;
document.querySelectorAll("[data-wa]").forEach(a=>{a.href=wa(a.dataset.wa);a.target="_blank";a.rel="noopener"});

if($("#cards"))$("#cards").innerHTML=PACKAGES.map(card).join("");
if($("#detail")){
  const p=PACKAGES.find(x=>x.slug==new URLSearchParams(location.search).get("p"))||PACKAGES[0];
  document.title=`${p.name} | Konsorsium Nasional`;
  $("#detail").innerHTML=`<p class="eyebrow">${p.type} · ${p.days}</p><h1>${p.name}</h1><p>${p.route}. ${p.note}.</p>${p.img?`<img class="pimg" src="${p.img}" alt="${p.name}">`:""}
  <div class="box">${p.price.length?`<h2>Harga publish per orang</h2><table>${p.price.map(([k,v])=>`<tr><td>Start ${k}</td><td><b>${rp(v)}</b></td></tr>`).join("")}</table>`:`<h2>Harga publish</h2><p>Hubungi admin untuk harga terbaru.</p>`}
  <p><a class="btn gold" target="_blank" rel="noopener" href="${wa(`Halo Konsorsium Nasional, saya agent. Mohon harga net dan komisi ${p.name}.`)}">Minta harga agent</a> <a class="btn" href="materi/itinerary-${p.slug}.pdf" download>Download itinerary PDF</a></p></div>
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
  $("#materi").innerHTML=PACKAGES.map(p=>`<div class="row"><div><strong>${p.name}</strong><br><span class="muted">Itinerary PDF tanpa harga, siap diteruskan ke pelanggan</span></div><a class="btn" download href="materi/itinerary-${p.slug}.pdf">Download</a></div>`).join("");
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
