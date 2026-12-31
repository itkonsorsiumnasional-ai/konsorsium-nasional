/* Panel admin: membaca dan menulis content.json di repositori GitHub lewat GitHub API */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let S={repo:"",branch:"main",token:""},C=null,sha=null,dirty=false,view="home",pi=null;
const PREV={};
const VIEWS=[["home","Ringkasan"],["paket","Paket"],["galeri","Galeri slide"],["dok","Dokumentasi"],["materi","Info product (materi)"],["json","Kode JSON"],["set","Pengaturan"]];
const TITLES={home:"Ringkasan",paket:"Paket",galeri:"Galeri slide",dok:"Dokumentasi",materi:"Info product (materi)",json:"Kode JSON",set:"Pengaturan"};

/* ---------- util ---------- */
const enc=s=>{const b=new TextEncoder().encode(s);let r="";for(let i=0;i<b.length;i+=8192)r+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(r)};
const dec=b=>new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g,"")),c=>c.charCodeAt(0)));
const slug=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"file";
const rp=n=>"Rp "+(+n||0).toLocaleString("id-ID");
const mv=(a,i,d)=>{const j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]]};
function toast(m,bad){const t=$("#toast");t.textContent=m;t.className="toast show"+(bad?" bad":"");clearTimeout(toast.t);toast.t=setTimeout(()=>t.className="toast",bad?6000:3500)}
function mark(){if(!dirty){dirty=true;$("#dirty").hidden=false}}
const get=p=>p.split(".").reduce((o,k)=>o?.[k],C);
const set=(p,v)=>{const k=p.split(".");const l=k.pop();k.reduce((o,x)=>o[x],C)[l]=v;mark()};
const lines=a=>(a||[]).join("\n");

/* ---------- GitHub API ---------- */
async function api(path,opt={}){
  const url=`https://api.github.com/repos/${S.repo}/contents/${path}`+(opt.method?"":`?ref=${encodeURIComponent(S.branch)}`);
  const r=await fetch(url,{...opt,headers:{Authorization:"Bearer "+S.token,Accept:"application/vnd.github+json","Content-Type":"application/json"}});
  if(!r.ok){const e=new Error("HTTP "+r.status);e.status=r.status;throw e}
  return r.json();
}
const fileB64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(",")[1]);r.onerror=no;r.readAsDataURL(f)});
async function shrink(file,max=1600){
  const bmp=await createImageBitmap(file);const k=Math.min(1,max/bmp.width);
  const c=document.createElement("canvas");c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
  c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
  return new Promise(ok=>c.toBlob(ok,"image/jpeg",.82));
}
async function upload(file,folder){
  let name,data,prev;
  if(/^image\/(png|jpe?g|webp)$/.test(file.type)){
    const blob=await shrink(file);data=await fileB64(blob);prev=URL.createObjectURL(blob);
    name=slug(file.name.replace(/\.[^.]+$/,""))+"-"+Date.now().toString(36)+".jpg";
  }else{
    data=await fileB64(file);const ext=(file.name.match(/\.[^.]+$/)||[""])[0].toLowerCase();
    name=slug(file.name.replace(/\.[^.]+$/,""))+"-"+Date.now().toString(36)+ext;
  }
  const path=folder+"/"+name;
  await api(path,{method:"PUT",body:JSON.stringify({message:"Admin: upload "+path,content:data,branch:S.branch})});
  if(prev)PREV[path]=prev;
  return path;
}

/* ---------- masuk / keluar ---------- */
function loadSaved(){
  try{const s=JSON.parse(localStorage.getItem("kn_admin")||sessionStorage.getItem("kn_admin")||"null");if(s)Object.assign(S,s)}catch(e){}
  if(!S.repo){const m=location.hostname.match(/^(.+)\.github\.io$/);const p=location.pathname.split("/")[1];if(m&&p)S.repo=m[1]+"/"+p}
}
async function connect(){
  const j=await api("content.json");sha=j.sha;C=JSON.parse(dec(j.content));
  C.packages=C.packages||[];C.home=C.home||{};if(!Array.isArray(C.home.stats)||!C.home.stats.length)C.home.stats=[{angka:"2017",label:"Berdiri sejak"},{angka:"3",label:"Negara tujuan"},{angka:"Rabu",label:"Berangkat reguler"},{angka:"1",label:"Orang cukup berangkat"}];while(C.home.stats.length<4)C.home.stats.push({angka:"",label:""});C.galeri=C.galeri||[];C.dokumentasi=C.dokumentasi||[];C.flyers=C.flyers||[];C.terms=C.terms||[];
  $("#login").hidden=true;$("#app").hidden=false;dirty=false;$("#dirty").hidden=true;render();
}
$("#lf").onsubmit=async e=>{
  e.preventDefault();S.repo=$("#l-repo").value.trim();S.branch=$("#l-branch").value.trim()||"main";S.token=$("#l-token").value.trim();
  $("#l-err").textContent="Menghubungkan...";
  try{await connect();
    const s=JSON.stringify(S);localStorage.removeItem("kn_admin");sessionStorage.removeItem("kn_admin");
    ($("#l-keep").checked?localStorage:sessionStorage).setItem("kn_admin",s);
  }catch(x){
    $("#l-err").textContent=x.status==401?"Token salah atau kedaluwarsa.":x.status==404?"Repositori atau file content.json tidak ditemukan. Cek nama repositori, cabang, dan izin token.":"Gagal terhubung ("+(x.message||"")+").";
  }
};
$("#logout").onclick=()=>{if(dirty&&!confirm("Ada perubahan yang belum disimpan. Keluar tetap?"))return;localStorage.removeItem("kn_admin");sessionStorage.removeItem("kn_admin");location.reload()};
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=""}});

