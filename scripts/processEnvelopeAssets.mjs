import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TMP_DIR = path.join(os.tmpdir(), 'portfolio_envelope_proc');

fs.mkdirSync(TMP_DIR, { recursive: true });

// Compute warm obsidian + bone ink dark variant matching grimoire-*-dark.webp
const WORKER_HTML = `<!DOCTYPE html><html><body><script>
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function getAlphaBounds(ctx, w, h, threshold = 18) {
  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, minY, maxX, maxY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function getRowSpan(data, w, y, threshold = 30) {
  let minX = w, maxX = -1;
  for (let x = 0; x < w; x++) {
    if (data[(y * w + x) * 4 + 3] > threshold) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
  }
  return maxX >= minX ? { minX, maxX, span: maxX - minX + 1 } : null;
}

// Convert paper tones into warm charcoal & ink linework into bone parchment (Nocturne mood)
function createDarkCanvas(srcCanvas, { isWaxSeal = false } = {}) {
  const { width: w, height: h } = srcCanvas;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  ctx.drawImage(srcCanvas, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (a < 4) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    if (isWaxSeal) {
      // Keep obsidian wax body rich dark while lifting engraved eye ink lines into bone-silver
      const t = Math.pow(lum, 0.85);
      d[i] = Math.round(24 + t * 204);
      d[i + 1] = Math.round(22 + t * 198);
      d[i + 2] = Math.round(20 + t * 182);
    } else {
      // Luminance-inverted parchment -> obsidian paper (#1b1a16) & crisp bone ink (#e5dcc7)
      const inv = 1.0 - lum;
      const shaped = Math.pow(inv, 0.92);
      d[i] = Math.round(27 + shaped * 212);
      d[i + 1] = Math.round(25 + shaped * 204);
      d[i + 2] = Math.round(21 + shaped * 186);
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (isWaxSeal) {
    // Subtle luminous bone outer rim so black wax separates cleanly on Nocturne dark background
    const rim = document.createElement('canvas');
    rim.width = w;
    rim.height = h;
    const rCtx = rim.getContext('2d');
    rCtx.filter = 'drop-shadow(0 0 2px rgba(232, 224, 202, 0.55))';
    rCtx.drawImage(out, 0, 0);
    return rim;
  }

  return out;
}

function canvasToWebpBase64(canvas, quality = 0.9) {
  const url = canvas.toDataURL('image/webp', quality);
  return url.split(',')[1];
}

window.processAssets = async (baseUri) => {
  const openImg = await loadImage(baseUri + '/envelope_open.png');
  const pocketImg = await loadImage(baseUri + '/envelope_pocket_overlay.png');
  const closedImg = await loadImage(baseUri + '/envelope_top_closed.png');
  const letterImg = await loadImage(baseUri + '/envelope_letter.png');
  const stampImg = await loadImage(baseUri + '/envelope_stamp.png');

  // 1. Measure open envelope exact crop & hinge geometry
  const oCanvas = document.createElement('canvas');
  oCanvas.width = openImg.naturalWidth;
  oCanvas.height = openImg.naturalHeight;
  const oCtx = oCanvas.getContext('2d');
  oCtx.drawImage(openImg, 0, 0);
  const oBounds = getAlphaBounds(oCtx, oCanvas.width, oCanvas.height, 16);

  // Locate shoulder widest span row in openImg (~y = 991) and bottom row (~y = 1938)
  const oData = oCtx.getImageData(0, 0, oCanvas.width, oCanvas.height).data;
  let openShoulderY = oBounds.minY + Math.floor(oBounds.h * 0.48);
  let openMaxSpan = 0;
  let openLeftX = oBounds.minX;
  let openRightX = oBounds.maxX;
  for (let y = Math.floor(oCanvas.height * 0.42); y < Math.floor(oCanvas.height * 0.55); y++) {
    const s = getRowSpan(oData, oCanvas.width, y, 24);
    if (s && s.span > openMaxSpan) {
      openMaxSpan = s.span;
      openShoulderY = y;
      openLeftX = s.minX;
      openRightX = s.maxX;
    }
  }

  // Unified Open Envelope Canvas: trim outer alpha margin cleanly with small 16px pad at target 1280px wide
  const TARGET_W = 1280;
  const PAD = 16;
  const drawW = TARGET_W - PAD * 2;
  const openScale = drawW / oBounds.w;
  const TARGET_H = Math.round(oBounds.h * openScale + PAD * 2);

  const openOut = document.createElement('canvas');
  openOut.width = TARGET_W;
  openOut.height = TARGET_H;
  const openOutCtx = openOut.getContext('2d');
  openOutCtx.drawImage(
    openImg,
    oBounds.minX, oBounds.minY, oBounds.w, oBounds.h,
    PAD, PAD, drawW, Math.round(oBounds.h * openScale)
  );

  // Compute exact mapped hinge & pocket bottom inside openOut (1280 x TARGET_H)
  const envLeftOutX = PAD + (openLeftX - oBounds.minX) * openScale;
  const envRightOutX = PAD + (openRightX - oBounds.minX) * openScale;
  const envWidthOut = envRightOutX - envLeftOutX;
  const envShoulderOutY = PAD + (openShoulderY - oBounds.minY) * openScale;
  const envBottomOutY = PAD + oBounds.h * openScale;

  // 2. Align Pocket Overlay onto IDENTICAL canvas (TARGET_W x TARGET_H) matching left/right pocket & bottom edge
  const pCanvas = document.createElement('canvas');
  pCanvas.width = pocketImg.naturalWidth;
  pCanvas.height = pocketImg.naturalHeight;
  const pCtx = pCanvas.getContext('2d');
  pCtx.drawImage(pocketImg, 0, 0);
  const pBounds = getAlphaBounds(pCtx, pCanvas.width, pCanvas.height, 24);
  const pTargetH = envBottomOutY - envShoulderOutY;

  const pocketOut = document.createElement('canvas');
  pocketOut.width = TARGET_W;
  pocketOut.height = TARGET_H;
  const pocketOutCtx = pocketOut.getContext('2d');
  pocketOutCtx.drawImage(
    pocketImg,
    pBounds.minX, pBounds.minY, pBounds.w, pBounds.h,
    envLeftOutX, envShoulderOutY, envWidthOut, pTargetH
  );

  // 3. Tight-cropped Top Closed Flap matched horizontally to envWidthOut
  const cCanvas = document.createElement('canvas');
  cCanvas.width = closedImg.naturalWidth;
  cCanvas.height = closedImg.naturalHeight;
  const cCtx = cCanvas.getContext('2d');
  cCtx.drawImage(closedImg, 0, 0);
  const cBounds = getAlphaBounds(cCtx, cCanvas.width, cCanvas.height, 24);

  const closedW = Math.round(envWidthOut);
  const closedH = Math.round(closedW * (cBounds.h / cBounds.w));
  const closedOut = document.createElement('canvas');
  closedOut.width = closedW;
  closedOut.height = closedH;
  const closedOutCtx = closedOut.getContext('2d');
  closedOutCtx.drawImage(
    closedImg,
    cBounds.minX, cBounds.minY, cBounds.w, cBounds.h,
    0, 0, closedW, closedH
  );

  // 4. Tight-cropped Deckle Stationery Letter (900 x proportional height)
  const lCanvas = document.createElement('canvas');
  lCanvas.width = letterImg.naturalWidth;
  lCanvas.height = letterImg.naturalHeight;
  const lCtx = lCanvas.getContext('2d');
  lCtx.drawImage(letterImg, 0, 0);
  const lBounds = getAlphaBounds(lCtx, lCanvas.width, lCanvas.height, 18);

  const letterW = 900;
  const letterH = Math.round(letterW * (lBounds.h / lBounds.w));
  const letterOut = document.createElement('canvas');
  letterOut.width = letterW;
  letterOut.height = letterH;
  const letterOutCtx = letterOut.getContext('2d');
  letterOutCtx.drawImage(
    letterImg,
    lBounds.minX, lBounds.minY, lBounds.w, lBounds.h,
    0, 0, letterW, letterH
  );

  // 5. Tight-cropped Scalloped Eye Wax Seal (460 x proportional height)
  const sCanvas = document.createElement('canvas');
  sCanvas.width = stampImg.naturalWidth;
  sCanvas.height = stampImg.naturalHeight;
  const sCtx = sCanvas.getContext('2d');
  sCtx.drawImage(stampImg, 0, 0);
  const sBounds = getAlphaBounds(sCtx, sCanvas.width, sCanvas.height, 18);

  const stampW = 460;
  const stampH = Math.round(stampW * (sBounds.h / sBounds.w));
  const stampOut = document.createElement('canvas');
  stampOut.width = stampW;
  stampOut.height = stampH;
  const stampOutCtx = stampOut.getContext('2d');
  stampOutCtx.drawImage(
    stampImg,
    sBounds.minX, sBounds.minY, sBounds.w, sBounds.h,
    0, 0, stampW, stampH
  );

  const outputs = [
    ['envelope-open.webp', canvasToWebpBase64(openOut, 0.9)],
    ['envelope-open-dark.webp', canvasToWebpBase64(createDarkCanvas(openOut), 0.9)],
    ['envelope-pocket.webp', canvasToWebpBase64(pocketOut, 0.9)],
    ['envelope-pocket-dark.webp', canvasToWebpBase64(createDarkCanvas(pocketOut), 0.9)],
    ['envelope-top-closed.webp', canvasToWebpBase64(closedOut, 0.9)],
    ['envelope-top-closed-dark.webp', canvasToWebpBase64(createDarkCanvas(closedOut), 0.9)],
    ['envelope-letter.webp', canvasToWebpBase64(letterOut, 0.9)],
    ['envelope-letter-dark.webp', canvasToWebpBase64(createDarkCanvas(letterOut), 0.9)],
    ['envelope-stamp.webp', canvasToWebpBase64(stampOut, 0.92)],
    ['envelope-stamp-dark.webp', canvasToWebpBase64(createDarkCanvas(stampOut, { isWaxSeal: true }), 0.92)],
  ];

  const metrics = {
    openSize: [TARGET_W, TARGET_H],
    hingeTopPct: +((envShoulderOutY / TARGET_H) * 100).toFixed(2),
    pocketWidthPct: +((envWidthOut / TARGET_W) * 100).toFixed(2),
    pocketLeftPct: +((envLeftOutX / TARGET_W) * 100).toFixed(2),
    bottomPct: +((envBottomOutY / TARGET_H) * 100).toFixed(2),
    closedFlapSize: [closedW, closedH],
    letterSize: [letterW, letterH],
    stampSize: [stampW, stampH],
  };

  return { outputs, metrics };
};
</script></body></html>`;

