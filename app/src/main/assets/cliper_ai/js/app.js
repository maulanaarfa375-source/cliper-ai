(function () {
  const NAV_SECTIONS = [
    {
      label: "Utama",
      items: [
        { id: "dashboard-owner", title: "Dashboard Owner", badge: "Mode Demo", badgeType: "badge-demo" },
        { id: "dashboard-client", title: "Dashboard Client", badge: "Client Demo", badgeType: "badge-indigo" },
        { id: "analytics", title: "Analytics", badge: "Grafik Demo", badgeType: "badge-sim" }
      ]
    },
    {
      label: "AI & Media Studio",
      items: [
        { id: "upload-video", title: "Upload Video", tag: "Lokal", tagClass: "nav-tag-demo", badge: "Upload Browser", badgeType: "badge-demo" },
        { id: "youtube-import", title: "YouTube Import", tag: "Sim", tagClass: "nav-tag-sim", badge: "Import Simulasi", badgeType: "badge-sim" },
        { id: "ai-clipper", title: "AI Video Analyzer", tag: "AI", tagClass: "nav-tag-demo", badge: "Gemini / Demo", badgeType: "badge-indigo" },
        { id: "video-editor", title: "Video Editor", tag: "Trim", tagClass: "nav-tag-demo", badge: "Potong Video Browser", badgeType: "badge-demo" },
        { id: "subtitle", title: "Subtitle", tag: "Live", tagClass: "nav-tag-demo", badge: "Overlay Aktif", badgeType: "badge-demo" }
      ]
    },
    {
      label: "Agensi & Manajemen",
      items: [
        { id: "my-projects", title: "My Projects", badge: "LocalStorage", badgeType: "badge-demo" },
        { id: "client-management", title: "Client Management", badge: "CRM Demo", badgeType: "badge-demo" },
        { id: "ai-manager", title: "AI Manager", tag: "Stub", tagClass: "nav-tag-sim", badge: "Konfig Lokal", badgeType: "badge-sim" },
        { id: "ai-team", title: "AI Team", badge: "Tim Demo", badgeType: "badge-demo" }
      ]
    },
    {
      label: "Akun & Sistem",
      items: [
        { id: "login", title: "Login", badge: "Auth Demo", badgeType: "badge-sim" },
        { id: "register", title: "Register", badge: "Auth Demo", badgeType: "badge-sim" },
        { id: "settings", title: "Settings", badge: "Siap Backend", badgeType: "badge-sim" }
      ]
    }
  ];

  const NAV_ICONS = {
    "dashboard-owner": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    "dashboard-client": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    "analytics": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    "upload-video": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    "youtube-import": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
    "ai-clipper": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    "video-editor": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/></svg>',
    "subtitle": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="6" y1="12" x2="18" y2="12"/><line x1="6" y1="16" x2="14" y2="16"/></svg>',
    "my-projects": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
    "client-management": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    "ai-manager": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    "ai-team": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    "login": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>',
    "register": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
    "settings": '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/></svg>'
  };

  const ALL_ITEMS = NAV_SECTIONS.flatMap((s) => s.items);

  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const sidebarNav = document.getElementById("sidebar-nav");
  const pageContent = document.getElementById("page-content");
  const pageTitle = document.getElementById("page-title");
  const pageBadge = document.getElementById("page-badge");
  const toastContainer = document.getElementById("toast-container");

  function showToast(msg) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  function openSidebar() {
    if (sidebar) sidebar.classList.add("open");
    if (sidebarBackdrop) sidebarBackdrop.classList.remove("hidden");
  }

  function closeSidebar() {
    if (sidebar) sidebar.classList.remove("open");
    if (sidebarBackdrop) sidebarBackdrop.classList.add("hidden");
  }

  function navigate(routeId) {
    if (!ALL_ITEMS.some((i) => i.id === routeId)) return;
    window.CliperStore.update((s) => {
      s.currentRoute = routeId;
      s.previewProjectId = null;
    });
    closeSidebar();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function isSidebarCollapsed(state) {
    if (state.sidebarCollapsed === null || typeof state.sidebarCollapsed === "undefined") {
      return window.innerWidth <= 860;
    }
    return Boolean(state.sidebarCollapsed);
  }

  function renderSidebar(state) {
    const appShell = document.getElementById("app");
    const collapsed = isSidebarCollapsed(state);
    if (appShell) {
      appShell.classList.toggle("sidebar-collapsed", collapsed);
    }

    sidebarNav.innerHTML = NAV_SECTIONS.map((sec) => `
      <div class="nav-section-label">${sec.label}</div>
      ${sec.items.map((item) => `
        <button class="nav-item ${state.currentRoute === item.id ? "active" : ""}" type="button" data-nav="${item.id}" title="${item.title}">
          <span class="nav-item-left">
            <span class="nav-icon" aria-hidden="true">${NAV_ICONS[item.id] || ""}</span>
            <span class="nav-item-text">${item.title}</span>
          </span>
          ${item.tag ? `<span class="nav-tag ${item.tagClass}">${item.tag}</span>` : ""}
        </button>
      `).join("")}
    `).join("");

    const initials = (state.user.name || "CA")
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0] || "")
      .join("")
      .toUpperCase();

    document.getElementById("sidebar-avatar").textContent = initials || "CA";
    document.getElementById("sidebar-user-name").textContent = state.user.isAuthenticated ? state.user.name : "Tamu (Belum Login)";
    document.getElementById("sidebar-user-role").textContent = state.user.isAuthenticated
      ? `Mode Demo • ${state.user.role === "owner" ? "Owner" : "Client"}`
      : "Silakan Login / Register";
    document.getElementById("quick-role-label").textContent =
      state.user.role === "owner" ? "Owner" : "Client";

    const logoutBtn = document.getElementById("logout-btn");
    if (logoutBtn) {
      if (collapsed) {
        logoutBtn.textContent = state.user.isAuthenticated ? "Keluar" : "Masuk";
        logoutBtn.title = state.user.isAuthenticated ? "Keluar / Ganti Akun" : "Masuk ke Akun";
      } else {
        logoutBtn.textContent = state.user.isAuthenticated ? "Keluar / Ganti Akun" : "Masuk ke Akun";
      }
    }

    const collapseBtn = document.getElementById("toggle-sidebar-collapse-btn");
    if (collapseBtn) {
      collapseBtn.setAttribute("aria-expanded", String(!collapsed));
      collapseBtn.title = collapsed ? "Perluas Sidebar" : "Ringkas Sidebar";
    }
  }

  function renderPage(state) {
    const route = state.currentRoute;
    const meta = ALL_ITEMS.find((i) => i.id === route) || ALL_ITEMS[0];
    pageTitle.textContent = meta.title;
    pageBadge.textContent = meta.badge;
    pageBadge.className = `status-badge ${meta.badgeType}`;

    let html = "";
    switch (route) {
      case "login": html = window.CliperPagesAuthDash.renderLogin(state); break;
      case "register": html = window.CliperPagesAuthDash.renderRegister(state); break;
      case "dashboard-owner": html = window.CliperPagesAuthDash.renderDashboardOwner(state); break;
      case "dashboard-client": html = window.CliperPagesAuthDash.renderDashboardClient(state); break;
      case "ai-manager": html = window.CliperPagesAiMedia.renderAiManager(state); break;
      case "ai-team": html = window.CliperPagesAiMedia.renderAiTeam(state); break;
      case "upload-video": html = window.CliperPagesAiMedia.renderUploadVideo(state); break;
      case "youtube-import": html = window.CliperPagesAiMedia.renderYoutubeImport(state); break;
      case "ai-clipper": html = window.CliperPagesAiMedia.renderAiClipper(state); break;
      case "video-editor": html = window.CliperPagesEditorStudio.renderVideoEditor(state); break;
      case "subtitle": html = window.CliperPagesEditorStudio.renderSubtitle(state); break;
      case "my-projects": html = window.CliperPagesEditorStudio.renderMyProjects(state); break;
      case "client-management": html = window.CliperPagesEditorStudio.renderClientManagement(state); break;
      case "analytics": html = window.CliperPagesEditorStudio.renderAnalytics(state); break;
      case "settings": html = window.CliperPagesEditorStudio.renderSettings(state); break;
      default: html = window.CliperPagesAuthDash.renderDashboardOwner(state);
    }

    html += window.CliperPagesEditorStudio.renderProjectPreviewModal(state);
    pageContent.innerHTML = html;
    bindPageInteractions(route, state);
  }

  function formatTimeNow() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return "Hari ini, " + hh + ":" + mm;
  }

  function extractVideoFrames(blobUrl, durationSec) {
    return new Promise((resolve) => {
      if (!blobUrl) {
        resolve([]);
        return;
      }
      const video = document.createElement("video");
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.src = blobUrl;

      let settled = false;
      const frames = [];
      const hardTimeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(frames);
        }
      }, 6500);

      video.onerror = () => {
        if (!settled) {
          settled = true;
          clearTimeout(hardTimeout);
          resolve(frames);
        }
      };

      video.onloadeddata = () => {
        const dur = Math.max(3, Number(video.duration || durationSec || 15));
        const targets = [
          Math.max(0.4, dur * 0.08),
          Math.max(0.8, dur * 0.28),
          Math.max(1.2, dur * 0.50),
          Math.max(1.6, dur * 0.72),
          Math.max(2.0, dur * 0.90)
        ];
        const canvas = document.createElement("canvas");
        const w = Math.min(320, video.videoWidth || 320);
        const h = Math.max(180, Math.round(w * ((video.videoHeight || 180) / (video.videoWidth || 320))));
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");

        let idx = 0;
        function captureNext() {
          if (settled) return;
          if (idx >= targets.length) {
            settled = true;
            clearTimeout(hardTimeout);
            resolve(frames);
            return;
          }
          const t = Math.min(dur - 0.2, targets[idx]);
          idx += 1;
          try {
            video.currentTime = t;
          } catch (e) {
            captureNext();
          }
        }

        video.onseeked = () => {
          if (settled) return;
          try {
            if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const dataUrl = canvas.toDataURL("image/jpeg", 0.65);
              const base64 = dataUrl.split(",")[1];
              if (base64) frames.push(base64);
            }
          } catch (e) {
            // Ignore frame capture errors
          }
          captureNext();
        };

        captureNext();
      };
    });
  }

  function isSupportedVideoFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith("video/")) return true;
    return /\.(mp4|mov|webm|mkv|m4v|avi|3gp)$/i.test(file.name || "");
  }

  function loadLocalVideoFile(file, onSaved) {
    if (!file) return;
    if (!isSupportedVideoFile(file)) {
      showToast("Format file tidak didukung. Pilih file video (.mp4, .mov, .webm, .mkv).");
      return;
    }
    const url = URL.createObjectURL(file);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.src = url;
    let handled = false;

    async function commitVideo(dur, width, height) {
      if (handled) return;
      handled = true;
      await window.CliperSupabase.uploadRawVideoStub(file);
      const vidId = "vid-" + Date.now();
      const cleanTitle = file.name.replace(/\.[^.]+$/, "") || "Video Lokal";
      window.CliperStore.setSessionBlobUrl(vidId, url);
      window.CliperStore.update((s) => {
        s.uploadedVideos.unshift({
          id: vidId,
          title: cleanTitle,
          fileName: file.name,
          sizeBytes: file.size || 0,
          durationSec: dur,
          width: width,
          height: height,
          sourceType: "local-file",
          uploadedBy: s.user.name,
          uploadedAt: formatTimeNow()
        });
        s.selectedAnalyzerVideoId = vidId;
        s.activeMedia.id = vidId;
        s.activeMedia.title = cleanTitle;
        s.activeMedia.sourceType = "local-file";
        s.activeMedia.objectUrl = url;
        s.activeMedia.durationSec = dur;
        s.activeMedia.width = width;
        s.activeMedia.height = height;
        s.activeMedia.sizeBytes = file.size || 0;
        s.activeMedia.trimStartSec = 0;
        s.activeMedia.trimEndSec = Math.min(dur, 15);
        s.lastExportedClip = null;
        window.CliperStore.pushActivity(s.user.name + " memuat video lokal \"" + cleanTitle + "\" (" + dur + "d).");
      });
      if (typeof onSaved === "function") onSaved(cleanTitle, dur);
    }

    probe.onloadedmetadata = () => {
      const dur = Math.max(2, Math.round(probe.duration || 30));
      commitVideo(dur, probe.videoWidth || 1080, probe.videoHeight || 1920);
    };
    probe.onerror = () => {
      commitVideo(30, 1080, 1920);
    };
  }

  function bindPageInteractions(route, state) {
    // Login
    if (route === "login") {
      const errorBox = document.getElementById("login-error");
      document.getElementById("login-form").onsubmit = async (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value.trim().toLowerCase();
        const password = document.getElementById("login-password").value;
        const users = window.CliperStore.getState().registeredUsers || [];
        const matched = users.find((u) => u.email.toLowerCase() === email && u.password === password);
        if (!matched) {
          if (errorBox) {
            errorBox.textContent = "Email atau password salah. Coba owner@cliper.ai / owner123 atau daftar akun baru.";
            errorBox.classList.remove("hidden");
          }
          showToast("Login gagal: email atau password tidak cocok.");
          return;
        }
        if (errorBox) errorBox.classList.add("hidden");
        await window.CliperSupabase.signInWithEmail(matched.email, password);
        window.CliperStore.update((s) => {
          s.user.isAuthenticated = true;
          s.user.name = matched.name;
          s.user.email = matched.email;
          s.user.role = matched.role;
          s.currentRoute = matched.role === "client" ? "dashboard-client" : "dashboard-owner";
          window.CliperStore.pushActivity(matched.name + " masuk ke akun (" + matched.role.toUpperCase() + ").");
        });
        showToast("Berhasil masuk sebagai " + matched.name + " (Mode Lokal).");
      };

      document.getElementById("demo-owner-btn").onclick = () => {
        window.CliperStore.update((s) => {
          const demoOwner = s.registeredUsers.find((u) => u.role === "owner") || { name: "Arfa Maulana", email: "owner@cliper.ai", role: "owner" };
          s.user.isAuthenticated = true;
          s.user.role = "owner";
          s.user.name = demoOwner.name;
          s.user.email = demoOwner.email;
          s.currentRoute = "dashboard-owner";
          window.CliperStore.pushActivity(demoOwner.name + " masuk lewat pintasan Demo Owner.");
        });
        showToast("Masuk sebagai Demo Owner.");
      };

      document.getElementById("demo-client-btn").onclick = () => {
        window.CliperStore.update((s) => {
          const demoClient = s.registeredUsers.find((u) => u.role === "client") || { name: "Kopi Senja Official", email: "client@cliper.ai", role: "client" };
          s.user.isAuthenticated = true;
          s.user.role = "client";
          s.user.name = demoClient.name;
          s.user.email = demoClient.email;
          s.currentRoute = "dashboard-client";
          window.CliperStore.pushActivity(demoClient.name + " masuk lewat pintasan Demo Client.");
        });
        showToast("Masuk sebagai Demo Client.");
      };
    }

    // Register
    if (route === "register") {
      const errorBox = document.getElementById("register-error");
      document.getElementById("register-form").onsubmit = async (e) => {
        e.preventDefault();
        const name = document.getElementById("reg-name").value.trim();
        const email = document.getElementById("reg-email").value.trim().toLowerCase();
        const password = document.getElementById("reg-password").value;
        const role = document.getElementById("reg-role").value;
        const plan = document.getElementById("reg-plan").value;

        if (password.length < 6) {
          if (errorBox) {
            errorBox.textContent = "Password minimal harus 6 karakter.";
            errorBox.classList.remove("hidden");
          }
          return;
        }
        const existing = (window.CliperStore.getState().registeredUsers || []).some(
          (u) => u.email.toLowerCase() === email
        );
        if (existing) {
          if (errorBox) {
            errorBox.textContent = "Email sudah terdaftar. Silakan masuk di halaman Login.";
            errorBox.classList.remove("hidden");
          }
          return;
        }
        if (errorBox) errorBox.classList.add("hidden");

        await window.CliperSupabase.signUpWithEmail(name, email, password, role);
        window.CliperStore.update((s) => {
          s.registeredUsers.unshift({
            id: "usr-" + Date.now(),
            name: name,
            email: email,
            password: password,
            role: role,
            plan: plan,
            createdAt: formatTimeNow()
          });
          s.user.isAuthenticated = true;
          s.user.name = name;
          s.user.email = email;
          s.user.role = role;
          s.currentRoute = role === "client" ? "dashboard-client" : "dashboard-owner";
          window.CliperStore.pushActivity("Akun baru terdaftar: " + name + " (" + role.toUpperCase() + " • Paket " + plan + ").");
        });
        showToast("Registrasi berhasil! Akun disimpan di perangkat.");
      };
    }

    // Client Dashboard Order
    if (route === "dashboard-client") {
      document.getElementById("client-order-form").onsubmit = (e) => {
        e.preventDefault();
        const title = document.getElementById("order-title").value.trim();
        const source = document.getElementById("order-source").value.trim();
        const ratio = document.getElementById("order-ratio").value;
        const dur = Number(document.getElementById("order-dur").value);
        window.CliperStore.update((s) => {
          s.projects.unshift({
            id: "prj-" + Date.now(),
            title: title,
            clientName: s.user.name,
            durationSec: dur,
            aspectRatio: ratio,
            score: 88,
            status: "Order Baru (Demo)",
            source: source.includes("http") ? "YouTube Import (Sim)" : "Request Client",
            updatedAt: "Baru saja"
          });
        });
        showToast("Order clipping demo ditambahkan ke My Projects.");
      };
    }

    // AI Manager
    if (route === "ai-manager") {
      const thresh = document.getElementById("ai-thresh");
      const hook = document.getElementById("ai-hook");
      thresh.oninput = () => (document.getElementById("ai-thresh-val").textContent = thresh.value);
      hook.oninput = () => (document.getElementById("ai-hook-val").textContent = hook.value);
      document.getElementById("ai-manager-form").onsubmit = (e) => {
        e.preventDefault();
        window.CliperStore.update((s) => {
          s.aiManager = {
            modelPreset: document.getElementById("ai-preset").value,
            viralityThreshold: Number(thresh.value),
            hookWeight: Number(hook.value),
            targetDurationSec: Number(document.getElementById("ai-target-dur").value),
            autoReframe: document.getElementById("ai-reframe").checked,
            autoSubtitle: document.getElementById("ai-autosub").checked
          };
        });
        showToast("Aturan AI Manager disimpan secara lokal.");
      };
    }

    // AI Team
    if (route === "ai-team") {
      document.getElementById("add-team-form").onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById("team-name").value.trim();
        const role = document.getElementById("team-role").value;
        const spec = document.getElementById("team-spec").value.trim();
        window.CliperStore.update((s) => {
          s.aiTeam.unshift({
            id: "tm-" + Date.now(),
            name: name,
            role: role,
            specialty: spec,
            activeTasks: 0,
            status: "Online"
          });
        });
        showToast("Anggota tim ditambahkan.");
      };
    }

    // Upload Video
    if (route === "upload-video") {
      const input = document.getElementById("local-video-input");
      const dropzone = document.getElementById("upload-dropzone");

      function handleSelectedVideoFile(file) {
        if (!file) return;
        if (!isSupportedVideoFile(file)) {
          showToast("Format file tidak didukung. Pilih file video (.mp4, .mov, .webm, .mkv).");
          return;
        }
        const wrap = document.getElementById("upload-sim-progress-wrap");
        const pctEl = document.getElementById("upload-sim-pct");
        const fillEl = document.getElementById("upload-sim-fill");
        if (wrap) wrap.classList.remove("hidden");
        if (pctEl) pctEl.textContent = "45%";
        if (fillEl) fillEl.style.width = "45%";

        loadLocalVideoFile(file, (cleanTitle, dur) => {
          showToast("Video \"" + cleanTitle + "\" (" + dur + "d) berhasil dimuat & siap dipotong!");
        });
      }

      if (input) {
        input.onchange = () => {
          const file = input.files && input.files[0];
          handleSelectedVideoFile(file);
        };
      }

      if (dropzone) {
        dropzone.ondragover = (ev) => {
          ev.preventDefault();
          dropzone.classList.add("drag-over");
        };
        dropzone.ondragleave = () => {
          dropzone.classList.remove("drag-over");
        };
        dropzone.ondrop = (ev) => {
          ev.preventDefault();
          dropzone.classList.remove("drag-over");
          const file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
          handleSelectedVideoFile(file);
        };
      }

      const saveProjectBtn = document.getElementById("create-project-from-upload-btn");
      if (saveProjectBtn) {
        saveProjectBtn.onclick = () => {
          const m = window.CliperStore.getState().activeMedia;
          window.CliperStore.update((s) => {
            s.projects.unshift({
              id: "prj-" + Date.now(),
              videoId: m.id || "",
              title: m.title || "Proyek Video Baru",
              clientName: s.user.name,
              durationSec: Math.max(5, Math.round(m.durationSec || 15)),
              aspectRatio: m.aspectRatio || "9:16",
              score: 90,
              status: m.sourceType === "local-file" ? "Siap Edit (Lokal)" : "Antrean Render (Stub)",
              source: m.sourceType === "local-file" ? "Upload HP Lokal" : "Sample Demo",
              updatedAt: formatTimeNow()
            });
            s.projectFilter = "all";
            s.currentRoute = "my-projects";
            window.CliperStore.pushActivity(s.user.name + " membuat proyek baru \"" + m.title + "\".");
          });
          showToast("Proyek baru disimpan ke Daftar Proyek!");
        };
      }
    }

    // YouTube Import
    if (route === "youtube-import") {
      document.getElementById("yt-sample-btn").onclick = () => {
        document.getElementById("yt-url-input").value = "https://www.youtube.com/watch?v=aqz-KE-bpKQ";
      };
      document.getElementById("youtube-import-form").onsubmit = (e) => {
        e.preventDefault();
        const url = document.getElementById("yt-url-input").value.trim();
        const match = url.match(/(?:v=|\/shorts\/|youtu\.be\/)([A-Za-z0-9_-]{11})/);
        if (!match) {
          showToast("Format URL YouTube tidak valid (pastikan berisi 11 karakter ID).");
          return;
        }
        const vidId = match[1];
        window.CliperStore.update((s) => {
          s.activeMedia.youtubeUrl = url;
          s.activeMedia.youtubeId = vidId;
          s.activeMedia.title = "YouTube Import (" + vidId + ")";
          s.activeMedia.sourceType = "youtube-sim";
          s.projects.unshift({
            id: "prj-" + Date.now(),
            title: "YouTube Clip (" + vidId + ")",
            clientName: s.user.name,
            durationSec: 15,
            aspectRatio: "9:16",
            score: 85,
            status: "Simulasi Import (Belum Unduh)",
            source: "YouTube Import (Sim)",
            updatedAt: "Baru saja"
          });
        });
        showToast("ID YouTube terdeteksi! Proyek simulasi ditambahkan.");
      };
    }

    // AI Video Analyzer
    if (route === "ai-clipper") {
      const analyzerUpload = document.getElementById("analyzer-video-upload-input");
      if (analyzerUpload) {
        analyzerUpload.onchange = () => {
          const file = analyzerUpload.files && analyzerUpload.files[0];
          if (!file) return;
          loadLocalVideoFile(file, (cleanTitle, dur) => {
            showToast("Video \"" + cleanTitle + "\" (" + dur + "d) dimuat dan siap dianalisis!");
          });
        };
      }

      const videoSelect = document.getElementById("analyzer-video-select");
      if (videoSelect) {
        videoSelect.onchange = () => {
          const vidId = videoSelect.value;
          window.CliperStore.update((s) => {
            s.selectedAnalyzerVideoId = vidId;
            const v = (s.uploadedVideos || []).find((x) => x.id === vidId);
            if (v) {
              s.activeMedia.id = v.id;
              s.activeMedia.title = v.title;
              s.activeMedia.sourceType = v.sourceType;
              s.activeMedia.objectUrl = window.CliperStore.getSessionBlobUrl(v.id);
              s.activeMedia.durationSec = v.durationSec;
              s.activeMedia.width = v.width;
              s.activeMedia.height = v.height;
              s.activeMedia.sizeBytes = v.sizeBytes || 0;
              s.activeMedia.trimStartSec = 0;
              s.activeMedia.trimEndSec = Math.min(v.durationSec, 15);
            }
          });
        };
      }

      async function executeAnalyzerRun(forceSimulation) {
        const curState = window.CliperStore.getState();
        const videos = curState.uploadedVideos || [];
        const selectedVideo = videos.find((v) => v.id === curState.selectedAnalyzerVideoId) || videos[0] || {
          id: curState.activeMedia.id || "",
          title: curState.activeMedia.title || "Video Aktif",
          fileName: "",
          durationSec: curState.activeMedia.durationSec || 45,
          width: curState.activeMedia.width || 1080,
          height: curState.activeMedia.height || 1920,
          sourceType: curState.activeMedia.sourceType || "sample"
        };

        const wrap = document.getElementById("ai-analyze-progress-wrap");
        const pctEl = document.getElementById("ai-analyze-pct");
        const fillEl = document.getElementById("ai-analyze-fill");
        const statusEl = document.getElementById("ai-analyze-status-text");
        const runBtnEl = document.getElementById("run-ai-clipper-btn");

        if (runBtnEl) runBtnEl.disabled = true;
        if (wrap) wrap.classList.remove("hidden");
        if (pctEl) pctEl.textContent = "20%";
        if (fillEl) fillEl.style.width = "20%";

        const blobUrl = window.CliperStore.getSessionBlobUrl(selectedVideo.id) ||
          (curState.activeMedia.id === selectedVideo.id ? curState.activeMedia.objectUrl : "");
        let frames = [];
        if (blobUrl) {
          if (statusEl) statusEl.textContent = "Membaca file video & mengekstrak 5 frame visual…";
          frames = await extractVideoFrames(blobUrl, selectedVideo.durationSec);
        }

        if (pctEl) pctEl.textContent = "65%";
        if (fillEl) fillEl.style.width = "65%";
        const availNow = window.CliperAiService.getAvailability();
        if (statusEl) {
          statusEl.textContent = (!forceSimulation && availNow.hasGeminiApi)
            ? "Mengirim frame ke Gemini API backend & menyusun rekomendasi klip…"
            : "Menyusun simulasi lokal (Gemini API belum digunakan)…";
        }

        const result = await window.CliperAiService.analyzeVideo(
          selectedVideo,
          frames,
          curState.aiManager,
          { forceSimulation: Boolean(forceSimulation) }
        );

        if (pctEl) pctEl.textContent = "100%";
        if (fillEl) fillEl.style.width = "100%";

        if (result.isError) {
          window.CliperStore.update((s) => {
            s.aiAnalysisError = result;
            window.CliperStore.pushActivity(
              "Gemini API error (" + (result.errorCode || "API_ERROR") + ") saat menganalisis \"" + selectedVideo.title + "\"."
            );
          });
          showToast(result.errorMessage || "Gagal memproses Gemini API.");
          return;
        }

        window.CliperStore.update((s) => {
          s.aiAnalysisError = null;
          s.aiAnalysis = result;
          s.aiCandidates = result.candidates;
          window.CliperStore.pushActivity(
            "AI Video Analyzer (" + (result.isDemoSimulation ? "Simulasi Demo" : "Gemini API Live") + ") membaca \"" +
            selectedVideo.title + "\" (" + result.candidates.length + " klip)."
          );
        });

        showToast(
          result.isDemoSimulation
            ? "Simulasi Demo menampilkan " + result.candidates.length + " kandidat klip (bukan Gemini Live)."
            : "Gemini API Live menghasilkan " + result.candidates.length + " rekomendasi klip!"
        );
      }

      const testConnBtn = document.getElementById("test-gemini-connection-btn");
      if (testConnBtn) {
        testConnBtn.onclick = async () => {
          testConnBtn.disabled = true;
          testConnBtn.textContent = "Menguji…";
          const res = await window.CliperAiService.testGeminiConnection();
          window.CliperStore.update((s) => {
            s.aiConnectionTest = res;
          });
          showToast(res.message);
        };
      }

      const runBtn = document.getElementById("run-ai-clipper-btn");
      if (runBtn) {
        runBtn.onclick = () => executeAnalyzerRun(false);
      }

      const retryBtn = document.getElementById("retry-ai-clipper-btn");
      if (retryBtn) {
        retryBtn.onclick = () => executeAnalyzerRun(false);
      }

      const fallbackBtn = document.getElementById("run-demo-fallback-btn");
      if (fallbackBtn) {
        fallbackBtn.onclick = () => executeAnalyzerRun(true);
      }
    }

    // Video Editor
    if (route === "video-editor") {
      const videoEl = document.getElementById("editor-video");
      const startRange = document.getElementById("trim-start-range");
      const endRange = document.getElementById("trim-end-range");
      const startLabel = document.getElementById("trim-start-label");
      const endLabel = document.getElementById("trim-end-label");
      const summaryLabel = document.getElementById("editor-range-summary");
      const cmdBox = document.getElementById("ffmpeg-cmd-box");

      function updateEditorRangePreview(startVal, endVal) {
        if (startLabel) startLabel.textContent = startVal + "d";
        if (endLabel) endLabel.textContent = endVal + "d";
        if (summaryLabel) {
          summaryLabel.textContent = "Rentang: " + startVal + "d – " + endVal + "d (" + Math.max(1, endVal - startVal) + "d)";
        }
        if (cmdBox) {
          const curMedia = window.CliperStore.getState().activeMedia;
          cmdBox.textContent = window.CliperFfmpeg.buildTrimCommand({
            inputName: curMedia.title + ".mp4",
            outputName: "klip_" + startVal + "s_" + endVal + "s.mp4",
            startSec: startVal,
            endSec: endVal,
            aspectRatio: curMedia.aspectRatio,
            muted: curMedia.muted
          });
        }
      }

      if (videoEl) {
        videoEl.currentTime = state.activeMedia.trimStartSec;
        videoEl.ontimeupdate = () => {
          const cur = window.CliperStore.getState().activeMedia;
          if (videoEl.currentTime >= cur.trimEndSec) {
            videoEl.currentTime = cur.trimStartSec;
          }
        };
      }

      document.getElementById("editor-play-btn").onclick = () => {
        if (!videoEl) {
          showToast("Upload video lokal dahulu untuk memutar file video asli.");
          return;
        }
        const cur = window.CliperStore.getState().activeMedia;
        if (videoEl.paused) {
          if (videoEl.currentTime < cur.trimStartSec || videoEl.currentTime >= cur.trimEndSec) {
            videoEl.currentTime = cur.trimStartSec;
          }
          videoEl.play();
        } else {
          videoEl.pause();
        }
      };

      document.getElementById("editor-mute-btn").onclick = () => {
        window.CliperStore.update((s) => {
          s.activeMedia.muted = !s.activeMedia.muted;
        });
      };

      startRange.oninput = () => {
        const endVal = Number(endRange.value);
        const startVal = Math.min(Number(startRange.value), Math.max(0, endVal - 1));
        startRange.value = String(startVal);
        updateEditorRangePreview(startVal, endVal);
        if (videoEl && Number.isFinite(startVal)) {
          try { videoEl.currentTime = startVal; } catch (_e) {}
        }
      };

      startRange.onchange = () => {
        const endVal = Number(endRange.value);
        const val = Math.min(Number(startRange.value), Math.max(0, endVal - 1));
        window.CliperStore.update((s) => {
          s.activeMedia.trimStartSec = val;
        });
      };

      endRange.oninput = () => {
        const startVal = Number(startRange.value);
        const endVal = Math.max(Number(endRange.value), startVal + 1);
        endRange.value = String(endVal);
        updateEditorRangePreview(startVal, endVal);
      };

      endRange.onchange = () => {
        const startVal = Number(startRange.value);
        const val = Math.max(Number(endRange.value), startVal + 1);
        window.CliperStore.update((s) => {
          s.activeMedia.trimEndSec = val;
        });
      };

      const exportBtn = document.getElementById("editor-export-btn");
      exportBtn.onclick = async () => {
        const m = window.CliperStore.getState().activeMedia;
        const activeUrl = m.objectUrl || window.CliperStore.getSessionBlobUrl(m.id);
        const wrap = document.getElementById("render-progress-wrap");
        const statusLabel = document.getElementById("render-status-label");
        const pct = document.getElementById("render-pct-label");
        const fill = document.getElementById("render-pct-fill");

        if (!activeUrl || !window.CliperFfmpeg.supportsBrowserTrim()) {
          window.CliperStore.update((s) => {
            const mediaNow = s.activeMedia;
            s.projects.unshift({
              id: "prj-" + Date.now(),
              videoId: mediaNow.id || "",
              title: mediaNow.title + " (" + mediaNow.trimStartSec + "-" + mediaNow.trimEndSec + "d)",
              clientName: s.user.name,
              durationSec: Math.max(1, mediaNow.trimEndSec - mediaNow.trimStartSec),
              aspectRatio: mediaNow.aspectRatio,
              score: 91,
              status: "Metadata Saja (Tanpa File)",
              source: mediaNow.sourceType === "local-file" ? "Upload Lokal" : "Editor Timeline",
              updatedAt: formatTimeNow()
            });
          });
          showToast("Metadata proyek disimpan. Upload file video lokal untuk memotong & mengunduh file asli.");
          return;
        }

        exportBtn.disabled = true;
        exportBtn.textContent = "Memotong Video di Browser…";
        if (wrap) wrap.classList.remove("hidden");
        if (statusLabel) statusLabel.textContent = "Memotong klip " + m.trimStartSec + "d → " + m.trimEndSec + "d (" + m.aspectRatio + ")…";
        if (pct) pct.textContent = "1%";
        if (fill) fill.style.width = "1%";

        try {
          const clipRes = await window.CliperFfmpeg.trimAndExportClip({
            sourceUrl: activeUrl,
            startSec: m.trimStartSec,
            endSec: m.trimEndSec,
            aspectRatio: m.aspectRatio,
            muted: m.muted,
            onProgress: (p) => {
              const safeP = Math.min(100, Math.max(1, Math.round(p)));
              if (pct) pct.textContent = safeP + "%";
              if (fill) fill.style.width = safeP + "%";
            }
          });

          const prjId = "prj-" + Date.now();
          const clipTitle = m.title + " (" + m.trimStartSec + "-" + m.trimEndSec + "d)";
          window.CliperStore.setSessionBlobUrl(prjId, clipRes.blobUrl);
          window.CliperStore.update((s) => {
            s.projects.unshift({
              id: prjId,
              videoId: m.id || "",
              title: clipTitle,
              clientName: s.user.name,
              durationSec: clipRes.durationSec,
              aspectRatio: m.aspectRatio,
              score: 94,
              status: "Siap Download (Hasil Potong)",
              source: "Potong Video Browser",
              fileExtension: clipRes.fileExtension,
              mimeType: clipRes.mimeType,
              sizeBytes: clipRes.sizeBytes,
              updatedAt: formatTimeNow()
            });
            s.lastExportedClip = {
              projectId: prjId,
              title: clipTitle,
              durationSec: clipRes.durationSec,
              aspectRatio: m.aspectRatio,
              width: clipRes.width,
              height: clipRes.height,
              sizeBytes: clipRes.sizeBytes,
              mimeType: clipRes.mimeType,
              fileExtension: clipRes.fileExtension
            };
            window.CliperStore.pushActivity(s.user.name + " memotong klip \"" + clipTitle + "\" (" + clipRes.durationSec + "d, " + m.aspectRatio + ").");
          });
          showToast("Video berhasil dipotong! Siap diputar dan diunduh di bawah.");
        } catch (err) {
          exportBtn.disabled = false;
          exportBtn.textContent = "Potong & Ekspor Video Asli";
          if (statusLabel) statusLabel.textContent = "Gagal memotong video";
          showToast(err && err.message ? err.message : "Gagal memotong video di browser.");
        }
      };
    }

    // Subtitle
    if (route === "subtitle") {
      const subVideo = document.getElementById("subtitle-video");
      const pill = document.getElementById("live-subtitle-pill");
      if (subVideo && pill) {
        subVideo.ontimeupdate = () => {
          const t = subVideo.currentTime;
          const cues = window.CliperStore.getState().subtitles;
          const match = cues.find((c) => t >= c.start && t <= c.end);
          pill.textContent = match ? match.text : "";
          pill.style.opacity = match ? "1" : "0";
        };
      }

      document.getElementById("add-subtitle-form").onsubmit = (e) => {
        e.preventDefault();
        const start = Number(document.getElementById("sub-start-in").value);
        const end = Number(document.getElementById("sub-end-in").value);
        const text = document.getElementById("sub-text-in").value.trim();
        window.CliperStore.update((s) => {
          s.subtitles.push({ id: "sub-" + Date.now(), start: start, end: Math.max(start + 0.5, end), text: text });
          s.subtitles.sort((a, b) => a.start - b.start);
        });
        showToast("Cue subtitle ditambahkan.");
      };

      document.getElementById("auto-sub-demo-btn").onclick = () => {
        const cues = window.CliperAiService.simulateAutoSubtitles(state.activeMedia.durationSec);
        window.CliperStore.update((s) => {
          s.subtitles = cues;
        });
        showToast("Subtitle demo otomatis dibuat (belum terhubung Whisper API).");
      };
    }

    // My Projects search (projects + video history)
    if (route === "my-projects") {
      const search = document.getElementById("project-search-input");
      if (search) {
        search.oninput = () => {
          const q = search.value.trim().toLowerCase();
          document.querySelectorAll("[data-project-card], [data-video-card]").forEach((card) => {
            const hay = (card.getAttribute("data-project-card") || card.getAttribute("data-video-card") || "");
            card.style.display = hay.includes(q) ? "flex" : "none";
          });
        };
      }
    }

    // Client Management
    if (route === "client-management") {
      document.getElementById("add-client-form").onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById("cl-name").value.trim();
        const contact = document.getElementById("cl-contact").value.trim();
        const [plan, quota, fee] = document.getElementById("cl-plan").value.split("|");
        window.CliperStore.update((s) => {
          s.clients.unshift({
            id: "cl-" + Date.now(),
            name: name,
            contact: contact,
            plan: plan,
            quotaUsed: 0,
            quotaTotal: Number(quota),
            status: "Aktif",
            monthlyFee: Number(fee)
          });
        });
        showToast("Client baru ditambahkan ke daftar agensi.");
      };
    }

    // Settings
    if (route === "settings") {
      const settingsTestBtn = document.getElementById("settings-test-gemini-btn");
      if (settingsTestBtn) {
        settingsTestBtn.onclick = async () => {
          settingsTestBtn.disabled = true;
          settingsTestBtn.textContent = "Menguji…";
          const res = await window.CliperAiService.testGeminiConnection();
          window.CliperStore.update((s) => {
            s.aiConnectionTest = res;
          });
          showToast(res.message);
        };
      }

      document.getElementById("settings-integration-form").onsubmit = async (e) => {
        e.preventDefault();
        const payload = {
          supabaseUrl: document.getElementById("cfg-supa-url").value.trim(),
          supabaseAnonKey: document.getElementById("cfg-supa-key").value.trim(),
          aiEndpoint: document.getElementById("cfg-ai-endpoint").value.trim(),
          aiModel: document.getElementById("cfg-ai-model").value.trim(),
          ffmpegWorkerUrl: document.getElementById("cfg-ffmpeg-url").value.trim()
        };
        localStorage.setItem("cliper_ai_integrations", JSON.stringify(payload));
        await window.CliperAiService.refreshBackendStatus();
        renderPage(window.CliperStore.getState());
        showToast("Konfigurasi integrasi disimpan & status backend diperbarui.");
      };

      document.getElementById("settings-profile-form").onsubmit = (e) => {
        e.preventDefault();
        window.CliperStore.update((s) => {
          s.user.name = document.getElementById("prof-name").value.trim();
          s.user.agencyName = document.getElementById("prof-agency").value.trim();
        });
        showToast("Profil studio diperbarui.");
      };

      document.getElementById("reset-demo-btn").onclick = () => {
        window.CliperStore.resetDemo();
        showToast("Seluruh data demo telah direset ke awal.");
      };
    }
  }

  // Global Delegated Click Listeners
  document.addEventListener("click", (e) => {
    const navBtn = e.target.closest("[data-nav]");
    if (navBtn) {
      navigate(navBtn.getAttribute("data-nav"));
      return;
    }

    const toggleMember = e.target.closest("[data-toggle-member]");
    if (toggleMember) {
      const id = toggleMember.getAttribute("data-toggle-member");
      window.CliperStore.update((s) => {
        const m = s.aiTeam.find((t) => t.id === id);
        if (m) m.status = m.status === "Online" ? "Istirahat" : "Online";
      });
      return;
    }

    const analyzeVidBtn = e.target.closest("[data-analyze-video]");
    if (analyzeVidBtn) {
      const vidId = analyzeVidBtn.getAttribute("data-analyze-video");
      window.CliperStore.update((s) => {
        if (vidId) {
          s.selectedAnalyzerVideoId = vidId;
          const v = (s.uploadedVideos || []).find((x) => x.id === vidId);
          if (v) {
            s.activeMedia.id = v.id;
            s.activeMedia.title = v.title;
            s.activeMedia.sourceType = v.sourceType;
            s.activeMedia.objectUrl = window.CliperStore.getSessionBlobUrl(v.id);
            s.activeMedia.durationSec = v.durationSec;
            s.activeMedia.width = v.width;
            s.activeMedia.height = v.height;
            s.activeMedia.sizeBytes = v.sizeBytes || 0;
          }
        }
        s.currentRoute = "ai-clipper";
      });
      return;
    }

    const previewSegmentBtn = e.target.closest("[data-preview-clip-segment]");
    if (previewSegmentBtn) {
      const [startStr, endStr] = previewSegmentBtn.getAttribute("data-preview-clip-segment").split(",");
      const start = Number(startStr || 0);
      const end = Number(endStr || 15);
      const vidEl = document.getElementById("analyzer-preview-video");
      const banner = document.getElementById("analyzer-segment-banner");
      if (!vidEl) {
        showToast("Video lokal belum dipilih untuk diputar. Upload video HP agar segmen bisa diputar langsung.");
        return;
      }
      vidEl.currentTime = start;
      vidEl.ontimeupdate = () => {
        if (vidEl.currentTime >= end) {
          vidEl.pause();
          vidEl.ontimeupdate = null;
        }
      };
      vidEl.play().catch(() => {});
      if (banner) {
        const fmt = window.CliperAiService.formatTimestamp;
        banner.textContent = "Memutar segmen rekomendasi: " + fmt(start) + " → " + fmt(end);
      }
      return;
    }

    const applyCandById = e.target.closest("[data-apply-cand-id]");
    if (applyCandById) {
      const candId = applyCandById.getAttribute("data-apply-cand-id");
      window.CliperStore.update((s) => {
        const list = (s.aiAnalysis && s.aiAnalysis.candidates) || s.aiCandidates || [];
        const cand = list.find((c) => c.id === candId);
        if (cand) {
          const vidId = cand.videoId || s.selectedAnalyzerVideoId || s.activeMedia.id;
          s.activeMedia.id = vidId;
          s.activeMedia.objectUrl = window.CliperStore.getSessionBlobUrl(vidId) || s.activeMedia.objectUrl;
          s.activeMedia.trimStartSec = cand.startSec;
          s.activeMedia.trimEndSec = cand.endSec;
          s.activeMedia.title = cand.title;
        }
        s.currentRoute = "video-editor";
      });
      showToast("Timestamp klip diterapkan ke Video Editor.");
      return;
    }

    const saveCandById = e.target.closest("[data-save-cand-id]");
    if (saveCandById) {
      const candId = saveCandById.getAttribute("data-save-cand-id");
      window.CliperStore.update((s) => {
        const list = (s.aiAnalysis && s.aiAnalysis.candidates) || s.aiCandidates || [];
        const cand = list.find((c) => c.id === candId);
        if (cand) {
          s.projects.unshift({
            id: "prj-" + Date.now(),
            videoId: cand.videoId || s.selectedAnalyzerVideoId || "",
            title: cand.title,
            clientName: s.user.name,
            durationSec: Math.max(1, cand.endSec - cand.startSec),
            aspectRatio: s.activeMedia.aspectRatio || "9:16",
            score: cand.score,
            status: cand.isDemo ? "Siap Edit (AI Demo)" : "Siap Edit (Gemini AI)",
            source: cand.isDemo ? "AI Video Analyzer (Demo)" : "Gemini AI Analyzer",
            updatedAt: formatTimeNow()
          });
          window.CliperStore.pushActivity(s.user.name + " menyimpan klip \"" + cand.title + "\" (Skor " + cand.score + ") ke Proyek.");
        }
      });
      showToast("Rekomendasi klip disimpan ke Daftar Proyek!");
      return;
    }

    const applyClip = e.target.closest("[data-apply-clip]");
    if (applyClip) {
      const [start, end, ...titleParts] = applyClip.getAttribute("data-apply-clip").split(",");
      window.CliperStore.update((s) => {
        s.activeMedia.trimStartSec = Number(start);
        s.activeMedia.trimEndSec = Number(end);
        if (titleParts.length) s.activeMedia.title = titleParts.join(",");
        s.currentRoute = "video-editor";
      });
      showToast("Timestamp klip diterapkan ke Video Editor.");
      return;
    }

    const saveCand = e.target.closest("[data-save-candidate]");
    if (saveCand) {
      const [start, end, score, ...titleParts] = saveCand.getAttribute("data-save-candidate").split(",");
      window.CliperStore.update((s) => {
        s.projects.unshift({
          id: "prj-" + Date.now(),
          videoId: s.selectedAnalyzerVideoId || "",
          title: titleParts.join(","),
          clientName: s.user.name,
          durationSec: Math.max(1, Number(end) - Number(start)),
          aspectRatio: s.activeMedia.aspectRatio,
          score: Number(score),
          status: "Siap Edit (AI Demo)",
          source: "AI Clipper Demo",
          updatedAt: formatTimeNow()
        });
      });
      showToast("Kandidat klip disimpan ke My Projects.");
      return;
    }

    const ratioBtn = e.target.closest("[data-editor-ratio]");
    if (ratioBtn) {
      const r = ratioBtn.getAttribute("data-editor-ratio");
      window.CliperStore.update((s) => {
        s.activeMedia.aspectRatio = r;
      });
      return;
    }

    const subStyleBtn = e.target.closest("[data-sub-style]");
    if (subStyleBtn) {
      const st = subStyleBtn.getAttribute("data-sub-style");
      window.CliperStore.update((s) => {
        s.subtitleStyle = st;
      });
      return;
    }

    const delSubBtn = e.target.closest("[data-del-sub]");
    if (delSubBtn) {
      const id = delSubBtn.getAttribute("data-del-sub");
      window.CliperStore.update((s) => {
        s.subtitles = s.subtitles.filter((x) => x.id !== id);
      });
      return;
    }

    const openPrj = e.target.closest("[data-open-project]");
    if (openPrj) {
      const id = openPrj.getAttribute("data-open-project");
      window.CliperStore.update((s) => {
        const p = s.projects.find((x) => x.id === id);
        if (p) {
          s.activeMedia.id = p.videoId || p.id || s.activeMedia.id;
          s.activeMedia.title = p.title;
          s.activeMedia.aspectRatio = p.aspectRatio;
          s.activeMedia.objectUrl = window.CliperStore.getSessionBlobUrl(p.id) || window.CliperStore.getSessionBlobUrl(p.videoId) || "";
          s.activeMedia.trimStartSec = 0;
          s.activeMedia.trimEndSec = Math.max(2, p.durationSec);
        }
        s.previewProjectId = null;
        s.currentRoute = "video-editor";
      });
      return;
    }

    const downloadPrj = e.target.closest("[data-download-project]");
    if (downloadPrj) {
      const id = downloadPrj.getAttribute("data-download-project");
      const curState = window.CliperStore.getState();
      const p = curState.projects.find((x) => x.id === id);
      const blobUrl = window.CliperStore.getSessionBlobUrl(id) || (p ? window.CliperStore.getSessionBlobUrl(p.videoId) : "");
      if (!blobUrl) {
        showToast("File video belum tersedia pada sesi ini. Unggah & potong video terlebih dahulu.");
        return;
      }
      const ext = (p && p.fileExtension) || (curState.lastExportedClip && curState.lastExportedClip.projectId === id ? curState.lastExportedClip.fileExtension : "webm") || "webm";
      const baseName = ((p && p.title) || "cliper_ai_clip")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "") || "cliper_ai_clip";
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = baseName + "." + ext;
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast("Mengunduh klip video (" + link.download + ")…");
      return;
    }

    const previewPrj = e.target.closest("[data-preview-project]");
    if (previewPrj) {
      const id = previewPrj.getAttribute("data-preview-project");
      window.CliperStore.update((s) => {
        s.previewProjectId = id;
      });
      return;
    }

    const closePreview = e.target.closest("[data-close-preview]");
    if (closePreview) {
      const mode = closePreview.getAttribute("data-close-preview");
      if (mode === "btn" || e.target === closePreview) {
        window.CliperStore.update((s) => {
          s.previewProjectId = null;
        });
      }
      return;
    }

    const cycleStatus = e.target.closest("[data-cycle-project-status]");
    if (cycleStatus) {
      const id = cycleStatus.getAttribute("data-cycle-project-status");
      const order = ["Antrean Render (Stub)", "Proses Edit", "Siap Download (Demo)"];
      window.CliperStore.update((s) => {
        const p = s.projects.find((x) => x.id === id);
        if (p) {
          const idx = order.indexOf(p.status);
          p.status = order[(idx + 1) % order.length];
          p.updatedAt = formatTimeNow();
          window.CliperStore.pushActivity("Status proyek \"" + p.title + "\" diubah ke " + p.status + ".");
        }
      });
      showToast("Status proyek diperbarui.");
      return;
    }

    const filterBtn = e.target.closest("[data-project-filter]");
    if (filterBtn) {
      const f = filterBtn.getAttribute("data-project-filter");
      window.CliperStore.update((s) => {
        s.projectFilter = f;
      });
      return;
    }

    const selectVidBtn = e.target.closest("[data-select-video]");
    if (selectVidBtn) {
      const vidId = selectVidBtn.getAttribute("data-select-video");
      window.CliperStore.update((s) => {
        const v = s.uploadedVideos.find((x) => x.id === vidId);
        if (v) {
          const url = window.CliperStore.getSessionBlobUrl(v.id);
          s.activeMedia.id = v.id;
          s.activeMedia.title = v.title;
          s.activeMedia.sourceType = v.sourceType;
          s.activeMedia.objectUrl = url;
          s.activeMedia.durationSec = v.durationSec;
          s.activeMedia.width = v.width;
          s.activeMedia.height = v.height;
          s.activeMedia.sizeBytes = v.sizeBytes || 0;
          s.activeMedia.trimStartSec = 0;
          s.activeMedia.trimEndSec = Math.min(v.durationSec, 15);
          if (s.currentRoute !== "upload-video") {
            s.currentRoute = "upload-video";
          }
        }
      });
      showToast("Video dipilih sebagai media aktif.");
      return;
    }

    const vidToPrjBtn = e.target.closest("[data-video-to-project]");
    if (vidToPrjBtn) {
      const vidId = vidToPrjBtn.getAttribute("data-video-to-project");
      window.CliperStore.update((s) => {
        const v = s.uploadedVideos.find((x) => x.id === vidId);
        if (v) {
          s.projects.unshift({
            id: "prj-" + Date.now(),
            videoId: v.id,
            title: v.title + " — Klip Baru",
            clientName: s.user.name,
            durationSec: Math.min(30, Math.max(10, v.durationSec)),
            aspectRatio: v.width < v.height ? "9:16" : "16:9",
            score: 88,
            status: v.sourceType === "local-file" ? "Siap Edit (Lokal)" : "Antrean Render (Stub)",
            source: v.sourceType === "local-file" ? "Upload HP Lokal" : "Riwayat Video",
            updatedAt: formatTimeNow()
          });
          s.projectFilter = "all";
          s.currentRoute = "my-projects";
          window.CliperStore.pushActivity(s.user.name + " membuat proyek dari riwayat video \"" + v.title + "\".");
        }
      });
      showToast("Proyek baru dibuat dari riwayat video.");
      return;
    }

    const delVidBtn = e.target.closest("[data-del-video]");
    if (delVidBtn) {
      const vidId = delVidBtn.getAttribute("data-del-video");
      window.CliperStore.update((s) => {
        const v = s.uploadedVideos.find((x) => x.id === vidId);
        s.uploadedVideos = s.uploadedVideos.filter((x) => x.id !== vidId);
        if (v) window.CliperStore.pushActivity("Riwayat video \"" + v.title + "\" dihapus.");
      });
      showToast("Video dihapus dari riwayat lokal.");
      return;
    }

    const delPrj = e.target.closest("[data-del-project]");
    if (delPrj) {
      const id = delPrj.getAttribute("data-del-project");
      window.CliperStore.update((s) => {
        s.projects = s.projects.filter((x) => x.id !== id);
        if (s.previewProjectId === id) s.previewProjectId = null;
      });
      showToast("Project dihapus dari daftar lokal.");
      return;
    }

    const addQuota = e.target.closest("[data-add-quota]");
    if (addQuota) {
      const id = addQuota.getAttribute("data-add-quota");
      window.CliperStore.update((s) => {
        const c = s.clients.find((x) => x.id === id);
        if (c) c.quotaTotal += 5;
      });
      showToast("Kuota client ditambah +5 klip.");
      return;
    }

    const toggleClientStatus = e.target.closest("[data-toggle-client-status]");
    if (toggleClientStatus) {
      const id = toggleClientStatus.getAttribute("data-toggle-client-status");
      window.CliperStore.update((s) => {
        const c = s.clients.find((x) => x.id === id);
        if (c) c.status = c.status === "Aktif" ? "Perlu Renew" : "Aktif";
      });
      return;
    }

    const tfBtn = e.target.closest("[data-tf]");
    if (tfBtn) {
      const tf = tfBtn.getAttribute("data-tf");
      window.CliperStore.update((s) => {
        s.analyticsTimeframe = tf;
      });
    }
  });

  const collapseSidebarBtn = document.getElementById("toggle-sidebar-collapse-btn");
  if (collapseSidebarBtn) {
    collapseSidebarBtn.onclick = () => {
      const curState = window.CliperStore.getState();
      const currentCollapsed = isSidebarCollapsed(curState);
      window.CliperStore.update((s) => {
        s.sidebarCollapsed = !currentCollapsed;
      });
    };
  }

  const openSidebarBtn = document.getElementById("open-sidebar-btn");
  const bottomMoreBtn = document.getElementById("bottom-more-btn");
  const closeSidebarBtn = document.getElementById("close-sidebar-btn");
  if (openSidebarBtn) openSidebarBtn.onclick = openSidebar;
  if (bottomMoreBtn) bottomMoreBtn.onclick = openSidebar;
  if (closeSidebarBtn) closeSidebarBtn.onclick = closeSidebar;
  if (sidebarBackdrop) sidebarBackdrop.onclick = closeSidebar;

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      const wasAuth = window.CliperStore.getState().user.isAuthenticated;
      window.CliperStore.update((s) => {
        if (wasAuth) {
          window.CliperStore.pushActivity(s.user.name + " keluar dari akun.");
        }
        s.user.isAuthenticated = false;
        s.currentRoute = "login";
        s.previewProjectId = null;
      });
      closeSidebar();
      showToast(wasAuth ? "Anda telah keluar. Silakan masuk atau daftar akun." : "Silakan masuk ke akun Anda.");
    };
  }

  document.getElementById("quick-role-btn").onclick = () => {
    window.CliperStore.update((s) => {
      const nextRole = s.user.role === "owner" ? "client" : "owner";
      s.user.role = nextRole;
      s.currentRoute = nextRole === "owner" ? "dashboard-owner" : "dashboard-client";
    });
    showToast("Beralih tampilan demo Owner / Client.");
  };

  window.CliperStore.subscribe((state) => {
    renderSidebar(state);
    renderPage(state);
  });

  const initialState = window.CliperStore.getState();
  renderSidebar(initialState);
  renderPage(initialState);

  if (window.CliperAiService && typeof window.CliperAiService.refreshBackendStatus === "function") {
    window.CliperAiService.refreshBackendStatus().then(() => {
      const cur = window.CliperStore.getState();
      if (cur.currentRoute === "ai-clipper" || cur.currentRoute === "settings") {
        renderPage(cur);
      }
    });
  }
})();
