// DEMO: fetches the MoveOn listing photos of the four ordered watches at build time and crops
// out sales text, price tags and logo badges. Output: public/demo/moveon/*.jpg (not committed).
// Never fails the build: on any error it logs and moves on.
import { mkdir, access, writeFile, readFile } from "node:fs/promises";
import path from "node:path";

const GREY = { r: 229, g: 229, b: 229 };
const SIZE = 1200;

const OUT = path.join(process.cwd(), "public", "demo", "moveon");
const A = (id) => `https://img.alicdn.com/img/ibank/O1CN${id}_!!2219215515918-0-cib.jpg`;
const B = (id) => `https://img.alicdn.com/img/ibank/O1CN${id}_!!2207647505094-0-cib.jpg`;
const D = (id) => `https://img.alicdn.com/img/ibank/O1CN${id}_!!2212877916564-0-cib.jpg`;

// crop: [x, y, size] as fractions of the source (square). blur / white: [x, y, w, h] fractions.
// studio: the photo is on plain white, so the white is swapped for flat grey (Rigg-style product shot).
// Every photo then gets the MIQAT logo in the bottom-right corner (logoStep below, so it can be swapped later).
const JOBS = [
  // Poedagar P930 (black and white dials ordered)
  { out: "poedagar-p930-steel-1-v4.jpg", src: D("01Xyb2M61yMMiAmhdQD"), blur: [0.66, 0.62, 0.34, 0.38] },
  { out: "poedagar-p930-steel-2-v4.jpg", src: D("0171YClI1yMMiEtPHau"), blur: [0.66, 0.62, 0.34, 0.38] },
  { out: "poedagar-p930-steel-3-v4.jpg", src: D("01HNzfV41yMMi9If8hp"), crop: [0.15, 0.3, 0.7] },
  { out: "poedagar-p930-steel-4-v4.jpg", src: D("01KmoUjK1yMMi9IfPMC"), crop: [0.02, 0.5, 0.4] },
  // Poedagar 821 (black dial ordered)
  { out: "poedagar-821-steel-black-1-v4.jpg", src: B("01iKgaW21nV6c9SFHeY"), white: [0, 0, 0.25, 0.25], studio: true },
  { out: "poedagar-821-steel-black-2-v4.jpg", src: B("01444zEF1nV6c98zlgF"), crop: [0.57, 0.5, 0.42] },
  { out: "poedagar-821-steel-black-3-v4.jpg", src: B("018jNnp21nV6c6KdLEe"), crop: [0.15, 0.3, 0.7] },
  { out: "poedagar-821-steel-black-4-v4.jpg", src: B("01444zEF1nV6c98zlgF"), crop: [0.58, 0.0, 0.4] },
  // Poedagar 908 (rose gold and silver, white dial)
  { out: "poedagar-908-leather-white-1-v4.jpg", src: B("01fEJfDG1nV6L8yjPal") },
  { out: "poedagar-908-leather-white-2-v4.jpg", src: B("01RQ0jeV1nV6L74xrtH") },
  { out: "poedagar-908-leather-white-3-v4.jpg", src: B("01GOoNDm1nV6IJKJs75"), studio: true },
  { out: "poedagar-908-leather-white-4-v4.jpg", src: B("01O80tkB1nV6I5n7YAf"), crop: [0.1, 0.2, 0.8] },
  // Laurette 9111 (grey dial, steel bracelet)
  { out: "laurette-9111-steel-grey-1-v4.jpg", src: A("017OC9KV1taUxxtvy0M"), blur: [0, 0, 0.19, 0.19] },
  { out: "laurette-9111-steel-grey-2-v4.jpg", src: A("011Tzlvm1taUxydUnEi"), studio: true },
  { out: "laurette-9111-steel-grey-3-v4.jpg", src: A("01kOFRZX1taUxxgRnlq") },
  { out: "laurette-9111-steel-grey-4-v4.jpg", src: A("01hjU0g61taUxyqpkec") },
];

const exists = (p) => access(p).then(() => true, () => false);

async function loadSharp() {
  try {
    return (await import("sharp")).default;
  } catch {
    return null;
  }
}

const px = (f, n) => Math.max(0, Math.round(f * n));

/** White background to flat grey: flood-fills the near-white that touches the edges, then centres the watch. */
async function studioShot(sharp, buf) {
  const { data, info } = await sharp(buf).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const H = info.height;
  const bg = new Uint8Array(W * H);
  const isWhite = (i) => {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    const mn = Math.min(r, g, b);
    return mn >= 232 && Math.max(r, g, b) - mn <= 14;
  };
  const stack = [];
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
  while (stack.length) {
    const i = stack.pop();
    if (bg[i] || !isWhite(i)) continue;
    bg[i] = 1;
    const x = i % W;
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (i >= W) stack.push(i - W);
    if (i < (H - 1) * W) stack.push(i + W);
  }
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let i = 0; i < W * H; i++) {
    if (bg[i]) {
      data[i * 3] = GREY.r;
      data[i * 3 + 1] = GREY.g;
      data[i * 3 + 2] = GREY.b;
      continue;
    }
    const x = i % W, y = (i / W) | 0;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  if (x1 < 0) throw new Error("nothing left after the background swap");
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  // A strap cut by the photo's edge runs off our frame too; anything else floats with room around it.
  const edge = 2;
  const top = y0 <= edge, bottom = y1 >= H - 1 - edge, left = x0 <= edge, right = x1 >= W - 1 - edge;
  const boxW = left && right ? SIZE : 860;
  const boxH = top && bottom ? SIZE : 860;
  const scale = Math.min(boxW / w, boxH / h);
  const nw = Math.round(w * scale), nh = Math.round(h * scale);
  const px0 = left && !right ? 0 : right && !left ? SIZE - nw : Math.round((SIZE - nw) / 2);
  const py0 = top && !bottom ? 0 : bottom && !top ? SIZE - nh : Math.round((SIZE - nh) / 2);
  const watch = await sharp(data, { raw: { width: W, height: H, channels: 3 } })
    .extract({ left: x0, top: y0, width: w, height: h })
    .resize(nw, nh)
    .png()
    .toBuffer();
  return sharp({ create: { width: SIZE, height: SIZE, channels: 3, background: GREY } })
    .composite([{ input: watch, left: Math.max(0, px0), top: Math.max(0, py0) }])
    .png()
    .toBuffer();
}

