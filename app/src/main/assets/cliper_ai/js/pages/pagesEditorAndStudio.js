window.CliperPagesEditorStudio = (function () {
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderVideoEditor(state) {
    const m = state.activeMedia;
    const activeVideoUrl = m.objectUrl || window.CliperStore.getSessionBlobUrl(m.id);
    const supportsTrim = window.CliperFfmpeg && typeof window.CliperFfmpeg.supportsBrowserTrim === "function"
      ? window.CliperFfmpeg.supportsBrowserTrim()
      : false;
    const canRealTrim = Boolean(activeVideoUrl && supportsTrim);
    const ratioClass = m.aspectRatio === "9:16" ? "ratio-9-16" : m.aspectRatio === "1:1" ? "ratio-1-1" : "";
    const ffmpegCmd = window.CliperFfmpeg.buildTrimCommand({
      inputName: m.title + ".mp4",
      outputName: "klip_" + m.trimStartSec + "s_" + m.trimEndSec + "s.mp4",
      startSec: m.trimStartSec,
      endSec: m.trimEndSec,
      aspectRatio: m.aspectRatio,
      muted: m.muted
    });
    const lastClip = state.lastExportedClip;
    const lastClipUrl = lastClip ? window.CliperStore.getSessionBlobUrl(lastClip.projectId) : "";

    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Pratinjau &amp; Player Potong</h2>
              <p class="card-subtitle">${esc(m.title)} • Rasio ${esc(m.aspectRatio)}</p>
            </div>
            <span class="status-badge ${activeVideoUrl ? "badge-demo" : "badge-sim"}">
              ${activeVideoUrl ? "Video Asli Dimuat" : "Tanpa File Lokal"}
            </span>
          </div>

          <div class="video-stage ${ratioClass}" id="editor-video-stage">
            ${activeVideoUrl
              ? `<video id="editor-video" src="${esc(activeVideoUrl)}" ${m.muted ? "muted" : ""} playsinline></video>`
              : `<div class="video-placeholder">
                  <div style="font-weight:700;margin-bottom:6px;">Mode Preview Timeline (Tanpa File Lokal)</div>
                  <div style="font-size:12.5px;margin-bottom:10px;">Upload video di menu Upload Video agar video asli dapat diputar, dipotong, dan diunduh langsung di browser Anda.</div>
                  <button class="btn btn-primary btn-sm" type="button" data-nav="upload-video">Pilih Video Lokal</button>
                </div>`
            }
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;flex-wrap:wrap;">
            <div style="display:flex;gap:8px;">
              <button id="editor-play-btn" class="btn btn-primary btn-sm" type="button">Putar / Jeda</button>
              <button id="editor-mute-btn" class="btn btn-secondary btn-sm" type="button">${m.muted ? "Unmute" : "Bisukan"}</button>
            </div>
            <div id="editor-range-summary" style="font-family:var(--font-mono);font-size:12.5px;color:#34d399;">
              Rentang: ${m.trimStartSec}d – ${m.trimEndSec}d (${Math.max(1, m.trimEndSec - m.trimStartSec)}d)
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Kontrol Trim &amp; Ekspor Klip</h2>
              <p class="card-subtitle">Atur titik potong, rasio aspek &amp; potong video langsung di browser</p>
            </div>
            <span class="status-badge ${canRealTrim ? "badge-demo" : "badge-sim"}">
              ${canRealTrim ? "Potong Video Nyata (Browser)" : "Metadata / Simulasi"}
            </span>
          </div>

          <div class="form-group">
            <label class="form-label">Titik Mulai (Start): <strong id="trim-start-label">${m.trimStartSec}d</strong></label>
            <input id="trim-start-range" class="range-input" type="range" min="0" max="${Math.max(5, Math.floor(m.durationSec) - 1)}" value="${m.trimStartSec}" />
          </div>

          <div class="form-group">
            <label class="form-label">Titik Akhir (End): <strong id="trim-end-label">${m.trimEndSec}d</strong></label>
            <input id="trim-end-range" class="range-input" type="range" min="1" max="${Math.max(5, Math.floor(m.durationSec))}" value="${m.trimEndSec}" />
          </div>

          <div class="form-group">
            <label class="form-label">Rasio Aspek Output</label>
            <div class="chip-row">
              ${["9:16", "1:1", "16:9"].map((r) => `
                <button class="chip ${m.aspectRatio === r ? "active" : ""}" type="button" data-editor-ratio="${r}">${r}</button>
              `).join("")}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Referensi Perintah FFmpeg Worker</label>
            <div class="code-box" id="ffmpeg-cmd-box">${esc(ffmpegCmd)}</div>
          </div>

          <div id="render-progress-wrap" class="hidden" style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;">
              <span id="render-status-label">Memotong &amp; merekam klip video…</span>
              <span id="render-pct-label">0%</span>
            </div>
            <div class="progress-track"><div id="render-pct-fill" class="progress-fill" style="width:0%"></div></div>
          </div>

          <button id="editor-export-btn" class="btn btn-emerald btn-block" type="button">
            ${canRealTrim ? "Potong &amp; Ekspor Video Asli" : "Simpan Proyek ke My Projects (Tanpa File)"}
          </button>

          ${!activeVideoUrl ? `
            <div style="margin-top:10px;font-size:12px;color:var(--text-secondary);">
              Catatan: Karena belum ada file video lokal yang diunggah pada sesi ini, tombol di atas hanya menyimpan metadata proyek. Unggah video Anda terlebih dahulu untuk menghasilkan file potongan video asli.
            </div>
          ` : ""}
        </div>
      </div>

      ${lastClip && lastClipUrl ? `
        <div class="card" style="margin-top:16px;border-color:rgba(16,185,129,0.45);">
          <div class="card-header">
            <div>
              <h2 class="card-title">Hasil Potongan Klip Siap Unduh</h2>
              <p class="card-subtitle">${esc(lastClip.title)} &bull; ${lastClip.durationSec}d &bull; ${lastClip.width}×${lastClip.height} &bull; ${formatMb(lastClip.sizeBytes)}</p>
            </div>
            <span class="status-badge badge-demo">File ${esc((lastClip.fileExtension || "webm").toUpperCase())} Asli</span>
          </div>
          <div class="grid-2" style="align-items:center;">
            <div class="video-stage ${lastClip.aspectRatio === "9:16" ? "ratio-9-16" : lastClip.aspectRatio === "1:1" ? "ratio-1-1" : ""}">
              <video src="${esc(lastClipUrl)}" controls playsinline></video>
            </div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div style="font-size:13px;color:var(--text-secondary);line-height:1.5;">
                Video berhasil dipotong dan disesuaikan rasionya langsung di browser Anda (<code>${esc(lastClip.mimeType)}</code>). Anda bisa memutar hasilnya di sebelah kiri atau mengunduhnya sekarang.
              </div>
              <button class="btn btn-emerald" type="button" data-download-project="${esc(lastClip.projectId)}">
                Download Klip Hasil Potong (.${esc(lastClip.fileExtension || "webm")})
              </button>
              <button class="btn btn-secondary btn-sm" type="button" data-nav="my-projects">
                Lihat di My Projects
              </button>
            </div>
          </div>
        </div>
      ` : ""}
    `;
  }

  function renderSubtitle(state) {
    const m = state.activeMedia;
    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Live Subtitle Preview</h2>
              <p class="card-subtitle">Teks subtitle sinkron langsung di atas video</p>
            </div>
            <span class="status-badge badge-demo">Overlay Aktif</span>
          </div>

          <div class="video-stage">
            ${m.objectUrl
              ? `<video id="subtitle-video" src="${esc(m.objectUrl)}" controls playsinline></video>`
              : `<div class="video-placeholder">
                  <div style="font-weight:700;margin-bottom:6px;">Pratinjau Gaya Subtitle</div>
                  <div style="font-size:12.5px;">Upload video lokal untuk sinkronisasi otomatis dengan timecode video.</div>
                </div>`
            }
            <div class="subtitle-overlay">
              <span id="live-subtitle-pill" class="subtitle-pill ${esc(state.subtitleStyle)}">${esc((state.subtitles[0] && state.subtitles[0].text) || "Contoh Subtitle CLIPER AI")}</span>
            </div>
          </div>

          <div style="margin-top:14px;">
            <div class="form-label" style="margin-bottom:8px;">Pilih Gaya Subtitle</div>
            <div class="chip-row">
              <button class="chip ${state.subtitleStyle === "hormozi" ? "active" : ""}" type="button" data-sub-style="hormozi">Hormozi Bold</button>
              <button class="chip ${state.subtitleStyle === "neon" ? "active" : ""}" type="button" data-sub-style="neon">Neon Minimal</button>
              <button class="chip ${state.subtitleStyle === "cinema" ? "active" : ""}" type="button" data-sub-style="cinema">Cinema Clean</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Editor Baris Subtitle</h2>
              <p class="card-subtitle">Tambah atau ubah teks per rentang detik</p>
            </div>
            <button id="auto-sub-demo-btn" class="btn btn-secondary btn-sm" type="button">Generate Demo</button>
          </div>

          <form id="add-subtitle-form" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;">
            <input id="sub-start-in" class="input" type="number" step="0.1" min="0" placeholder="Mulai (dtk)" required />
            <input id="sub-end-in" class="input" type="number" step="0.1" min="0.5" placeholder="Akhir (dtk)" required />
            <input id="sub-text-in" class="input" type="text" placeholder="Teks subtitle..." style="grid-column:1 / -1;" required />
            <button class="btn btn-primary btn-sm" type="submit" style="grid-column:1 / -1;">+ Tambah Cue Subtitle</button>
          </form>

          <div style="display:flex;flex-direction:column;gap:8px;max-height:280px;overflow-y:auto;">
            ${state.subtitles.map((s) => `
              <div style="padding:10px 12px;background:var(--bg-elevated);border-radius:10px;border:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div style="min-width:0;">
                  <div style="font-family:var(--font-mono);font-size:11px;color:#34d399;">${s.start}s → ${s.end}s</div>
                  <div style="font-size:13px;">${esc(s.text)}</div>
                </div>
                <button class="btn btn-danger btn-sm" type="button" data-del-sub="${esc(s.id)}">Hapus</button>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function formatMb(bytes) {
    const mb = Number(bytes || 0) / (1024 * 1024);
    return mb >= 1 ? mb.toFixed(1) + " MB" : Math.max(1, Math.round(Number(bytes || 0) / 1024)) + " KB";
  }

  function renderVideoHistoryCards(videos) {
    if (!videos.length) {
      return `
        <div style="padding:20px;text-align:center;color:var(--text-secondary);background:var(--bg-elevated);border-radius:12px;border:1px solid var(--border-subtle);">
          Belum ada riwayat video tersimpan. Upload video dari galeri HP Anda untuk memulai.
        </div>
      `;
    }
    return `
      <div class="grid-3">
        ${videos.map((v) => {
          const hasBlob = Boolean(window.CliperStore.getSessionBlobUrl(v.id));
          return `
            <div class="card" style="background:var(--bg-elevated);padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;" data-video-card="${esc(v.title.toLowerCase())} ${esc((v.uploadedBy || "").toLowerCase())}">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
                  <span class="status-badge ${hasBlob ? "badge-demo" : "badge-sim"}">${hasBlob ? "Video Lokal Siap" : esc(v.sourceType)}</span>
                  <span style="font-family:var(--font-mono);font-size:11px;color:var(--text-secondary);">${v.durationSec}d &bull; ${formatMb(v.sizeBytes)}</span>
                </div>
                <h3 style="font-size:14.5px;font-weight:700;margin-bottom:4px;">${esc(v.title)}</h3>
                <div style="font-size:12px;color:var(--text-secondary);">Resolusi: ${v.width}×${v.height} &bull; ${esc(v.uploadedBy)}</div>
                <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${esc(v.uploadedAt)}</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" type="button" data-select-video="${esc(v.id)}" style="flex:1;">Pilih</button>
                <button class="btn btn-primary btn-sm" type="button" data-video-to-project="${esc(v.id)}">+ Proyek</button>
                <button class="btn btn-danger btn-sm" type="button" data-del-video="${esc(v.id)}">Hapus</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderMyProjects(state) {
    const filter = state.projectFilter || "all";
    const readyCount = state.projects.filter((p) => p.status.includes("Siap")).length;
    const processingCount = state.projects.filter((p) => !p.status.includes("Siap")).length;
    const filteredProjects = state.projects.filter((p) => {
      if (filter === "ready") return p.status.includes("Siap");
      if (filter === "processing") return !p.status.includes("Siap");
      return true;
    });

    return `
      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Daftar Proyek &amp; Riwayat Video</h2>
            <p class="card-subtitle">Proyek klip &amp; riwayat video tersimpan di localStorage (siap sinkron ke Supabase)</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;width:100%;max-width:360px;">
            <input id="project-search-input" class="input" type="search" placeholder="Cari judul, client, uploader..." style="min-height:38px;flex:1 1 170px;min-width:0;" />
            <button class="btn btn-primary btn-sm" type="button" data-nav="upload-video">+ Upload Video</button>
          </div>
        </div>

        <div class="chip-row" style="margin-bottom:14px;">
          <button class="chip ${filter === "all" ? "active" : ""}" type="button" data-project-filter="all">Semua (${state.projects.length})</button>
          <button class="chip ${filter === "ready" ? "active" : ""}" type="button" data-project-filter="ready">Siap Download (${readyCount})</button>
          <button class="chip ${filter === "processing" ? "active" : ""}" type="button" data-project-filter="processing">Proses / Antrean (${processingCount})</button>
          <button class="chip ${filter === "videos" ? "active" : ""}" type="button" data-project-filter="videos">Riwayat Video (${state.uploadedVideos.length})</button>
        </div>

        ${filter === "videos" ? renderVideoHistoryCards(state.uploadedVideos) : `
          ${filteredProjects.length === 0 ? `
            <div style="padding:24px;text-align:center;color:var(--text-secondary);background:var(--bg-elevated);border-radius:12px;border:1px solid var(--border-subtle);">
              Belum ada proyek pada filter ini. Buat proyek baru dari menu Upload Video atau Riwayat Video.
            </div>
          ` : `
            <div id="projects-list" class="grid-3">
              ${filteredProjects.map((p) => {
                const hasExportBlob = Boolean(window.CliperStore.getSessionBlobUrl(p.id) || window.CliperStore.getSessionBlobUrl(p.videoId));
                return `
                <div class="card" style="background:var(--bg-elevated);padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;" data-project-card="${esc(p.title.toLowerCase())} ${esc(p.clientName.toLowerCase())}">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
                      <span class="status-badge ${p.status.includes("Siap") ? "badge-demo" : "badge-sim"}">${esc(p.status)}</span>
                      <span style="font-family:var(--font-mono);font-size:11.5px;color:#a5b4fc;">${p.durationSec}d &bull; ${esc(p.aspectRatio)}</span>
                    </div>
                    <h3 style="font-size:14.5px;font-weight:700;margin-bottom:4px;">${esc(p.title)}</h3>
                    <div style="font-size:12px;color:var(--text-secondary);">Client: ${esc(p.clientName)}</div>
                    <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${esc(p.source)} &bull; ${esc(p.updatedAt)}</div>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-secondary btn-sm" type="button" data-preview-project="${esc(p.id)}">Preview</button>
                    ${hasExportBlob ? `<button class="btn btn-emerald btn-sm" type="button" data-download-project="${esc(p.id)}">Download</button>` : ""}
                    <button class="btn btn-ghost btn-sm" type="button" data-cycle-project-status="${esc(p.id)}">Ubah Status</button>
                    <button class="btn btn-primary btn-sm" type="button" data-open-project="${esc(p.id)}" style="flex:1;">Buka Editor</button>
                    <button class="btn btn-danger btn-sm" type="button" data-del-project="${esc(p.id)}">Hapus</button>
                  </div>
                </div>
              `;
              }).join("")}
            </div>
          `}
        `}
      </div>

      ${filter === "all" ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Riwayat Video Terunggah (${state.uploadedVideos.length})</h2>
              <p class="card-subtitle">Sumber video yang pernah diunggah atau dicatat secara lokal</p>
            </div>
            <button class="btn btn-ghost btn-sm" type="button" data-nav="upload-video">+ Tambah Video</button>
          </div>
          ${renderVideoHistoryCards(state.uploadedVideos)}
        </div>
      ` : ""}
    `;
  }

  function renderProjectPreviewModal(state) {
    if (!state.previewProjectId) return "";
    const p = state.projects.find((x) => x.id === state.previewProjectId);
    if (!p) return "";
    const sessionUrl = window.CliperStore.getSessionBlobUrl(p.id) || window.CliperStore.getSessionBlobUrl(p.videoId);
    const ratioClass = p.aspectRatio === "9:16" ? "ratio-9-16" : p.aspectRatio === "1:1" ? "ratio-1-1" : "";

    return `
      <div class="modal-backdrop" data-close-preview="backdrop" role="dialog" aria-modal="true" aria-label="Preview Proyek">
        <div class="modal-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${esc(p.title)}</h2>
              <p class="card-subtitle">Client: ${esc(p.clientName)} &bull; ${p.durationSec}d &bull; Rasio ${esc(p.aspectRatio)}</p>
            </div>
            <span class="status-badge ${p.status.includes("Siap") ? "badge-demo" : "badge-sim"}">${esc(p.status)}</span>
          </div>

          <div class="video-stage ${ratioClass}" style="margin-bottom:14px;">
            ${sessionUrl
              ? `<video src="${esc(sessionUrl)}" controls playsinline></video>`
              : `<div class="video-placeholder">
                  <div style="font-weight:700;margin-bottom:6px;">SIMULASI PREVIEW (DEMO)</div>
                  <div style="font-size:12.5px;margin-bottom:10px;">Belum ada file video lokal pada sesi aktif untuk proyek ini (${esc(p.source)}). Unggah video dari HP atau komputer agar video asli dapat diputar langsung di sini.</div>
                  <button class="btn btn-primary btn-sm" type="button" data-nav="upload-video">Upload Video</button>
                </div>`
            }
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="font-size:12px;color:var(--text-secondary);">Diperbarui: ${esc(p.updatedAt)}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${sessionUrl ? `<button class="btn btn-emerald btn-sm" type="button" data-download-project="${esc(p.id)}">Download Video</button>` : ""}
              <button class="btn btn-ghost btn-sm" type="button" data-cycle-project-status="${esc(p.id)}">Ubah Status</button>
              <button class="btn btn-primary btn-sm" type="button" data-open-project="${esc(p.id)}">Buka Editor</button>
              <button class="btn btn-secondary btn-sm" type="button" data-close-preview="btn">Tutup</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderClientManagement(state) {
    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Daftar Client Agensi</h2>
              <p class="card-subtitle">Kelola kuota klip &amp; paket langganan jasa clipping</p>
            </div>
            <span class="status-badge badge-demo">${state.clients.length} Client</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            ${state.clients.map((c) => {
              const pct = Math.min(100, Math.round((c.quotaUsed / Math.max(1, c.quotaTotal)) * 100));
              return `
                <div style="padding:13px;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:12px;">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                    <div>
                      <div style="font-weight:700;font-size:14.5px;">${esc(c.name)}</div>
                      <div style="font-size:12px;color:var(--text-secondary);">${esc(c.contact)} • ${esc(c.plan)}</div>
                    </div>
                    <span class="status-badge ${c.status === "Aktif" ? "badge-demo" : "badge-rose"}">${esc(c.status)}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;">
                    <span>Kuota: ${c.quotaUsed} / ${c.quotaTotal} klip</span>
                    <span>Rp ${Number(c.monthlyFee).toLocaleString("id-ID")}/bln</span>
                  </div>
                  <div class="progress-track" style="margin-bottom:10px;"><div class="progress-fill" style="width:${pct}%"></div></div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button class="btn btn-secondary btn-sm" type="button" data-add-quota="${esc(c.id)}">+5 Kuota</button>
                    <button class="btn btn-ghost btn-sm" type="button" data-toggle-client-status="${esc(c.id)}">Toggle Status</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Tambah Client Baru</h2>
              <p class="card-subtitle">Simulasi onboarding client jasa clipping</p>
            </div>
          </div>
          <form id="add-client-form">
            <div class="form-group">
              <label class="form-label" for="cl-name">Nama Brand / Kreator</label>
              <input id="cl-name" class="input" type="text" placeholder="Contoh: Studio Podcaster ID" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="cl-contact">Email Kontak</label>
              <input id="cl-contact" class="input" type="email" placeholder="partner@brand.id" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="cl-plan">Paket Jasa</label>
              <select id="cl-plan" class="select">
                <option value="Starter (10 Klip/bln)|10|1200000">Starter — 10 Klip (Rp 1.2jt/bln)</option>
                <option value="Creator Growth (20 Klip/bln)|20|2200000">Creator Growth — 20 Klip (Rp 2.2jt/bln)</option>
                <option value="Agency Pro (30 Klip/bln)|30|3500000">Agency Pro — 30 Klip (Rp 3.5jt/bln)</option>
              </select>
            </div>
            <button class="btn btn-primary btn-block" type="submit">+ Tambah Client (Lokal)</button>
          </form>
        </div>
      </div>
    `;
  }

  function renderAnalytics(state) {
    const tf = state.analyticsTimeframe || "30d";
    const series = tf === "7d"
      ? [{ label: "Sen", val: 14 }, { label: "Sel", val: 19 }, { label: "Rab", val: 16 }, { label: "Kam", val: 25 }, { label: "Jum", val: 22 }, { label: "Sab", val: 31 }, { label: "Min", val: 28 }]
      : tf === "90d"
      ? [{ label: "Bln 1", val: 92 }, { label: "Bln 2", val: 128 }, { label: "Bln 3", val: 164 }]
      : [{ label: "Mgg 1", val: 38 }, { label: "Mgg 2", val: 46 }, { label: "Mgg 3", val: 54 }, { label: "Mgg 4", val: 68 }];

    const maxVal = Math.max(...series.map((s) => s.val), 1);

    return `
      <div class="card" style="margin-bottom:16px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Analitik Performa Klip &amp; Agensi</h2>
            <p class="card-subtitle">Data metrik simulasi dari proyek lokal</p>
          </div>
          <div class="chip-row">
            <button class="chip ${tf === "7d" ? "active" : ""}" type="button" data-tf="7d">7 Hari</button>
            <button class="chip ${tf === "30d" ? "active" : ""}" type="button" data-tf="30d">30 Hari</button>
            <button class="chip ${tf === "90d" ? "active" : ""}" type="button" data-tf="90d">90 Hari</button>
          </div>
        </div>

        <div class="grid-stats" style="margin-bottom:0;">
          <div class="stat-card">
            <div class="stat-label"><span>Total Klip Dihasilkan</span></div>
            <div class="stat-value">${series.reduce((a, b) => a + b.val, 0)}</div>
            <div class="stat-delta">Periode ${tf}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label"><span>Rata-rata Skor Hook</span></div>
            <div class="stat-value">89.4</div>
            <div class="stat-delta">Simulasi AI Score</div>
          </div>
          <div class="stat-card">
            <div class="stat-label"><span>Platform Teratas</span></div>
            <div class="stat-value" style="font-size:18px;">TikTok / Reels</div>
            <div class="stat-delta">68% rasio 9:16</div>
          </div>
          <div class="stat-card">
            <div class="stat-label"><span>Turnaround Rata-rata</span></div>
            <div class="stat-value">4.2 Jam</div>
            <div class="stat-delta">SLA Agensi</div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Volume Produksi Klip (${tf})</h2>
            <span class="status-badge badge-sim">Grafik Demo</span>
          </div>
          <div style="display:flex;align-items:flex-end;gap:14px;height:190px;padding:12px 6px 0;">
            ${series.map((item) => {
              const hPct = Math.round((item.val / maxVal) * 100);
              return `
                <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;">
                  <span style="font-family:var(--font-mono);font-size:11.5px;color:var(--text-secondary);">${item.val}</span>
                  <div style="width:100%;max-width:44px;height:${hPct}%;min-height:12px;border-radius:8px 8px 4px 4px;background:linear-gradient(180deg,var(--accent-indigo-bright),var(--accent-indigo));"></div>
                  <span style="font-size:11.5px;color:var(--text-muted);">${item.label}</span>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Distribusi Rasio &amp; Platform</h2>
          </div>
          <div style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;"><span>TikTok &amp; IG Reels (9:16)</span><span>68%</span></div>
              <div class="progress-track"><div class="progress-fill" style="width:68%"></div></div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;"><span>YouTube Shorts (9:16)</span><span>22%</span></div>
              <div class="progress-track"><div class="progress-fill" style="width:22%"></div></div>
            </div>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;"><span>Feed Square &amp; Landscape (1:1 / 16:9)</span><span>10%</span></div>
              <div class="progress-track"><div class="progress-fill" style="width:10%"></div></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderSettings(state) {
    const supa = window.CliperSupabase.getConfig();
    const ai = window.CliperAiService.getConfig();
    const avail = window.CliperAiService.getAvailability();
    const connTest = state.aiConnectionTest;
    const ff = window.CliperFfmpeg.getConfig();

    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Konfigurasi Integrasi Backend</h2>
              <p class="card-subtitle">Status keamanan GEMINI_API_KEY (Secrets) &amp; integrasi layanan</p>
            </div>
            <span class="status-badge ${connTest && connTest.verified ? "badge-demo" : (avail.hasGeminiApi || avail.hasCustomEndpoint ? "badge-indigo" : "badge-sim")}">
              ${connTest && connTest.verified ? "Gemini Teruji Live" : esc(avail.modeLabel)}
            </span>
          </div>

          <div style="padding:12px 14px;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:12px;margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
              <strong style="font-size:13.5px;">Backend Server SaaS + Gemini Secrets</strong>
              <span class="status-badge ${avail.hasGeminiApi ? "badge-demo" : "badge-sim"}">
                ${avail.hasGeminiApi ? "Backend Server Terhubung" : "Mode Offline / Belum Teruji"}
              </span>
            </div>
            <div style="font-size:12px;color:var(--text-secondary);line-height:1.45;margin-bottom:10px;">
              ${esc(avail.statusDetail)} API Key hanya dibaca di backend server (<code>process.env.GEMINI_API_KEY</code>) dan tidak pernah dikirim ke browser.
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <button id="settings-test-gemini-btn" class="btn btn-secondary btn-sm" type="button">Uji Koneksi Backend Server</button>
              ${connTest ? `
                <span style="font-size:12px;color:${connTest.verified ? "#34d399" : "#fca5a5"};">
                  ${esc(connTest.message)}${connTest.latencyMs != null ? " (" + connTest.latencyMs + " ms)" : ""}
                </span>
              ` : ""}
            </div>
          </div>

          <form id="settings-integration-form">
            <div class="form-group">
              <label class="form-label" for="cfg-supa-url">Supabase Project URL</label>
              <input id="cfg-supa-url" class="input" type="url" value="${esc(supa.url)}" placeholder="https://xyzcompany.supabase.co" />
            </div>
            <div class="form-group">
              <label class="form-label" for="cfg-supa-key">Supabase Anon Key (Public)</label>
              <input id="cfg-supa-key" class="input" type="text" value="${esc(supa.anonKey)}" placeholder="eyJhbGciOi..." />
            </div>
            <div class="form-group">
              <label class="form-label" for="cfg-ai-endpoint">URL Backend Server SaaS (Kosongkan jika same-origin)</label>
              <input id="cfg-ai-endpoint" class="input" type="url" value="${esc(ai.endpoint)}" placeholder="https://api.cliper-saas.anda.com" />
            </div>
            <div class="form-group">
              <label class="form-label" for="cfg-ai-model">Model AI Target</label>
              <input id="cfg-ai-model" class="input" type="text" value="${esc(ai.model)}" placeholder="gemini-3.5-flash-lite" />
            </div>
            <div class="form-group">
              <label class="form-label" for="cfg-ffmpeg-url">FFmpeg Render Worker URL</label>
              <input id="cfg-ffmpeg-url" class="input" type="url" value="${esc(ff.workerUrl)}" placeholder="https://worker.agensianda.com/render" />
            </div>
            <button class="btn btn-primary btn-block" type="submit">Simpan Konfigurasi Lokal</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Profil Studio &amp; Reset Demo</h2>
              <p class="card-subtitle">Pengaturan identitas agensi dan data lokal</p>
            </div>
          </div>

          <form id="settings-profile-form">
            <div class="form-group">
              <label class="form-label" for="prof-name">Nama Pengguna</label>
              <input id="prof-name" class="input" type="text" value="${esc(state.user.name)}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="prof-agency">Nama Studio / Agensi</label>
              <input id="prof-agency" class="input" type="text" value="${esc(state.user.agencyName)}" required />
            </div>
            <button class="btn btn-secondary btn-block" type="submit">Perbarui Profil Demo</button>
          </form>

          <hr style="border:none;border-top:1px solid var(--border-subtle);margin:18px 0;" />

          <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:10px;">
            Skema Supabase siap pakai: <code>${window.CliperSupabase.SCHEMA_BLUEPRINT.tables.join(", ")}</code>
          </div>
          <button id="reset-demo-btn" class="btn btn-danger btn-block" type="button">Reset Semua Data Demo</button>
        </div>
      </div>
    `;
  }

  return {
    renderVideoEditor: renderVideoEditor,
    renderSubtitle: renderSubtitle,
    renderMyProjects: renderMyProjects,
    renderProjectPreviewModal: renderProjectPreviewModal,
    renderClientManagement: renderClientManagement,
    renderAnalytics: renderAnalytics,
    renderSettings: renderSettings
  };
})();
