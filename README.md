# MemoryCorner.Id Photobooth

MemoryCorner.Id Photobooth adalah aplikasi photobooth berbasis web yang memungkinkan pengguna mengambil foto menggunakan kamera perangkat, memilih hasil foto terbaik, dan membuat photo strip dengan template yang tersedia. Aplikasi ini dirancang untuk memberikan pengalaman photobooth yang sederhana dan interaktif.

## Fitur

- **Pratinjau Kamera:** Menampilkan tampilan kamera secara langsung melalui browser.
- **Pengambilan Foto Otomatis:** Mengambil 8 foto dalam satu sesi.
- **Pengaturan Hitung Mundur:** Menyediakan pilihan jeda 3, 5, atau 7 detik sebelum pengambilan foto.
- **Mode Kamera Cermin:** Pengguna dapat mengaktifkan atau menonaktifkan efek cermin.
- **Pilihan Template:** Menyediakan 12 template photo strip serta pilihan tanpa template.
- **Pemilihan Foto:** Pengguna dapat melihat hasil pengambilan dan memilih tepat 4 foto untuk photo strip.
- **Pembuatan Photo Strip:** Menggabungkan foto terpilih menggunakan Canvas API.
- **Unduh Hasil:** Menyimpan photo strip dalam format PNG.
- **Efek Suara:** Menggunakan audio untuk hitung mundur dan instruksi selama sesi foto.
- **Mode Layar Penuh:** Mendukung tampilan kamera layar penuh pada browser yang kompatibel.

## Teknologi yang Digunakan

- **HTML5** — membangun struktur aplikasi.
- **CSS3** — mengatur tampilan dan tata letak antarmuka.
- **JavaScript** — mengelola alur aplikasi, kamera, pemilihan foto, dan proses ekspor.
- **MediaDevices API (`getUserMedia`)** — mengakses kamera perangkat melalui browser.
- **Canvas API** — menyusun photo strip dan menghasilkan gambar PNG.

## Struktur Proyek

```text
poto/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── sound/
│   ├── camera-250776.mp3
│   ├── get ready.mp3
│   ├── one.mp3
│   ├── two.mp3
│   └── ...
└── templates/
    ├── template1.png
    ├── template2.png
    ├── ...
    └── template12.png
```

Pastikan folder `sound` dan `templates` beserta seluruh aset di dalamnya tetap berada pada lokasi tersebut karena aplikasi mengakses file-file tersebut menggunakan jalur relatif.

## Persiapan dan Instalasi

### Persyaratan

- Browser modern yang mendukung akses kamera.
- Webcam atau kamera bawaan perangkat.
- Server lokal untuk menjalankan aplikasi, atau hosting dengan koneksi HTTPS.

### Menjalankan Aplikasi

1. Clone repository:

   ```bash
   git clone https://github.com/<username>/<nama-repository>.git
   ```

2. Masuk ke direktori proyek:

   ```bash
   cd <nama-repository>
   ```

3. Buka folder proyek menggunakan Visual Studio Code.
4. Jalankan aplikasi melalui ekstensi **Live Server** atau server lokal lainnya.
5. Buka alamat lokal yang diberikan oleh server pada browser.
6. Izinkan akses kamera ketika browser meminta izin.

Untuk struktur proyek saat ini, tidak diperlukan instalasi dependensi maupun proses build tambahan.

## Cara Menggunakan

1. Klik **Mulai** pada halaman awal.
2. Pilih template photo strip yang tersedia atau pilih opsi tanpa template.
3. Atur durasi hitung mundur dan aktifkan atau nonaktifkan mode kamera cermin sesuai kebutuhan.
4. Klik **Mulai Foto** untuk memulai sesi pengambilan 8 foto.
5. Setelah seluruh foto diambil, tinjau hasilnya dan pilih tepat 4 foto.
6. Lanjutkan proses untuk membuat photo strip.
7. Klik **Download** untuk mengunduh hasil dalam format PNG.
8. Pilih **Foto Lagi** jika ingin memulai sesi baru.

## Izin Akses Kamera

Aplikasi menggunakan `navigator.mediaDevices.getUserMedia()` untuk mengakses kamera melalui browser. Demi keamanan, sebagian besar browser hanya mengizinkan akses kamera pada konteks aman, seperti `localhost` atau situs yang menggunakan HTTPS.

Jika kamera tidak dapat digunakan, periksa hal-hal berikut:

- Pastikan izin penggunaan kamera telah diberikan pada browser.
- Pastikan kamera tidak sedang digunakan atau diblokir oleh aplikasi lain.
- Pastikan aplikasi dijalankan melalui `localhost` atau alamat HTTPS.
- Muat ulang halaman dan coba kembali.

## Catatan

- Hasil akhir photo strip dapat diunduh dalam format PNG.
- Proses pengambilan foto dan pembuatan photo strip dilakukan di browser dan tidak memerlukan backend untuk alur tersebut.
- Folder aset template dan suara harus disertakan agar fitur terkait dapat berjalan dengan baik.

## Lisensi

Proyek ini belum mencantumkan lisensi penggunaan. Hak penggunaan dan distribusi tetap berada pada pemilik proyek sampai lisensi ditentukan dan ditambahkan ke repository.
