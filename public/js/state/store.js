/**
 * store.js
 * State management + localStorage persistence untuk CLIPER AI (Mode Demo Lokal).
 */
window.CliperStore = (function () {
  const STORAGE_KEY = "cliper_ai_state_v1";

  const DEFAULT_STATE = {
    currentRoute: "dashboard-owner",
    user: {
      isAuthenticated: true,
      name: "Arfa Maulana",
      email: "owner@cliper.ai",
      role: "owner", // "owner" | "client"
      agencyName: "CLIPER AI Agency"
    },
    registeredUsers: [
      { id: "usr-1", name: "Arfa Maulana", email: "owner@cliper.ai", password: "owner123", role: "owner", plan: "Pro", createdAt: "Aktif" },
      { id: "usr-2", name: "Kopi Senja Official", email: "client@cliper.ai", password: "client123", role: "client", plan: "Creator", createdAt: "Aktif" },
      { id: "usr-3", name: "Dr. Rina Edukasi", email: "rina@edumed.id", password: "rina1234", role: "client", plan: "Basic", createdAt: "2 hari lalu" },
      { id: "usr-4", name: "TechTalk Nusantara", email: "media@techtalk.id", password: "tech1234", role: "client", plan: "Pro", createdAt: "5 hari lalu" }
    ],
    uploadedVideos: [
      {
        id: "vid-1",
        title: "Podcast Bisnis Episode #42",
        fileName: "podcast_bisnis_ep42.mp4",
        sizeBytes: 48234496,
        durationSec: 45,
        width: 1920,
        height: 1080,
        sourceType: "sample",
        uploadedBy: "Arfa Maulana",
        uploadedAt: "Hari ini, 14:10"
      },
      {
        id: "vid-2",
        title: "Webinar Skincare Rutin",
        fileName: "webinar_skincare.mp4",
        sizeBytes: 31457280,
        durationSec: 62,
        width: 1080,
        height: 1920,
        sourceType: "sample",
        uploadedBy: "Dr. Rina Edukasi",
        uploadedAt: "Kemarin, 16:40"
      }
    ],
    activityLogs: [
      { id: "act-1", text: "Arfa Maulana menandai proyek Podcast Bisnis Ep #42 siap download (Demo).", time: "Hari ini, 14:20" },
      { id: "act-2", text: "Dr. Rina Edukasi mengunggah Webinar Skincare Rutin (Simulasi).", time: "Kemarin, 16:40" },
      { id: "act-3", text: "Akun TechTalk Nusantara aktif pada paket Pro.", time: "2 hari lalu" }
    ],
    activeMedia: {
      id: "vid-1",
      title: "Podcast Bisnis Episode #42 (Sample Demo)",
      sourceType: "sample", // "local-file" | "youtube-sim" | "sample"
      objectUrl: "",
      durationSec: 45,
      width: 1920,
      height: 1080,
      sizeBytes: 48234496,
      trimStartSec: 2,
      trimEndSec: 17,
      aspectRatio: "9:16",
      muted: false,
      youtubeUrl: "",
      youtubeId: ""
    },
    aiManager: {
      modelPreset: "Viral Hook Detector v2 (Simulasi)",
      viralityThreshold: 80,
      targetDurationSec: 15,
      hookWeight: 45,
      autoReframe: true,
      autoSubtitle: true
    },
    aiTeam: [
      { id: "tm-1", name: "Raka Pratama", role: "Lead Video Clipper", specialty: "Podcast & Edukasi", activeTasks: 4, status: "Online" },
      { id: "tm-2", name: "Nadia Putri", role: "Subtitle & Motion Stylist", specialty: "Reels Hormozi Style", activeTasks: 3, status: "Online" },
      { id: "tm-3", name: "Bot Clipper Alpha", role: "AI Queue Worker (Stub)", specialty: "Deteksi Hook Otomatis", activeTasks: 0, status: "Offline (Belum Terhubung)" }
    ],
    clients: [
      { id: "cl-1", name: "Kopi Senja Official", contact: "hello@kopisenja.id", plan: "Agency Pro (30 Klip/bln)", quotaUsed: 18, quotaTotal: 30, status: "Aktif", monthlyFee: 3500000 },
      { id: "cl-2", name: "Dr. Rina Edukasi", contact: "rina@edumed.id", plan: "Creator Growth (15 Klip/bln)", quotaUsed: 12, quotaTotal: 15, status: "Aktif", monthlyFee: 1800000 },
      { id: "cl-3", name: "TechTalk Nusantara", contact: "media@techtalk.id", plan: "Podcast Scale (60 Klip/bln)", quotaUsed: 41, quotaTotal: 60, status: "Aktif", monthlyFee: 6200000 },
      { id: "cl-4", name: "Bintang Properti", contact: "ads@bintangprop.id", plan: "Starter (10 Klip/bln)", quotaUsed: 10, quotaTotal: 10, status: "Perlu Renew", monthlyFee: 1200000 }
    ],
    projects: [
      { id: "prj-1", videoId: "vid-1", title: "Podcast Bisnis Ep #42 — Hook Strategi", clientName: "TechTalk Nusantara", durationSec: 15, aspectRatio: "9:16", score: 94, status: "Siap Download (Demo)", source: "Upload Lokal", updatedAt: "Hari ini, 14:20" },
      { id: "prj-2", videoId: "vid-2", title: "Tips Skincare Pagi — Q&A", clientName: "Dr. Rina Edukasi", durationSec: 22, aspectRatio: "9:16", score: 89, status: "Proses Edit", source: "YouTube Import (Sim)", updatedAt: "Hari ini, 11:05" },
      { id: "prj-3", videoId: "vid-1", title: "Behind The Scene Roasting Kopi", clientName: "Kopi Senja Official", durationSec: 18, aspectRatio: "1:1", score: 86, status: "Antrean Render (Stub)", source: "Upload Lokal", updatedAt: "Kemarin" }
    ],
    projectFilter: "all",
    previewProjectId: null,
    selectedAnalyzerVideoId: "vid-1",
    aiAnalysis: null,
    aiCandidates: [],
    aiAnalysisError: null,
    aiConnectionTest: null,
    subtitleStyle: "hormozi",
    subtitles: [
      { id: "sub-1", start: 0.5, end: 4.0, text: "Kebanyakan kreator gagal di 3 detik pertama!" },
      { id: "sub-2", start: 4.2, end: 8.5, text: "Gunakan hook visual + pertanyaan langsung." },
      { id: "sub-3", start: 8.7, end: 14.0, text: "Potong jeda napas agar penonton bertahan." }
    ],
    analyticsTimeframe: "30d",
    sidebarCollapsed: null,
    lastExportedClip: null
  };

  // In-memory map of local blob URLs during active browser/WebView session
  const sessionBlobUrls = {};

  let state = loadState();
  const listeners = [];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      const merged = Object.assign(clone(DEFAULT_STATE), parsed);
      merged.previewProjectId = null;
      merged.aiAnalysisError = null;
      merged.lastExportedClip = null;
      if (!merged.selectedAnalyzerVideoId && merged.uploadedVideos && merged.uploadedVideos.length) {
        merged.selectedAnalyzerVideoId = merged.uploadedVideos[0].id;
      }
      return merged;
    } catch (e) {
      return clone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      const copy = clone(state);
      copy.activeMedia.objectUrl = "";
      copy.previewProjectId = null;
      copy.aiAnalysisError = null;
      copy.lastExportedClip = null;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function getState() {
    return state;
  }

  function update(mutator) {
    mutator(state);
    saveState();
    listeners.forEach((fn) => fn(state));
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function setSessionBlobUrl(videoId, url) {
    if (videoId && url) sessionBlobUrls[videoId] = url;
  }

  function getSessionBlobUrl(videoId) {
    return sessionBlobUrls[videoId] || "";
  }

  function pushActivity(text) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    state.activityLogs.unshift({
      id: "act-" + Date.now(),
      text: text,
      time: "Hari ini, " + hh + ":" + mm
    });
    if (state.activityLogs.length > 20) {
      state.activityLogs = state.activityLogs.slice(0, 20);
    }
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem("cliper_ai_integrations");
    state = clone(DEFAULT_STATE);
    saveState();
    listeners.forEach((fn) => fn(state));
  }

  return {
    getState: getState,
    update: update,
    subscribe: subscribe,
    setSessionBlobUrl: setSessionBlobUrl,
    getSessionBlobUrl: getSessionBlobUrl,
    pushActivity: pushActivity,
    resetDemo: resetDemo
  };
})();
