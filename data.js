/* PENGATURAN KONSORSIUM NASIONAL - ubah di sini, semua halaman ikut berubah */
const SITE = { name:"Konsorsium Nasional", wa:"6281932825098", waDisplay:"0819 3282 5098", domain:"www.konsorsiumnasional.com" };

const D1="Meeting point Bandara KLIA. Peserta berangkat dari kota masing-masing sesuai jadwal penerbangan. Tiba di Kuala Lumpur, dijemput local guide Malaysia dan diantar ke hotel untuk beristirahat (makan siang dan makan malam dilakukan sendiri di sekitar hotel). Acara bebas.";
const D2="Selesai makan pagi menuju Genting Highland (photo stop), pusat hiburan keluarga dan arena bermain kasino, dengan Cable Car (free). Makan siang di restoran lokal, Batu Cave Temple (photo stop), berbelanja makanan lokal Malaysia, Istana Negara (photo stop), KLCC Petronas Twin Tower (photo stop), Chocolate Factory, Putrajaya (photo stop) pusat pemerintahan Malaysia, makan malam di restoran lokal, lanjut ke Johor Bahru, check in hotel, istirahat dan acara bebas.";
const D3="Setelah makan pagi menyeberang perbatasan ke Singapore. Jewel Changi Airport (photo stop), Merlion Park (photo stop), makan siang di restoran lokal, Sentosa Island, Universal Studio (photo stop), belanja di Singapore souvenir center, Gardens By The Bay (photo stop), Orchard Road, lalu keluar Singapore menuju Melaka. Makan malam di restoran lokal, check in hotel, istirahat dan acara bebas.";
const MK="Setelah makan pagi, tour Melaka (photo stop): Gedung Merah, Benteng Portugis, Jonker Street, dll. Lanjut ke Kuala Lumpur, makan siang di restoran lokal, check in hotel, istirahat dan acara bebas.";
const PATTAYA="Sarapan dan check out hotel. Honey Bee Farm, Great and Grand Sweet Destination, The Valley of Dinosaurs, Nongnooch Village (termasuk Thai Culture dan Elephant Show), makan siang prasmanan di Nongnooch Village, Laser Buddha Hill, Erawadee Herb Shop, Pattaya Beach at Hard Rock Cafe, optional cabaret show, makan malam di restoran lokal, check in hotel di Pattaya.";

const H1=["Kuala Lumpur","(No Meal)",D1];

const IT7=[
 ["Kuala Lumpur","No Meal",D1,"Alamis Hotel / setaraf *3 Kuala Lumpur"],
 ["Kuala Lumpur - Genting Highland - Putrajaya - Johor Bahru","B, L, D",D2,"Millesime Hotel / setaraf *3 Johor Bahru"],
 ["Johor Bahru - Singapore City Tour - Melaka","B, L, D",D3,"Balik Pulau Hotel / setaraf *3 Melaka"],
 ["Melaka - Dannok (Thailand)","B, L, D","Setelah makan pagi, tour Melaka (photo stop): Gedung Merah, Benteng Portugis, Jonker Street, dll. Lanjut ke Dannok (Thailand), makan siang dan makan malam di restoran lokal, check in hotel, istirahat dan acara bebas.","M Hotel / setaraf *3 Dannok"],
 ["Hatyai City Tour (Thailand)","B, L","Erawadee Thai Herbal Shop, belanja oleh-oleh di Toko Kaos Kaysorn, produk lokal di Nora Plaza (barang kulit khas Thailand), makan siang di restoran lokal, Sleeping Buddha (Wat Phranon Laem Pho), Samila Beach, Mermaid Statue, Hatyai Floating Market (buka khusus weekend) untuk makan malam masing-masing, lalu check in hotel.","ATK Garden Hotel / setaraf *3 Hatyai"],
 ["Hatyai - Kuala Lumpur","B, L, D","Setelah makan pagi menuju Kuala Lumpur, makan siang dan makan malam di restoran lokal, check in hotel, acara bebas.","Alamis Hotel / setaraf *3 Kuala Lumpur"],
 ["Transfer Out","B","Waktu bebas sambil menunggu jadwal penerbangan ke kota masing-masing, lalu diantar ke KLIA. Acara tour selesai.",""]];
const IT8=[
 ["Kuala Lumpur","No Meal",D1,"Kingston 20 Hotel / setaraf *3 Kuala Lumpur"],
 ["Kuala Lumpur - Genting Highland - Putrajaya - Johor Bahru","B, L, D",D2,"Millesime Hotel / setaraf *3 Johor Bahru"],
 ["Johor Bahru - Singapore City Tour - Melaka","B, L, D",D3,"Kingston 17 Hotel / setaraf *3 Melaka"],
 ["Melaka - Kuala Lumpur","B, L",MK,"Kingston 05 Hotel / setaraf *3 Kuala Lumpur"],
 ["Kuala Lumpur - Bangkok (Thailand)","B","Selesai makan pagi, diantar ke bandara untuk penerbangan ke Bangkok. Tiba di Bangkok dijemput guide, check in hotel, istirahat dan acara bebas.","Thomson Hotel / setaraf *3 Bangkok"],
 ["Bangkok - Pattaya","B, L, D",PATTAYA,"The Season Hotel / setaraf *3 Pattaya"],
 ["Pattaya - Bangkok","B, Lunch Coupon","Sarapan dan check out, kembali ke Bangkok. Gems Gallery Museum, Dried Food Center, Platinum Fashion Mall (makan siang kupon THB150/pax), Wat Arun, perahu wisata Chaophraya River ke Icon Siam dan Sook Siam Floating Market, makan malam biaya sendiri di Asiatique the Riverfront, check in hotel.","Thomson Hotel / setaraf *3 Bangkok"],
 ["Departure","B","Setelah sarapan di hotel, menunggu penjemputan ke bandara.",""]];
