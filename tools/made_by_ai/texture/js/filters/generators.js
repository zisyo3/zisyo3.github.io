import { mulberry32, hexToRgb } from './utils.js';

export const GENERATORS = {
  solidColor: {
    name: '単色塗りつぶし',
    defaults: { color: '#ffffff' },
    params: [
      { key: 'color', label: '塗りつぶし色', type: 'color' }
    ],
    apply(imgData, p) {
      const { width: w, height: h } = imgData;
      const c = hexToRgb(p.color);
      const out = new ImageData(w, h);
      const dst = out.data;
      for (let i = 0; i < dst.length; i += 4) {
        dst[i] = c.r;
        dst[i + 1] = c.g;
        dst[i + 2] = c.b;
        dst[i + 3] = 255;
      }
      return out;
    }
  },

  clouds: {
    name: '雲模様（シームレス）',
    defaults: { seed: 1234, octaves: 6, contrast: 1.4, fg: '#000000', bg: '#ffffff' },
    params: [
      { key: 'seed', label: 'シード値', type: 'number', min: 1, max: 999999 },
      { key: 'octaves', label: '細かさ(オクターブ)', type: 'range', min: 2, max: 8, step: 1 },
      { key: 'contrast', label: 'コントラスト', type: 'range', min: 0.5, max: 3.0, step: 0.1 },
      { key: 'fg', label: '描画色(暗部)', type: 'color' },
      { key: 'bg', label: '背景色(明部)', type: 'color' }
    ],
    apply(imgData, p) {
      const { width: w, height: h } = imgData;
      const rand = mulberry32(Number(p.seed) || 1);
      const octaves = Number(p.octaves);
      const contrast = Number(p.contrast);
      const c1 = hexToRgb(p.fg);
      const c2 = hexToRgb(p.bg);
      const grids = [];

      for (let o = 0; o < octaves; o++) {
        const freq = Math.pow(2, o + 2);
        const grid = new Float32Array(freq * freq);
        for (let i = 0; i < grid.length; i++) grid[i] = rand();
        grids.push({ freq, grid });
      }

      const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
      const lerp = (a, b, t) => a + t * (b - a);
      const out = new ImageData(w, h);
      const dst = out.data;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let total = 0, amp = 0.5, maxAmp = 0;
          for (let o = 0; o < octaves; o++) {
            const { freq, grid } = grids[o];
            const gx = (x / w) * freq;
            const gy = (y / h) * freq;
            const x0 = Math.floor(gx) % freq;
            const y0 = Math.floor(gy) % freq;
            const x1 = (x0 + 1) % freq;
            const y1 = (y0 + 1) % freq;
            const sx = fade(gx - Math.floor(gx));
            const sy = fade(gy - Math.floor(gy));
            const n00 = grid[y0 * freq + x0], n10 = grid[y0 * freq + x1];
            const n01 = grid[y1 * freq + x0], n11 = grid[y1 * freq + x1];
            total += lerp(lerp(n00, n10, sx), lerp(n01, n11, sx), sy) * amp;
            maxAmp += amp;
            amp *= 0.5;
          }
          const val = Math.min(1, Math.max(0, ((total / maxAmp) - 0.5) * contrast + 0.5));
          const idx = (y * w + x) * 4;
          dst[idx]     = lerp(c1.r, c2.r, val);
          dst[idx + 1] = lerp(c1.g, c2.g, val);
          dst[idx + 2] = lerp(c1.b, c2.b, val);
          dst[idx + 3] = 255;
        }
      }
      return out;
    }
  },

  cellular: {
    name: 'ボロノイ / 細胞模様（シームレス）',
    defaults: { seed: 42, points: 16, invert: false, fg: '#000000', bg: '#ffffff' },
    params: [
      { key: 'seed', label: 'シード値', type: 'number', min: 1, max: 999999 },
      { key: 'points', label: 'セル数', type: 'range', min: 4, max: 64, step: 2 },
      { key: 'invert', label: '距離反転', type: 'checkbox' },
      { key: 'fg', label: '描画色', type: 'color' },
      { key: 'bg', label: '背景色', type: 'color' }
    ],
    apply(imgData, p) {
      const { width: w, height: h } = imgData;
      const rand = mulberry32(Number(p.seed) || 1);
      const count = Number(p.points);
      const c1 = hexToRgb(p.fg);
      const c2 = hexToRgb(p.bg);
      const pts = Array.from({ length: count }, () => ({ x: rand(), y: rand() }));
      const out = new ImageData(w, h);
      const dst = out.data;
      const lerp = (a, b, t) => a + t * (b - a);
      const maxDist = Math.sqrt(1 / count) * 1.4;

      for (let y = 0; y < h; y++) {
        const ny = y / h;
        for (let x = 0; x < w; x++) {
          const nx = x / w;
          let minD = 999;
          for (let i = 0; i < count; i++) {
            let dx = Math.abs(nx - pts[i].x);
            let dy = Math.abs(ny - pts[i].y);
            if (dx > 0.5) dx = 1 - dx;
            if (dy > 0.5) dy = 1 - dy;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < minD) minD = d;
          }
          let val = Math.min(1, minD / maxDist);
          if (p.invert) val = 1 - val;
          const idx = (y * w + x) * 4;
          dst[idx]     = lerp(c1.r, c2.r, val);
          dst[idx + 1] = lerp(c1.g, c2.g, val);
          dst[idx + 2] = lerp(c1.b, c2.b, val);
          dst[idx + 3] = 255;
        }
      }
      return out;
    }
  },

  noise: {
    name: 'ノイズ（シームレス）',
    defaults: { seed: 555, amount: 1.0, monochrome: true },
    params: [
      { key: 'seed', label: 'シード値', type: 'number', min: 1, max: 999999 },
      { key: 'amount', label: '強さ (1.0=最大512相当)', type: 'range', min: 0.05, max: 2.0, step: 0.05 },
      { key: 'monochrome', label: 'グレースケール', type: 'checkbox' }
    ],
    apply(imgData, p) {
      const { width: w, height: h, data: src } = imgData;
      const rand = mulberry32(Number(p.seed) || 1);
      // AzPainterのノイズ量512(-256〜+256)を amount=1.0 で再現
      const amt = Number(p.amount) * 512;
      const out = new ImageData(new Uint8ClampedArray(src), w, h);
      const dst = out.data;
      for (let i = 0; i < dst.length; i += 4) {
        if (p.monochrome) {
          const n = (rand() - 0.5) * amt;
          dst[i] += n; dst[i + 1] += n; dst[i + 2] += n;
        } else {
          dst[i]     += (rand() - 0.5) * amt;
          dst[i + 1] += (rand() - 0.5) * amt;
          dst[i + 2] += (rand() - 0.5) * amt;
        }
        dst[i + 3] = 255;
      }
      return out;
    }
  }
};
