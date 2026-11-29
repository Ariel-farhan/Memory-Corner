# MemoryCorner.Id Photobooth

Aplikasi photobooth berbasis web yang berjalan sepenuhnya di browser. Pengguna mengambil 8 foto dengan hitung mundur dan panduan suara, memilih 4 foto terbaik, menyusunnya ke dalam template photo strip, lalu mengunduh hasilnya sebagai gambar PNG beresolusi tinggi.

Aplikasi ini tidak memerlukan backend, proses build, maupun dependensi eksternal. Seluruhnya ditulis dengan HTML, CSS, dan JavaScript murni.

## Fitur

- Tampilan kamera layar penuh dengan hitung mundur 3, 5, atau 7 detik, efek suara, dan efek shutter.
- Pratinjau singkat setelah setiap pengambilan foto, sebelum berlanjut ke foto berikutnya.
- Mode mirror untuk membalik tampilan kamera.
- 12 template photo strip, dengan opsi tanpa template.
- Pemilihan 4 dari 8 foto, dilengkapi penomoran urutan pada foto yang dipilih.
- Unduhan PNG beresolusi 1000 x 3000 piksel dengan nama berkas otomatis berdasarkan tanggal dan waktu.
- Panduan suara pada setiap tahap penggunaan.

## Alur Penggunaan

1. **Halaman awal:** tekan tombol Mulai.
2. **Pilih template:** pilih salah satu template, atau pilih Tanpa Template.
3. **Ambil foto:** atur waktu hitung mundur dan mode mirror, lalu tekan Mulai Foto. Sistem mengambil 8 foto secara otomatis.
4. **Pilih foto:** pilih tepat 4 foto untuk disusun menjadi strip.
5. **Hasil:** tinjau hasil strip, lalu tekan Download.
6. **Selesai:** tekan Foto Lagi untuk memulai sesi baru.

## Struktur Proyek

```
.
├── index.html        Markup seluruh halaman
├── css/
│   └── style.css     Gaya tampilan
├── js/
│   └── app.js        Logika kamera, hitung mundur, pemilihan foto, dan unduhan
├── sound/            Efek suara dan panduan suara
└── templates/        Template photo strip (PNG)
```

## Menjalankan Secara Lokal

Akses kamera hanya diizinkan melalui `localhost` atau HTTPS, sehingga berkas `index.html` tidak dapat dibuka langsung dari sistem berkas. Jalankan server lokal pada direktori proyek:

```bash
# Python
python -m http.server 8000

# Node.js
npx serve
```

Buka `http://localhost:8000` di browser, lalu izinkan akses kamera. Browser yang disarankan adalah Google Chrome atau Microsoft Edge.

## Deployment

Proyek ini berupa situs statis sehingga tidak memerlukan konfigurasi khusus. Untuk men-deploy ke Vercel:

1. Unggah repositori ke GitHub.
2. Pada dashboard Vercel, pilih **Add New > Project**, lalu impor repositori ini.
3. Gunakan *Framework Preset* **Other**. Kosongkan Build Command dan Output Directory.
4. Pilih **Deploy**.

Vercel menyajikan situs melalui HTTPS, sehingga izin kamera dapat berfungsi tanpa pengaturan tambahan.

## Konfigurasi

Parameter utama berada di bagian atas berkas `js/app.js`.

| Konstanta        | Fungsi                                              | Nilai Awal |
| ---------------- | --------------------------------------------------- | ---------- |
| `PHOTOS_TOTAL`   | Jumlah foto yang diambil dalam satu sesi            | `8`        |
| `PHOTOS_TO_PICK` | Jumlah foto yang dipilih untuk strip                | `4`        |
| `TEMPLATE_COUNT` | Jumlah template pada direktori `templates/`         | `12`       |
| `PREVIEW_MS`     | Durasi pratinjau setelah foto diambil (milidetik)   | `2000`     |
| `GET_READY_MS`   | Jeda "Get Ready!" sebelum foto pertama (milidetik)  | `1500`     |

### Menambah atau Mengganti Template

Simpan berkas PNG berukuran 1000 x 3000 piksel pada direktori `templates/` dengan pola nama `template1.png`, `template2.png`, dan seterusnya, kemudian sesuaikan nilai `TEMPLATE_COUNT`.

Template digambar di atas foto, sehingga area penempatan foto harus transparan. Posisi tiap foto pada kanvas adalah sebagai berikut.

| Foto | X  | Y    | Lebar x Tinggi |
| ---- | -- | ---- | -------------- |
| 1    | 80 | 80   | 840 x 650      |
| 2    | 80 | 810  | 840 x 650      |
| 3    | 80 | 1540 | 840 x 650      |
| 4    | 80 | 2270 | 840 x 650      |

### Mengganti Suara

Ganti berkas pada direktori `sound/` dengan nama yang sama, atau ubah daftar `sounds` pada `js/app.js`.

## Teknologi

- HTML5, CSS3, dan JavaScript (ES6+)
- MediaDevices API (`getUserMedia`) untuk akses kamera
- Canvas API untuk menyusun photo strip
- Fullscreen API
