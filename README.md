# CLIPER AI — Website SaaS (Web Frontend + Node.js Backend Server)

Platform **CLIPER AI** adalah aplikasi **Website SaaS** responsif untuk HP Android maupun komputer, menggunakan arsitektur **Web Frontend + Backend Server Node.js** dengan tetap menjaga proyek Android bawaan tetap utuh.

---

## Fitur Utama Website SaaS

- **Frontend Web Responsif (`app/src/main/assets/cliper_ai/`):**
  - Layout SaaS penuh di desktop dan responsif di browser HP (tanpa bingkai HP/status bar Android).
  - **Upload Video Perangkat:** Mendukung pilih file dari galeri HP / folder komputer serta *drag & drop* (MP4, MOV, WebM, MKV).
  - **Potong & Ekspor Video Nyata di Browser:** Memotong rentang detik (`Start`–`End`) dan mengubah rasio (`9:16`, `1:1`, `16:9`) langsung di browser menggunakan Canvas + MediaRecorder API, lalu mengunduh file hasilnya (`.mp4`/`.webm`).
  - **AI Video Analyzer (Gemini API):** Mengambil sampel frame video dan mengirimkannya ke backend server untuk mencari kandidat klip terbaik lengkap dengan timestamp dan skor.
- **Backend Server Node.js (`server/server.js` & `server/geminiService.js`):**
  - Membaca `GEMINI_API_KEY` **hanya di sisi server (`process.env.GEMINI_API_KEY` atau `.env` lokal)** dan tidak pernah mengirimkannya ke browser.
  - Menggunakan model default **`gemini-3.5-flash-lite`** (serta otomatis memetakan konfigurasi lama `gemini-2.5-flash` ke `gemini-3.5-flash-lite`).
  - Endpoint REST:
    - `GET /api/health` — pengecekan kesehatan server (Cloud Run & Render health check)
    - `GET /api/ai/status` — status ketersediaan `GEMINI_API_KEY` di server (tanpa membocorkan kunci)
    - `POST /api/ai/test` — uji koneksi live ke Gemini API dari backend
    - `POST /api/ai/analyze` — analisis frame video + metadata dengan proteksi kuota (`HTTP 429`), error autentikasi (`401/403`), timeout, dan retry `5xx`

---

## Prasyarat

- **Node.js >= 18** (disarankan Node.js 22 LTS)
- **GEMINI_API_KEY** yang disiapkan pada environment/Secrets server hosting

---

## 1. Menjalankan Server Terpadu (Frontend + Backend)

```bash
export GEMINI_API_KEY="MASUKKAN_KEY_ANDA_DI_SERVER"
npm start
```

Lalu buka browser HP atau komputer ke `http://localhost:8080`.

Untuk menguji koneksi backend dan Gemini API:
1. Buka menu **AI Video Analyzer** atau **Settings**.
2. Klik **Uji Koneksi Gemini** / **Uji Koneksi Backend Server**.

---

## 2. Menjalankan Frontend Secara Terpisah (Opsional)

```bash
npm run start:frontend
```

Buka `http://localhost:4173`, lalu atur **URL Backend Server SaaS** di menu **Settings** jika backend berada di domain/port lain.

---

## 3. Menjalankan Pengujian Otomatis

```bash
npm test
```

---

## 4. Deploy ke Hosting

Proyek sudah dilengkapi file konfigurasi siap pakai:
- **Render.com (Paling mudah dari HP Android):** `render.yaml` (`npm start`, health check `/api/health`)
- **Railway / PaaS Node.js:** `Procfile` (`web: npm start`)
- **Google Cloud Run / Docker:** `Dockerfile`, `.dockerignore`, `cloudbuild.yaml`, `service.yaml`

### Deploy via Google Cloud Run (CLI)

