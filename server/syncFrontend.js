const fs = require("node:fs");
const path = require("node:path");

const SOURCE_DIR = path.resolve(__dirname, "..", "app", "src", "main", "assets", "cliper_ai");
const TARGET_DIR = path.resolve(__dirname, "..", "public");

function syncFrontend() {
  const sourceIndex = path.join(SOURCE_DIR, "index.html");
  if (!fs.existsSync(sourceIndex)) {
    const targetIndex = path.join(TARGET_DIR, "index.html");
    if (fs.existsSync(targetIndex)) {
      console.log(`Frontend already present at ${TARGET_DIR}`);
      return { synced: false, targetDir: TARGET_DIR };
    }
    console.warn(`Warning: Frontend source not found at ${SOURCE_DIR}`);
    return { synced: false, targetDir: TARGET_DIR };
  }

  fs.mkdirSync(TARGET_DIR, { recursive: true });
  fs.cpSync(SOURCE_DIR, TARGET_DIR, { recursive: true, force: true });
  console.log(`Synced web frontend from ${SOURCE_DIR} -> ${TARGET_DIR}`);
  return { synced: true, targetDir: TARGET_DIR };
}

if (require.main === module) {
  syncFrontend();
}

module.exports = { syncFrontend, SOURCE_DIR, TARGET_DIR };
