/* Memuat content.json (diedit lewat admin.html), lalu menjalankan app.js */
window.addEventListener("error",e=>{const d=document.createElement("div");d.style.cssText="position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#b3261e;color:#fff;font:13px sans-serif;padding:10px 14px";d.textContent="Kesalahan: "+(e.message||"gagal memuat")+" ("+String(e.filename||e.target&&(e.target.src||e.target.href)||"").split("/").pop()+":"+(e.lineno||"?")+")";document.body.appendChild(d)},true);
if(!matchMedia("(prefers-reduced-motion:reduce)").matches)document.documentElement.classList.add("fxp");
(async()=>{
  let C;
  try{const r=await fetch("content.json?v="+Date.now());if(!r.ok)throw 0;C=await r.json()}
  catch(e){document.body.innerHTML="<p style='padding:30px;font-family:sans-serif'>Konten gagal dimuat. Buka lewat alamat website, bukan langsung dari file.</p>";return}
  window.SITE={name:"Konsorsium Nasional",wa:C.site.wa,waDisplay:C.site.waDisplay,domain:C.site.domain,tagline:C.site.tagline,ticker:C.site.ticker||[],kota:C.site.kota||[],kantor:C.site.kantor||[],sosmed:C.site.sosmed||{},email:C.site.email||"",jam:C.site.jam||[],hero:C.home||{}};
  window.PACKAGES=(C.packages||[]).filter(p=>p.aktif!==false).map(p=>({...p,
    price:(p.price||[]).map(x=>[x.kota,+x.harga||0,+x.coret||0]),
    sched:Object.fromEntries((p.jadwal||[]).filter(j=>j.bulan&&(j.tgl||"").trim()).map(j=>[j.bulan,j.tgl.trim()])),
    it:(p.it||[]).map(d=>[d.judul,d.makan,d.isi,d.hotel||""]),
    inc:p.inc||[],exc:p.exc||[],costs:p.costs||[],terms:p.terms||[]}));
  window.GALERI=C.galeri||[];window.DOKUM=C.dokumentasi||[];window.FLYERS=C.flyers||[];window.TERMS=C.terms||[];
  const s=document.createElement("script");s.src="app.js";document.body.appendChild(s);
})();