let logoSvg = null;
/** The MIQAT logo, bottom-right. White on dark photos. Kept as its own step so a new logo is a one-file swap. */
async function logoStep(sharp, buf) {
  try {
    logoSvg ??= await readFile(path.join(process.cwd(), "public", "miqat-logo.svg"), "utf8");
    const H = 56, W = Math.round((58 / 28) * H), M = 44;
    // Shop cards show these square photos cropped to portrait (about 9% off each side), so keep the logo inside that.
    const X = SIZE - W - 150;
    const corner = await sharp(buf).extract({ left: X, top: SIZE - H - M, width: W, height: H }).stats();
    const lum = corner.channels.slice(0, 3).reduce((a, c, i) => a + c.mean * [0.299, 0.587, 0.114][i], 0);
    const svg = lum < 110 ? logoSvg.replaceAll("#89122E", "#FFFFFF") : logoSvg;
    const logo = await sharp(Buffer.from(svg), { density: 600 }).resize({ height: H }).png().toBuffer();
    return await sharp(buf).composite([{ input: logo, left: X, top: SIZE - H - M }]).png().toBuffer();
  } catch (err) {
    console.warn("[moveon] logo skipped:", err instanceof Error ? err.message : err);
    return buf;
  }
}

async function run() {
  await mkdir(OUT, { recursive: true });
  const sharp = await loadSharp();
  if (!sharp) console.warn("[moveon] sharp not available; photos are saved uncropped");
  let done = 0;
  for (const job of JOBS) {
    const dest = path.join(OUT, job.out);
    if (await exists(dest)) {
      done++;
      continue;
    }
    try {
      const res = await fetch(job.src, { headers: { "user-agent": "Mozilla/5.0" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (!sharp) {
        await writeFile(dest, buf);
        done++;
        continue;
      }
      const meta = await sharp(buf).metadata();
      const W = meta.width ?? 0;
      const H = meta.height ?? 0;
      let img = await sharp(buf).flatten({ background: "#ffffff" }).toBuffer();
      if (job.blur) {
        const [x, y, w, h] = job.blur;
        const region = { left: px(x, W), top: px(y, H), width: Math.min(px(w, W), W - px(x, W)), height: Math.min(px(h, H), H - px(y, H)) };
        const patch = await sharp(img).extract(region).blur(40).toBuffer();
        img = await sharp(img).composite([{ input: patch, left: region.left, top: region.top }]).toBuffer();
      }
      if (job.white) {
        const [x, y, w, h] = job.white;
        const width = px(w, W);
        const height = px(h, H);
        const patch = await sharp({ create: { width, height, channels: 3, background: "#ffffff" } }).png().toBuffer();
        img = await sharp(img).composite([{ input: patch, left: px(x, W), top: px(y, H) }]).toBuffer();
      }
      let pipe = sharp(img);
      if (job.crop) {
        const [x, y, s] = job.crop;
        const side = Math.min(px(s, W), W - px(x, W), H - px(y, H));
        pipe = pipe.extract({ left: px(x, W), top: px(y, H), width: side, height: side });
      }
      // Many listing photos sit on a wide white border. Trim it so the watch fills the frame.
      const raw = await pipe.toBuffer();
      let cut = raw;
      try {
        cut = await sharp(cut).trim({ background: "#ffffff", threshold: 18 }).toBuffer();
      } catch {
        // nothing to trim
      }
      const framed = job.studio
        ? await studioShot(sharp, raw) // untrimmed, so a strap cut by the photo edge is told apart from one that is not
        : await sharp(cut)
            .resize(SIZE - 80, SIZE - 80, { fit: "contain", background: "#ffffff" })
            .extend({ top: 40, bottom: 40, left: 40, right: 40, background: "#ffffff" })
            .png()
            .toBuffer();
      await sharp(await logoStep(sharp, framed)).jpeg({ quality: 86, mozjpeg: true }).toFile(dest);
      done++;
    } catch (err) {
      console.warn(`[moveon] ${job.out}: ${err instanceof Error ? err.message : err}`);
    }
  }
  console.log(`[moveon] ${done}/${JOBS.length} photos ready`);
}

run().catch((err) => console.warn("[moveon] skipped:", err));
