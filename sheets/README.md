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

Tautan /to/g_… adalah tautan personal. Siapa pun yang mendapatkan link bisa melihat nama. Jangan sebar link di tempat umum. Halaman utama dan tautan nama lama tetap untuk preview, tidak memvalidasi identitas. RSVP dan ucapan masih lokal. Sebelum membuka penerimaan RSVP, validasi ulang kode, status dan kuota di server saat menyimpan. Jangan gunakan nama sebagai kunci.