const IT4=[IT7[0],IT7[1],IT7[2],
 ["Melaka - Transfer Out","B, L","Setelah makan pagi, tour Melaka (photo stop): Gedung Merah, Benteng Portugis, Jonker Street, dll. Lanjut ke Kuala Lumpur, makan siang di restoran lokal, lalu diantar ke KLIA. Acara tour selesai.",""]];
const IT5=[IT7[0],IT7[1],IT7[2],
 ["Melaka - Kuala Lumpur","B, L",MK,"Alamis Hotel / setaraf *3 Kuala Lumpur"],
 ["Transfer Out","B","Waktu bebas sambil menunggu jadwal penerbangan ke kota masing-masing. Acara tour selesai.",""]];

/* Jadwal: tanda * = high season */
const S7={"2026-12":"2 9 16* 23* 24* 27* 28* 29* 30*","2027-01":"6 13 20 27","2027-02":"1","2027-03":"6* 7* 8* 9* 10* 11* 12* 17* 24 31","2027-04":"7 14 21 28","2027-05":"5 12 19 26","2027-06":"2 9 16 23* 24* 25* 30*","2027-07":"1* 2* 3* 7 14 21 28","2027-08":"4 11 18 25","2027-09":"1 8 15 22 29","2027-10":"6 13 20 27","2027-11":"3 10 17 24","2027-12":"1 8 15 22* 23* 24* 27* 28* 29* 30* 31*"};
const SS={"2026-12":"2 9 16* 23* 24* 27* 31*","2027-01":"6 13 20 27","2027-03":"6* 7* 8* 9* 10* 11* 12* 17 24 31","2027-04":"7 14 21 28","2027-05":"5 19 26","2027-06":"9 16 23* 24* 25* 30*","2027-07":"1* 2* 3* 7 14 21 28","2027-08":"4 11 18 25","2027-09":"1 8 15 22 29","2027-10":"6 13 20 27","2027-11":"3 10 17 24","2027-12":"1 8 15 22* 23* 24* 27* 28* 29* 30* 31*"};

const inc=(n,star)=>["Tiket pesawat pulang pergi","Bus pariwisata AC",`${n} malam hotel bintang ${star} setaraf, twin/triple`,"Makan sesuai jadwal itinerary","Tiket masuk wisata yang tercantum","Pemandu wisata berpengalaman"];
const exc=(tip,ins)=>["Bagasi pesawat pulang pergi","Optional tour","Single supplement",`Tipping guide dan driver Rp ${tip}/orang`,ins,"Makan dan minum di luar program","Pengeluaran pribadi"];
const INS="Asuransi perjalanan cover Covid-19 Rp 170.000/orang (opsional)";
const DP=["DP (low / peak) dari Jakarta, Medan, Padang, Banda Aceh: Rp 3.500.000 / Rp 5.500.000","DP dari Surabaya, Yogyakarta: Rp 4.500.000 / Rp 6.500.000","DP dari kota lain: Rp 5.500.000 / Rp 7.500.000","DP Land Tour Only: Rp 2.500.000 / Rp 3.500.000","Pelunasan 20 hari (low) atau 25 hari (peak) sebelum berangkat"];

