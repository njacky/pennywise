# Product Requirements Document (PRD)
**Nama Produk:** pennywise (Bot Telegram Pencatat Keuangan Pribadi)
**Tanggal Dokumen:** 30 April 2026
**Status:** Draft

---

## 1. Ringkasan Eksekutif (ExeTelegramcutive Summary)
Pennywise adalah chatbot berbasis telegram yang dirancang untuk membantu individu mencatat, melacak, dan mengelola keuangan (pemasukan dan pengeluaran) mereka sehari-hari. Dengan menggunakan antarmuka chat Telegram yang sudah familiar, pengguna dapat dengan mudah mencatat transaksi tanpa perlu menginstal aplikasi tambahan.

## 2. Tujuan Proyek (Project Goals)
- **Kemudahan Akses:** Menyediakan cara tercepat untuk mencatat keuangan langsung dari aplikasi pesan instan yang dibuka setiap hari.
- **Akurasi Data:** Mengurangi kelupaan pengguna dalam mencatat pengeluaran kecil berkat proses pencatatan yang sangat instan.
- **Kesadaran Finansial:** Memberikan visibilitas instan terhadap saldo dan arus kas melalui laporan sederhana.

## 3. Target Pengguna (User Persona)
- **Nama Profil:** Pekerja Kantoran / Mahasiswa / Freelancer
- **Masalah:** Sulit konsisten menggunakan aplikasi pencatat keuangan karena merasa ribet harus membuka aplikasi terpisah.
- **Kebutuhan:** Cara cepat untuk mengetik pengeluaran sesaat setelah transaksi terjadi.

## 4. Persyaratan Fungsional (Functional Requirements)

### 4.1. Manajemen Transaksi

| Fitur | Perintah | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Pencatatan Pemasukan** | `/masuk [nominal] [kategori] [dompet] [keterangan]` | `/masuk 5000000 Gaji BCA Gaji Bulanan` | Menyimpan data, menambah saldo dompet terkait, dan merespons konfirmasi. |
| **Pencatatan Pengeluaran** | `/keluar [nominal] [kategori] [dompet] [keterangan]` | `/keluar 50000 Makanan Gopay Makan Siang` | Menyimpan data, mengurangi saldo dompet terkait, dan merespons konfirmasi. |
| **Pengecekan Saldo Total** | `/saldo` | `/saldo` | Menampilkan total saldo gabungan dari semua dompet digital/rekening. |
| **Pengecekan Saldo Dompet**| `/saldo [dompet]` | `/saldo Gopay` | Menampilkan saldo spesifik untuk dompet digital atau rekening yang dipilih. |

### 4.2. Pelaporan (Reporting)

| Fitur | Perintah | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Laporan Harian/Mingguan** | `/laporan` | `/laporan` | Menampilkan 5-10 transaksi terakhir beserta ringkasan (Total Pemasukan, Total Pengeluaran, Saldo). |
| **Laporan Spesifik** *(Masa Depan)* | `/laporan [bulan]` | `/laporan april` | Menampilkan rekapitulasi pada bulan tertentu. |

### 4.3. Manajemen Kategori & Dompet Digital

| Fitur | Perintah | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Tambah Dompet** | `/dompet baru [nama_dompet]` | `/dompet baru Gopay` | Mendaftarkan dompet digital/rekening baru. |
| **Daftar Dompet** | `/dompet list` | `/dompet list` | Menampilkan daftar dompet digital yang terdaftar beserta saldonya. |
| **Tambah Kategori** | `/kategori baru [nama_kategori]` | `/kategori baru Makanan` | Menambahkan kategori baru untuk transaksi. |
| **Daftar Kategori** | `/kategori list` | `/kategori list` | Menampilkan semua kategori yang tersedia. |

### 4.4. Manajemen Akses & Berlangganan (Subscription)

Sebelum dapat menggunakan fitur utama bot, pengguna harus melakukan verifikasi dan pembayaran (jika menerapkan sistem langganan premium/berbayar).

