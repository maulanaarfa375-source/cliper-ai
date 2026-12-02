window.CliperPagesAiMedia = (function () {
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderAiManager(state) {
    const cfg = state.aiManager;
    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Konfigurasi AI Manager</h2>
              <p class="card-subtitle">Atur bobot deteksi hook &amp; parameter clipping</p>
            </div>
            <span class="status-badge badge-sim">Simulasi • Belum Terhubung AI API</span>
          </div>

          <form id="ai-manager-form">
            <div class="form-group">
              <label class="form-label" for="ai-preset">Preset Model Deteksi</label>
              <select id="ai-preset" class="select">
                <option value="Viral Hook Detector v2 (Simulasi)" ${cfg.modelPreset.includes("Viral") ? "selected" : ""}>Viral Hook Detector v2 (Simulasi)</option>
                <option value="Podcast Deep Insight (Simulasi)" ${cfg.modelPreset.includes("Podcast") ? "selected" : ""}>Podcast Deep Insight (Simulasi)</option>
                <option value="E-Commerce Product Highlight (Simulasi)" ${cfg.modelPreset.includes("E-Commerce") ? "selected" : ""}>E-Commerce Product Highlight (Simulasi)</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Ambang Skor Viral Minimum: <strong id="ai-thresh-val">${cfg.viralityThreshold}</strong>/100</label>
              <input id="ai-thresh" class="range-input" type="range" min="50" max="95" value="${cfg.viralityThreshold}" />
            </div>

            <div class="form-group">
              <label class="form-label">Bobot Kekuatan Hook Awal: <strong id="ai-hook-val">${cfg.hookWeight}</strong>%</label>
              <input id="ai-hook" class="range-input" type="range" min="10" max="80" value="${cfg.hookWeight}" />
            </div>

            <div class="form-group">
              <label class="form-label" for="ai-target-dur">Target Durasi Klip Utama</label>
              <select id="ai-target-dur" class="select">
                <option value="15" ${cfg.targetDurationSec === 15 ? "selected" : ""}>15 Detik (Reels / Shorts Cepat)</option>
                <option value="30" ${cfg.targetDurationSec === 30 ? "selected" : ""}>30 Detik (Story / TikTok)</option>
                <option value="45" ${cfg.targetDurationSec === 45 ? "selected" : ""}>45 Detik (Edukasi Mendalam)</option>
              </select>
            </div>

            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
              <label style="display:flex;align-items:center;gap:8px;font-size:13px;">
                <input id="ai-reframe" type="checkbox" ${cfg.autoReframe ? "checked" : ""} />
                Auto-Reframe 9:16 (Konsep)
              </label>
              <label style="display:flex;align-items:center;gap:8px;font-size:13px;">
                <input id="ai-autosub" type="checkbox" ${cfg.autoSubtitle ? "checked" : ""} />
                Auto-Subtitle Cue (Simulasi)
              </label>
            </div>

            <button class="btn btn-primary btn-block" type="submit">Simpan Aturan AI (Lokal)</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Arsitektur Endpoint AI API</h2>
              <p class="card-subtitle">Siap dihubungkan ke Gemini / OpenAI / Whisper</p>
            </div>
            <span class="status-badge badge-rose">API Offline</span>
          </div>
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;">
            Pengaturan di sebelah kiri disimpan ke <code>localStorage</code> dan langsung memengaruhi simulasi pada halaman <strong>AI Clipper</strong>. Untuk produksi, hubungkan <code>js/services/aiService.js</code> ke backend proxy Anda.
          </p>
          <div class="code-box">// Target Payload Integrasi AI API
{
  "model": "${esc(window.CliperAiService.getConfig().model)}",
  "preset": "${esc(cfg.modelPreset)}",
  "viralityThreshold": ${cfg.viralityThreshold},
  "hookWeight": ${cfg.hookWeight},
  "targetDurationSec": ${cfg.targetDurationSec},
  "status": "BELUM_TERHUBUNG_BACKEND"
}</div>
        </div>
      </div>
    `;
  }

  function renderAiTeam(state) {
    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Tim Editor &amp; AI Worker</h2>
              <p class="card-subtitle">Kelola tim manusia dan worker otomatisasi</p>
            </div>
            <span class="status-badge badge-demo">${state.aiTeam.length} Anggota</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            ${state.aiTeam.map((m) => `
              <div style="padding:12px;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div>
                  <div style="font-weight:700;font-size:14px;">${esc(m.name)}</div>
                  <div style="font-size:12px;color:var(--text-secondary);">${esc(m.role)} • ${esc(m.specialty)}</div>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">Tugas aktif: ${m.activeTasks}</div>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="status-badge ${m.status === "Online" ? "badge-demo" : "badge-sim"}">${esc(m.status)}</span>
                  <button class="btn btn-ghost btn-sm" type="button" data-toggle-member="${esc(m.id)}">Ubah Status</button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Tambah Anggota Tim</h2>
              <p class="card-subtitle">Simulasi manajemen tim agensi (localStorage)</p>
            </div>
          </div>
          <form id="add-team-form">
            <div class="form-group">
              <label class="form-label" for="team-name">Nama Anggota / Worker</label>
              <input id="team-name" class="input" type="text" placeholder="Contoh: Dimas Video Editor" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="team-role">Peran</label>
              <select id="team-role" class="select">
                <option value="Video Clipper">Video Clipper</option>
                <option value="Subtitle &amp; QC Specialist">Subtitle &amp; QC Specialist</option>
                <option value="AI Pipeline Operator">AI Pipeline Operator</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="team-spec">Spesialisasi</label>
              <input id="team-spec" class="input" type="text" placeholder="Contoh: Podcast &amp; Reels 9:16" required />
            </div>
            <button class="btn btn-primary btn-block" type="submit">+ Tambah ke AI Team</button>
          </form>
        </div>
      </div>
    `;
  }

  function formatMb(bytes) {
    const mb = Number(bytes || 0) / (1024 * 1024);
    return mb >= 1 ? mb.toFixed(1) + " MB" : Math.max(1, Math.round(Number(bytes || 0) / 1024)) + " KB";
  }

  function renderUploadVideo(state) {
    const media = state.activeMedia;
    const activeUrl = media.objectUrl || window.CliperStore.getSessionBlobUrl(media.id);
    return `
      <div class="grid-2" style="margin-bottom:16px;">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Upload Video dari Perangkat</h2>
              <p class="card-subtitle">Membaca video asli dari komputer, laptop, atau galeri HP langsung di workspace</p>
            </div>
            <span class="status-badge badge-sim">Cloud Upload: Simulasi Lokal</span>
          </div>

          <label id="upload-dropzone" class="dropzone" for="local-video-input" style="display:block;">
            <input id="local-video-input" type="file" accept="video/*,.mp4,.mov,.webm,.mkv,.m4v" style="display:none;" />
            <div style="font-size:28px;margin-bottom:8px;">🎬</div>
            <div style="font-weight:700;font-size:15px;margin-bottom:4px;">Klik, Seret &amp; Lepas, atau Pilih Video dari Komputer / HP</div>
            <div style="font-size:12.5px;color:var(--text-secondary);">Mendukung MP4, MOV, WebM. Video langsung dibaca di browser untuk pratinjau, analisis Gemini AI, dan pemotongan klip asli.</div>
          </label>

          <div id="upload-sim-progress-wrap" class="hidden" style="margin-top:16px;">
            <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:6px;">
              <span>Memuat metadata &amp; simulasi antrean cloud…</span>
              <span id="upload-sim-pct">0%</span>
            </div>
            <div class="progress-track"><div id="upload-sim-fill" class="progress-fill" style="width:0%"></div></div>
          </div>

          <div style="margin-top:16px;padding:14px;background:var(--bg-elevated);border-radius:12px;border:1px solid var(--border-subtle);">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">MEDIA AKTIF SAAT INI</div>
            <div style="font-weight:700;font-size:14px;">${esc(media.title)}</div>
            <div style="font-size:12.5px;color:var(--text-secondary);margin-top:4px;">
              Sumber: ${esc(media.sourceType)} &bull; Durasi: ${Math.round(media.durationSec)} dtk &bull; ${media.width}×${media.height} &bull; ${formatMb(media.sizeBytes)}
            </div>
            <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
              <button id="create-project-from-upload-btn" class="btn btn-emerald btn-sm" type="button">+ Simpan ke Daftar Proyek</button>
              <button class="btn btn-primary btn-sm" type="button" data-analyze-video="${esc(media.id || "")}">Analisis dengan AI</button>
              <button class="btn btn-secondary btn-sm" type="button" data-nav="my-projects">Lihat Riwayat &amp; Proyek</button>
              <button class="btn btn-secondary btn-sm" type="button" data-nav="video-editor">Buka Editor</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Pratinjau Video Lokal</h2>
              <p class="card-subtitle">Pemutar video HTML5 asli dari galeri HP Anda</p>
            </div>
            <span class="status-badge badge-demo">${activeUrl ? "Video Asli Siap" : "Menunggu File"}</span>
          </div>
          <div class="video-stage">
            ${activeUrl
              ? `<video id="upload-preview-video" src="${esc(activeUrl)}" controls playsinline></video>`
              : `<div class="video-placeholder">
                  <div style="font-weight:700;margin-bottom:6px;">Belum ada file video lokal dipilih</div>
                  <div style="font-size:12.5px;">Pilih video dari galeri HP Anda di sebelah kiri untuk melihat pratinjau asli, resolusi, ukuran file, dan menyimpannya ke riwayat.</div>
                </div>`
            }
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">Riwayat Video Terunggah (${state.uploadedVideos.length})</h2>
            <p class="card-subtitle">Pilih video dari riwayat untuk preview ulang atau buat proyek baru</p>
          </div>
          <button class="btn btn-ghost btn-sm" type="button" data-nav="my-projects">Kelola di My Projects</button>
        </div>
        <div class="grid-3">
          ${state.uploadedVideos.map((v) => {
            const hasBlob = Boolean(window.CliperStore.getSessionBlobUrl(v.id));
            return `
              <div class="card" style="background:var(--bg-elevated);padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                    <span class="status-badge ${hasBlob ? "badge-demo" : "badge-sim"}">${hasBlob ? "File Sesi Aktif" : esc(v.sourceType)}</span>
                    <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-secondary);">${v.durationSec}d &bull; ${formatMb(v.sizeBytes)}</span>
                  </div>
                  <div style="font-weight:700;font-size:14px;margin-bottom:3px;">${esc(v.title)}</div>
                  <div style="font-size:11.5px;color:var(--text-secondary);">${v.width}×${v.height} &bull; ${esc(v.uploadedBy)}</div>
                  <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${esc(v.uploadedAt)}</div>
                </div>
                <div style="display:flex;gap:6px;">
                  <button class="btn btn-secondary btn-sm" type="button" data-select-video="${esc(v.id)}" style="flex:1;">Pilih Video</button>
                  <button class="btn btn-primary btn-sm" type="button" data-video-to-project="${esc(v.id)}">+ Proyek</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderYoutubeImport(state) {
    const media = state.activeMedia;
    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">YouTube Import</h2>
              <p class="card-subtitle">Ekstrak ID &amp; thumbnail YouTube, lalu antrekan proyek</p>
            </div>
            <span class="status-badge badge-sim">Simulasi • Belum Terhubung Downloader</span>
          </div>

          <div class="backend-notice" style="border-radius:10px;margin-bottom:14px;">
            <span class="notice-tag">CATATAN TEKNIS</span>
            <span>Pengunduhan stream YouTube otomatis membutuhkan server backend (yt-dlp / API). Fitur ini melakukan validasi URL &amp; simulasi antrean.</span>
          </div>

          <form id="youtube-import-form">
            <div class="form-group">
              <label class="form-label" for="yt-url-input">URL Video YouTube / Shorts</label>
              <input id="yt-url-input" class="input" type="url" value="${esc(media.youtubeUrl)}" placeholder="https://www.youtube.com/watch?v=dQw4w9WgXcQ" required />
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary" type="submit" style="flex:1;">Validasi &amp; Import (Simulasi)</button>
              <button id="yt-sample-btn" class="btn btn-secondary" type="button">Pakai Contoh URL</button>
            </div>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Pratinjau Sumber YouTube</h2>
              <p class="card-subtitle">Thumbnail resmi berdasarkan Video ID</p>
            </div>
          </div>
          <div id="yt-preview-box">
            ${media.youtubeId
              ? `<img src="https://img.youtube.com/vi/${esc(media.youtubeId)}/hqdefault.jpg" alt="Thumbnail YouTube" style="width:100%;border-radius:12px;border:1px solid var(--border-strong);" />
                 <div style="margin-top:10px;font-size:13px;color:var(--text-secondary);">Video ID terdeteksi: <strong style="color:#fff;">${esc(media.youtubeId)}</strong> (Ditambahkan sebagai proyek simulasi).</div>`
              : `<div class="video-stage"><div class="video-placeholder">Masukkan tautan YouTube untuk memvalidasi ID video &amp; thumbnail.</div></div>`
            }
          </div>
        </div>
      </div>
    `;
  }

  function renderAiClipper(state) {
    const videos = state.uploadedVideos || [];
    const selectedVideo = videos.find((v) => v.id === state.selectedAnalyzerVideoId) || videos[0] || {
      id: state.activeMedia.id || "",
      title: state.activeMedia.title || "Video Aktif",
      durationSec: state.activeMedia.durationSec || 45,
      width: state.activeMedia.width || 1080,
      height: state.activeMedia.height || 1920,
      sizeBytes: state.activeMedia.sizeBytes || 0,
      sourceType: state.activeMedia.sourceType || "sample",
      uploadedBy: state.user.name
    };
    const blobUrl = window.CliperStore.getSessionBlobUrl(selectedVideo.id) ||
      (state.activeMedia.id === selectedVideo.id ? state.activeMedia.objectUrl : "");
    const avail = window.CliperAiService.getAvailability();
    const isLiveAi = Boolean(avail.hasGeminiApi || avail.hasCustomEndpoint);
    const analysis = state.aiAnalysis;
    const analysisError = state.aiAnalysisError;
    const connTest = state.aiConnectionTest;
    const candidates = (analysis && analysis.candidates && analysis.candidates.length)
      ? analysis.candidates
      : (state.aiCandidates || []);
    const fmt = window.CliperAiService.formatTimestamp;
    const runBtnLabel = avail.hasGeminiApi
      ? "Analisis dengan Gemini API Live"
      : (avail.hasCustomEndpoint ? "Analisis dengan Endpoint AI" : "Jalankan Simulasi Analyzer (Tanpa Gemini)");

    return `
      <div class="backend-notice" style="border-radius:12px;margin-bottom:16px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div style="display:flex;align-items:flex-start;gap:10px;flex:1;min-width:240px;">
          <span class="status-badge ${connTest && connTest.verified ? "badge-demo" : (isLiveAi ? "badge-indigo" : "badge-sim")}" style="flex-shrink:0;">
            ${connTest && connTest.verified ? "TERUJI LIVE" : (isLiveAi ? "BACKEND SIAP" : "SIMULASI DEMO")}
          </span>
          <div style="font-size:12.5px;line-height:1.45;">
            <strong style="color:var(--text-primary);display:block;margin-bottom:2px;">${esc(avail.statusTitle)}</strong>
            <span>${esc(avail.statusDetail)}</span>
            ${connTest ? `
              <div style="margin-top:6px;font-size:12px;color:${connTest.verified ? "#34d399" : "#fca5a5"};">
                Hasil Uji (${esc(connTest.testedAt || "")}): ${esc(connTest.message)}${connTest.latencyMs != null ? " • " + connTest.latencyMs + " ms" : ""}${connTest.errorCode ? " [" + esc(connTest.errorCode) + "]" : ""}
              </div>
            ` : ""}
          </div>
        </div>
        <button id="test-gemini-connection-btn" class="btn btn-secondary btn-sm" type="button">
          Uji Koneksi Gemini
        </button>
      </div>

      <div class="grid-2" style="margin-bottom:16px;">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">AI Video Analyzer</h2>
              <p class="card-subtitle">Unggah atau pilih video untuk membaca frame &amp; mencari minimal 5 klip terbaik</p>
            </div>
            <span class="status-badge ${isLiveAi ? "badge-demo" : "badge-sim"}">
              ${esc(avail.modeLabel)}
            </span>
          </div>

          <div class="form-group">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <label class="form-label" for="analyzer-video-select" style="margin-bottom:0;">1. Unggah / Pilih Video</label>
              <label class="btn btn-secondary btn-sm" for="analyzer-video-upload-input" style="cursor:pointer;">+ Unggah Video Sendiri</label>
              <input id="analyzer-video-upload-input" type="file" accept="video/*" style="display:none;" />
            </div>
            ${videos.length ? `
              <select id="analyzer-video-select" class="select">
                ${videos.map((v) => `
                  <option value="${esc(v.id)}" ${v.id === selectedVideo.id ? "selected" : ""}>
                    ${esc(v.title)} (${v.durationSec}d • ${v.width}×${v.height} • ${formatMb(v.sizeBytes)})
                  </option>
                `).join("")}
              </select>
            ` : `
              <div style="padding:12px;background:var(--bg-elevated);border-radius:10px;border:1px solid var(--border-subtle);font-size:13px;color:var(--text-secondary);">
                Belum ada video di riwayat. Klik <strong>+ Unggah Video Sendiri</strong> di atas untuk memuat video dari perangkat.
              </div>
            `}
          </div>

          <div style="padding:12px 14px;background:var(--bg-elevated);border-radius:12px;border:1px solid var(--border-subtle);margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
              <span style="font-size:11px;color:var(--text-muted);">VIDEO SIAP ANALISIS</span>
              <span class="status-badge ${blobUrl ? "badge-demo" : "badge-sim"}">
                ${blobUrl ? "File Video Lokal Terbaca (5 Frame)" : "Metadata Saja"}
              </span>
            </div>
            <div style="font-weight:700;font-size:14.5px;margin-bottom:4px;">${esc(selectedVideo.title)}</div>
            <div style="font-size:12px;color:var(--text-secondary);">
              Durasi: ${Math.round(selectedVideo.durationSec)} dtk &bull; Resolusi: ${selectedVideo.width}×${selectedVideo.height} &bull; Pengunggah: ${esc(selectedVideo.uploadedBy || state.user.name)}
            </div>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">
              Target AI Manager: durasi klip ~${state.aiManager.targetDurationSec}d &bull; Skor min ${state.aiManager.viralityThreshold}/100 &bull; Target minimal 5 klip (durasi ≥ 20d)
            </div>
          </div>

          <div id="ai-analyze-progress-wrap" class="hidden" style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px;">
              <span id="ai-analyze-status-text">Membaca video &amp; memetakan bagian paling menarik…</span>
              <span id="ai-analyze-pct">0%</span>
            </div>
            <div class="progress-track"><div id="ai-analyze-fill" class="progress-fill" style="width:0%"></div></div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="run-ai-clipper-btn" class="btn btn-primary" type="button" style="flex:1;">
              ${runBtnLabel}
            </button>
            <button class="btn btn-ghost" type="button" data-nav="ai-manager">Aturan AI</button>
            <button class="btn btn-ghost" type="button" data-nav="settings">Cek API</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Pratinjau Sumber Video</h2>
              <p class="card-subtitle">Putar langsung segmen timestamp hasil analisis</p>
            </div>
            <span class="status-badge ${blobUrl ? "badge-demo" : "badge-sim"}">
              ${blobUrl ? "Video Lokal Aktif" : "Metadata / Demo"}
            </span>
          </div>

          <div class="video-stage">
            ${blobUrl
              ? `<video id="analyzer-preview-video" src="${esc(blobUrl)}" controls playsinline></video>`
              : `<div class="video-placeholder">
                  <div style="font-weight:700;margin-bottom:6px;">${esc(selectedVideo.title)}</div>
                  <div style="font-size:12.5px;margin-bottom:10px;">Video sample/riwayat tanpa file lokal sesi ini. Unggah video Anda sendiri agar sistem dapat membaca frame visual video asli dan memutar segmen timestamp.</div>
                  <label class="btn btn-secondary btn-sm" for="analyzer-video-upload-input" style="cursor:pointer;">Unggah Video dari Perangkat</label>
                </div>`
            }
          </div>
          <div id="analyzer-segment-banner" style="margin-top:10px;font-size:12px;color:var(--text-secondary);">
            Pilih <strong>Putar Segmen</strong> pada kartu hasil analisis di bawah untuk melompat ke timestamp rekomendasi.
          </div>
        </div>
      </div>

      ${analysisError ? `
        <div class="card" style="margin-bottom:16px;border-color:rgba(244,63,94,0.45);background:rgba(127,29,29,0.2);">
          <div class="card-header">
            <div>
              <h2 class="card-title" style="color:#fecdd3;">Gagal Memproses Gemini API</h2>
              <p class="card-subtitle">${esc(analysisError.videoTitle || "")} &bull; ${esc(analysisError.analyzedAt || "")}</p>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="status-badge badge-rose">${esc(analysisError.errorCode || "API_ERROR")}${analysisError.httpStatus ? " • HTTP " + analysisError.httpStatus : ""}</span>
              ${analysisError.retryAfterSec ? `<span class="status-badge badge-sim">Tunggu ${analysisError.retryAfterSec}d</span>` : ""}
            </div>
          </div>
          <p style="font-size:13.5px;line-height:1.5;color:#ffe4e6;margin-bottom:8px;">${esc(analysisError.errorMessage)}</p>
          ${analysisError.details ? `<div style="font-size:12px;color:#fda4af;margin-bottom:12px;">Detail: ${esc(analysisError.details)}</div>` : ""}
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button id="retry-ai-clipper-btn" class="btn btn-primary btn-sm" type="button">Coba Analisis Ulang</button>
            <button id="run-demo-fallback-btn" class="btn btn-secondary btn-sm" type="button">Lihat Contoh Simulasi Offline</button>
          </div>
        </div>
      ` : ""}

      ${analysis ? `
        <div class="card" style="margin-bottom:16px;">
          <div class="card-header">
            <div>
              <h2 class="card-title">Ringkasan Hasil AI Video Analyzer</h2>
              <p class="card-subtitle">${esc(analysis.videoTitle)} &bull; ${esc(analysis.analyzedAt)} &bull; ${esc(analysis.modelUsed || "")}</p>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <span class="status-badge badge-indigo">${candidates.length} Rekomendasi Klip</span>
              ${analysis.framesAnalyzed ? `<span class="status-badge badge-demo">${analysis.framesAnalyzed} Frame Dibaca</span>` : ""}
              <span class="status-badge ${analysis.isDemoSimulation ? "badge-sim" : "badge-demo"}">
                ${analysis.isDemoSimulation ? "SIMULASI DEMO (Bukan Gemini Live)" : "GEMINI API LIVE TERHUBUNG"}
              </span>
            </div>
          </div>
          <p style="font-size:13.5px;line-height:1.5;margin-bottom:8px;">${esc(analysis.summary)}</p>
          <div style="font-size:12px;color:${analysis.isDemoSimulation ? "#fbbf24" : "var(--text-secondary)"};">${esc(analysis.note)}</div>
        </div>
      ` : ""}

      ${candidates.length === 0 ? `
        <div class="card" style="text-align:center;padding:34px 18px;">
          <div style="font-size:28px;margin-bottom:8px;">⚡</div>
          <h3 style="font-size:16px;margin-bottom:6px;">Belum Ada Hasil Analisis untuk Ditampilkan</h3>
          <p style="font-size:13px;color:var(--text-secondary);max-width:520px;margin:0 auto;">
            Unggah video Anda atau pilih video dari daftar di atas, lalu tekan tombol <strong>${runBtnLabel}</strong> untuk membaca video dan menghasilkan minimal 5 rekomendasi klip lengkap dengan timestamp, skor potensi menarik, dan judul klip.
          </p>
        </div>
      ` : `
        <div class="grid-3">
          ${candidates.map((c, idx) => `
            <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
                  <span class="status-badge ${c.score >= 88 ? "badge-demo" : "badge-indigo"}">
                    ${idx === 0 ? "★ #1 Utama • " : "#" + (idx + 1) + " • "}Skor ${c.score}/100
                  </span>
                  <span class="status-badge badge-indigo">${esc(c.platform)}</span>
                </div>

                <div class="progress-track" style="margin-bottom:10px;">
                  <div class="progress-fill" style="width:${Math.min(100, Math.max(10, c.score))}%"></div>
                </div>

                <h3 style="font-size:15px;font-weight:700;margin-bottom:6px;">${esc(c.title)}</h3>
                <div style="font-family:var(--font-mono);font-size:12px;color:#34d399;margin-bottom:8px;">
                  Timestamp: ${fmt(c.startSec)} → ${fmt(c.endSec)} (${Math.max(1, c.endSec - c.startSec)} dtk)
                </div>
                <p style="font-size:12.5px;color:var(--text-secondary);line-height:1.45;">
                  ${esc(c.description || c.reason)}
                </p>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" type="button" data-preview-clip-segment="${c.startSec},${c.endSec}">Putar Segmen</button>
                <button class="btn btn-primary btn-sm" style="flex:1;" type="button" data-apply-cand-id="${esc(c.id)}">Edit Klip</button>
                <button class="btn btn-emerald btn-sm" type="button" data-save-cand-id="${esc(c.id)}">Simpan</button>
              </div>
            </div>
          `).join("")}
        </div>
      `}
    `;
  }

  return {
    renderAiManager: renderAiManager,
    renderAiTeam: renderAiTeam,
    renderUploadVideo: renderUploadVideo,
    renderYoutubeImport: renderYoutubeImport,
    renderAiClipper: renderAiClipper
  };
})();
