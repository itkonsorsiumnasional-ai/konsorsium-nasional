/* Panel admin: membaca dan menulis content.json di repositori GitHub lewat GitHub API */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let S={repo:"",branch:"main",token:""},C=null,sha=null,dirty=false,view="home",pi=null;
const PREV={};
const VIEWS=[["home","Ringkasan"],["paket","Paket"],["galeri","Galeri slide"],["dok","Dokumentasi"],["materi","Info product (materi)"],["set","Pengaturan"]];
const TITLES={home:"Ringkasan",paket:"Paket",galeri:"Galeri slide",dok:"Dokumentasi",materi:"Info product (materi)",set:"Pengaturan"};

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
  C.packages=C.packages||[];C.galeri=C.galeri||[];C.dokumentasi=C.dokumentasi||[];C.flyers=C.flyers||[];C.terms=C.terms||[];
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
    p.price=(p.price||[]).filter(x=>x.kota.trim()).map(x=>({kota:x.kota.trim(),harga:+x.harga||0}));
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
async function save(){
  const bad=clean();if(bad){toast(bad,true);return}
  const b=$("#save");b.disabled=true;b.textContent="Menyimpan...";
  try{
    const j=await api("content.json",{method:"PUT",body:JSON.stringify({message:"Admin: update content.json",content:enc(JSON.stringify(C,null,1)),sha,branch:S.branch})});
    sha=j.content.sha;dirty=false;$("#dirty").hidden=true;toast("Tersimpan. Website ikut berubah dalam sekitar 1 menit.");render();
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
  <div class="card"><h2>Paket</h2>${C.packages.map((p,i)=>`<div class="row"><div class="grow"><b>${esc(p.name)}</b><br><span class="muted">${p.price.length?"Mulai dari "+rp(Math.min(...p.price.map(x=>+x.harga||0))):"Harga: hubungi admin"} · ${p.jadwal.length} bulan jadwal</span></div><span class="badge${p.aktif===false?" off":""}">${p.aktif===false?"Disembunyikan":"Tampil"}</span><button class="btn out sm" data-act="pkg-edit" data-i="${i}">Edit</button></div>`).join("")||"<p class='muted'>Belum ada paket.</p>"}</div>`;
}
function viewPaketList(){
  return `<div style="margin-bottom:14px"><button class="btn" data-act="pkg-add">+ Tambah paket</button></div>`+
  C.packages.map((p,i)=>`<div class="row"><img src="${esc(PREV[p.img]||p.img||"galeri/hero.jpg")}" alt=""><div class="grow"><b>${esc(p.name)}</b><br><span class="muted">${esc(p.days)} · ${esc(p.type)}</span></div><span class="badge${p.aktif===false?" off":""}">${p.aktif===false?"Disembunyikan":"Tampil"}</span>
  <div class="acts"><button class="btn out sm" data-act="pkg-up" data-i="${i}" aria-label="Naik">↑</button><button class="btn out sm" data-act="pkg-down" data-i="${i}" aria-label="Turun">↓</button><button class="btn sm" data-act="pkg-edit" data-i="${i}">Edit</button><button class="btn red sm" data-act="pkg-del" data-i="${i}">Hapus</button></div></div>`).join("");
}
function viewPaketEdit(){
  const p=C.packages[pi],b=`packages.${pi}`;
  const others=C.packages.map((q,k)=>k==pi?"":`<option value="${k}">${esc(q.name)}</option>`).join("");
  return `<p><button class="btn out sm" data-act="pkg-back">← Kembali ke daftar paket</button></p><br>
  <div class="card"><h2>Informasi paket</h2><div class="grid2">${field("Nama paket",b+".name")}${field("Alamat paket (huruf kecil, pakai strip)",b+".slug")}
  <label>Jenis<select data-b="${b}.type">${["3 Negara","2 Negara","Thailand","Lainnya"].map(t=>`<option${p.type==t?" selected":""}>${t}</option>`).join("")}</select></label>
  ${field("Durasi",b+".days",{ph:"7 hari 6 malam"})}</div>${field("Rute",b+".route",{ph:"Malaysia - Singapore - Thailand"})}${field("Keunggulan singkat",b+".note",{ph:"Free cable car Genting Highland"})}
  <label class="chk"><input type="checkbox" data-b="${b}.aktif" ${p.aktif!==false?"checked":""}> Tampilkan paket di website</label></div>
  <div class="card"><h2>Foto dan PDF</h2>${imgField("Foto paket",b+".img","galeri")}
  <label>PDF itinerary (kosong = materi/itinerary-${esc(p.slug)}.pdf)</label><p class="muted">${esc(p.pdf||"")}</p><input type="file" accept="application/pdf" data-up="${b}.pdf" data-folder="materi">${p.pdf?`<br><button class="btn out sm" data-act="clr" data-p="${b}.pdf">Pakai PDF bawaan</button>`:""}</div>
  <div class="card"><h2>Harga mulai dari</h2><p class="muted" style="margin-bottom:8px">Kosongkan baris untuk menampilkan "Hubungi admin". Harga terendah dipakai di kartu paket.</p>
  ${p.price.map((x,j)=>`<div class="pr">${field("Kota berangkat",`${b}.price.${j}.kota`)}${field("Harga per orang (Rp)",`${b}.price.${j}.harga`,{num:1})}<button class="btn red sm" data-act="price-del" data-j="${j}">Hapus</button></div>`).join("")}
  <button class="btn out sm" data-act="price-add">+ Tambah harga</button></div>
  <div class="card"><h2>Itinerary</h2>${p.it.map((d,j)=>`<div class="sub"><div class="bar"><span>Hari ${j+1}</span><span class="acts"><button class="btn out sm" data-act="day-up" data-j="${j}">↑</button> <button class="btn out sm" data-act="day-down" data-j="${j}">↓</button> <button class="btn red sm" data-act="day-del" data-j="${j}">Hapus</button></span></div>
  <div class="grid2">${field("Judul hari",`${b}.it.${j}.judul`)}${field("Makan (contoh: B, L, D)",`${b}.it.${j}.makan`)}</div>${field("Isi acara",`${b}.it.${j}.isi`,{text:1,rows:4})}${field("Hotel",`${b}.it.${j}.hotel`)}</div>`).join("")}
  <button class="btn out sm" data-act="day-add">+ Tambah hari</button>${others?` &nbsp; <select id="cp-it" style="display:inline-block;width:auto"><option value="">Salin itinerary dari...</option>${others}</select>`:""}</div>
  <div class="card"><h2>Termasuk, tidak termasuk, biaya</h2>${field("Termasuk (satu baris satu poin)",b+".inc",{area:1})}${field("Tidak termasuk",b+".exc",{area:1})}${field("DP dan biaya lain",b+".costs",{area:1,rows:6})}</div>
  <div class="card"><h2>Jadwal keberangkatan</h2><p class="muted" style="margin-bottom:8px">Tulis tanggal dipisah spasi. Tanda * di belakang tanggal = high season (merah). Tanggal yang sudah lewat disembunyikan otomatis.</p>
  ${p.jadwal.map((j,k)=>`<div class="jr"><label>Bulan<input type="month" data-b="${b}.jadwal.${k}.bulan" value="${esc(j.bulan)}"></label><label>Tanggal<input data-b="${b}.jadwal.${k}.tgl" value="${esc(j.tgl)}" placeholder="7 14 21* 28"></label><span class="acts"><button class="btn out sm" data-act="jad-rabu" data-j="${k}">Isi semua Rabu</button> <button class="btn red sm" data-act="jad-del" data-j="${k}">Hapus</button></span></div>`).join("")}
  <button class="btn out sm" data-act="jad-add">+ Tambah bulan</button>${others?` &nbsp; <select id="cp-jad" style="display:inline-block;width:auto"><option value="">Salin jadwal dari...</option>${others}</select>`:""}</div>`;
}
function viewGaleri(){
  return `<div class="hint">Slide tampil di bagian biru beranda. Tanpa foto, slide berupa kartu teks berwarna.</div><div style="margin-bottom:14px"><button class="btn" data-act="gal-add">+ Tambah slide</button></div>`+
  C.galeri.map((g,i)=>`<div class="card"><div class="bar" style="display:flex;justify-content:space-between;margin-bottom:8px"><b>Slide ${i+1}</b><span class="acts"><button class="btn out sm" data-act="gal-up" data-i="${i}">↑</button> <button class="btn out sm" data-act="gal-down" data-i="${i}">↓</button> <button class="btn red sm" data-act="gal-del" data-i="${i}">Hapus</button></span></div>
  <div class="grid2">${field("Judul",`galeri.${i}.judul`)}${field("Keterangan",`galeri.${i}.ket`)}</div>${imgField("Foto",`galeri.${i}.img`,"galeri")}</div>`).join("");
}
function viewDok(){
  return `<div class="hint">Foto di sini tampil di halaman <b>Dokumentasi</b>. Bisa diperbesar saat diklik. Pakai foto landscape.</div><div style="margin-bottom:14px"><button class="btn" data-act="dok-add">+ Tambah foto</button></div>`+
  C.dokumentasi.map((g,i)=>`<div class="card"><div class="bar" style="display:flex;justify-content:space-between;margin-bottom:8px"><b>Foto ${i+1}</b><span class="acts"><button class="btn out sm" data-act="dok-up" data-i="${i}">↑</button> <button class="btn out sm" data-act="dok-down" data-i="${i}">↓</button> <button class="btn red sm" data-act="dok-del" data-i="${i}">Hapus</button></span></div>
  <div class="grid2">${field("Judul",`dokumentasi.${i}.judul`)}${field("Keterangan (lokasi, tanggal)",`dokumentasi.${i}.ket`)}</div>${imgField("Foto",`dokumentasi.${i}.img`,"galeri")}</div>`).join("");
}
function viewMateri(){
  return `<div class="hint">File di sini tampil di halaman <b>Info Product</b> sebagai tombol download untuk agent. Boleh gambar (flyer) atau PDF.</div><div style="margin-bottom:14px"><button class="btn" data-act="fly-add">+ Tambah materi</button></div>`+
  C.flyers.map((f,i)=>`<div class="card"><div class="bar" style="display:flex;justify-content:space-between;margin-bottom:8px"><b>Materi ${i+1}</b><button class="btn red sm" data-act="fly-del" data-i="${i}">Hapus</button></div>
  ${field("Nama materi",`flyers.${i}.judul`)}<p class="muted">${esc(f.file||"Belum ada file")}</p><input type="file" accept="image/*,application/pdf" data-up="flyers.${i}.file" data-folder="materi"></div>`).join("")||"<p class='muted'>Belum ada materi.</p>";
}
function viewSet(){
  return `<div class="card"><h2>Kontak</h2><div class="grid2">${field("Nomor WhatsApp (format 62...)","site.wa",{ph:"6281932825098"})}${field("Nomor tampilan","site.waDisplay",{ph:"0819 3282 5098"})}</div>${field("Alamat website","site.domain")}</div>
  ${(get("site.kantor")||[]).map((_,i)=>`<div class="card"><h2>Kantor ${i+1}</h2><div class="grid2">${field("Jenis (Kantor Pusat / Cabang)",`site.kantor.${i}.jenis`)}${field("Nama kantor",`site.kantor.${i}.nama`)}</div>${field("Alamat (satu baris satu bagian)",`site.kantor.${i}.alamat`,{area:1,rows:3})}${field("Telepon",`site.kantor.${i}.telp`)}${field("Alamat untuk Google Maps (lengkap supaya titik tepat)",`site.kantor.${i}.peta`,{text:1})}</div>`).join("")}
  <div class="card"><h2>Media sosial (tombol melayang)</h2><p class="muted">Tempel link profil lengkap. Kosongkan kalau belum ada, tombolnya tidak akan tampil.</p><div class="grid2">${field("Instagram","site.sosmed.instagram",{ph:"https://instagram.com/akunkamu"})}${field("TikTok","site.sosmed.tiktok",{ph:"https://tiktok.com/@akunkamu"})}${field("Threads","site.sosmed.threads",{ph:"https://threads.net/@akunkamu"})}${field("Facebook","site.sosmed.facebook",{ph:"https://facebook.com/halamankamu"})}</div></div>
  <div class="card"><h2>Teks beranda</h2>${field("Judul (bagian putih)","home.heroA")}${field("Judul (bagian emas)","home.heroB")}${field("Sub judul","home.heroSub",{text:1})}${field("Deskripsi footer","site.tagline",{text:1})}</div>
  <div class="card"><h2>Pita berjalan di atas website</h2>${field("Satu baris satu kalimat","site.ticker",{area:1,rows:5})}</div>
  <div class="card"><h2>Kota berangkat (kalkulator pesanan)</h2>${field("Satu baris satu kota","site.kota",{area:1,rows:7})}</div>
  <div class="card"><h2>Syarat dan ketentuan</h2>${field("Satu baris satu poin","terms",{area:1,rows:14})}</div>`;
}
function render(keepScroll){
  const y=scrollY;
  $("#nav").innerHTML=VIEWS.map(([k,t])=>`<button data-act="nav" data-v="${k}" class="${k==view?"on":""}">${t}</button>`).join("");
  $("#title").textContent=view=="paket"&&pi!=null?"Edit paket":TITLES[view];
  $("#main").innerHTML=view=="home"?viewHome():view=="paket"?(pi==null?viewPaketList():viewPaketEdit()):view=="galeri"?viewGaleri():view=="dok"?viewDok():view=="materi"?viewMateri():viewSet();
  if(keepScroll)scrollTo(0,y);
}

/* ---------- interaksi ---------- */
document.addEventListener("input",e=>{
  const el=e.target.closest("[data-b]");if(!el)return;
  let v;if(el.type=="checkbox")v=el.checked;else if(el.hasAttribute("data-lines"))v=el.value.split("\n");else if(el.hasAttribute("data-num"))v=+el.value.replace(/\D/g,"")||0;else v=el.value;
  set(el.dataset.b,v);
});
document.addEventListener("change",async e=>{
  const el=e.target;
  if(el.id=="cp-it"&&el.value!==""){if(confirm("Itinerary paket ini akan diganti dengan salinan. Lanjut?")){C.packages[pi].it=JSON.parse(JSON.stringify(C.packages[+el.value].it));mark();render(1)}else el.value="";return}
  if(el.id=="cp-jad"&&el.value!==""){if(confirm("Jadwal paket ini akan diganti dengan salinan. Lanjut?")){C.packages[pi].jadwal=JSON.parse(JSON.stringify(C.packages[+el.value].jadwal));mark();render(1)}else el.value="";return}
  if(el.dataset.up&&el.files[0]){
    el.disabled=true;toast("Mengunggah file...");
    try{const path=await upload(el.files[0],el.dataset.folder);set(el.dataset.up,path);toast("File terunggah. Klik Simpan perubahan untuk memasangnya.");render(1)}
    catch(x){toast(x.status==403||x.status==401?"Token tidak punya izin menulis.":"Gagal mengunggah ("+x.message+").",true);el.disabled=false}
  }
});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-act]");if(!b)return;
  const a=b.dataset.act,i=+b.dataset.i,j=+b.dataset.j,p=C&&pi!=null?C.packages[pi]:null;
  const ok=m=>confirm(m);
  switch(a){
    case"nav":if(view!=b.dataset.v){view=b.dataset.v;pi=null;render();scrollTo(0,0)}return;
    case"pkg-edit":view="paket";pi=i;render();scrollTo(0,0);return;
    case"pkg-back":pi=null;render();return;
    case"pkg-add":C.packages.push({slug:"paket-baru-"+Date.now().toString(36).slice(-4),aktif:true,name:"Paket baru",type:"3 Negara",route:"",days:"",note:"",img:"",pdf:"",price:[],jadwal:[],it:[],inc:[],exc:[],costs:[]});pi=C.packages.length-1;mark();render();scrollTo(0,0);return;
    case"pkg-del":if(ok(`Hapus paket "${C.packages[i].name}"? Untuk sementara, lebih aman memakai opsi "Tampilkan paket" dimatikan.`)){C.packages.splice(i,1);mark();render()}return;
    case"pkg-up":mv(C.packages,i,-1);mark();render(1);return;
    case"pkg-down":mv(C.packages,i,1);mark();render(1);return;
    case"price-add":p.price.push({kota:"",harga:0});mark();render(1);return;
    case"price-del":p.price.splice(j,1);mark();render(1);return;
    case"day-add":p.it.push({judul:"",makan:"",isi:"",hotel:""});mark();render(1);return;
    case"day-del":if(ok("Hapus hari ini?")){p.it.splice(j,1);mark();render(1)}return;
    case"day-up":mv(p.it,j,-1);mark();render(1);return;
    case"day-down":mv(p.it,j,1);mark();render(1);return;
    case"jad-add":{const last=p.jadwal.at(-1)?.bulan;let ym;if(last){const[y,m]=last.split("-").map(Number);const d=new Date(y,m,1);ym=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}else{const d=new Date();ym=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}p.jadwal.push({bulan:ym,tgl:""});mark();render(1);return}
    case"jad-del":p.jadwal.splice(j,1);mark();render(1);return;
    case"jad-rabu":{const r=p.jadwal[j];if(!r.bulan){toast("Pilih bulan dulu.",true);return}
      const[y,m]=r.bulan.split("-").map(Number);const ex=new Map((r.tgl||"").split(/\s+/).filter(Boolean).map(t=>[parseInt(t),t.endsWith("*")]));
      for(let d=1;d<=new Date(y,m,0).getDate();d++)if(new Date(y,m-1,d).getDay()==3&&!ex.has(d))ex.set(d,false);
      r.tgl=[...ex.entries()].sort((x,z)=>x[0]-z[0]).map(([d,s])=>d+(s?"*":"")).join(" ");mark();render(1);return}
    case"dok-add":C.dokumentasi.unshift({img:"",judul:"Foto baru",ket:""});mark();render(1);return;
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