| Fitur | Perintah | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Pendaftaran Pengguna** | `/daftar` | `/daftar` | Memulai proses pendaftaran dan verifikasi nomor/ID Telegram. |
| **Status Langganan** | `/status_langganan` | `/status_langganan` | Menampilkan masa aktif bot dan status langganan. |
| **Pembayaran** | `/bayar` | `/bayar` | Memberikan instruksi dan tautan pembayaran/QRIS untuk memperpanjang akses bot. |

### 4.5. Budget Tracking (Anggaran)

| Fitur | Perintah | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Set Budget Kategori** | `/budget set [kategori] [nominal]` | `/budget set Makanan 1500000` | Mengatur batas pengeluaran (budget) bulanan untuk kategori tertentu. |
| **Status Budget** | `/budget status` | `/budget status` | Menampilkan progres pengeluaran terhadap budget yang telah diatur (sisa budget). |

### 4.6. Manajemen Tagihan & Kewajiban

| Fitur | Perintah | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Tambah Tagihan/Hutang** | `/tagihan tambah [nama] [nominal] [tgl_jatuh_tempo]` | `/tagihan tambah Netflix 186000 25` | Mencatat kewajiban yang harus dibayar pada tanggal tertentu. |
| **Bayar Tagihan** | `/tagihan bayar [nama]` | `/tagihan bayar Netflix` | Menandai tagihan sudah dibayar dan otomatis memotong saldo dompet. |
| **Daftar Tagihan** | `/tagihan list` | `/tagihan list` | Menampilkan semua tagihan yang belum dibayar beserta tanggal jatuh temponya. |

### 4.7. Bantuan & Panduan

| Fitur | Perintah | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Daftar Perintah** | `/help` atau `/bantuan` | `/help` | Menampilkan daftar lengkap semua perintah (command) yang didukung oleh bot. |

### 4.8. Manajemen Kesalahan (Error Handling)
- Jika format salah (misal `/masuk abc gaji`), bot harus membalas dengan panduan format yang benar.
- Jika perintah tidak dikenali, bot menampilkan menu *Help/Bantuan*.

### 4.9. Fitur Tambahan (Keamanan & Anti-Spam)

Untuk mencegah penyalahgunaan bot oleh program otomatis (spam), diterapkan sistem verifikasi CAPTCHA.

| Fitur | Perintah / Trigger | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Tantangan CAPTCHA** | Otomatis saat pengguna pertama kali mengakses `/start` atau `/daftar` | *Bot mengirimkan soal matematika sederhana (misal: "Berapa 5 + 7?")* | Memblokir akses ke fitur lain sampai pengguna menjawab dengan benar. |
| **Jawab CAPTCHA** | Mengetik jawaban langsung atau via tombol inline | `12` | Memvalidasi jawaban. Jika benar, pendaftaran dilanjutkan. Jika salah, memberikan soal baru. |

### 4.10. Peringatan Limit Pengeluaran (Spending Limit Alert)

Sistem peringatan otomatis yang akan memberi notifikasi kepada pengguna ketika total pengeluaran bulanan mencapai atau melampaui batas yang ditentukan. **Batas default: Rp1.500.000/bulan.**

| Fitur | Perintah / Trigger | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Peringatan Otomatis** | Otomatis saat `/keluar` dieksekusi dan total pengeluaran bulan berjalan ≥ limit | *Pengguna mencatat `/keluar 200000 Belanja Gopay`* | ⚠️ Menampilkan pesan peringatan: "Total pengeluaran bulan ini sudah mencapai Rp1.750.000 (melebihi limit Rp1.500.000). Harap bijak dalam pengeluaran!" beserta ringkasan pengeluaran per kategori. |
| **Set Limit Kustom** | `/limit set [nominal]` | `/limit set 2000000` | Mengatur batas limit pengeluaran bulanan menjadi Rp2.000.000. |
| **Cek Status Limit** | `/limit status` | `/limit status` | Menampilkan: limit saat ini, total pengeluaran bulan berjalan, sisa limit, dan persentase penggunaan. |
| **Reset Limit ke Default** | `/limit reset` | `/limit reset` | Mengembalikan limit ke default Rp1.500.000. |

