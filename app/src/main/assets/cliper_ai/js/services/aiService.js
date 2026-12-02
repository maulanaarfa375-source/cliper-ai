/**
 * aiService.js
 * Layanan Web Frontend AI Video Analyzer untuk CLIPER AI SaaS.
 * Seluruh panggilan Gemini API dilakukan melalui backend server (/api/ai/*)
 * yang membaca GEMINI_API_KEY dari Secrets di server. Browser tidak pernah menerima API Key.
 */
window.CliperAiService = (function () {
  let cachedServerStatus = null;

  const DEFAULT_MODEL = "gemini-3.5-flash-lite";

  function normalizeModel(rawModel) {
    const m = String(rawModel || "").trim();
    if (!m || m === "gemini-2.5-flash") return DEFAULT_MODEL;
    return m;
  }

  function getConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem("cliper_ai_integrations") || "{}");
      return {
        provider: saved.aiProvider || "Gemini API (Backend Server)",
        endpoint: (saved.aiEndpoint || "").trim(),
        model: normalizeModel(saved.aiModel)
      };
    } catch (e) {
      return {
        provider: "Gemini API (Backend Server)",
        endpoint: "",
        model: DEFAULT_MODEL
      };
    }
  }

  function isHttpOrigin() {
    return typeof window !== "undefined" &&
      window.location &&
      /^https?:$/i.test(window.location.protocol || "");
  }

  function getBackendBaseUrl() {
    const cfg = getConfig();
    if (cfg.endpoint) {
      return cfg.endpoint
        .replace(/\/api\/ai\/(analyze|test|status)\/?$/i, "")
        .replace(/\/+$/, "");
    }
    if (isHttpOrigin()) {
      return ""; // Same-origin backend server (/api/ai/*)
    }
    return null; // file:// offline shell without configured backend server URL
  }

  async function refreshBackendStatus() {
    const baseUrl = getBackendBaseUrl();
    if (baseUrl === null) {
      cachedServerStatus = {
        reachable: false,
        hasGeminiKey: false,
        architecture: "offline-shell",
        checkedAt: formatNowLabel()
      };
      return cachedServerStatus;
    }

    try {
      const resp = await fetch(baseUrl + "/api/ai/status", {
        method: "GET",
        headers: { Accept: "application/json" }
      });
      if (!resp.ok) {
        cachedServerStatus = {
          reachable: false,
          hasGeminiKey: false,
          httpStatus: resp.status,
          architecture: "web-backend-server",
          checkedAt: formatNowLabel()
        };
        return cachedServerStatus;
      }
      const data = await resp.json();
      cachedServerStatus = {
        reachable: Boolean(data && data.ok),
        hasGeminiKey: Boolean(data && data.hasGeminiKey),
        keyExposedToBrowser: false,
        architecture: (data && data.architecture) || "web-backend-server",
        checkedAt: formatNowLabel()
      };
      return cachedServerStatus;
    } catch (_err) {
      cachedServerStatus = {
        reachable: false,
        hasGeminiKey: false,
        architecture: "web-backend-server",
        checkedAt: formatNowLabel()
      };
      return cachedServerStatus;
    }
  }

  function getAvailability() {
    const cfg = getConfig();
    const baseUrl = getBackendBaseUrl();
    const hasBackendTarget = baseUrl !== null;

    if (!hasBackendTarget) {
      return {
        hasGeminiApi: false,
        hasBackendServer: false,
        hasCustomEndpoint: false,
        keyExposedToFrontend: false,
        modeLabel: "Offline Shell (Perlu Backend Server)",
        statusTitle: "Mode Offline Lokal — Belum Terhubung ke Backend Server Website",
        statusDetail: "Aplikasi sedang dibuka sebagai file lokal tanpa backend server HTTP. Jalankan server SaaS (`npm start`) lalu buka lewat browser, atau isi URL Backend Server pada menu Settings. Saat ini analyzer hanya menjalankan simulasi lokal."
      };
    }

    const originLabel = baseUrl || (window.location ? window.location.origin : "same-origin");
    if (cachedServerStatus && cachedServerStatus.reachable && cachedServerStatus.hasGeminiKey) {
      return {
        hasGeminiApi: true,
        hasBackendServer: true,
        hasCustomEndpoint: Boolean(cfg.endpoint),
        keyExposedToFrontend: false,
        modeLabel: "Backend Server + Gemini Siap",
        statusTitle: "Terhubung ke Backend Server SaaS (" + originLabel + ")",
        statusDetail: "GEMINI_API_KEY dibaca aman di backend server (Secrets) dan tidak pernah dikirim ke browser. Klik Uji Koneksi atau Analisis Video."
      };
    }

    if (cachedServerStatus && cachedServerStatus.reachable && !cachedServerStatus.hasGeminiKey) {
      return {
        hasGeminiApi: false,
        hasBackendServer: true,
        hasCustomEndpoint: Boolean(cfg.endpoint),
        keyExposedToFrontend: false,
        modeLabel: "Backend Aktif • Key Server Kosong",
        statusTitle: "Backend Server Aktif, Namun GEMINI_API_KEY Belum Disetel di Server",
        statusDetail: "Server (" + originLabel + ") berjalan, tetapi process.env.GEMINI_API_KEY belum terdeteksi atau masih placeholder. Pastikan Secrets GEMINI_API_KEY tersedia pada proses server."
      };
    }

    if (cachedServerStatus && !cachedServerStatus.reachable) {
      return {
        hasGeminiApi: false,
        hasBackendServer: true,
        hasCustomEndpoint: Boolean(cfg.endpoint),
        keyExposedToFrontend: false,
        modeLabel: "Backend Server Tidak Terjangkau",
        statusTitle: "Tidak Dapat Terhubung ke Backend Server (" + originLabel + ")",
        statusDetail: "Periksa apakah server backend Node.js (`npm start`) sedang berjalan dan dapat diakses dari browser."
      };
    }

    return {
      hasGeminiApi: true,
      hasBackendServer: true,
      hasCustomEndpoint: Boolean(cfg.endpoint),
      keyExposedToFrontend: false,
      modeLabel: "Backend Server SaaS",
      statusTitle: "Menggunakan Backend Server SaaS (" + originLabel + ")",
      statusDetail: "Permintaan analisis dikirim ke endpoint server (/api/ai/analyze) tanpa mengekspos API Key ke browser."
    };
  }

  function formatTimestamp(sec) {
    const total = Math.max(0, Math.round(Number(sec || 0)));
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function formatNowLabel() {
    const d = new Date();
    return "Hari ini, " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  function sanitizeClips(rawClips, videoItem, settings, isDemo) {
    const totalDur = Math.max(8, Math.round(Number((videoItem && videoItem.durationSec) || 45)));
    const defaultLen = Math.min(totalDur, Math.max(4, Number((settings && settings.targetDurationSec) || 15)));

    return (rawClips || [])
      .map((c, idx) => {
        let start = Math.max(0, Math.round(Number(c.startSec ?? 0)));
        let end = Math.round(Number(c.endSec ?? (start + defaultLen)));
        if (start >= totalDur - 2) {
          start = Math.max(0, totalDur - Math.min(defaultLen, totalDur));
        }
        if (end <= start) {
          end = Math.min(totalDur, start + Math.min(defaultLen, Math.max(3, totalDur - start)));
        }
        if (end > totalDur) end = totalDur;
        const score = Math.min(99, Math.max(50, Math.round(Number(c.score ?? (92 - idx * 4)))));
        const desc = String(c.description || c.reason || "Segmen video berpotensi menarik perhatian penonton.").trim();

        return {
          id: "cand-" + Date.now() + "-" + idx,
          videoId: (videoItem && videoItem.id) || "",
          videoTitle: (videoItem && videoItem.title) || "Video",
          title: String(c.title || ("Momen Menarik #" + (idx + 1))).trim(),
          description: desc,
          reason: desc,
          startSec: start,
          endSec: end,
          score: score,
          platform: String(c.platform || ((videoItem && videoItem.width < videoItem.height) ? "TikTok / Reels" : "YouTube Shorts")),
          isDemo: Boolean(isDemo)
        };
      })
      .sort((a, b) => b.score - a.score);
  }

  function simulateVideoAnalysis(videoItem, settings, fallbackNotice, framesCount) {
    const video = videoItem || { id: "", title: "Video Demo", durationSec: 45, width: 1080, height: 1920, sourceType: "sample" };
    const safeDur = Math.max(8, Math.round(Number(video.durationSec || 45)));
    const requestedLen = Math.max(5, Number((settings && settings.targetDurationSec) || 15));
    const threshold = Number((settings && settings.viralityThreshold) || 80);
    const hookBoost = Number((settings && settings.hookWeight) || 45) >= 40 ? 3 : 0;
    const baseTitle = video.title || "Konten Video";
    const isPortrait = Number(video.width || 1080) <= Number(video.height || 1920);
    const sampledFrames = Math.max(0, Number(framesCount || 0));

    let desiredCount = 5;
    if (safeDur >= 50) {
      desiredCount = 6;
    } else if (safeDur < 20) {
      desiredCount = Math.max(2, Math.floor(safeDur / 4));
    }

    const segmentLen = Math.min(
      requestedLen,
      Math.max(4, Math.floor(safeDur / desiredCount))
    );

    const templates = [
      {
        title: "Hook Pembuka: " + baseTitle.slice(0, 26),
        description: "Pembukaan dengan pancingan rasa ingin tahu pada detik awal untuk menahan penonton agar tidak langsung skip.",
        score: Math.min(98, Math.max(threshold, 91) + hookBoost),
        platform: isPortrait ? "TikTok / Reels" : "YouTube Shorts"
      },
      {
        title: "Masalah Utama & Konteks Awal",
        description: "Pernyataan konflik atau problem utama yang relevan dengan audiens sehingga memicu ketertarikan lanjut.",
        score: Math.max(78, threshold + 1),
        platform: "Instagram Reels"
      },
      {
        title: "Insight Inti & Fakta Penting",
        description: "Bagian padat informasi yang menyajikan jawaban atau nilai utama secara ringkas dan mudah dicerna.",
        score: Math.max(76, threshold - 2),
        platform: isPortrait ? "YouTube Shorts" : "TikTok / Feed"
      },
      {
        title: "Contoh Nyata / Pembuktian Visual",
        description: "Segmen demonstrasi atau bukti konkret yang menaikkan kepercayaan audiens dan potensi tombol save.",
        score: Math.max(73, threshold - 5),
        platform: "TikTok / Reels"
      },
      {
        title: "Momen Klimaks & Ajakan Diskusi",
        description: "Puncak pesan atau kesimpulan tajam yang cocok dijadikan klip berdiri sendiri serta memancing komentar.",
        score: Math.max(70, threshold - 8),
        platform: isPortrait ? "YouTube Shorts" : "Instagram Reels"
      },
      {
        title: "Kutipan Singkat (Micro-Clip Bonus)",
        description: "Kalimat penutup singkat yang mudah dibagikan ulang sebagai teaser atau quote cepat.",
        score: Math.max(68, threshold - 11),
        platform: "TikTok / Reels"
      }
    ];

    const raw = [];
    for (let i = 0; i < desiredCount; i += 1) {
      const tpl = templates[i % templates.length];
      const maxStart = Math.max(0, safeDur - segmentLen);
      const ratio = desiredCount > 1 ? i / (desiredCount - 1) : 0;
      const startSec = Math.min(maxStart, Math.round(ratio * maxStart));
      const endSec = Math.min(safeDur, Math.max(startSec + 3, startSec + segmentLen));
      raw.push({
        title: tpl.title,
        description: tpl.description,
        startSec: startSec,
        endSec: endSec,
        score: tpl.score,
        platform: tpl.platform
      });
    }

    const candidates = sanitizeClips(raw, video, settings, true);
    const frameStatusText = sampledFrames > 0
      ? sampledFrames + " frame visual dibaca dari file video"
      : "menggunakan metadata video (tanpa file lokal)";
    const shortNote = safeDur < 20
      ? " Durasi video di bawah 20 detik (" + safeDur + " dtk), sehingga sistem membagi menjadi " + candidates.length + " segmen berbeda."
      : "";

    return {
      status: "simulation",
      isError: false,
      videoId: video.id || "",
      videoTitle: baseTitle,
      mode: "demo",
      isDemoSimulation: true,
      modelUsed: "Simulasi Demo Lokal (Bukan Gemini)",
      framesAnalyzed: sampledFrames,
      analyzedAt: formatNowLabel(),
      summary: "Mode Simulasi Demo memetakan " + candidates.length + " kandidat segmen pada \"" + baseTitle + "\" (" + safeDur + " dtk, " + frameStatusText + ")." + shortNote,
      note: fallbackNotice || "PERHATIAN: Ini adalah hasil SIMULASI LOKAL, bukan pemrosesan Gemini API dari backend server.",
      candidates: candidates
    };
  }

  function simulateViralAnalysis(durationSec, settings) {
    return simulateVideoAnalysis({ id: "", title: "Video Aktif", durationSec: durationSec }, settings);
  }

  function buildGeminiPrompt(video, framesCount, settings) {
    const dur = Math.max(8, Math.round(Number(video.durationSec || 45)));
    const targetLen = Number((settings && settings.targetDurationSec) || 15);
    const threshold = Number((settings && settings.viralityThreshold) || 75);
    const targetClipCount = dur >= 50 ? 6 : (dur >= 20 ? 5 : Math.max(2, Math.floor(dur / 4)));
    return [
      "Anda adalah editor video short-form profesional & AI Video Analyzer untuk CLIPER AI.",
      "Analisis video berikut berdasarkan metadata dan " + framesCount + " sampel frame visual yang dilampirkan.",
      "Temukan minimal " + targetClipCount + " bagian berbeda yang paling menarik untuk dijadikan klip pendek (TikTok, Reels, YouTube Shorts).",
      "Metadata Video:",
      "- Judul: " + (video.title || "Video"),
      "- Nama file: " + (video.fileName || "-"),
      "- Durasi total: " + dur + " detik",
      "- Resolusi: " + (video.width || 1080) + "x" + (video.height || 1920),
      "- Jumlah frame sampel terlampir: " + framesCount,
      "- Preferensi AI Manager: target durasi sekitar " + targetLen + " detik, ambang skor minimal " + threshold + "/100.",
      "Aturan output:",
      "1. Wajib kembalikan JSON valid tanpa markdown dengan struktur:",
      '{"summary":"ringkasan isi video 1-2 kalimat bahasa Indonesia","clips":[{"title":"judul klip menarik","description":"alasan singkat kenapa bagian ini menarik","startSec":0,"endSec":15,"score":92,"platform":"TikTok / Reels"}]}',
      "2. Hasilkan tepat " + targetClipCount + " atau lebih rekomendasi klip jika durasi video memungkinkan (" + (dur >= 20 ? "wajib minimal 5 klip" : "sesuai panjang video") + ") dengan rentang timestamp yang bervariasi sepanjang video.",
      "3. Semua startSec dan endSec harus berupa bilangan bulat antara 0 dan " + dur + ", dengan endSec > startSec.",
      "4. Setiap klip wajib memiliki judul rekomendasi (title), skor potensi menarik (score) antara 55 sampai 99, startSec, dan endSec."
    ].join("\n");
  }

  async function testGeminiConnection() {
    const baseUrl = getBackendBaseUrl();
    const cfg = getConfig();
    if (baseUrl === null) {
      return {
        ok: false,
        verified: false,
        testedAt: formatNowLabel(),
        errorCode: "NO_BACKEND_SERVER",
        message: "Aplikasi belum terhubung ke backend server HTTP. Jalankan server (`npm start`) atau isi URL Backend Server di Settings."
      };
    }

    try {
      const resp = await fetch(baseUrl + "/api/ai/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: cfg.model || DEFAULT_MODEL })
      });
      const res = await resp.json();
      await refreshBackendStatus();
      return {
        ok: Boolean(res && res.ok && res.verified),
        verified: Boolean(res && res.ok && res.verified),
        model: (res && res.model) || cfg.model || DEFAULT_MODEL,
        latencyMs: (res && res.latencyMs) || null,
        httpStatus: (res && res.httpStatus) || resp.status,
        errorCode: (res && res.errorCode) || "",
        retryAfterSec: (res && res.retryAfterSec) || null,
        details: (res && res.details) || "",
        testedAt: formatNowLabel(),
        message: (res && (res.message || res.error)) || "Respon uji koneksi backend tidak diketahui."
      };
    } catch (err) {
      return {
        ok: false,
        verified: false,
        testedAt: formatNowLabel(),
        errorCode: "BACKEND_UNREACHABLE",
        message: "Gagal menghubungi backend server (" + ((err && err.message) || "network error") + ")."
      };
    }
  }

  function buildErrorResult(video, framesCount, resObj, fallbackMsg) {
    return {
      status: "error",
      isError: true,
      isDemoSimulation: false,
      mode: "error",
      videoId: (video && video.id) || "",
      videoTitle: (video && video.title) || "Video",
      framesAnalyzed: framesCount,
      analyzedAt: formatNowLabel(),
      errorCode: (resObj && resObj.errorCode) || "API_ERROR",
      httpStatus: (resObj && resObj.httpStatus) || null,
      retryAfterSec: (resObj && resObj.retryAfterSec) || null,
      errorMessage: (resObj && resObj.error) || fallbackMsg || "Gagal menganalisis video melalui backend server.",
      details: (resObj && resObj.details) || "",
      candidates: []
    };
  }

  async function analyzeVideo(videoItem, framesBase64, settings, options) {
    const video = videoItem || { id: "", title: "Video", durationSec: 45, width: 1080, height: 1920 };
    const frames = Array.isArray(framesBase64) ? framesBase64 : [];
    const opts = options || {};
    const cfg = getConfig();
    const baseUrl = getBackendBaseUrl();

    if (opts.forceSimulation || baseUrl === null) {
      return simulateVideoAnalysis(
        video,
        settings,
        opts.forceSimulation
          ? "Mode Simulasi Demo dijalankan secara manual (bukan pemrosesan backend Gemini)."
          : "Tidak ada backend server HTTP aktif (file lokal offline). Menampilkan simulasi lokal.",
        frames.length
      );
    }

    try {
      const prompt = buildGeminiPrompt(video, frames.length, settings);
      const resp = await fetch(baseUrl + "/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: cfg.model || DEFAULT_MODEL,
          prompt: prompt,
          frames: frames
        })
      });

      const backendRes = await resp.json().catch(() => null);
      if (!resp.ok || !backendRes || !backendRes.ok || !backendRes.text) {
        return buildErrorResult(
          video,
          frames.length,
          backendRes || { errorCode: "HTTP_ERROR", httpStatus: resp.status, error: "Backend server mengembalikan HTTP " + resp.status },
          "Gagal menganalisis video di backend server."
        );
      }

      const cleaned = String(backendRes.text).replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const parsed = JSON.parse(cleaned);
      const candidates = sanitizeClips(parsed.clips, video, settings, false);
      if (!candidates.length) {
        return buildErrorResult(
          video,
          frames.length,
          { errorCode: "EMPTY_CLIPS", error: "Gemini API tidak mengembalikan daftar klip yang valid." },
          "Daftar klip kosong"
        );
      }

      return {
        status: "success",
        isError: false,
        videoId: video.id || "",
        videoTitle: video.title || "Video",
        mode: "gemini",
        isDemoSimulation: false,
        modelUsed: backendRes.model || cfg.model,
        framesAnalyzed: backendRes.framesSent != null ? backendRes.framesSent : frames.length,
        analyzedAt: formatNowLabel(),
        summary: String(parsed.summary || ("Analisis Gemini API selesai untuk \"" + video.title + "\".")),
        note: "TERHUBUNG BACKEND SERVER + GEMINI API LIVE: API Key aman di Secrets backend server dan tidak pernah dikirim ke browser.",
        candidates: candidates
      };
    } catch (err) {
      return buildErrorResult(
        video,
        frames.length,
        {
          errorCode: "BACKEND_UNREACHABLE",
          error: "Gagal menghubungi backend server (" + ((err && err.message) || "network error") + ")."
        },
        "Gagal menghubungi backend server"
      );
    }
  }

  function simulateAutoSubtitles(durationSec) {
    const safeDur = Math.max(12, Math.round(durationSec || 30));
    return [
      { id: "sub-1", start: 0.5, end: 3.5, text: "[DEMO] Jangan langsung skip video ini!" },
      { id: "sub-2", start: 3.6, end: 7.5, text: "Ini rahasia bikin klip pendek lebih viral." },
      { id: "sub-3", start: 7.6, end: Math.min(safeDur, 12.0), text: "Potong hook 3 detik pertama agar retensi naik." }
    ];
  }

  return {
    getConfig: getConfig,
    getBackendBaseUrl: getBackendBaseUrl,
    refreshBackendStatus: refreshBackendStatus,
    getAvailability: getAvailability,
    formatTimestamp: formatTimestamp,
    testGeminiConnection: testGeminiConnection,
    analyzeVideo: analyzeVideo,
    simulateVideoAnalysis: simulateVideoAnalysis,
    simulateViralAnalysis: simulateViralAnalysis,
    simulateAutoSubtitles: simulateAutoSubtitles
  };
})();
