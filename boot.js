/* Memuat content.json (diedit lewat admin.html), lalu menjalankan app.js */
window.addEventListener("error",e=>{const d=document.createElement("div");d.style.cssText="position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#b3261e;color:#fff;font:13px sans-serif;padding:10px 14px";d.textContent="Kesalahan: "+(e.message||"gagal memuat")+" ("+String(e.filename||e.target&&(e.target.src||e.target.href)||"").split("/").pop()+":"+(e.lineno||"?")+")";document.body.appendChild(d)},true);
if(!matchMedia("(prefers-reduced-motion:reduce)").matches)document.documentElement.classList.add("fxp");
(async()=>{
  let C;
  try{const r=await fetch("content.json?v="+Date.now());if(!r.ok)throw 0;C=await r.json()}
  catch(e){document.body.innerHTML="<p style='padding:30px;font-family:sans-serif'>Konten gagal dimuat. Buka lewat alamat website, bukan langsung dari file.</p>";return}
  {const ST=C.site||{};window.dataLayer=window.dataLayer||[];
   window.track=(ev,p)=>{dataLayer.push({event:ev,...(p||{})});if(window.gtag)gtag("event",ev,p||{})};
   const gtm=String(ST.gtm||"").trim(),ga=String(ST.ga4||"").trim();
   if(/^GTM-[A-Z0-9]+$/.test(gtm)){dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtm.js?id="+gtm;document.head.appendChild(s);
    document.body.insertAdjacentHTML("afterbegin",`<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtm}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`)}
   else if(/^G-[A-Z0-9]+$/.test(ga)){window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",ga);const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+ga;document.head.appendChild(s)}
   document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest('a[href*="wa.me"],a[href*="api.whatsapp.com"]');if(a)track("wa_click",{link_url:a.href,halaman:location.pathname})},true)}
  window.SITE={name:"Konsorsium Nasional",wa:C.site.wa,waDisplay:C.site.waDisplay,domain:C.site.domain,tagline:C.site.tagline,ticker:C.site.ticker||[],kota:C.site.kota||[],kantor:C.site.kantor||[],sosmed:C.site.sosmed||{},email:C.site.email||"",jam:C.site.jam||[],dokhero:C.site.dokhero||[],hero:C.home||{}};
  const _t0=new Date();_t0.setHours(0,0,0,0);
  const _exp=p=>{const m=String(p.promoSampai||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return !!m&&new Date(+m[1],+m[2]-1,+m[3])<_t0};
  window.SEAT=(()=>{const s=C.seat;if(!s||!s.items)return{items:[],judul:"",update:""};return{judul:s.judul||"",update:s.update||"",items:s.items.map(x=>{const m=String(x.tgl).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?{d:new Date(+m[1],+m[2]-1,+m[3]),baris:x.baris||[]}:null}).filter(x=>x&&x.d>=_t0&&x.baris.length).sort((a,c)=>a.d-c.d)}})();
  window.PACKAGES=(C.packages||[]).filter(p=>p.aktif!==false).map(p=>({...p,hhUpdate:p.hargaUpdate||"",promo:_exp(p)?"":(p.promo||""),
    price:(p.price||[]).map(x=>[x.kota,+x.harga||0,_exp(p)?0:(+x.coret||0)]),
    hh:(p.hargaHarian||[]).map(x=>{const m=String(x.tgl||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?{d:new Date(+m[1],+m[2]-1,+m[3]),season:x.season||"",seat:x.seat||"",promo:!!x.promo,rows:(x.harga||[]).filter(r=>r.kota&&+r.harga>0&&!/land\s*tour/i.test(r.kota)).map(r=>[r.kota,+r.harga||0,+r.coret||0])}:null}).filter(x=>x&&x.rows.length&&x.d>=_t0).sort((a,c)=>a.d-c.d),
    sched:Object.fromEntries((p.jadwal||[]).filter(j=>j.bulan&&(j.tgl||"").trim()).map(j=>[j.bulan,j.tgl.trim()])),
    it:(p.it||[]).map(d=>[d.judul,d.makan,d.isi,d.hotel||""]),
    inc:p.inc||[],exc:p.exc||[],costs:p.costs||[],terms:p.terms||[]}));
  window.GALERI=C.galeri||[];window.DOKUM=C.dokumentasi||[];window.FLYERS=C.flyers||[];window.TERMS=C.terms||[];
  const s=document.createElement("script");s.src="app.js";document.body.appendChild(s);
})();