**Mekanisme Peringatan:**
- 🟢 **Normal (0-70%):** Tidak ada peringatan.
- 🟡 **Peringatan Awal (70-99%):** Saat pengeluaran mencapai 70% dari limit, bot mengirim notifikasi: *"Pengeluaran kamu sudah mencapai 70% dari limit bulanan."*
- 🔴 **Limit Terlampaui (≥100%):** Setiap kali mencatat pengeluaran baru setelah melampaui limit, bot mengirim peringatan keras dengan emoji ⚠️ dan ringkasan pengeluaran.

### 4.11. Mutasi Transaksi (Transaction History / Mutation)

Fitur untuk mengecek riwayat dan rekapitulasi total pemasukan serta pengeluaran pengguna dalam periode tertentu.

| Fitur | Perintah | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Mutasi Keseluruhan** | `/mutasi` | `/mutasi` | Menampilkan ringkasan total pemasukan, total pengeluaran, dan selisih (net) untuk bulan berjalan. |
| **Mutasi Harian** | `/mutasi hari ini` | `/mutasi hari ini` | Menampilkan total pemasukan & pengeluaran hari ini beserta daftar transaksi. |
| **Mutasi Mingguan** | `/mutasi minggu ini` | `/mutasi minggu ini` | Menampilkan total pemasukan & pengeluaran minggu berjalan. |
| **Mutasi Bulanan** | `/mutasi [bulan]` | `/mutasi april` | Menampilkan rekapitulasi total pemasukan & pengeluaran pada bulan tertentu. |
| **Mutasi per Dompet** | `/mutasi dompet [nama_dompet]` | `/mutasi dompet Gopay` | Menampilkan riwayat mutasi (masuk & keluar) khusus dompet tertentu. |
| **Mutasi per Kategori** | `/mutasi kategori [nama_kategori]` | `/mutasi kategori Makanan` | Menampilkan total pengeluaran/pemasukan pada kategori tertentu. |
| **Mutasi Rentang Tanggal** | `/mutasi dari [tgl_awal] sampai [tgl_akhir]` | `/mutasi dari 01-04-2026 sampai 30-04-2026` | Menampilkan rekapitulasi transaksi dalam rentang tanggal kustom. |

**Contoh Format Respons `/mutasi`:**
```
📊 Mutasi Bulan Mei 2026

💰 Total Pemasukan  : Rp  5.000.000
💸 Total Pengeluaran: Rp  1.750.000
━━━━━━━━━━━━━━━━━━━━━━━━━━
📈 Selisih (Net)    : +Rp 3.250.000

📋 Rincian Pengeluaran per Kategori:
  • Makanan    : Rp 800.000 (45.7%)
  • Transport  : Rp 500.000 (28.6%)
  • Belanja    : Rp 450.000 (25.7%)

📋 Rincian Pemasukan per Kategori:
  • Gaji       : Rp 4.500.000 (90%)
  • Freelance  : Rp   500.000 (10%)
```

### 4.12. Saving Points & Rewards (Poin Hemat)

Sistem gamifikasi yang memberikan poin kepada pengguna sebagai reward atas keberhasilan menjaga pengeluaran bulanan **tidak melebihi Rp1.500.000**. Poin yang terkumpul dapat ditukarkan (redeem) menjadi diskon e-wallet.

**Aturan Perolehan Poin:**
- Poin dihitung secara **otomatis di akhir bulan** (atau saat pengguna mengecek status).
- Jika total pengeluaran bulan berjalan **≤ Rp1.500.000**, pengguna mendapatkan **+2 Poin**.
- Jika total pengeluaran bulan berjalan **> Rp1.500.000**, pengguna **tidak mendapatkan poin** untuk bulan tersebut.
- Poin **terakumulasi** dari bulan ke bulan dan tidak kadaluarsa.

**Aturan Redeem (Penukaran):**
- Minimum poin untuk redeem: **100 Poin**.
- Reward berupa **diskon/voucher e-wallet** (Gopay, OVO, Dana, ShopeePay, dll).
- Penukaran akan mengurangi saldo poin pengguna.

