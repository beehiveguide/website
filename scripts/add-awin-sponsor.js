#!/usr/bin/env node
// Adds an Awin sponsor's pictures to config/awin.json with the checks done for
// you. Usage, one creative per --creative:
//
//   node scripts/add-awin-sponsor.js --brand "Kings Camo" --advertiser 116187 \
//     --creative s=3912506,q=517026 --creative s=3912505,q=517026
//
// Get s (creative ID) and q from Awin: My Creative > the advertiser > View
// Details. The code box shows cread.php?s=<s>&v=<advertiser>&q=<q>&r=<publisher>.
// Read q on each creative.
//
// What it does, in order:
//   1. Downloads each picture (cshow.php link), reads its pixel size and file size.
//   2. Refuses sizes we don't use and pictures of 150 KB or more.
//   3. Picks the shape by size: 728x90 or 970x90 = banner, 300x250 = side and
//      160x600 = tall (both bare, since the art carries its own text).
//   4. Test-clicks the link. A good link sets verified true; if the network is
//      down it stays false and says so.
//   5. Backs up awin.json to build/, adds the entries (alt = brand name), adds
//      the brand to brandTopics, validates the JSON and runs check-ads.
//
// Options
//   --brand NAME        brand name, also the alt text (required)
//   --advertiser ID     Awin advertiser ID, the v in the link (required)
//   --creative LIST     s=ID,q=NUM plus any of:
//                         width=W,height=H,kb=N  (used if the download fails)
//                         shape=banner|side|tall|box  (an exception you choose;
//                           also lets a size or file size we normally refuse
//                           through, such as a 468x60 in the top bar)
//                         name=TEXT  logo=1  logoWidth=PX  (box and logo cards)
//   --topics a,b        tags for brandTopics (default general)
//   --weight N          brandWeights, for a sponsor that should show more
//   --copy "Title|Line|Button"  brandCopy for box or logo cards
//   --publisher ID      Awin publisher ID (default 3149357)
//   --dry-run           show what would change and write nothing
//   --skip-check        don't run check-ads at the end
//
// Still by hand, and the script reminds you: look at each picture for dates,
// sales, seasonal art and AI-made images (evergreen only), and make sure the
// program is joined in Awin, never pending. Don't deploy until told.
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
const AWIN = path.join(root, "config", "awin.json");
const MAX_KB = 150;
const SHAPES = {
  "728x90": "banner",
  "970x90": "banner",
  "300x250": "side",
  "160x600": "tall",
};
const BARE = new Set(["side", "tall"]);
const VALID_SHAPES = ["banner", "side", "tall", "box"];

function fail(msg) {
  console.error("\nStopped: " + msg + "\nNothing was changed.");
  process.exit(1);
}

// Command line
const args = process.argv.slice(2);
const opt = { creative: [] };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--dry-run" || a === "--skip-check") opt[a.slice(2)] = true;
  else if (a === "--creative") opt.creative.push(args[++i]);
  else if (a.startsWith("--")) opt[a.slice(2)] = args[++i];
  else fail(`unexpected "${a}"`);
}
if (!opt.brand) fail("--brand is required");
if (!/^\d+$/.test(opt.advertiser || "")) fail("--advertiser must be the Awin advertiser ID (numbers)");
if (!opt.creative.length) fail("give at least one --creative s=ID,q=NUM");
const publisher = opt.publisher || "3149357";

function parseCreative(text) {
  const c = {};
  for (const part of String(text).split(",")) {
    const [k, ...rest] = part.split("=");
    c[k.trim()] = rest.join("=").trim();
  }
  if (!/^\d+$/.test(c.s || "")) fail(`creative "${text}" needs s=<creative ID>`);
  if (!/^\d+$/.test(c.q || "")) fail(`creative "${text}" needs q=<number from View Details>`);
  if (c.shape && !VALID_SHAPES.includes(c.shape)) fail(`shape must be one of ${VALID_SHAPES.join(", ")}`);
  return c;
}

// Pixel size from the first bytes of a PNG, GIF or JPEG
function imageSize(buf) {
  if (buf.length > 24 && buf.toString("ascii", 1, 4) === "PNG") {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf.toString("ascii", 0, 3) === "GIF") {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      }
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return null;
}

async function inspect(c) {
  const url = `https://www.awin1.com/cshow.php?s=${c.s}&v=${opt.advertiser}&q=${c.q}&r=${publisher}`;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
    const buf = Buffer.from(await r.arrayBuffer());
    const dim = imageSize(buf);
    if (!dim) throw new Error("not a PNG, GIF or JPEG");
    return { ...dim, kb: Math.round(buf.length / 1024), source: "downloaded" };
  } catch (e) {
    if (c.width && c.height && c.kb) {
      return { width: +c.width, height: +c.height, kb: +c.kb, source: "typed in (download failed: " + e.message + ")" };
    }
    fail(
      `could not download the picture for s=${c.s} (${e.message}).\n` +
      "On a computer that can't reach Awin, open the picture in a browser, run\n" +
      "performance.getEntriesByType('navigation')[0].encodedBodySize there, then add\n" +
      "width=W,height=H,kb=N to that --creative."
    );
  }
}