/* img: foto produk, taruh di folder galeri/ lalu isi, contoh img:"galeri/3-negara-7d6n.jpg" (kosong = kartu biru polos) */
/* price: [kota, harga]. Array kosong = "Hubungi admin" */
const PACKAGES=[
 {slug:"3-negara-7d6n",img:"tour-3-negara-7d6n.png",name:"Tour 3 Negara Asia 7D6N",type:"3 Negara",route:"Malaysia - Singapore - Thailand (Hat Yai)",days:"7 hari 6 malam",
  price:[["Medan",5950000],["Jakarta",6650000],["Surabaya",6990000]],sched:S7,it:IT7,inc:inc(6,"3/4"),exc:exc("650.000",INS),
  costs:["Single supplement: Rp 1.950.000 (low) / Rp 2.750.000 (peak)",...DP],note:"Free cable car Genting Highland"},
 {slug:"3-negara-8d7n",img:"tour-3-negara-bangkok-pattaya-8d7n.png",name:"Tour 3 Negara Asia 8D7N Bangkok Pattaya",type:"3 Negara",route:"Malaysia - Singapore - Bangkok - Pattaya",days:"8 hari 7 malam",
  price:[],sched:SS,it:IT8,inc:inc(7,"3"),exc:exc("700.000","Asuransi perjalanan"),
  costs:["Single supplement: Rp 3.000.000 (low) / Rp 4.000.000 (peak)","DP low season: dari Jakarta Rp 6.500.000, dari Surabaya Rp 8.500.000, Land Tour Only Rp 3.500.000","Pelunasan 20 hari sebelum berangkat"],note:"Free cable car Genting Highland"},
 {slug:"2-negara-4d3n",img:"tour-2-negara-4d3n.png",name:"Tour 2 Negara 4D3N",type:"2 Negara",route:"Malaysia - Singapore",days:"4 hari 3 malam",
  price:[],sched:SS,it:IT4,inc:["Bagasi kabin 7 kg",...inc(3,"3")],exc:exc("550.000",INS),costs:["Single supplement: Rp 1.450.000 (low) / Rp 2.200.000 (peak)",...DP],note:"Free cable car Genting Highland"},
 {slug:"2-negara-5d4n",img:"tour-2-negara-5d4n.png",name:"Tour 2 Negara 5D4N",type:"2 Negara",route:"Malaysia - Singapore",days:"5 hari 4 malam",
  price:[],sched:SS,it:IT5,inc:["Bagasi kabin 7 kg",...inc(4,"3")],exc:exc("550.000",INS),costs:["Single supplement: Rp 1.700.000 (low) / Rp 2.450.000 (peak)",...DP],note:"Free cable car Genting Highland"}];

/* Flyer: taruh file di folder materi/ lalu isi, contoh {judul:"Flyer 3 Negara",file:"materi/flyer-3-negara.jpg"} */
const FLYERS=[];

const TERMS=["Tour gabungan. Peserta berangkat dan check in mandiri, bertemu tim di Bandara KLIA (paket 8D7N juga di Bandara BKK).",
"Pendaftar 1 orang bersedia digabung dengan tamu berjenis kelamin sama, maksimal 3 orang sekamar.",
"Nama sesuai paspor. Paspor berlaku minimal 7 bulan saat berangkat, salinan dikirim saat daftar.",
"Wajib vaksin booster.","Pesawat AirAsia atau setaraf. Bagasi kabin 7 kg, koper maksimal 20 inci.",
"Jadwal ditentukan Konsorsium Nasional. Grup WhatsApp keberangkatan dibuat H-4, tim handling tersedia untuk keberangkatan dari Jakarta.",
"Wajib mengunjungi dan masuk toko program pemerintah.","Peserta sehat jasmani dan rohani. Peserta hamil wajib membawa surat dokter.",
"Imigrasi berhak menolak peserta; seluruh biaya akibatnya ditanggung peserta. Jika visa ditolak, biaya visa, asuransi, DP, dan biaya yang sudah dibayarkan tidak kembali.",
"Perubahan dan pembatalan maskapai mengikuti kebijakan maskapai. Biaya reschedule akibat force majeure, bandara tutup, atau penyakit ditanggung peserta.",
"Transportasi penghubung dari dan ke bandara bukan tanggung jawab Konsorsium. Disarankan tiket yang bisa refund atau pindah tanggal.",
"Batal sebelum 30 hari keberangkatan: DP hangus. Sudah masuk 30 hari: wajib pelunasan.",
"DP dan pelunasan tidak dapat dikembalikan dengan alasan apa pun (termasuk meninggal dunia dan kecelakaan medis), tidak dapat dipindahtangankan atau dipindah jadwal. Harga promo tidak bisa cancel atau refund.",
"Pengaturan kamar mempertimbangkan jenis kelamin dan keluarga. Jumlah ganjil: triple room.",
"Itinerary dapat berubah mengikuti kondisi lapangan, cuaca, atau force majeure. Harga dapat berubah sebelum ada transaksi.",
"Tour leader berhak mengeluarkan peserta yang membuat kerusuhan atau merugikan negara yang dikunjungi, tanpa pengembalian biaya.",
"Dengan membayar DP atau pelunasan, peserta dianggap sudah membaca dan menyetujui syarat dan ketentuan."];

/* GALERI SLIDE di beranda. Tambah foto: taruh file di folder galeri/ lalu isi img, contoh:
   {img:"galeri/genting.jpg", judul:"Genting Highland", ket:"Free cable car"}
   Tanpa img, slide tampil sebagai kartu teks berwarna. */
const GALERI=[
 {img:"",judul:"Kuala Lumpur",ket:"Petronas Twin Tower, Batu Cave, Putrajaya",warna:"#19457d,#0b2447"},
 {img:"",judul:"Genting Highland",ket:"Free cable car untuk semua peserta",warna:"#2d6cb5,#19457d"},
 {img:"",judul:"Singapore",ket:"Merlion Park, Sentosa, Gardens By The Bay",warna:"#0b2447,#2d6cb5"},
 {img:"",judul:"Hat Yai, Thailand",ket:"Sleeping Buddha, Samila Beach, Floating Market",warna:"#19457d,#0f3a6b"},
 {img:"",judul:"Bangkok dan Pattaya",ket:"Wat Arun, Nongnooch Village, Icon Siam",warna:"#2d6cb5,#0b2447"}];