| Poin | Reward |
| :--- | :--- |
| 100 Poin | Voucher diskon e-wallet Rp25.000 |
| 200 Poin | Voucher diskon e-wallet Rp55.000 |
| 500 Poin | Voucher diskon e-wallet Rp150.000 |

| Fitur | Perintah | Contoh | Respons Sistem |
| :--- | :--- | :--- | :--- |
| **Cek Poin** | `/poin` | `/poin` | Menampilkan total poin saat ini, riwayat perolehan poin, dan daftar reward yang bisa ditukarkan. |
| **Redeem Poin** | `/poin redeem [jumlah_poin]` | `/poin redeem 100` | Menukarkan poin menjadi voucher diskon e-wallet. Menampilkan kode voucher atau instruksi klaim. |
| **Riwayat Poin** | `/poin riwayat` | `/poin riwayat` | Menampilkan riwayat lengkap perolehan dan penukaran poin. |
| **Daftar Reward** | `/poin reward` | `/poin reward` | Menampilkan katalog reward yang tersedia beserta poin yang dibutuhkan. |

**Contoh Format Respons `/poin`:**
```
🏆 Saving Points — Status Poin Kamu

⭐ Total Poin       : 48 Poin
📅 Bulan Ini        : Pengeluaran Rp1.230.000 (✅ di bawah limit!)
                      +2 Poin akan diterima akhir bulan.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 Riwayat Terakhir:
  • Apr 2026 : ✅ Hemat → +2 Poin
  • Mar 2026 : ✅ Hemat → +2 Poin
  • Feb 2026 : ❌ Over limit (Rp1.850.000)
  • Jan 2026 : ✅ Hemat → +2 Poin
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎁 Reward Tersedia:
  • 100 Poin → Voucher e-wallet Rp25.000
  • 200 Poin → Voucher e-wallet Rp55.000
  • 500 Poin → Voucher e-wallet Rp150.000

💡 Terus hemat! Kamu butuh 52 poin lagi untuk redeem pertama.
```

## 5. Persyaratan Non-Fungsional (Non-Functional Requirements)
- **Platform:** Telegram (via Node.js dengan `telegram-bot-api.js`).
- **Database:** SQLite (lokal, ringan, dan cepat).
- **Keamanan (Privasi):** Bot hanya merespons pesan dari nomor telepon yang terdaftar (Nomor milik pengguna sendiri). Permintaan dari nomor tak dikenal akan diabaikan untuk menjaga kerahasiaan data keuangan.
- **Ketersediaan (Uptime):** Bergantung pada hosting. Untuk tahap awal, berjalan di mesin lokal (PC/Laptop pengguna).

## 6. Kriteria Keberhasilan (Success Metrics)
- Pengguna dapat mencatat transaksi (masuk/keluar) dalam waktu kurang dari 5 detik.
- Saldo terhitung akurat sesuai dengan rekapitulasi database.
- Bot dapat berjalan stabil (tidak crash saat menerima pesan).

## 7. Fase Pengembangan (Milestones)
- **Fase 1 (MVP):** Setup proyek, koneksi bot ke telegram via QR Code, pembuatan database SQLite, fitur dasar `/masuk`, `/keluar`, `/saldo`, dan menu `/help`.
- **Fase 2 (Enhancement):** Fitur `/laporan`, `/mutasi` (mutasi transaksi), integrasi dompet digital, fitur kategorisasi transaksi, dan validasi input.
- **Fase 3 (Advanced):** Budget tracking (`/budget`), manajemen tagihan & kewajiban (`/tagihan`), peringatan limit pengeluaran (`/limit`), dan notifikasi pengingat harian.
- **Fase 4 (Monetization & Security):** Sistem pendaftaran, verifikasi CAPTCHA, sistem berlangganan (`/bayar`), dan export data.
- **Fase 5 (Gamification & Rewards):** Sistem poin hemat (`/poin`), katalog reward, integrasi redeem voucher e-wallet, dan leaderboard pengguna.