```bash
gcloud config set project PROJECT_ID_ANDA
gcloud services enable run.googleapis.com secretmanager.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

printf '%s' "ISI_GEMINI_API_KEY_ANDA" | gcloud secrets create GEMINI_API_KEY --data-file=-
PROJECT_NUMBER=$(gcloud projects describe $(gcloud config get-value project) --format='value(projectNumber)')
gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

gcloud run deploy cliper-ai-web \
  --source . \
  --region asia-southeast2 \
  --platform managed \
  --port 8080 \
  --allow-unauthenticated \
  --set-secrets="GEMINI_API_KEY=GEMINI_API_KEY:latest"
```

---

## 5. Panduan Langkah demi Langkah Khusus Pengguna HP Android (Tanpa Laptop/PC)

Jika Anda hanya memakai HP Android, seluruh proses deploy dan pemakaian website bisa dilakukan langsung melalui browser **Google Chrome** di HP:

### Tahap A — Simpan Proyek ke GitHub dari HP Android
1. Di halaman AI Studio pada Chrome HP, buka menu **Settings / Export** proyek ini.
2. Pilih **Push to GitHub** (login ke akun GitHub Anda) untuk membuat repository baru, misalnya `cliper-ai-saas`.
   - *Alternatif jika memilih **Download ZIP**:* unduh file ZIP ke HP, buat repository baru di `github.com` lewat Chrome HP (aktifkan mode **Desktop site** di titik tiga Chrome bila perlu), lalu unggah file proyek.

### Tahap B — Deploy Gratis via Render.com dari Browser HP
1. Buka `https://render.com` di Chrome HP dan login menggunakan akun **GitHub** Anda.
2. Ketuk **New +** → pilih **Blueprint** (atau **Web Service**).
3. Pilih repository `cliper-ai-saas` milik Anda.
4. Karena file `render.yaml` sudah ada, pengaturan berikut terisi otomatis:
   - **Runtime:** `Node`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
5. Saat diminta mengisi **Environment Variable `GEMINI_API_KEY`** (atau buka tab **Environment** di dashboard Render):
   - **Key:** `GEMINI_API_KEY`
   - **Value:** tempel API Key Gemini Anda dari Google AI Studio.
   - Simpan perubahan (API Key hanya tersimpan aman di server Render, tidak di kode).
6. Ketuk **Apply / Deploy Web Service** dan tunggu proses selesai hingga muncul status **Live** dan alamat website seperti `https://cliper-ai-saas.onrender.com`.

### Tahap C — Alternatif Google Cloud Run dari Browser HP
1. Buka `https://console.cloud.google.com` di Chrome HP (aktifkan **Desktop site** jika tampilan sempit).
2. Ketuk ikon **Cloud Shell** (`>_`) di pojok kanan atas browser.
3. Jalankan perintah `git clone URL_REPO_GITHUB_ANDA`, masuk ke folder proyek, lalu jalankan perintah `gcloud run deploy` pada bagian 4 di atas.

### Tahap D — Cara Menggunakan Website CLIPER AI di HP & Komputer
1. Buka URL website hosting Anda (misalnya `https://cliper-ai-saas.onrender.com`) langsung di Chrome HP atau browser komputer.
2. Untuk menaruh ikon seperti aplikasi di layar utama HP, ketuk titik tiga Chrome → **Add to Home screen (Tambahkan ke layar utama)**.
3. Masuk ke menu **AI Video Analyzer** atau **Settings** → ketuk **Uji Koneksi Gemini** untuk memastikan `GEMINI_API_KEY` di server aktif (`HTTP 200`).
4. Buka menu **Upload Video** → pilih video dari **Galeri / File HP** Anda.
5. Gunakan **AI Video Analyzer** untuk mencari rekomendasi momen terbaik, lalu ketuk **Edit Klip** untuk masuk ke **Video Editor**.
6. Atur slider **Titik Mulai** & **Titik Akhir**, pilih rasio (**9:16**, **1:1**, atau **16:9**), lalu ketuk **Potong & Ekspor Video Asli** dan unduh klip hasilnya langsung ke penyimpanan HP Anda.