const workerPath = path.join(TMP_DIR, 'worker.html');
fs.writeFileSync(workerPath, WORKER_HTML);

const chrome = spawn(CHROME, [
  '--headless=new',
  '--remote-debugging-port=9348',
  '--allow-file-access-from-files',
  '--no-first-run',
  '--no-default-browser-check',
  `--user-data-dir=${TMP_DIR}`,
  `file:///${workerPath.replace(/\\/g, '/')}`,
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getWsUrl() {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9348/json/list');
      const pages = await res.json();
      const target = pages.find((p) => p.type === 'page');
      if (target?.webSocketDebuggerUrl) return target.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error('Chrome CDP timeout');
}

async function run() {
  const ws = new WebSocket(await getWsUrl());
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });
  let seq = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = seq++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send('Runtime.enable');
  await sleep(600);
  const imgBaseUri = `file:///${IMAGES_DIR.replace(/\\/g, '/')}`;
  const res = await send('Runtime.evaluate', {
    expression: `window.processAssets(${JSON.stringify(imgBaseUri)})`,
    awaitPromise: true,
    returnByValue: true,
  });

  if (!res.result?.value) {
    throw new Error('Asset processing failed: ' + JSON.stringify(res));
  }

  const { outputs, metrics } = res.result.value;
  let totalBytes = 0;
  for (const [name, b64] of outputs) {
    const buf = Buffer.from(b64, 'base64');
    fs.writeFileSync(path.join(IMAGES_DIR, name), buf);
    totalBytes += buf.length;
    console.log('WROTE', name, `${(buf.length / 1024).toFixed(1)} KB`);
  }
  console.log('TOTAL WEBP:', `${(totalBytes / 1024).toFixed(1)} KB`);
  console.log('METRICS:', JSON.stringify(metrics));
  ws.close();
}

run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => {
    try { chrome.kill('SIGKILL'); } catch {}
    process.exit(0);
  });
