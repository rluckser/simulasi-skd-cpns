# Ruang SKD

Website statis untuk latihan SKD CPNS dengan soal orisinal TWK, TIU, dan TKP. Dibuat tanpa framework, backend, proses build, atau dependensi eksternal. Cocok di-host melalui GitHub Pages.

> **Catatan penting:** Prediksi latihan mengacu pada cakupan materi dalam ketentuan resmi yang tersedia, tetapi tidak menjamin soal tertentu akan keluar. Seluruh soal di bank ini ditulis khusus untuk latihan, bukan soal resmi atau bocoran. Skor adalah alat evaluasi belajar, bukan hasil atau prediksi kelulusan seleksi.

## Kisi-kisi dan format rujukan

Materi mengacu pada **Keputusan Menteri PANRB Nomor 674 Tahun 2026** tentang Mekanisme Seleksi Pengadaan PNS dan Nilai Ambang Batas SKD Tahun Anggaran 2026. Dalam naskah tersebut, SKD menggunakan CAT BKN dengan 110 soal selama 100 menit: TWK 30 soal, TIU 35 soal, dan TKP 45 soal. Bobot TWK/TIU adalah 5 untuk jawaban benar dan 0 untuk salah/tidak dijawab. TKP menggunakan rentang 1–5, sementara tidak dijawab bernilai 0.

- [Catatan resmi di JDIH Kementerian PANRB](https://jdih.menpan.go.id/dokumen-hukum/keputusan-menteri-pendayagunaan-aparatur-negara-dan-reformasi-birokrasi-nomor-674-tahun-2026-tentang-2140)
- [Naskah KepmenPANRB 674/2026 (PDF resmi)](https://data-jdih.menpan.go.id/dokumen/2026kepmenpanrb674.pdf)

Komposisi mode simulasi penuh mengikuti 30/35/45 dan 100 menit. Mode latihan biasa dan bank tematik dapat memakai jumlah soal yang lebih pendek. Situs ini tidak menerapkan nilai ambang batas atau mengklaim skor latihan sama dengan mekanisme kelulusan resmi. Penyesuaian waktu khusus juga tidak dimodelkan.

## Fitur

- **Model acak:** memilih soal dan urutannya secara acak dari kategori yang dipilih setiap sesi.
- **Model bank pilihan:** memilih bank lengkap TWK/TIU/TKP atau bank tematik.
- **Simulasi penuh:** 110 soal, komposisi sesuai ketentuan 2026, timer 100 menit.
- **Filter kategori:** TWK, TIU, TKP. Bank berisi 260 soal latihan: 80 TWK, 85 TIU, dan 95 TKP. Termasuk 10 soal TIU figural dengan diagram SVG orisinal yang tampil pada soal dan pembahasan serta memiliki teks alternatif untuk aksesibilitas.
- **Evaluasi:** timer yang dapat dimatikan untuk sesi biasa, navigasi, penanda soal, skor latihan, ringkasan kategori, kunci, dan pembahasan.
- **Skor TKP:** jawaban diberi nilai latihan 1–5, selaras dengan rentang bobot dalam ketentuan resmi.
- **Responsif:** mendukung layar ponsel dan desktop.

## Menjalankan lokal

Tidak ada tahap instalasi atau build. Buka `index.html` langsung, atau jalankan server statis dari folder proyek:

```bash
python -m http.server 8000
```

Lalu buka <http://localhost:8000>.

## Mengaktifkan GitHub Pages

1. Buka **Settings → Pages** di repositori.
2. Di **Build and deployment**, pilih **Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Tunggu proses penerbitan selesai. URL biasanya `https://<pemilik>.github.io/<nama-repo>/`; pastikan status Pages menunjukkan deployed sebelum membagikan tautan.

## Struktur

- `index.html` — antarmuka dan susunan halaman.
- `styles.css` — gaya responsif.
- `questions.js` — bank soal orisinal, kunci, pembahasan, dan metadata bank.
- `figures/` — diagram SVG orisinal untuk soal TIU figural.
- `app.js` — mode, pemilihan acak, timer, navigasi, penilaian, dan hasil.

## Catatan pengembangan

Soal baru sebaiknya tetap ditautkan ke salah satu indikator kisi-kisi, memakai satu kunci yang dapat dipertanggungjawabkan untuk TWK/TIU, atau rentang skor yang masuk akal untuk TKP. Verifikasi kembali peraturan resmi sebelum memperbarui informasi tahun atau format seleksi.
