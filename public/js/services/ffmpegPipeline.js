/**
 * ffmpegPipeline.js
 * 1. Pemotong & crop rasio aspek video nyata di browser (Canvas + MediaRecorder API) untuk Desktop & Mobile Chrome.
 * 2. Pembangun perintah FFmpeg CLI untuk worker backend opsional.
 */
window.CliperFfmpeg = (function () {
  function getConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem("cliper_ai_integrations") || "{}");
      return {
        workerUrl: saved.ffmpegWorkerUrl || "",
        preset: saved.ffmpegPreset || "veryfast",
        isBackendConnected: Boolean(saved.ffmpegWorkerUrl)
      };
    } catch (e) {
      return { workerUrl: "", preset: "veryfast", isBackendConnected: false };
    }
  }

  function supportsBrowserTrim() {
    if (typeof window === "undefined" || typeof document === "undefined") return false;
    const canvas = document.createElement("canvas");
    return Boolean(
      typeof window.MediaRecorder === "function" &&
      typeof canvas.captureStream === "function"
    );
  }

  function pickSupportedMimeType() {
    if (typeof window.MediaRecorder !== "function" || typeof window.MediaRecorder.isTypeSupported !== "function") {
      return { mimeType: "", fileExtension: "webm" };
    }
    const candidates = [
      { mime: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", ext: "mp4" },
      { mime: "video/mp4", ext: "mp4" },
      { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
      { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
      { mime: "video/webm;codecs=vp8", ext: "webm" },
      { mime: "video/webm", ext: "webm" }
    ];
    for (let i = 0; i < candidates.length; i += 1) {
      if (window.MediaRecorder.isTypeSupported(candidates[i].mime)) {
        return { mimeType: candidates[i].mime, fileExtension: candidates[i].ext };
      }
    }
    return { mimeType: "", fileExtension: "webm" };
  }

  function resolveOutputSize(aspectRatio, srcWidth, srcHeight) {
    const sw = Math.max(2, Number(srcWidth || 1280));
    const sh = Math.max(2, Number(srcHeight || 720));
    const maxDim = Math.max(sw, sh);
    const scaleDown = maxDim < 720 ? 0.75 : 1;

    let w = 1280;
    let h = 720;
    if (aspectRatio === "9:16") {
      w = Math.round(720 * scaleDown);
      h = Math.round(1280 * scaleDown);
    } else if (aspectRatio === "1:1") {
      w = Math.round(720 * scaleDown);
      h = Math.round(720 * scaleDown);
    } else {
      w = Math.round(1280 * scaleDown);
      h = Math.round(720 * scaleDown);
    }
    return {
      width: w % 2 === 0 ? w : w - 1,
      height: h % 2 === 0 ? h : h - 1
    };
  }

  function trimAndExportClip(options) {
    const opts = options || {};
    const sourceUrl = String(opts.sourceUrl || "").trim();
    const aspectRatio = opts.aspectRatio || "9:16";
    const muted = Boolean(opts.muted);
    const onProgress = typeof opts.onProgress === "function" ? opts.onProgress : function () {};

    if (!sourceUrl) {
      return Promise.reject(new Error("Belum ada file video lokal yang dimuat untuk dipotong."));
    }
    if (!supportsBrowserTrim()) {
      return Promise.reject(new Error("Browser ini belum mendukung MediaRecorder / Canvas captureStream untuk potong video."));
    }

    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      video.playsInline = true;
      video.preload = "auto";
      video.muted = false;
      video.volume = muted ? 0 : 1;
      if (!sourceUrl.startsWith("blob:") && !sourceUrl.startsWith("data:")) {
        video.crossOrigin = "anonymous";
      }
      video.src = sourceUrl;

      let audioCtx = null;
      let recorder = null;
      let combinedStream = null;
      let rafId = null;
      let progressTimer = null;
      let finished = false;

      function cleanup() {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (progressTimer !== null) {
          clearInterval(progressTimer);
          progressTimer = null;
        }
        try { video.pause(); } catch (_e) {}
        try {
          if (combinedStream) {
            combinedStream.getTracks().forEach((t) => t.stop());
          }
        } catch (_e) {}
        if (audioCtx) {
          audioCtx.close().catch(() => {});
          audioCtx = null;
        }
        video.removeAttribute("src");
        video.load();
      }

      function fail(err) {
        if (finished) return;
        finished = true;
        cleanup();
        reject(err instanceof Error ? err : new Error(String(err || "Gagal memotong video.")));
      }

      const loadTimeout = setTimeout(() => {
        fail(new Error("Waktu tunggu membaca video habis sebelum pemotongan dimulai."));
      }, 15000);

      video.onerror = () => {
        clearTimeout(loadTimeout);
        fail(new Error("File video gagal dibaca oleh pemutar browser."));
      };

      video.onloadedmetadata = () => {
        clearTimeout(loadTimeout);
        const totalDur = Number(video.duration || 0);
        if (!Number.isFinite(totalDur) || totalDur <= 0.4) {
          fail(new Error("Durasi video tidak valid atau terlalu pendek untuk dipotong."));
          return;
        }

        const startSec = Math.max(0, Math.min(totalDur - 0.5, Number(opts.startSec || 0)));
        const rawEnd = Number(opts.endSec || Math.min(totalDur, startSec + 15));
        const endSec = Math.min(totalDur, Math.max(startSec + 0.5, rawEnd));
        const clipLen = Math.max(0.5, endSec - startSec);

        const vw = Math.max(2, video.videoWidth || 1280);
        const vh = Math.max(2, video.videoHeight || 720);
        const out = resolveOutputSize(aspectRatio, vw, vh);

        const canvas = document.createElement("canvas");
        canvas.width = out.width;
        canvas.height = out.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          fail(new Error("Canvas 2D context tidak tersedia di browser."));
          return;
        }

        const srcRatio = vw / vh;
        const dstRatio = out.width / out.height;
        let sx = 0;
        let sy = 0;
        let sw = vw;
        let sh = vh;
        if (srcRatio > dstRatio) {
          sw = vh * dstRatio;
          sx = (vw - sw) / 2;
        } else {
          sh = vw / dstRatio;
          sy = (vh - sh) / 2;
        }

        function drawCurrentFrame() {
          ctx.fillStyle = "#000000";
          ctx.fillRect(0, 0, out.width, out.height);
          ctx.drawImage(video, sx, sy, sw, sh, 0, 0, out.width, out.height);
        }

        const canvasStream = canvas.captureStream(30);
        const tracks = [...canvasStream.getVideoTracks()];

        if (!muted) {
          try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
              audioCtx = new AudioCtx();
              if (audioCtx.state === "suspended") {
                audioCtx.resume().catch(() => {});
              }
              const srcNode = audioCtx.createMediaElementSource(video);
              const destNode = audioCtx.createMediaStreamDestination();
              srcNode.connect(destNode);
              destNode.stream.getAudioTracks().forEach((t) => tracks.push(t));
            } else if (typeof video.captureStream === "function") {
              const vs = video.captureStream();
              vs.getAudioTracks().forEach((t) => tracks.push(t));
            }
          } catch (_audioErr) {
            // Lanjutkan ekspor video jika audio track dibatasi browser
            video.muted = true;
          }
        } else {
          video.muted = true;
        }

        combinedStream = new MediaStream(tracks);
        const picked = pickSupportedMimeType();
        const chunks = [];
        try {
          const recOpts = picked.mimeType
            ? { mimeType: picked.mimeType, videoBitsPerSecond: 2_500_000 }
            : { videoBitsPerSecond: 2_500_000 };
          recorder = new window.MediaRecorder(combinedStream, recOpts);
        } catch (_recErr) {
          try {
            recorder = new window.MediaRecorder(combinedStream);
          } catch (fallbackErr) {
            fail(new Error("MediaRecorder gagal diinisialisasi: " + fallbackErr.message));
            return;
          }
        }

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunks.push(ev.data);
          }
        };

        recorder.onerror = () => {
          fail(new Error("Terjadi kesalahan saat merekam hasil potongan video."));
        };

        recorder.onstop = () => {
          if (finished) return;
          finished = true;
          const actualMime = (recorder && recorder.mimeType) || picked.mimeType || "video/webm";
          const actualExt = actualMime.includes("mp4") ? "mp4" : "webm";
          const blob = new Blob(chunks, { type: actualMime });
          cleanup();
          if (!blob.size) {
            reject(new Error("Hasil potongan video kosong (0 byte). Coba rentang durasi minimal 2 detik."));
            return;
          }
          const blobUrl = URL.createObjectURL(blob);
          onProgress(100);
          resolve({
            blob: blob,
            blobUrl: blobUrl,
            mimeType: actualMime,
            fileExtension: actualExt,
            durationSec: Math.max(1, Math.round(clipLen)),
            width: out.width,
            height: out.height,
            sizeBytes: blob.size,
            isRealExport: true
          });
        };

        let exportStarted = false;
        function stopRecorderSafely() {
          if (recorder && recorder.state === "recording") {
            try { recorder.stop(); } catch (_e) {}
          }
        }

        function tickFrame() {
          if (finished || !exportStarted) return;
          drawCurrentFrame();
          const elapsed = Math.max(0, video.currentTime - startSec);
          const pct = Math.min(99, Math.max(1, Math.round((elapsed / clipLen) * 100)));
          onProgress(pct);

          if (video.currentTime >= endSec || video.ended) {
            onProgress(99);
            stopRecorderSafely();
            return;
          }
          rafId = requestAnimationFrame(tickFrame);
        }

        video.onseeked = () => {
          if (finished || exportStarted) return;
          exportStarted = true;
          drawCurrentFrame();
          onProgress(2);
          try {
            recorder.start(250);
          } catch (startErr) {
            fail(new Error("Gagal memulai perekaman klip: " + startErr.message));
            return;
          }

          progressTimer = setInterval(() => {
            if (!finished && (video.currentTime >= endSec || video.ended)) {
              stopRecorderSafely();
            }
          }, 120);

          const safetyEndTimer = setTimeout(() => {
            if (!finished) stopRecorderSafely();
          }, Math.ceil((clipLen + 8) * 1000));

          video.onended = () => {
            clearTimeout(safetyEndTimer);
            stopRecorderSafely();
          };

          video.play().then(() => {
            tickFrame();
          }).catch((playErr) => {
            clearTimeout(safetyEndTimer);
            fail(new Error("Browser memblokir pemutaran otomatis saat ekspor: " + playErr.message));
          });
        };

        try {
          video.currentTime = startSec;
        } catch (seekErr) {
          fail(new Error("Gagal mengatur posisi awal video: " + seekErr.message));
        }
      };
    });
  }

  function buildTrimCommand(options) {
    const input = (options.inputName || "input_video.mp4").replace(/\s+/g, "_");
    const output = (options.outputName || "cliper_output.mp4").replace(/\s+/g, "_");
    const start = Number(options.startSec || 0).toFixed(1);
    const end = Number(options.endSec || 15).toFixed(1);
    const ratio = options.aspectRatio || "9:16";
    const muted = Boolean(options.muted);
    const preset = getConfig().preset;

    let vf = "scale=1080:-2";
    if (ratio === "9:16") {
      vf = "crop=ih*9/16:ih,scale=1080:1920";
    } else if (ratio === "1:1") {
      vf = "crop=min(iw\\,ih):min(iw\\,ih),scale=1080:1080";
    }

    const audioFlag = muted ? "-an" : "-c:a aac -b:a 128k";
    return `ffmpeg -y -ss ${start} -to ${end} -i "${input}" -vf "${vf}" -c:v libx264 -preset ${preset} ${audioFlag} "${output}"`;
  }

  return {
    getConfig: getConfig,
    supportsBrowserTrim: supportsBrowserTrim,
    trimAndExportClip: trimAndExportClip,
    buildTrimCommand: buildTrimCommand
  };
})();
