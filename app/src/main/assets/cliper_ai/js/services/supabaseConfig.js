/**
 * supabaseConfig.js
 * Struktur siap integrasi Supabase (Auth, Database PostgreSQL, Storage).
 * Saat ini berjalan dalam MODE DEMO LOKAL (belum terhubung ke backend Supabase).
 */
window.CliperSupabase = (function () {
  const SCHEMA_BLUEPRINT = {
    tables: ["profiles", "clients", "projects", "clips", "subtitles", "render_jobs"],
    buckets: ["raw-videos", "exported-clips", "thumbnails"]
  };

  function getConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem("cliper_ai_integrations") || "{}");
      return {
        url: saved.supabaseUrl || "",
        anonKey: saved.supabaseAnonKey || "",
        isConfigured: Boolean(saved.supabaseUrl && saved.supabaseAnonKey),
        isBackendConnected: false // Ubah ke true setelah SDK @supabase/supabase-js diaktifkan
      };
    } catch (e) {
      return { url: "", anonKey: "", isConfigured: false, isBackendConnected: false };
    }
  }

  async function signInWithEmail(email, _password) {
    // Placeholder: nantinya diganti supabase.auth.signInWithPassword({ email, password })
    return {
      mode: "DEMO_LOCAL",
      connected: false,
      user: { email: email, role: email.includes("client") ? "client" : "owner" }
    };
  }

  async function signUpWithEmail(name, email, _password, role) {
    // Placeholder: nantinya diganti supabase.auth.signUp({ email, password, options: { data: { name, role } } })
    return {
      mode: "DEMO_LOCAL",
      connected: false,
      user: { name: name, email: email, role: role }
    };
  }

  async function uploadRawVideoStub(file) {
    // Placeholder: nantinya diganti supabase.storage.from('raw-videos').upload(path, file)
    return {
      mode: "DEMO_LOCAL",
      connected: false,
      bucket: "raw-videos",
      simulatedPath: "demo-local/" + (file ? file.name : "sample.mp4")
    };
  }

  return {
    SCHEMA_BLUEPRINT: SCHEMA_BLUEPRINT,
    getConfig: getConfig,
    signInWithEmail: signInWithEmail,
    signUpWithEmail: signUpWithEmail,
    uploadRawVideoStub: uploadRawVideoStub
  };
})();
