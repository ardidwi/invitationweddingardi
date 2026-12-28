# Wulan & Ardi

Undangan pernikahan bilingual, 24 Januari 2027 di Aroem Resto & Ballroom Gading Serpong.

## Preview lokal

Jalankan `python3 -m http.server 8080 --directory dist` dari root repo. Buka [undangan](http://localhost:8080/) atau [contoh tautan personal](http://localhost:8080/?to=Keluarga-Besar&lang=en). Tidak perlu instalasi dependensi.

- Jalankan `node tests/preview.cjs` untuk memeriksa aset dan perilaku pemutar.
- `dist/` berisi situs statis. Foto galeri terdaftar di `dist/party.js`. Musik latar sudah dipotong mulai detik 18.
- RSVP dan ucapan disimpan di perangkat tamu. Integrasi Google Sheets dan deployment Vercel belum diaktifkan.
- Repo publik. Jangan menyimpan kredensial, data tamu, atau konfigurasi privat di sini.

Sebagian interaksi diadaptasi dari [Saltyee/invitation-wedd](https://github.com/Saltyee/invitation-wedd). Foto oleh [@visualbyhati](https://www.instagram.com/visualbyhati/). Lisensi font disertakan di folder dist.