async function testClick(c) {
  const url = `https://www.awin1.com/cread.php?s=${c.s}&v=${opt.advertiser}&q=${c.q}&r=${publisher}`;
  try {
    const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
    const where = r.headers.get("location") || "";
    return r.status >= 300 && r.status < 400 && where && !/awin1\.com\/?$/.test(where) ? "ok" : "bad";
  } catch (e) {
    return "unreachable";
  }
}

(async () => {
  let data;
  try { data = JSON.parse(fs.readFileSync(AWIN, "utf8")); } catch (e) { fail("config/awin.json doesn't load: " + e.message); }
  const have = new Set((data.images || []).map((i) => String(i.href || "").match(/[?&]s=(\d+)/)?.[1]));
  const entries = [];

  for (const text of opt.creative) {
    const c = parseCreative(text);
    if (have.has(c.s)) fail(`creative ${c.s} is already in awin.json`);
    const info = await inspect(c);
    const size = `${info.width}x${info.height}`;
    const auto = SHAPES[size];
    let shape = c.shape || auto;
    const problems = [];
    if (!auto && !c.shape) problems.push(`${size} isn't a size we use (728x90, 970x90, 300x250, 160x600). Add shape=banner|side|tall|box to this --creative if you want it anyway`);
    if (c.shape === "banner" && !["728x90", "970x90"].includes(size)) {
      console.log(`  note: s=${c.s} is ${size}, not a normal top bar size. Going ahead because you set shape=banner.`);
    }
    if (info.kb >= MAX_KB && !c.shape) problems.push(`${info.kb} KB is over the ${MAX_KB} KB limit. Add shape=... to this --creative to allow it`);
    if (c.shape === "box" && !opt.copy && !c.logo) problems.push("a box card needs --copy \"Title|Line|Button\" (or logo=1 for a logo card)");
    if (problems.length) fail(`s=${c.s}: ` + problems.join("; "));

    const verified = (await testClick(c)) === "ok";
    const clickNote = verified ? "link works" : "link NOT tested (network down or bad link), left unverified";
    console.log(`s=${c.s}: ${size}, ${info.kb} KB (${info.source}) -> ${shape}${BARE.has(shape) ? " bare" : ""}; ${clickNote}`);
    if (info.kb >= MAX_KB) console.log(`  note: ${info.kb} KB is over the limit; allowed because you set shape=${c.shape}.`);

    const e = {
      brand: opt.brand,
      name: c.name || `${size} ${shape}`,
      width: info.width,
      height: info.height,
      shape,
      href: `https://www.awin1.com/cread.php?s=${c.s}&v=${opt.advertiser}&q=${c.q}&r=${publisher}`,
      src: `https://www.awin1.com/cshow.php?s=${c.s}&v=${opt.advertiser}&q=${c.q}&r=${publisher}`,
      alt: opt.brand,
      verified,
      sizeKb: info.kb,
    };
    if (BARE.has(shape)) e.bare = true;
    if (c.logo) { e.logo = true; if (c.logoWidth) e.logoWidth = +c.logoWidth; }
    entries.push(e);
  }

  // Brand settings
  data.brandTopics = data.brandTopics || {};
  data.brandCopy = data.brandCopy || {};
  data.brandWeights = data.brandWeights || {};
  if (!data.brandTopics[opt.brand]) data.brandTopics[opt.brand] = (opt.topics || "general").split(",").map((t) => t.trim());
  if (opt.copy) {
    const [title, blurb, cta] = opt.copy.split("|");
    data.brandCopy[opt.brand] = { title, blurb, cta };
  }
  if (opt.weight) data.brandWeights[opt.brand] = +opt.weight;
  data.images.push(...entries);

  if (opt["dry-run"]) {
    console.log("\nDry run. These entries would be added:\n" + JSON.stringify(entries, null, 2));
    return;
  }

  // Back up, write, validate
  const backup = path.join(root, "build", `awin.json.${new Date().toISOString().replace(/[:.]/g, "-")}.bak`);
  fs.mkdirSync(path.dirname(backup), { recursive: true });
  fs.copyFileSync(AWIN, backup);
  fs.writeFileSync(AWIN, JSON.stringify(data, null, 2) + "\n");
  try {
    JSON.parse(fs.readFileSync(AWIN, "utf8"));
  } catch (e) {
    fs.copyFileSync(backup, AWIN);
    fail("the new awin.json didn't validate, so the backup was put back.");
  }
  console.log(`\nAdded ${entries.length} picture(s) for ${opt.brand}. Backup: ${path.relative(root, backup)}. JSON is valid.`);

  if (!opt["skip-check"]) {
    console.log("\nRunning check-ads...");
    spawnSync("node", [path.join(__dirname, "check-ads.js")], { stdio: "inherit" });
  }
  console.log(
    "\nStill by hand:\n" +
    "  - Look at each picture: no dates, sales or codes, no seasonal art, no AI-made images.\n" +
    "  - Confirm the program shows as joined in Awin (never pending).\n" +
    "  - Unverified entries need a test click before you set verified to true.\n" +
    "  - Don't deploy until told."
  );
})();
