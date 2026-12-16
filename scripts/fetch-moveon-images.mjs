// DEMO: fetches the MoveOn listing photos of the four ordered watches at build time and crops
// out sales text, price tags and logo badges. Output: public/demo/moveon/*.jpg (not committed).
// Never fails the build: on any error it logs and moves on.
import { mkdir, access, writeFile } from "node:fs/promises";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "demo", "moveon");
const A = (id) => `https://img.alicdn.com/img/ibank/O1CN${id}_!!2219215515918-0-cib.jpg`;
const B = (id) => `https://img.alicdn.com/img/ibank/O1CN${id}_!!2207647505094-0-cib.jpg`;
const D = (id) => `https://img.alicdn.com/img/ibank/O1CN${id}_!!2212877916564-0-cib.jpg`;

// crop: [x, y, size] as fractions of the source (square). blur / white: [x, y, w, h] fractions.
const JOBS = [
  // Poedagar P930 (black and white dials ordered)
  { out: "poedagar-p930-steel-1-v2.jpg", src: D("01Xyb2M61yMMiAmhdQD"), blur: [0.66, 0.62, 0.34, 0.38] },
  { out: "poedagar-p930-steel-2-v2.jpg", src: D("0171YClI1yMMiEtPHau"), blur: [0.66, 0.62, 0.34, 0.38] },
  { out: "poedagar-p930-steel-3-v2.jpg", src: D("01HNzfV41yMMi9If8hp"), crop: [0.15, 0.3, 0.7] },
  { out: "poedagar-p930-steel-4-v2.jpg", src: D("01KmoUjK1yMMi9IfPMC"), crop: [0.02, 0.5, 0.4] },
  // Poedagar 821 (black dial ordered)
  { out: "poedagar-821-steel-black-1-v2.jpg", src: B("01iKgaW21nV6c9SFHeY"), white: [0, 0, 0.25, 0.25] },
  { out: "poedagar-821-steel-black-2-v2.jpg", src: B("01444zEF1nV6c98zlgF"), crop: [0.57, 0.5, 0.42] },
  { out: "poedagar-821-steel-black-3-v2.jpg", src: B("018jNnp21nV6c6KdLEe"), crop: [0.15, 0.3, 0.7] },
  { out: "poedagar-821-steel-black-4-v2.jpg", src: B("01444zEF1nV6c98zlgF"), crop: [0.58, 0.0, 0.4] },
  // Poedagar 908 (rose gold and silver, white dial)
  { out: "poedagar-908-leather-white-1-v2.jpg", src: B("01fEJfDG1nV6L8yjPal") },
  { out: "poedagar-908-leather-white-2-v2.jpg", src: B("01RQ0jeV1nV6L74xrtH") },
  { out: "poedagar-908-leather-white-3-v2.jpg", src: B("01GOoNDm1nV6IJKJs75") },
  { out: "poedagar-908-leather-white-4-v2.jpg", src: B("01O80tkB1nV6I5n7YAf"), crop: [0.1, 0.2, 0.8] },
  // Laurette 9111 (grey dial, steel bracelet)
  { out: "laurette-9111-steel-grey-1-v2.jpg", src: A("017OC9KV1taUxxtvy0M"), blur: [0, 0, 0.19, 0.19] },
  { out: "laurette-9111-steel-grey-2-v2.jpg", src: A("011Tzlvm1taUxydUnEi") },
  { out: "laurette-9111-steel-grey-3-v2.jpg", src: A("01kOFRZX1taUxxgRnlq") },
  { out: "laurette-9111-steel-grey-4-v2.jpg", src: A("01hjU0g61taUxyqpkec") },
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
      let cut = await pipe.toBuffer();
      try {
        cut = await sharp(cut).trim({ background: "#ffffff", threshold: 18 }).toBuffer();
      } catch {
        // nothing to trim
      }
      await sharp(cut)
        .resize(1120, 1120, { fit: "contain", background: "#ffffff" })
        .extend({ top: 40, bottom: 40, left: 40, right: 40, background: "#ffffff" })
        .jpeg({ quality: 86, mozjpeg: true })
        .toFile(dest);
      done++;
    } catch (err) {
      console.warn(`[moveon] ${job.out}: ${err instanceof Error ? err.message : err}`);
    }
  }
  console.log(`[moveon] ${done}/${JOBS.length} photos ready`);
}

run().catch((err) => console.warn("[moveon] skipped:", err));
