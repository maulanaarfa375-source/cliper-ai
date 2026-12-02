window.CliperPagesAuthDash = (function () {
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRupiah(num) {
    return "Rp " + Number(num || 0).toLocaleString("id-ID");
  }

  function renderLogin(state) {
    return `
      <div class="auth-wrapper">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Masuk ke CLIPER AI</h2>
              <p class="card-subtitle">Portal agensi &amp; pengguna pemotongan video</p>
            </div>
            <span class="status-badge badge-sim">Auth Lokal • ${state.registeredUsers.length} Akun</span>
          </div>

          <div class="backend-notice" style="border-radius:10px;margin-bottom:14px;">
            <span class="notice-tag">AKUN DEMO</span>
            <span>Owner: <strong>owner@cliper.ai</strong> / <strong>owner123</strong> &bull; Client: <strong>client@cliper.ai</strong> / <strong>client123</strong></span>
          </div>

          <div id="login-error" class="form-error hidden"></div>

          <form id="login-form">
            <div class="form-group">
              <label class="form-label" for="login-email">Email</label>
              <input id="login-email" class="input" type="email" value="${esc(state.user.email)}" placeholder="nama@agensi.id" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="login-password">Password</label>
              <input id="login-password" class="input" type="password" value="owner123" placeholder="••••••••" required />
            </div>
            <button class="btn btn-primary btn-block" type="submit">Masuk ke Akun</button>
          </form>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px;">
            <button id="demo-owner-btn" class="btn btn-secondary btn-sm" type="button">Masuk Demo Owner</button>
            <button id="demo-client-btn" class="btn btn-secondary btn-sm" type="button">Masuk Demo Client</button>
          </div>

          <p style="text-align:center;margin-top:16px;font-size:13px;color:var(--text-secondary);">
            Belum punya akun?
            <button class="btn btn-ghost btn-sm" type="button" data-nav="register" style="min-height:30px;padding:2px 8px;">Daftar Sekarang</button>
          </p>
        </div>
      </div>
    `;
  }

  function renderRegister() {
    return `
      <div class="auth-wrapper">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Daftar Akun Baru</h2>
              <p class="card-subtitle">Simpan akun baru ke penyimpanan lokal untuk Owner atau User</p>
            </div>
            <span class="status-badge badge-demo">Registrasi Aktif (Lokal)</span>
          </div>

          <div id="register-error" class="form-error hidden"></div>

          <form id="register-form">
            <div class="form-group">
              <label class="form-label" for="reg-name">Nama Lengkap / Brand</label>
              <input id="reg-name" class="input" type="text" placeholder="Contoh: Studio Kreatif ID" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="reg-email">Email</label>
              <input id="reg-email" class="input" type="email" placeholder="tim@studio.id" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="reg-password">Password</label>
              <input id="reg-password" class="input" type="password" minlength="6" placeholder="Minimal 6 karakter" required />
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="form-group">
                <label class="form-label" for="reg-role">Tipe Akun</label>
                <select id="reg-role" class="select">
                  <option value="client">User / Client</option>
                  <option value="owner">Owner Agensi</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-plan">Paket Awal</label>
                <select id="reg-plan" class="select">
                  <option value="Free">Free</option>
                  <option value="Basic">Basic</option>
                  <option value="Creator">Creator</option>
                  <option value="Pro">Pro</option>
                </select>
              </div>
            </div>
            <button class="btn btn-primary btn-block" type="submit">Daftar &amp; Masuk</button>
          </form>

          <p style="text-align:center;margin-top:16px;font-size:13px;color:var(--text-secondary);">
            Sudah terdaftar?
            <button class="btn btn-ghost btn-sm" type="button" data-nav="login" style="min-height:30px;padding:2px 8px;">Masuk</button>
          </p>
        </div>
      </div>
    `;
  }

  function renderDashboardOwner(state) {
    const totalUsers = state.registeredUsers.length;
    const totalVideos = state.uploadedVideos.length;
    const totalClips = state.projects.length;
    const totalMrr = state.clients.reduce((sum, c) => sum + Number(c.monthlyFee || 0), 0);
    const readyClips = state.projects.filter((p) => p.status.includes("Siap")).length;

    return `
      <div class="grid-stats">
        <div class="stat-card">
          <div class="stat-label"><span>Total Pengguna</span><span class="status-badge badge-indigo">Akun</span></div>
          <div class="stat-value">${totalUsers}</div>
          <div class="stat-delta">${state.clients.filter((c) => c.status === "Aktif").length} client aktif berlangganan</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Jumlah Video</span><span class="status-badge badge-demo">Upload</span></div>
          <div class="stat-value">${totalVideos}</div>
          <div class="stat-delta">Tercatat di riwayat video</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Jumlah Klip / Proyek</span><span>Pipeline</span></div>
          <div class="stat-value">${totalClips}</div>
          <div class="stat-delta">${readyClips} klip siap preview (Demo)</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Pendapatan (MRR)</span><span class="status-badge badge-sim">Simulasi</span></div>
          <div class="stat-value" style="font-size:20px;">${formatRupiah(totalMrr)}</div>
          <div class="stat-delta">Akumulasi paket aktif</div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:16px;">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Aksi Cepat Owner</h2>
              <p class="card-subtitle">Navigasi cepat ke fitur utama tahap 1</p>
            </div>
            <span class="status-badge badge-indigo">Owner Panel</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <button class="btn btn-primary" type="button" data-nav="ai-clipper">AI Video Analyzer</button>
            <button class="btn btn-secondary" type="button" data-nav="upload-video">Upload Video HP</button>
            <button class="btn btn-secondary" type="button" data-nav="my-projects">Daftar Proyek &amp; Riwayat</button>
            <button class="btn btn-secondary" type="button" data-nav="login">Halaman Login</button>
            <button class="btn btn-secondary" type="button" data-nav="register">Registrasi User</button>
            <button class="btn btn-secondary" type="button" data-nav="video-editor">Video Editor</button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Aktivitas Pengguna Terbaru</h2>
              <p class="card-subtitle">Log real-time registrasi, upload &amp; proyek</p>
            </div>
            <span class="status-badge badge-demo">Live Lokal</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;max-height:220px;overflow-y:auto;">
            ${state.activityLogs.slice(0, 6).map((act) => `
              <div class="activity-item">
                <span class="activity-dot"></span>
                <div style="min-width:0;flex:1;">
                  <div style="font-size:13px;line-height:1.35;">${esc(act.text)}</div>
                  <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${esc(act.time)}</div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Proyek Video Terbaru</h2>
              <p class="card-subtitle">Klik preview untuk melihat detail atau buka editor</p>
            </div>
            <button class="btn btn-ghost btn-sm" type="button" data-nav="my-projects">Lihat Semua</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${state.projects.slice(0, 4).map((p) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;background:var(--bg-elevated);border-radius:10px;border:1px solid var(--border-subtle);flex-wrap:wrap;">
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:600;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.title)}</div>
                  <div style="font-size:12px;color:var(--text-secondary);">${esc(p.clientName)} &bull; ${p.durationSec}d &bull; ${esc(p.aspectRatio)}</div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <span class="status-badge ${p.status.includes("Siap") ? "badge-demo" : "badge-sim"}">${esc(p.status)}</span>
                  <button class="btn btn-ghost btn-sm" type="button" data-preview-project="${esc(p.id)}">Preview</button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Pengguna Terdaftar (${totalUsers})</h2>
              <p class="card-subtitle">Akun Owner &amp; Client tersimpan di aplikasi</p>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;max-height:240px;overflow-y:auto;">
            ${state.registeredUsers.map((u) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;background:var(--bg-elevated);border-radius:10px;border:1px solid var(--border-subtle);">
                <div style="min-width:0;">
                  <div style="font-weight:600;font-size:13.5px;">${esc(u.name)}</div>
                  <div style="font-size:12px;color:var(--text-secondary);">${esc(u.email)}</div>
                </div>
                <div style="display:flex;gap:6px;align-items:center;">
                  <span class="status-badge badge-indigo">${esc(u.role.toUpperCase())}</span>
                  <span class="status-badge badge-demo">${esc(u.plan || "Free")}</span>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>

      ${renderAiAnalysisDashboardSection(state)}
    `;
  }

  function renderAiAnalysisDashboardSection(state) {
    const analysis = state.aiAnalysis;
    const candidates = (analysis && analysis.candidates && analysis.candidates.length)
      ? analysis.candidates
      : (state.aiCandidates || []);
    const fmt = window.CliperAiService.formatTimestamp;

    if (!candidates.length) {
      return `
        <div class="card" style="margin-top:16px;">
          <div class="card-header">
            <div>
              <h2 class="card-title">Hasil AI Video Analyzer</h2>
              <p class="card-subtitle">Belum ada analisis video dijalankan — pilih video terunggah untuk melihat skor &amp; rekomendasi klip</p>
            </div>
            <button class="btn btn-primary btn-sm" type="button" data-nav="ai-clipper">Buka AI Video Analyzer</button>
          </div>
          <div style="font-size:13px;color:var(--text-secondary);">
            AI akan memindai video, menentukan bagian paling menarik beserta skor potensi, rekomendasi timestamp awal-akhir, judul, dan deskripsi klip.
          </div>
        </div>
      `;
    }

    return `
      <div class="card" style="margin-top:16px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">Hasil AI Video Analyzer${analysis && analysis.videoTitle ? ": " + esc(analysis.videoTitle) : ""}</h2>
            <p class="card-subtitle">${analysis ? esc(analysis.summary) : "Rekomendasi klip paling menarik dari video terpilih"}</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="status-badge badge-indigo">${candidates.length} Klip</span>
            <span class="status-badge ${analysis && !analysis.isDemoSimulation ? "badge-demo" : "badge-sim"}">
              ${analysis && !analysis.isDemoSimulation ? "Gemini API Live" : "Simulasi Demo (Belum Terhubung)"}
            </span>
            <button class="btn btn-primary btn-sm" type="button" data-nav="ai-clipper">Buka Analyzer</button>
          </div>
        </div>

        <div class="grid-3">
          ${candidates.slice(0, 6).map((c, idx) => `
            <div class="card" style="background:var(--bg-elevated);padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;">
                  <span class="status-badge ${c.score >= 88 ? "badge-demo" : "badge-indigo"}">${idx === 0 ? "★ Top #1 • " : "#" + (idx + 1) + " • "}Skor ${c.score}/100</span>
                  <span style="font-family:var(--font-mono);font-size:11.5px;color:#34d399;">${fmt(c.startSec)} → ${fmt(c.endSec)}</span>
                </div>
                <h3 style="font-size:14.5px;font-weight:700;margin-bottom:4px;">${esc(c.title)}</h3>
                <p style="font-size:12px;color:var(--text-secondary);line-height:1.45;">${esc(c.description || c.reason)}</p>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" type="button" data-apply-cand-id="${esc(c.id)}" style="flex:1;">Edit Klip</button>
                <button class="btn btn-primary btn-sm" type="button" data-save-cand-id="${esc(c.id)}">+ Proyek</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderDashboardClient(state) {
    const client = state.clients[0] || { name: state.user.name, plan: "Agency Pro", quotaUsed: 18, quotaTotal: 30 };
    const remaining = Math.max(0, client.quotaTotal - client.quotaUsed);
    const pct = Math.min(100, Math.round((client.quotaUsed / Math.max(1, client.quotaTotal)) * 100));

    return `
      <div class="grid-stats">
        <div class="stat-card">
          <div class="stat-label"><span>Paket Langganan</span><span class="status-badge badge-indigo">Client</span></div>
          <div class="stat-value" style="font-size:17px;">${esc(client.plan)}</div>
          <div class="stat-delta">Status: Aktif</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Sisa Kuota Klip</span><span>Bulan Ini</span></div>
          <div class="stat-value">${remaining} Klip</div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Klip Siap Review</span><span>Demo</span></div>
          <div class="stat-value">${state.projects.length}</div>
          <div class="stat-delta">Klik Projects untuk buka</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Estimasi SLA</span><span>Agensi</span></div>
          <div class="stat-value">12 Jam</div>
          <div class="stat-delta warn">Antrean upload cloud simulasi</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Kirim Permintaan Clipping Baru</h2>
              <p class="card-subtitle">Simulasi order jasa clipping oleh klien</p>
            </div>
            <span class="status-badge badge-sim">Simulasi Order</span>
          </div>
          <form id="client-order-form">
            <div class="form-group">
              <label class="form-label" for="order-title">Judul Konten / Campaign</label>
              <input id="order-title" class="input" type="text" placeholder="Contoh: Podcast Launching Produk Baru" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="order-source">Link Video / Catatan Sumber</label>
              <input id="order-source" class="input" type="text" placeholder="https://youtube.com/... atau Upload Lokal" required />
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="form-group">
                <label class="form-label" for="order-ratio">Rasio Target</label>
                <select id="order-ratio" class="select">
                  <option value="9:16">9:16 (TikTok/Reels)</option>
                  <option value="1:1">1:1 (Feed Square)</option>
                  <option value="16:9">16:9 (YouTube)</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="order-dur">Target Durasi</label>
                <select id="order-dur" class="select">
                  <option value="15">15 Detik</option>
                  <option value="30">30 Detik</option>
                  <option value="60">60 Detik</option>
                </select>
              </div>
            </div>
            <button class="btn btn-primary btn-block" type="submit">Kirim Request Order (Demo)</button>
          </form>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">Klip Terbaru Anda</h2>
              <p class="card-subtitle">Pratinjau dan buka di Editor / Subtitle</p>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${state.projects.map((p) => `
              <div style="padding:12px;background:var(--bg-elevated);border-radius:12px;border:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div>
                  <div style="font-weight:600;font-size:13.5px;">${esc(p.title)}</div>
                  <div style="font-size:12px;color:var(--text-secondary);">Skor Viral: ${p.score}/100 • ${p.durationSec}d • ${esc(p.status)}</div>
                </div>
                <button class="btn btn-secondary btn-sm" type="button" data-open-project="${esc(p.id)}">Buka</button>
              </div>
            `).join("")}
          </div>
        </div>
      </div>

      ${renderAiAnalysisDashboardSection(state)}
    `;
  }

  return {
    renderLogin: renderLogin,
    renderRegister: renderRegister,
    renderDashboardOwner: renderDashboardOwner,
    renderDashboardClient: renderDashboardClient
  };
})();