/* ---------- simpan ---------- */
function clean(){
  const slugs=new Set();
  for(const p of C.packages){
    if(!p.name.trim())return "Ada paket tanpa nama.";
    p.slug=slug(p.slug||p.name);
    if(slugs.has(p.slug))return `Alamat paket "${p.slug}" dipakai dua kali.`;slugs.add(p.slug);
    for(const k of ["inc","exc","costs"])p[k]=(p[k]||[]).map(x=>x.trim()).filter(Boolean);
    p.price=(p.price||[]).filter(x=>x.kota.trim()).map(x=>({kota:x.kota.trim(),harga:+x.harga||0,coret:+x.coret||0}));
    p.jadwal=(p.jadwal||[]).filter(j=>j.bulan);
  }
  C.terms=C.terms.map(x=>x.trim()).filter(Boolean);
  C.site.ticker=(C.site.ticker||[]).map(x=>x.trim()).filter(Boolean);
  C.site.sosmed=C.site.sosmed||{};for(const k of ["instagram","tiktok","threads","facebook"]){let v=(C.site.sosmed[k]||"").trim();if(v&&!/^https?:\/\//i.test(v))v="https://"+v;C.site.sosmed[k]=v}
  C.site.kota=(C.site.kota||[]).map(x=>x.trim()).filter(Boolean);
  C.site.wa=String(C.site.wa).replace(/\D/g,"");
  if(!/^62\d{8,13}$/.test(C.site.wa))return "Nomor WhatsApp harus berformat 62..., contoh 6281932825098.";
  if(!C.site.kota.length)return "Daftar kota berangkat tidak boleh kosong.";
  return "";
}
/* sitemap.xml ikut diperbarui otomatis setiap kali Simpan */
async function syncSitemap(){
  const d="https://"+String(C.site.domain||"konsorsiumnasional.com").replace(/^https?:\/\//,"").replace(/^www\./,"").replace(/\/.*$/,"");
  const t=new Date().toISOString().slice(0,10);
  const u=["","paket","promo","info-product","dokumentasi","kontak","agent"].map(x=>d+"/"+x);
  (C.packages||[]).filter(p=>p.aktif!==false&&p.slug).forEach(p=>u.push(d+"/detail?p="+encodeURIComponent(p.slug)));
  const x='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+u.map(l=>"<url><loc>"+l.replace(/&/g,"&amp;")+"</loc><lastmod>"+t+"</lastmod></url>").join("\n")+"\n</urlset>\n";
  let cur=null;try{cur=await api("sitemap.xml")}catch(e){if(e.status!==404)throw e}
  const strip=v=>v.replace(/<lastmod>.*?<\/lastmod>/g,"");
  if(cur&&strip(dec(cur.content))===strip(x))return;
  await api("sitemap.xml",{method:"PUT",body:JSON.stringify({message:"Admin: update sitemap.xml",content:enc(x),sha:cur?cur.sha:undefined,branch:S.branch})});
}
async function save(){
  const bad=clean();if(bad){toast(bad,true);return}
  const b=$("#save");b.disabled=true;b.textContent="Menyimpan...";
  try{
    const j=await api("content.json",{method:"PUT",body:JSON.stringify({message:"Admin: update content.json",content:enc(JSON.stringify(C,null,1)),sha,branch:S.branch})});
    sha=j.content.sha;dirty=false;$("#dirty").hidden=true;
    let sm="";try{await syncSitemap()}catch(_){sm=" (sitemap belum ikut diperbarui)"}
    toast("Tersimpan. Website ikut berubah dalam sekitar 1 menit."+sm);render();
  }catch(e){
    toast(e.status==409||e.status==422?"Konflik: file diubah dari tempat lain. Muat ulang halaman ini, lalu ulangi perubahan.":e.status==403||e.status==401?"Token tidak punya izin menulis (Contents: Read and write).":"Gagal menyimpan ("+e.message+").",true);
  }
  b.disabled=false;b.textContent="Simpan perubahan";
}
$("#save").onclick=save;

/* ---------- tampilan ---------- */
const field=(label,path,o={})=>{
  const v=get(path);
  if(o.area)return `<label>${label}<textarea data-b="${path}" data-lines rows="${o.rows||5}" placeholder="${esc(o.ph||"")}">${esc(lines(v))}</textarea></label>`;
  if(o.text)return `<label>${label}<textarea data-b="${path}" rows="${o.rows||3}">${esc(v)}</textarea></label>`;
  return `<label>${label}<input data-b="${path}" value="${esc(v)}" ${o.ph?`placeholder="${esc(o.ph)}"`:""} ${o.num?'inputmode="numeric" data-num':""}></label>`;
};

/* caption otomatis untuk dokumentasi: dari nama file dan tanggal foto */
let DOKTRIP="";
const tripList=()=>[...new Set((C.dokumentasi||[]).map(g=>(g.trip||"").trim()).filter(Boolean))];
const BLN=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const tglID=dt=>`${dt.getDate()} ${BLN[dt.getMonth()]} ${dt.getFullYear()}`;
async function autoCap(file){
  const nm=file.name.replace(/\.[^.]+$/,"");let dt=null;
  let m=nm.match(/(20\d{2})[-_.]?(0[1-9]|1[0-2])[-_.]?(0[1-9]|[12]\d|3[01])/);if(m)dt=new Date(+m[1],+m[2]-1,+m[3]);
  if(!dt){try{const s=await file.slice(0,131072).arrayBuffer();const t=new TextDecoder("latin1").decode(s);const e=t.match(/(20\d{2}):(0[1-9]|1[0-2]):(0[1-9]|[12]\d|3[01]) \d\d:\d\d:\d\d/);if(e)dt=new Date(+e[1],+e[2]-1,+e[3])}catch(_){}}
  if(!dt&&file.lastModified)dt=new Date(file.lastModified);
  let t=nm.replace(/(20\d{2})[-_.]?\d{2}[-_.]?\d{2}/g," ").replace(/\b(at|jam)\s+\d{1,2}[.:]\d{2}([.:]\d{2})?/gi," ").replace(/[_\-.()]+/g," ").replace(/\b(IMG|DSC|DSCN|PXL|MVIMG|WA|PHOTO|WhatsApp Image|WhatsApp|Screenshot|Image|Foto|Copy|salinan)\b/gi," ").replace(/\b\d{3,}\b/g," ").replace(/\s+/g," ").trim();
  if(!/[A-Za-z]{3}/.test(t))t="Dokumentasi keberangkatan";
  t=t.replace(/\b([a-z])/g,c=>c.toUpperCase());
  return{judul:t,ket:dt?"Dokumentasi · "+tglID(dt):"Dokumentasi"};
}
const imgField=(label,path,folder)=>{
  const v=get(path)||"";
  return `<label>${label}</label><div>${v?`<img class="prev" src="${esc(PREV[v]||v)}" alt="">`:`<p class="muted">Belum ada foto.</p>`}
  <p class="muted">${esc(v)}</p><input type="file" accept="image/*" data-up="${path}" data-folder="${folder}" style="margin-bottom:10px">
  ${v?`<button class="btn out sm" data-act="clr" data-p="${path}">Hapus foto</button>`:""}</div>`;
};
function viewHome(){
  const aktif=C.packages.filter(p=>p.aktif!==false).length;
  return `<div class="hint">Perubahan yang kamu simpan langsung ditulis ke repositori GitHub. Website memperbaruinya otomatis dalam sekitar 1 menit.</div>
  <div class="stats"><div class="stat"><b>${aktif}/${C.packages.length}</b>Paket tampil</div><div class="stat"><b>${C.galeri.length}</b>Slide galeri</div><div class="stat"><b>${C.flyers.length}</b>Flyer</div><div class="stat"><b>${C.terms.length}</b>Poin syarat</div></div>
  <div class="card"><h2>Update seat (2 &amp; 3 Negara)</h2><p class="muted" style="margin-bottom:8px">Tempel teks update seat dari WhatsApp apa adanya (format: baris ✈️ tanggal, lalu baris * Bus 1 FULL atau sisa N Seat). Klik Terapkan lalu Simpan. Tanggal yang sudah lewat hilang otomatis.</p>
  <textarea id="seat-raw" rows="9" class="mono" spellcheck="false" placeholder="✈️ 06 Januari 2027&#10;* 2 dan 3 Negara Bus 1 FULL&#10;✈️ 13 Januari 2027&#10;* 2 dan 3 Negara Bus 2 sisa 4 Seat">${esc((C.seat&&C.seat.raw)||"")}</textarea>
  <p class="muted">${C.seat&&C.seat.items?C.seat.items.length+" tanggal terbaca, diperbarui "+esc(C.seat.update||"-"):"Belum ada data seat."}</p>
  <button class="btn sm" data-act="seat-apply">Terapkan update seat</button> <button class="btn out sm" data-act="seat-clear">Kosongkan</button></div>
  <div class="card"><h2>Paket</h2>${C.packages.map((p,i)=>`<div class="row"><div class="grow"><b>${esc(p.name)}</b><br><span class="muted">${p.price.length?"Mulai dari "+rp(Math.min(...p.price.map(x=>+x.harga||0))):"Harga: hubungi admin"} · ${p.jadwal.length} bulan jadwal</span></div><span class="badge${p.aktif===false?" off":""}">${p.aktif===false?"Disembunyikan":"Tampil"}</span><button class="btn out sm" data-act="pkg-edit" data-i="${i}">Edit</button></div>`).join("")||"<p class='muted'>Belum ada paket.</p>"}</div>`;
}
function viewJson(){
  const t=JSON.stringify(C,null,2);
  return `<div class="hint">Ini seluruh isi website dalam bentuk kode JSON (file <b>content.json</b>), tersusun rapi dan bisa dibaca. Salin untuk cadangan, atau tempel JSON baru lalu klik Terapkan. Perubahan baru masuk ke website setelah klik <b>Simpan</b>.</div>
  <div class="card"><p style="margin-bottom:10px"><button class="btn out sm" data-act="json-copy">Salin semua JSON</button> <button class="btn out sm" data-act="json-dl">Unduh content.json</button> <button class="btn out sm" data-act="json-fmt">Rapikan format</button> <button class="btn out sm" data-act="json-reset">Kembalikan ke data saat ini</button></p>
  <textarea id="js-all" class="mono" rows="28" spellcheck="false">${esc(t)}</textarea><p class="muted" style="margin-top:6px">${t.split("\n").length} baris · ${C.packages.length} paket</p>
  <p style="margin-top:10px"><button class="btn red sm" data-act="json-apply">Terapkan JSON ini (mengganti semua data)</button></p></div>`;
}
function viewPaketList(){
  return `<div class="card"><h2>Impor paket dari JSON</h2><p class="muted" style="margin-bottom:8px">Tempel satu paket atau banyak paket sekaligus. Nama kolom boleh Indonesia atau Inggris (nama, rute, durasi, harga, jadwal, itinerary, termasuk, tidak termasuk, biaya). Sebelum ditambahkan, kamu melihat ringkasan apa saja yang terbaca.</p><textarea id="js-new" class="mono" rows="5" spellcheck="false" placeholder='[{"nama":"Tour 2 Negara 6D5N","rute":"Malaysia - Singapore","durasi":"6 hari 5 malam","harga":[{"kota":"Jakarta","harga":"6.500.000"}],"itinerary":[{"judul":"Hari 1","makan":"D","isi":"Tiba di KLIA"}]}]'></textarea><p style="margin-top:8px"><button class="btn sm" data-act="js-import-new">Tambahkan sebagai paket baru</button></p></div>
  <div style="margin-bottom:14px"><button class="btn" data-act="pkg-add">+ Tambah paket</button></div>`+
  C.packages.map((p,i)=>`<div class="row"><img src="${esc(PREV[p.img]||p.img||"galeri/hero.jpg")}" alt=""><div class="grow"><b>${esc(p.name)}</b><br><span class="muted">${esc(p.days)} · ${esc(p.type)}${p.unggulan?" · <b>★ Unggulan</b>":""}</span></div><span class="badge${p.aktif===false?" off":""}">${p.aktif===false?"Disembunyikan":"Tampil"}</span>
  <div class="acts"><button class="btn out sm" data-act="pkg-up" data-i="${i}" aria-label="Naik">↑</button><button class="btn out sm" data-act="pkg-down" data-i="${i}" aria-label="Turun">↓</button><button class="btn sm" data-act="pkg-edit" data-i="${i}">Edit</button><button class="btn red sm" data-act="pkg-del" data-i="${i}">Hapus</button></div></div>`).join("");
}

function copyText(t){
  const done=()=>toast("Tersalin ke clipboard");
  const fb=()=>{const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();let r=false;try{r=document.execCommand("copy")}catch(e){}a.remove();r?done():toast("Gagal menyalin. Blok dan salin manual dari kotak di bawah.",1)};
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done,fb);else fb();
}
const ok=m=>confirm(m);
const STR=v=>Array.isArray(v)?v.join("\n"):v==null?"":String(v);
const NUM=v=>{if(typeof v=="number")return v;const d=String(v==null?"":v).replace(/[^\d]/g,"");return d?+d:0};
const first=(o,names)=>{for(const n of names)if(o&&o[n]!==undefined&&o[n]!==null)return [n,o[n]];return [null,undefined]};
const CLN=s=>String(s).trim().replace(/^(?:\d+\s*[.)]|[-•*])\s+/,"");
const LST=v=>Array.isArray(v)?v.map(x=>CLN(STR(x))).filter(Boolean):typeof v=="string"?v.split(/\r?\n/).map(CLN).filter(Boolean):null;
function itDays(d){
  if(d&&!Array.isArray(d)&&typeof d=="object"){const [,v]=first(d,["it","itinerary","itinerari","hari","days","items"]);d=v||Object.values(d)}
  if(!Array.isArray(d)||!d.length)throw new Error("Itinerary harus berupa daftar hari, diawali [ dan diakhiri ]");
  return d.map((x,n)=>{
    if(Array.isArray(x))x={judul:x[0],makan:x[1],isi:x[2],hotel:x[3]};
    if(typeof x=="string")x={judul:"Hari "+(n+1),isi:x};
    if(!x||typeof x!="object")throw new Error("Hari ke-"+(n+1)+" bukan data yang benar");
    const g=a=>STR(first(x,a)[1]);
    return {judul:g(["judul","title","hari","day","nama","name"]),makan:g(["makan","meals","meal","konsumsi"]),isi:g(["isi","acara","detail","deskripsi","description","desc","kegiatan","activities","aktivitas","itinerary"]),hotel:g(["hotel","akomodasi","penginapan","stay"])};
  });
}
function normIt(raw){return itDays(JSON.parse(raw))}
/* Baca satu paket dari JSON dengan banyak kemungkinan nama kolom. Mengembalikan {data, rep (yang terbaca), unk (tidak dikenali)} */
const ALIAS={name:["name","nama","title","judul","paket","nama_paket","namaPaket"],slug:["slug","id","alamat","url"],type:["type","jenis","tipe","kategori"],hargaHarian:["hargaHarian","harga_harian","harga_per_tanggal","hargaTanggal"],hargaUpdate:["hargaUpdate","harga_update","update"],promoPeriode:["promoPeriode","periode_promo","periode"],promoKet:["promoKet","tombol_promo"],promoSampai:["promoSampai","promo_sampai","promo_berakhir","berakhir"],promo:["promo","label_promo","labelPromo","promosi"],start:["start","berangkat_dari","berangkatDari","kota_berangkat","asal"],route:["route","rute","tujuan","destinasi"],days:["days","durasi","lama","hari_malam","duration"],note:["note","catatan","keunggulan","highlight","ket","keterangan"],img:["img","foto","gambar","image","photo"],pdf:["pdf","file_pdf","itinerary_pdf"],price:["price","prices","harga","tarif"],jadwal:["jadwal","schedule","sched","keberangkatan","tanggal"],it:["it","itinerary","itinerari","hari","rundown","program","jadwal_harian"],inc:["inc","include","includes","termasuk","fasilitas","harga_termasuk","harga_sudah_termasuk","sudah_termasuk"],exc:["exc","exclude","excludes","tidak_termasuk","tidakTermasuk","tidak termasuk","belum_termasuk","harga_belum_termasuk"],costs:["costs","biaya","dp","biaya_lain","syarat_biaya"],terms:["terms","syarat","syarat_ketentuan","syaratKetentuan","syarat_dan_ketentuan","syarat dan ketentuan","persyaratan","ketentuan","informasi","informasi_persyaratan","syarat_pemesanan","tnc","s&k"],aktif:["aktif","active","tampil"],unggulan:["unggulan","featured","favorit"]};
function readPkg(o){
  if(!o||typeof o!="object"||Array.isArray(o))throw new Error("Satu paket harus diawali { dan diakhiri }");
  const itN=first(o,ALIAS.it);
  if(itN[1]&&!Array.isArray(itN[1])&&typeof itN[1]=="object"){const sub=itN[1],dn=first(sub,["hari","days","items","it","itinerary","rundown","program","jadwal_harian","detail"]);
    const rest={...sub};if(dn[0])delete rest[dn[0]];o={...rest,...o};o[itN[0]]=dn[1]||[]}
  const d={},rep=[],used=new Set(),get=k=>{const [n,v]=first(o,ALIAS[k]);if(n)used.add(n);return v};
  for(const k of ["name","type","route","days","note","promo","promoSampai","promoPeriode","promoKet","img","pdf"]){const v=get(k);if(v!=null&&String(v).trim()!==""){d[k]=STR(v).trim();rep.push(({name:"nama",type:"jenis",route:"rute",days:"durasi",note:"keunggulan",promo:"label promo",img:"foto",pdf:"PDF"})[k])}}
  let v=get("slug");if(v!=null&&String(v).trim()){d.slug=String(v).trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");rep.push("alamat paket")}
  {const sv=get("start");if(sv!=null){const t=String(sv).toLowerCase();d.start=/jakarta|cgk|hanya/.test(t)&&!/semua|seluruh/.test(t)?"jakarta":"semua";rep.push("berangkat dari")}}
  for(const k of ["aktif","unggulan"]){v=get(k);if(typeof v=="boolean"){d[k]=v;rep.push(k)}}
  v=get("price");if(v!=null){let arr=Array.isArray(v)?v:typeof v=="object"?Object.entries(v):[];
    d.price=arr.map(x=>{if(Array.isArray(x))return{kota:STR(x[0]),harga:NUM(x[1]),coret:NUM(x[2])};const g=a=>first(x,a)[1];return{kota:STR(g(["kota","city","dari","asal","berangkat","nama","name"])),harga:NUM(g(["harga","price","nilai","tarif","amount","harga_promo","promo"])),coret:NUM(g(["coret","harga_coret","hargaCoret","harga_normal","normal","harga_asli","asli"]))}}).filter(x=>x.kota||x.harga);if(d.price.length)rep.push(d.price.length+" harga");else delete d.price}
  v=get("jadwal");if(v!=null){let arr=Array.isArray(v)?v:typeof v=="object"?Object.entries(v).map(([bulan,tgl])=>({bulan,tgl})):[];
    const DT=s=>{s=String(s).trim();let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(\*?)$/);if(m)return[m[1]+"-"+m[2].padStart(2,"0"),(+m[3])+m[4]];m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(\*?)$/);if(m)return[m[3]+"-"+m[2].padStart(2,"0"),(+m[1])+m[4]];return null};
    if(arr.length&&arr.every(x=>typeof x=="string"&&DT(x))){const mp={};arr.forEach(s=>{const[a,b]=DT(s);(mp[a]=mp[a]||[]).push(b)});arr=Object.entries(mp).map(([bulan,t])=>({bulan,tgl:t.join(" ")}))}
    d.jadwal=arr.map(x=>{if(Array.isArray(x))x={bulan:x[0],tgl:x[1]};const g=a=>first(x,a)[1];let b=STR(g(["bulan","month","periode"])).trim();const m=b.match(/^(\d{4})-(\d{1,2})/);if(m)b=m[1]+"-"+m[2].padStart(2,"0");return{bulan:b,tgl:STR(Array.isArray(g(["tgl","tanggal","dates","date"]))?g(["tgl","tanggal","dates","date"]).join(" "):g(["tgl","tanggal","dates","date"])).replace(/\s*,\s*/g," ").trim()}}).filter(x=>x.bulan&&x.tgl);if(d.jadwal.length)rep.push(d.jadwal.length+" bulan jadwal");else delete d.jadwal}
  v=get("hargaHarian");if(Array.isArray(v)){const old=Object.fromEntries((C.packages[pi]&&C.packages[pi].hargaHarian||[]).filter(q=>q.promo).map(q=>[q.tgl,q]));
    d.hargaHarian=v.map(x=>{const hs=first(x,["harga","prices"])[1];const arr=Array.isArray(hs)?hs.map(r=>({kota:STR(first(r,["kota","city"])[1]),harga:NUM(first(r,["harga","price"])[1]),coret:NUM(first(r,["coret"])[1])})):Object.entries(hs||{}).map(([k,v])=>({kota:k,harga:NUM(v),coret:0}));const tgl=STR(first(x,["tgl","tanggal","date"])[1]).slice(0,10),o=old[tgl];
      if(o){arr.forEach(r=>{const q=(o.harga||[]).find(z=>z.kota==r.kota);if(q&&q.coret&&!r.coret)r.coret=q.coret})}
      return{tgl,season:STR(first(x,["season","musim"])[1]||""),seat:STR(first(x,["seat","sisa_seat"])[1]||""),promo:o?true:!!first(x,["promo"])[1],harga:arr}});rep.push(d.hargaHarian.length+" tanggal harga")}
  v=get("hargaUpdate");if(v!=null&&String(v).trim()){d.hargaUpdate=STR(v).trim().slice(0,10);rep.push("tanggal update")}
  v=get("it");if(v!=null){d.it=itDays(v);rep.push(d.it.length+" hari itinerary")}
  for(const k of ["inc","exc","costs","terms"]){v=get(k);const l=LST(v);if(l&&l.length){d[k]=l;rep.push(({inc:"termasuk",exc:"tidak termasuk",costs:"biaya",terms:"syarat dan ketentuan"})[k]+" ("+l.length+" baris)")}}
  const unk=Object.keys(o).filter(k=>!used.has(k));
  return {data:d,rep,unk};
}
/* Ambil daftar paket dari JSON apa pun bentuknya */
function pkgList(raw){
  let x=JSON.parse(raw);
  if(x&&!Array.isArray(x)&&Array.isArray(x.packages))x=x.packages;
  if(x&&!Array.isArray(x)&&typeof x=="object"&&!first(x,ALIAS.name)[0]&&Object.values(x).every(v=>v&&typeof v=="object"))x=Object.values(x);
  return Array.isArray(x)?x:[x];
}
function applyPkgJson(raw){
  try{const L=pkgList(raw);if(L.length>1)throw new Error("Ada "+L.length+" paket di JSON ini. Pakai kotak 'Impor paket dari JSON' di halaman daftar paket untuk memasukkan semuanya.");
    const r=readPkg(L[0]);if(!r.rep.length)throw new Error("Tidak ada kolom yang dikenali. Kolom yang dibaca: nama, rute, durasi, harga, jadwal, itinerary, termasuk, tidak termasuk, biaya, syarat dan ketentuan.");
    if(!ok("Terbaca: "+r.rep.join(", ")+"."+(r.unk.length?"\n\nTidak dikenali (dilewati): "+r.unk.join(", ")+".":"")+"\n\nBagian yang terbaca akan menggantikan isi paket ini. Lanjutkan?"))return;
    Object.assign(C.packages[pi],r.data);mark();render(1);toast("JSON diterapkan: "+r.rep.join(", ")+". Klik Simpan untuk menyimpan.")}catch(e){toast("JSON tidak valid: "+e.message,1)}
}
const BULAN_ID={januari:1,februari:2,maret:3,april:4,mei:5,juni:6,juli:7,agustus:8,september:9,oktober:10,november:11,desember:12};
function parseSeat(t){
  const items=[];let cur=null,judul="";
  String(t).split(/\r?\n/).forEach(l=>{l=l.replace(/\u00a0/g," ").trim();if(!l)return;
    if(/update seat/i.test(l)&&!judul){judul=l.replace(/^[^A-Za-z0-9]+/,"");return}
    const m=l.match(/(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+(\d{4})/i);
    if(m&&/^[^A-Za-z0-9]*\d|✈/.test(l)){cur={tgl:m[3]+"-"+String(BULAN_ID[m[2].toLowerCase()]).padStart(2,"0")+"-"+m[1].padStart(2,"0"),baris:[]};items.push(cur);return}
    if(cur&&/^[*\-•·]/.test(l)){const s=l.replace(/^[*\-•·]\s*/,"").trim();if(!s)return;const b=s.match(/^(.*?)\s*(bus\s*\d+)\s*(.*)$/i);if(!b)return;
      const rest=b[3],full=/full/i.test(rest),sm=rest.match(/sisa\s*(\d+)/i);if(!full&&!sm)return;
      cur.baris.push({jenis:b[1].trim(),bus:b[2].replace(/\s+/," ").replace(/^./,c=>c.toUpperCase()),full,sisa:full?0:+sm[1]})}});
  return{judul,items:items.filter(x=>x.baris.length)};
}
function jenisList(){return [...new Set(["3 Negara","2 Negara","Thailand",...C.packages.map(x=>(x.type||"").trim()).filter(Boolean)])]}
function viewPaketEdit(){
  const p=C.packages[pi],b=`packages.${pi}`;
  const others=C.packages.map((q,k)=>k==pi?"":`<option value="${k}">${esc(q.name)}</option>`).join("");
  return `<p><button class="btn out sm" data-act="pkg-back">← Kembali ke daftar paket</button></p><br>
  <div class="card"><h2>Informasi paket</h2><div class="grid2">${field("Nama paket",b+".name")}${field("Alamat paket (huruf kecil, pakai strip)",b+".slug")}
  <label>Jenis<input data-b="${b}.type" value="${esc(p.type||"")}" placeholder="Ketik jenis paket, misalnya Korea atau Umroh" list="jenis-list" autocomplete="off"><datalist id="jenis-list">${jenisList().map(t=>`<option value="${esc(t)}">`).join("")}</datalist><span class="chips">${jenisList().map(t=>`<button type="button" class="chip${p.type==t?" on":""}" data-act="type-set" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</span></label>
  ${field("Durasi",b+".days",{ph:"7 hari 6 malam"})}
  <label>Berangkat dari<select data-b="${b}.start"><option value="semua"${p.start!="jakarta"?" selected":""}>Seluruh kota di Indonesia</option><option value="jakarta"${p.start=="jakarta"?" selected":""}>Hanya Jakarta</option></select></label></div>${field("Rute",b+".route",{ph:"Malaysia - Singapore - Thailand"})}${field("Keunggulan singkat",b+".note",{ph:"Free cable car Genting Highland"})}${field("Label promo (opsional)",b+".promo",{ph:"Promo Low Season"})}${field("Periode promo (tampil di kartu)",b+".promoPeriode",{ph:"Nov – Des 2026"})}${field("Tulisan tombol promo",b+".promoKet",{ph:"Harga Spesial Terbatas!"})}<label>Promo berakhir pada (opsional, promo hilang otomatis setelah tanggal ini)<input type="date" data-b="${b}.promoSampai" value="${esc(p.promoSampai||"")}"></label>
  <label class="chk"><input type="checkbox" data-b="${b}.aktif" ${p.aktif!==false?"checked":""}> Tampilkan paket di website</label>
  <label class="chk"><input type="checkbox" data-b="${b}.unggulan" ${p.unggulan?"checked":""}> Produk unggulan (tampil di halaman beranda)</label></div>
  <div class="card"><h2>Foto dan PDF</h2>${imgField("Foto paket",b+".img","galeri")}
  <label>PDF itinerary (kosong = materi/itinerary-${esc(p.slug)}.pdf)</label><p class="muted">${esc(p.pdf||"")}</p><input type="file" accept="application/pdf" data-up="${b}.pdf" data-folder="materi">${p.pdf?`<br><button class="btn out sm" data-act="clr" data-p="${b}.pdf">Pakai PDF bawaan</button>`:""}</div>
  <div class="card"><h2>Harga mulai dari</h2><p class="muted" style="margin-bottom:8px">Kosongkan baris untuk menampilkan "Hubungi admin". Harga terendah dipakai di kartu paket.</p>
  ${p.price.map((x,j)=>`<div class="pr">${field("Kota berangkat",`${b}.price.${j}.kota`)}${field("Harga per orang (Rp)",`${b}.price.${j}.harga`,{num:1})}${field("Harga coret (opsional)",`${b}.price.${j}.coret`,{num:1,ph:"Harga normal sebelum promo"})}<button class="btn red sm" data-act="price-del" data-j="${j}">Hapus</button></div>`).join("")}
  <button class="btn out sm" data-act="price-add">+ Tambah harga</button></div>
  <div class="card"><h2>Itinerary</h2>${p.it.map((d,j)=>`<div class="sub"><div class="bar"><span>Hari ${j+1}</span><span class="acts"><button class="btn out sm" data-act="day-up" data-j="${j}">↑</button> <button class="btn out sm" data-act="day-down" data-j="${j}">↓</button> <button class="btn red sm" data-act="day-del" data-j="${j}">Hapus</button></span></div>
  <div class="grid2">${field("Judul hari",`${b}.it.${j}.judul`)}${field("Makan (contoh: B, L, D)",`${b}.it.${j}.makan`)}</div>${field("Isi acara",`${b}.it.${j}.isi`,{text:1,rows:4})}${field("Hotel",`${b}.it.${j}.hotel`)}</div>`).join("")}
  <button class="btn out sm" data-act="day-add">+ Tambah hari</button>${others?` &nbsp; <select id="cp-it" style="display:inline-block;width:auto"><option value="">Salin itinerary dari...</option>${others}</select>`:""}</div>
  <div class="card"><h2>Salin dan tempel JSON</h2><p class="muted" style="margin-bottom:10px">Biar tidak mengetik itinerary satu per satu: salin JSON dari paket lain, atau tempel JSON hasil susunan sendiri. Setelah diterapkan, cek hasilnya di bawah lalu klik Simpan.</p>
  <h3 style="margin:6px 0">Itinerary</h3>
  <p><button class="btn out sm" data-act="js-copy-it">Salin JSON itinerary ini</button> <button class="btn out sm" data-act="js-copy-fmt">Salin contoh format</button></p>
  <textarea id="js-it" rows="5" placeholder='Tempel JSON itinerary di sini, contoh: [{"judul":"Hari 1 Jakarta - Kuala Lumpur","makan":"D","isi":"Tiba di KLIA...","hotel":"Hotel bintang 4"}]'></textarea>
  <p><button class="btn sm" data-act="js-apply-it">Terapkan ke itinerary (mengganti yang ada)</button></p>
  <h3 style="margin:14px 0 6px">Seluruh paket (harga, jadwal, itinerary, dan lainnya)</h3>
  <p><button class="btn out sm" data-act="js-copy-pkg">Salin JSON seluruh paket</button></p>
  <textarea id="js-pkg" rows="5" placeholder="Tempel JSON paket di sini"></textarea>
  <p><button class="btn sm" data-act="js-apply-pkg">Terapkan ke paket ini</button></p></div>
  <div class="card"><h2>Termasuk, tidak termasuk, biaya</h2>${field("Termasuk (satu baris satu poin)",b+".inc",{area:1})}${field("Tidak termasuk",b+".exc",{area:1})}${field("DP dan biaya lain",b+".costs",{area:1,rows:6})}</div>
  <div class="card"><h2>Syarat dan ketentuan paket ini</h2><p class="muted" style="margin-bottom:8px">Setiap program bisa punya syarat sendiri. Satu baris satu poin (nomor otomatis). <b>Kalau dikosongkan, bagian syarat dan ketentuan tidak tampil</b> di halaman detail paket.</p>${field("Syarat dan ketentuan",b+".terms",{area:1,rows:12})}</div>
  <div class="card"><h2>Jadwal keberangkatan</h2><p class="muted" style="margin-bottom:8px">Tulis tanggal dipisah spasi. Tanda * di belakang tanggal = high season (merah). Tanggal yang sudah lewat disembunyikan otomatis.</p>
  ${p.jadwal.map((j,k)=>`<div class="jr"><label>Bulan<input type="month" data-b="${b}.jadwal.${k}.bulan" value="${esc(j.bulan)}"></label><label>Tanggal<input data-b="${b}.jadwal.${k}.tgl" value="${esc(j.tgl)}" placeholder="7 14 21* 28"></label><span class="acts"><button class="btn out sm" data-act="jad-rabu" data-j="${k}">Isi semua Rabu</button> <button class="btn red sm" data-act="jad-del" data-j="${k}">Hapus</button></span></div>`).join("")}
  <button class="btn out sm" data-act="jad-add">+ Tambah bulan</button>${others?` &nbsp; <select id="cp-jad" style="display:inline-block;width:auto"><option value="">Salin jadwal dari...</option>${others}</select>`:""}</div>`+`
  <div class="card"><h2>Harga per tanggal (tiket FIT)</h2><p class="muted" style="margin-bottom:8px">Harga Jakarta, Surabaya, dan Medan untuk setiap tanggal keberangkatan, sesuai file PDF update harian. Cara tercepat: impor JSON dari PDF lewat kotak "Isi paket dari JSON". Centang <b>Promo</b> pada tanggal yang mau dipromokan lalu isi harga coret. Tanggal yang sudah lewat hilang otomatis. Kota lain dan Land Tour memakai "Harga mulai dari" dan hubungi admin.</p>
  ${field("Tanggal update harga",b+".hargaUpdate",{ph:"2026-12-30"})}
  ${(p.hargaHarian||[]).map((q,k)=>`<div class="ph"><div class="phr"><label>Tanggal<input type="date" data-b="${b}.hargaHarian.${k}.tgl" value="${esc(q.tgl||"")}"></label><label>Season<input data-b="${b}.hargaHarian.${k}.season" value="${esc(q.season||"")}"></label>${(q.harga||[]).map((r,m)=>`<label>${esc(r.kota)}<input data-b="${b}.hargaHarian.${k}.harga.${m}.harga" data-num inputmode="numeric" value="${esc(r.harga||"")}"></label>`).join("")}<label>Sisa seat<input data-b="${b}.hargaHarian.${k}.seat" value="${esc(q.seat||"")}"></label><label class="chk"><input type="checkbox" data-rr data-b="${b}.hargaHarian.${k}.promo" ${q.promo?"checked":""}> Promo</label><button class="btn red sm" data-act="ph-del" data-j="${k}">Hapus</button></div>${q.promo?`<div class="phr phc2">${(q.harga||[]).map((r,m)=>`<label>Harga coret ${esc(r.kota)}<input data-b="${b}.hargaHarian.${k}.harga.${m}.coret" data-num inputmode="numeric" value="${esc(r.coret||"")}" placeholder="opsional"></label>`).join("")}</div>`:""}</div>`).join("")}
  <button class="btn out sm" data-act="ph-add">+ Tambah tanggal</button></div>`;
}
function viewGaleri(){
  return `<div class="hint">Slide tampil di bagian biru beranda. Tanpa foto, slide berupa kartu teks berwarna.</div><div style="margin-bottom:14px"><button class="btn" data-act="gal-add">+ Tambah slide</button></div>`+
  C.galeri.map((g,i)=>`<div class="card"><div class="bar" style="display:flex;justify-content:space-between;margin-bottom:8px"><b>Slide ${i+1}</b><span class="acts"><button class="btn out sm" data-act="gal-up" data-i="${i}">↑</button> <button class="btn out sm" data-act="gal-down" data-i="${i}">↓</button> <button class="btn red sm" data-act="gal-del" data-i="${i}">Hapus</button></span></div>
  <div class="grid2">${field("Judul",`galeri.${i}.judul`)}${field("Keterangan",`galeri.${i}.ket`)}</div>${imgField("Foto",`galeri.${i}.img`,"galeri")}</div>`).join("");
}
function viewDok(){
  if(!Array.isArray(C.site.dokhero))C.site.dokhero=["","",""];
  return `<div class="hint">Foto di sini tampil di halaman <b>Dokumentasi</b>. Bisa diperbesar saat diklik. Pakai foto landscape.</div><div style="margin-bottom:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn" data-act="dok-add">+ Tambah foto</button><label class="btn out" style="cursor:pointer;margin:0">+ Unggah banyak foto sekaligus<input type="file" id="dok-multi" accept="image/*" multiple hidden></label></div><div class="card"><h2>Tiga foto di bagian biru (tetap)</h2><p class="muted" style="margin-bottom:8px">Tiga foto miring di bagian atas halaman Dokumentasi. Foto ini tetap, tidak berubah walau kamu menambah foto baru. Kosongkan semuanya kalau mau otomatis memakai tiga foto teratas.</p>${imgField("Foto kiri","site.dokhero.0","galeri")}${imgField("Foto tengah","site.dokhero.1","galeri")}${imgField("Foto kanan","site.dokhero.2","galeri")}</div><div class="card"><h2>Folder trip</h2><p class="muted" style="margin-bottom:8px">Isi nama trip dulu, lalu foto yang kamu tambah atau unggah akan masuk ke folder trip itu. Di halaman Dokumentasi, pengunjung melihat folder per trip.</p><label>Trip / folder untuk foto berikutnya<input id="dok-trip" value="${esc(DOKTRIP)}" placeholder="Contoh: Tour 3 Negara 16 Des 2026" list="trip-list" autocomplete="off"></label><datalist id="trip-list">${tripList().map(t=>`<option value="${esc(t)}">`).join("")}</datalist>${tripList().length?`<div class="chips">${tripList().map(t=>`<button type="button" class="chip" data-act="trip-set" data-v="${esc(t)}">${esc(t)} (${C.dokumentasi.filter(g=>(g.trip||"").trim()==t).length})</button>`).join("")}</div>`:""}</div><p class="muted" style="margin:-4px 0 14px">Judul dan keterangan terisi otomatis dari nama file dan tanggal foto. Bisa diubah kapan saja.</p>`+
  C.dokumentasi.map((g,i)=>`<div class="card"><div class="bar" style="display:flex;justify-content:space-between;margin-bottom:8px"><b>Foto ${i+1}</b><span class="acts"><button class="btn out sm" data-act="dok-up" data-i="${i}">↑</button> <button class="btn out sm" data-act="dok-down" data-i="${i}">↓</button> <button class="btn red sm" data-act="dok-del" data-i="${i}">Hapus</button></span></div>
  <div class="grid2">${field("Judul",`dokumentasi.${i}.judul`)}${field("Keterangan (lokasi, tanggal)",`dokumentasi.${i}.ket`)}</div><label>Trip / folder<input data-b="dokumentasi.${i}.trip" value="${esc(g.trip||"")}" placeholder="Kosong = masuk folder Lainnya" list="trip-list" autocomplete="off"></label>${imgField("Foto",`dokumentasi.${i}.img`,"galeri")}</div>`).join("");
}
function viewMateri(){
  return `<div class="hint">File di sini tampil di halaman <b>Info Product</b> sebagai tombol download untuk agent. Boleh gambar (flyer) atau PDF.</div><div style="margin-bottom:14px"><button class="btn" data-act="fly-add">+ Tambah materi</button></div>`+
  C.flyers.map((f,i)=>`<div class="card"><div class="bar" style="display:flex;justify-content:space-between;margin-bottom:8px"><b>Materi ${i+1}</b><button class="btn red sm" data-act="fly-del" data-i="${i}">Hapus</button></div>
  ${field("Nama materi",`flyers.${i}.judul`)}<p class="muted">${esc(f.file||"Belum ada file")}</p><input type="file" accept="image/*,application/pdf" data-up="flyers.${i}.file" data-folder="materi"></div>`).join("")||"<p class='muted'>Belum ada materi.</p>";
}
function viewSet(){
  if(!C.site.jam||!C.site.jam.length)C.site.jam=[{hari:"Senin - Jumat",jam:"09.00 - 17.00 WIB"},{hari:"Sabtu",jam:"09.00 - 15.00 WIB"},{hari:"Minggu & Hari Libur",jam:"Tutup"}];
  while(C.site.jam.length<4)C.site.jam.push({hari:"",jam:""});
  if(C.site.email==null)C.site.email="";
  if(C.site.gtm==null)C.site.gtm="";if(C.site.ga4==null)C.site.ga4="";
  return `<div class="card"><h2>Google Tag Manager dan Analytics</h2><p class="muted" style="margin-bottom:8px">Tempel ID-nya saja, kode dipasang otomatis di semua halaman. Kalau memakai GTM, pasang GA4 lewat dalam GTM dan biarkan kolom GA4 kosong supaya data tidak terhitung dua kali.</p><div class="grid2">${field("ID Google Tag Manager","site.gtm",{ph:"GTM-XXXXXXX"})}${field("ID Google Analytics 4 (tanpa GTM)","site.ga4",{ph:"G-XXXXXXXXXX"})}</div></div>
  <div class="card"><h2>Kontak</h2><div class="grid2">${field("Nomor WhatsApp (format 62...)","site.wa",{ph:"6281932825098"})}${field("Nomor tampilan","site.waDisplay",{ph:"0819 3282 5098"})}</div>${field("Alamat website","site.domain")}${field("Email (kosongkan kalau tidak dipakai)","site.email",{ph:"info@konsorsiumnasional.com"})}</div>
  <div class="card"><h2>Jam operasional (halaman Kontak Kami)</h2><p class="muted" style="margin-bottom:8px">Isi hari dan jamnya. Baris yang hari-nya kosong tidak ditampilkan.</p>${[0,1,2,3].map(i=>`<div class="grid2">${field("Hari",`site.jam.${i}.hari`)}${field("Jam",`site.jam.${i}.jam`,{ph:"09.00 - 17.00 WIB"})}</div>`).join("")}</div>
  ${(get("site.kantor")||[]).map((_,i)=>`<div class="card"><h2>Kantor ${i+1}</h2><div class="grid2">${field("Jenis (Kantor Pusat / Cabang)",`site.kantor.${i}.jenis`)}${field("Nama kantor",`site.kantor.${i}.nama`)}</div>${field("Alamat (satu baris satu bagian)",`site.kantor.${i}.alamat`,{text:1,rows:3})}${field("Telepon",`site.kantor.${i}.telp`)}${field("Alamat untuk Google Maps (lengkap supaya titik tepat)",`site.kantor.${i}.peta`,{text:1})}</div>`).join("")}
  <div class="card"><h2>Media sosial (tombol melayang)</h2><p class="muted">Tempel link profil lengkap. Kosongkan kalau belum ada, tombolnya tidak akan tampil.</p><div class="grid2">${field("Instagram","site.sosmed.instagram",{ph:"https://instagram.com/akunkamu"})}${field("TikTok","site.sosmed.tiktok",{ph:"https://tiktok.com/@akunkamu"})}${field("Threads","site.sosmed.threads",{ph:"https://threads.net/@akunkamu"})}${field("Facebook","site.sosmed.facebook",{ph:"https://facebook.com/halamankamu"})}</div></div>
  <div class="card"><h2>Angka di bagian biru beranda</h2><p class="muted" style="margin-bottom:8px">Empat angka di bawah tombol "Daftar jadi agent". Angka (misalnya 2017) akan berhitung naik, tulisan (misalnya Rabu) tampil apa adanya. Kosongkan baris untuk menyembunyikannya.</p>
  ${[0,1,2,3].map(i=>`<div class="grid2">${field("Angka atau kata "+(i+1),`home.stats.${i}.angka`)}${field("Keterangan",`home.stats.${i}.label`)}</div>`).join("")}</div>
  <div class="card"><h2>Teks beranda</h2>${field("Judul (bagian putih)","home.heroA")}${field("Judul (bagian emas)","home.heroB")}${field("Sub judul","home.heroSub",{text:1})}${field("Deskripsi footer","site.tagline",{text:1})}</div>
  <div class="card"><h2>Pita berjalan di atas website</h2>${field("Satu baris satu kalimat","site.ticker",{area:1,rows:5})}</div>
  <div class="card"><h2>Kota berangkat (kalkulator pesanan)</h2>${field("Satu baris satu kota","site.kota",{area:1,rows:7})}</div>`;
}
function render(keepScroll){
  const y=scrollY;
  $("#nav").innerHTML=VIEWS.map(([k,t])=>`<button data-act="nav" data-v="${k}" class="${k==view?"on":""}">${t}</button>`).join("");
  $("#title").textContent=view=="paket"&&pi!=null?"Edit paket":TITLES[view];
  $("#main").innerHTML=view=="home"?viewHome():view=="paket"?(pi==null?viewPaketList():viewPaketEdit()):view=="galeri"?viewGaleri():view=="dok"?viewDok():view=="json"?viewJson():view=="materi"?viewMateri():viewSet();
  if(keepScroll)scrollTo(0,y);
}

/* ---------- interaksi ---------- */
document.addEventListener("input",e=>{
  if(e.target.id=="dok-trip"){DOKTRIP=e.target.value;return}
  const el=e.target.closest("[data-b]");if(!el)return;
  let v;if(el.type=="checkbox")v=el.checked;else if(el.hasAttribute("data-lines"))v=el.value.split("\n");else if(el.hasAttribute("data-num"))v=+el.value.replace(/\D/g,"")||0;else v=el.value;
  set(el.dataset.b,v);if(el.hasAttribute("data-rr")){render(1)}
});
document.addEventListener("change",async e=>{
  const el=e.target;
  if(el.id=="cp-it"&&el.value!==""){if(confirm("Itinerary paket ini akan diganti dengan salinan. Lanjut?")){C.packages[pi].it=JSON.parse(JSON.stringify(C.packages[+el.value].it));mark();render(1)}else el.value="";return}
  if(el.id=="cp-jad"&&el.value!==""){if(confirm("Jadwal paket ini akan diganti dengan salinan. Lanjut?")){C.packages[pi].jadwal=JSON.parse(JSON.stringify(C.packages[+el.value].jadwal));mark();render(1)}else el.value="";return}
  if(el.id=="dok-multi"&&el.files.length){
    const fs=[...el.files];el.disabled=true;let n=0;
    for(const f of fs){toast(`Mengunggah foto ${n+1} dari ${fs.length}...`);
      try{const path=await upload(f,"galeri");const c=await autoCap(f);C.dokumentasi.unshift({img:path,judul:c.judul,ket:c.ket,trip:DOKTRIP});n++}
      catch(x){toast(x.status==403||x.status==401?"Token tidak punya izin menulis.":"Gagal mengunggah "+f.name+" ("+x.message+").",true);break}}
    mark();render(1);if(n)toast(n+" foto terunggah lengkap dengan judul dan keterangan otomatis. Klik Simpan perubahan.");return}
  if(el.dataset.up&&el.files[0]){
    el.disabled=true;toast("Mengunggah file...");
    try{const path=await upload(el.files[0],el.dataset.folder);set(el.dataset.up,path);
      const dm=el.dataset.up.match(/^dokumentasi\.(\d+)\.img$/);if(dm){const g=C.dokumentasi[+dm[1]],c=await autoCap(el.files[0]);if(!g.judul||g.judul=="Foto baru")g.judul=c.judul;if(!g.ket)g.ket=c.ket}
toast("File terunggah. Klik Simpan perubahan untuk memasangnya.");render(1)}
    catch(x){toast(x.status==403||x.status==401?"Token tidak punya izin menulis.":"Gagal mengunggah ("+x.message+").",true);el.disabled=false}
  }
});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-act]");if(!b)return;
  const a=b.dataset.act,i=+b.dataset.i,j=+b.dataset.j,p=C&&pi!=null?C.packages[pi]:null;
  switch(a){
    case"nav":if(view!=b.dataset.v){view=b.dataset.v;pi=null;render();scrollTo(0,0)}return;
    case"pkg-edit":view="paket";pi=i;render();scrollTo(0,0);return;
    case"pkg-back":pi=null;render();return;
    case"pkg-add":C.packages.push({slug:"paket-baru-"+Date.now().toString(36).slice(-4),aktif:true,name:"Paket baru",type:"3 Negara",route:"",days:"",note:"",img:"",pdf:"",price:[],jadwal:[],it:[],inc:[],exc:[],costs:[],terms:[]});pi=C.packages.length-1;mark();render();scrollTo(0,0);return;
    case"pkg-del":if(ok(`Hapus paket "${C.packages[i].name}"? Untuk sementara, lebih aman memakai opsi "Tampilkan paket" dimatikan.`)){C.packages.splice(i,1);mark();render()}return;
    case"pkg-up":mv(C.packages,i,-1);mark();render(1);return;
    case"pkg-down":mv(C.packages,i,1);mark();render(1);return;
    case"price-add":p.price.push({kota:"",harga:0,coret:0});mark();render(1);return;
    case"price-del":p.price.splice(j,1);mark();render(1);return;
    case"day-add":p.it.push({judul:"",makan:"",isi:"",hotel:""});mark();render(1);return;
    case"day-del":if(ok("Hapus hari ini?")){p.it.splice(j,1);mark();render(1)}return;
    case"day-up":mv(p.it,j,-1);mark();render(1);return;
    case"day-down":mv(p.it,j,1);mark();render(1);return;
    case"jad-add":{const last=p.jadwal.at(-1)?.bulan;let ym;if(last){const[y,m]=last.split("-").map(Number);const d=new Date(y,m,1);ym=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}else{const d=new Date();ym=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}p.jadwal.push({bulan:ym,tgl:""});mark();render(1);return}
    case"ph-add":{(p.hargaHarian=p.hargaHarian||[]).push({tgl:"",season:"",seat:"",promo:false,harga:["Jakarta","Surabaya","Medan"].map(k=>({kota:k,harga:0,coret:0}))});mark();render(1);return}
    case"ph-del":p.hargaHarian.splice(j,1);mark();render(1);return;
    case"jad-del":p.jadwal.splice(j,1);mark();render(1);return;
    case"jad-rabu":{const r=p.jadwal[j];if(!r.bulan){toast("Pilih bulan dulu.",true);return}
      const[y,m]=r.bulan.split("-").map(Number);const ex=new Map((r.tgl||"").split(/\s+/).filter(Boolean).map(t=>[parseInt(t),t.endsWith("*")]));
      for(let d=1;d<=new Date(y,m,0).getDate();d++)if(new Date(y,m-1,d).getDay()==3&&!ex.has(d))ex.set(d,false);
      r.tgl=[...ex.entries()].sort((x,z)=>x[0]-z[0]).map(([d,s])=>d+(s?"*":"")).join(" ");mark();render(1);return}
    case"js-copy-it":copyText(JSON.stringify(C.packages[pi].it,null,2));return;
    case"js-copy-pkg":{const {...o}=C.packages[pi];copyText(JSON.stringify(o,null,2))}return;
    case"js-copy-fmt":copyText(JSON.stringify([{judul:"Hari 1 Jakarta - Kuala Lumpur",makan:"D",isi:"Tiba di KLIA, city tour, makan malam",hotel:"Hotel bintang 4 Kuala Lumpur"},{judul:"Hari 2 Genting Highland",makan:"B, L, D",isi:"Naik cable car, free time",hotel:"Hotel Genting"}],null,2));return;
    case"js-apply-it":{try{let x=null;try{x=JSON.parse($("#js-it").value)}catch(e){}
      if(x&&!Array.isArray(x)&&typeof x=="object"&&Object.keys(x).some(k=>!ALIAS.it.includes(k)&&k!="detail")){applyPkgJson($("#js-it").value);return}
      const it=normIt($("#js-it").value);if(!ok("Ganti itinerary dengan "+it.length+" hari dari JSON ini?"))return;C.packages[pi].it=it;mark();render(1);toast("Itinerary diterapkan: "+it.length+" hari. Klik Simpan untuk menyimpan.")}catch(e){toast("JSON itinerary tidak valid: "+e.message,1)}return}
    case"seat-apply":{const raw=$("#seat-raw").value,r=parseSeat(raw);if(!r.items.length){toast("Tidak ada tanggal yang terbaca. Pastikan ada baris tanggal dan baris Bus.",1);return}C.seat={raw,judul:r.judul,update:new Date().toISOString().slice(0,10),items:r.items};mark();render(1);toast(r.items.length+" tanggal seat terbaca. Klik Simpan untuk menyimpan.");return}
    case"seat-clear":if(ok("Hapus semua data update seat?")){delete C.seat;mark();render(1)}return;
    case"js-apply-pkg":applyPkgJson($("#js-pkg").value);return;
    case"js-import-new":{try{const L=pkgList($("#js-new").value);const pk=L.map(x=>readPkg(x));
      const bad=pk.findIndex(r=>!r.data.name);if(bad>=0)throw new Error("Paket ke-"+(bad+1)+" belum punya nama");
      const sum=pk.map((r,n)=>(n+1)+". "+r.data.name+" ("+r.rep.slice(1).join(", ")+")"+(r.unk.length?" - dilewati: "+r.unk.join(", "):"")).join("\n");
      if(!ok("Tambahkan "+pk.length+" paket baru?\n\n"+sum))return;
      pk.forEach(r=>{const d=r.data;let s=d.slug||(d.name||"paket").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");while(C.packages.some(q=>q.slug==s))s+="-"+Math.random().toString(36).slice(2,5);
        C.packages.push({slug:s,aktif:true,name:"",type:"3 Negara",route:"",days:"",note:"",img:"",pdf:"",price:[],jadwal:[],it:[],inc:[],exc:[],costs:[],...d,slug:s})});
      mark();render(1);toast(pk.length+" paket ditambahkan. Klik Simpan untuk menyimpan.")}catch(e){toast("JSON tidak valid: "+e.message,1)}return}
    case"trip-set":DOKTRIP=b.dataset.v;{const t=$("#dok-trip");if(t)t.value=DOKTRIP}toast("Foto berikutnya masuk ke folder: "+DOKTRIP);return;
    case"type-set":C.packages[pi].type=b.dataset.t;mark();render(1);return;
    case"terms-fill":if(!(C.packages[pi].terms||[]).length||ok("Ganti syarat paket ini dengan syarat umum?")){C.packages[pi].terms=[...(C.terms||[])];mark();render(1);toast("Syarat umum disalin. Ubah sesuai program ini lalu Simpan.")}return;
    case"json-copy":copyText($("#js-all").value);return;
    case"json-fmt":try{$("#js-all").value=JSON.stringify(JSON.parse($("#js-all").value),null,2);toast("JSON dirapikan")}catch(e){toast("JSON tidak valid: "+e.message,1)}return;
    case"json-dl":{const bl=new Blob([$("#js-all").value],{type:"application/json"}),u=URL.createObjectURL(bl),a=document.createElement("a");a.href=u;a.download="content.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}return;
    case"json-reset":render(1);toast("Dikembalikan ke data saat ini");return;
    case"json-apply":{try{const o=JSON.parse($("#js-all").value);if(!o||!o.site||!Array.isArray(o.packages))throw new Error("Harus punya bagian site dan packages");
      if(!ok("Ganti SELURUH data website dengan JSON ini ("+o.packages.length+" paket)? Perubahan baru tersimpan setelah klik Simpan."))return;
      for(const k of Object.keys(C))delete C[k];Object.assign(C,o);C.packages.forEach(p=>{p.price=p.price||[];p.jadwal=p.jadwal||[];p.it=p.it||[]});C.galeri=C.galeri||[];C.dokumentasi=C.dokumentasi||[];C.flyers=C.flyers||[];C.terms=C.terms||[];pi=null;mark();render(1);toast("JSON diterapkan. Klik Simpan untuk menyimpan ke website.")}catch(e){toast("JSON tidak valid: "+e.message,1)}return}
    case"dok-add":C.dokumentasi.unshift({img:"",judul:"Foto baru",ket:"",trip:DOKTRIP});mark();render(1);return;
    case"dok-del":if(ok("Hapus foto ini?")){C.dokumentasi.splice(i,1);mark();render(1)}return;
    case"dok-up":mv(C.dokumentasi,i,-1);mark();render(1);return;
    case"dok-down":mv(C.dokumentasi,i,1);mark();render(1);return;
    case"gal-add":C.galeri.push({img:"",judul:"Slide baru",ket:"",warna:"#19457d,#0b2447"});mark();render(1);return;
    case"gal-del":if(ok("Hapus slide ini?")){C.galeri.splice(i,1);mark();render(1)}return;
    case"gal-up":mv(C.galeri,i,-1);mark();render(1);return;
    case"gal-down":mv(C.galeri,i,1);mark();render(1);return;
    case"fly-add":C.flyers.push({judul:"Materi baru",file:""});mark();render(1);return;
    case"fly-del":if(ok("Hapus materi ini dari daftar?")){C.flyers.splice(i,1);mark();render(1)}return;
    case"clr":set(b.dataset.p,"");render(1);return;
  }
});

/* ---------- mulai ---------- */
loadSaved();$("#l-repo").value=S.repo;$("#l-branch").value=S.branch;
if(S.token){connect().catch(()=>{$("#login").hidden=false})}
