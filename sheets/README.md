# Tahap 1 — Daftar tamu

Satu baris untuk satu undangan. Dua orang dengan nama yang sama bisa punya kode berbeda. Kode dibuat sekali, jadi mengoreksi nama tidak mengubah link.

1. Buat Google Sheet privat. Pilih **Extensions → Apps Script**, salin isi [Code.gs](Code.gs), simpan dan jalankan `setupGuests`. Izinkan akses ke spreadsheet milik Anda. Muat ulang Sheet.
2. Di tab **Tamu**, isi kolom A sampai D. Kuota saat ini 1 atau 2. Aktif harus TRUE. Gunakan FALSE untuk menonaktifkan. Contoh fiktif berikut belum terhubung ke situs.

| Nama | Bahasa | Kuota | Aktif | Kode | Link |
|---|---|---|---|---|---|
| Keluarga Contoh | id | 2 | TRUE | otomatis | otomatis |
| Sample Guest | en | 1 | TRUE | otomatis | otomatis |

3. Pilih **Undangan → Siapkan daftar dan link** setiap selesai menambah baris. Jangan ubah kolom E dan F. Urutkan seluruh baris bersama-sama. Jangan menggunakan ulang baris lama untuk tamu baru. Hapus kode dan link lalu jalankan menu lagi untuk mengganti link yang bocor.
4. Dari Apps Script pilih **Deploy → New deployment → Web app**, jalankan sebagai pemilik dan pilih akses **Anyone** supaya fungsi Netlify dapat memanggilnya. Sheet tetap privat. Akses data membutuhkan secret dan kode yang cocok.
5. Masukkan dua nilai ke **Netlify → Project configuration → Environment variables** untuk Functions di production. Isi `GUEST_SCRIPT_URL` dengan URL deployment berakhiran /exec dan `GUEST_SCRIPT_SECRET` dari Apps Script → Project Settings → Script Properties dengan nama sama. Simpan sebagai secret di Netlify. Jangan kirim nilainya melalui chat atau GitHub. Deploy ulang Netlify setelah konfigurasi berubah.
6. Uji link kolom F menggunakan data fiktif, ganti nama lalu reload, ubah Aktif ke FALSE lalu reload lagi. Perubahan isi Sheet tidak butuh deploy. Jika kode Apps Script berubah, perbarui versi web app.

Browser meminta GET /api/guest/:token. Netlify memanggil Apps Script melalui POST. Respons publik hanya berisi name, lang, quota. Kode tidak aktif atau ganda mengembalikan 404. Koneksi gagal atau konfigurasi belum lengkap menghasilkan 503.

Tautan baru memakai /undangan# diikuti kode dari kolom E. Salin tautannya secara utuh termasuk bagian setelah tanda pagar. Tautan lama /to/g_… tetap berfungsi. Untuk membuat tautan baru tanpa mengganti Apps Script, masukkan rumus berikut di kolom kosong baris 2 untuk tamu aktif dan salin ke bawah.

`="https://adwpwedding.netlify.app/undangan#"&E2`

Jangan bagikan tautan pribadi ke grup umum. Siapa pun dengan tautan aktif dapat melihat nama dan rekening serta menjawab RSVP. Server memeriksa ulang kode di Sheet untuk setiap akses hadiah dan RSVP. RSVP tamu terverifikasi disimpan di Netlify Blobs. Preview umum hanya menyimpan jawaban lokal.

## Satu rekening per link

Khusus dua rekening BCA. Verifikasi nama pemilik dan nomor di aplikasi bank sebelum aktivasi. Jangan simpan nomor rekening atau rahasia di repositori.

1. Siapkan BCA_WULAN dan BCA_ARDI di Netlify untuk Production, tersedia bagi Functions. Masing-masing berisi 10 digit tanpa spasi. Pertahankan semua variabel lama. Tunggu untuk deploy sampai kolom Rekening terisi.
2. Cadangkan Code.gs dan tab Tamu. Di proyek Apps Script yang sama, perbarui Code.gs dan jalankan setupAccounts. Jika ada fungsi tambahan di proyek Anda, pertahankan fungsi tersebut. Kolom Rekening dibuat di akhir tanpa mengganti link atau kode lama. Jika memakai rumus atau skrip pengurutan, sertakan kolom baru dalam rentangnya.
3. Isi setiap baris tamu aktif dengan WULAN atau ARDI. Sebelum menerbitkan versi Apps Script, pastikan deploy Netlify terbaru sudah memakai kedua variabel. Selama transisi ini, daftar rekening sementara kosong. Periksa juga baris baru saat menambahkan tamu.
4. Perbarui deployment web app yang sama melalui Deploy → Manage deployments → Edit → New version → Deploy. Pertahankan URL dan secret lama. Uji dua link dengan membuka amplop dan cocokkan nama serta nomor. Perubahan pilihan cukup dimuat ulang. Tamu yang sudah membuka amplop perlu memuat ulang halaman.
5. Jika pilihan kosong, tidak valid, nomor terkait tidak valid, atau kedua nomor sama, tamu hanya melihat wishlist. Sebelum migrasi, jika Apps Script lama dan kedua ENV baru belum terpasang, konfigurasi rekening sebelumnya tetap berlaku.
