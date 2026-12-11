export const EFFECTS = {
  motionBlur: {
    name: 'モーションブラー',
    defaults: { distance: 10, angle: 45 },
    params: [
      { key: 'distance', label: '距離', type: 'range', min: 1, max: 40, step: 1 },
      { key: 'angle', label: '角度', type: 'range', min: 0, max: 360, step: 5 }
    ],
    apply(imgData, p) {
      const { width: w, height: h, data: src } = imgData;
      const out = new ImageData(w, h);
      const dst = out.data;
      const rad = (Number(p.angle) * Math.PI) / 180;
      const dx = Math.cos(rad), dy = Math.sin(rad);
      const steps = Math.max(1, Math.round(Number(p.distance)));

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let r = 0, g = 0, b = 0, count = 0;
          for (let s = -steps; s <= steps; s++) {
            const sx = (Math.round(x + dx * s) % w + w) % w;
            const sy = (Math.round(y + dy * s) % h + h) % h;
            const idx = (sy * w + sx) * 4;
            r += src[idx]; g += src[idx + 1]; b += src[idx + 2];
            count++;
          }
          const outIdx = (y * w + x) * 4;
          dst[outIdx] = r / count; dst[outIdx + 1] = g / count; dst[outIdx + 2] = b / count; dst[outIdx + 3] = 255;
        }
      }
      return out;
    }
  },

  gaussianBlur: {
    name: 'ガウスぼかし',
    defaults: { radius: 2 },
    params: [
      { key: 'radius', label: '半径', type: 'range', min: 1, max: 10, step: 1 }
    ],
    apply(imgData, p) {
      const { width: w, height: h, data: src } = imgData;
      const out = new ImageData(w, h);
      const dst = out.data;
      const rad = Math.max(1, Math.round(Number(p.radius)));

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let r = 0, g = 0, b = 0, count = 0;
          for (let ky = -rad; ky <= rad; ky++) {
            for (let kx = -rad; kx <= rad; kx++) {
              const sx = (x + kx + w) % w;
              const sy = (y + ky + h) % h;
              const idx = (sy * w + sx) * 4;
              r += src[idx]; g += src[idx + 1]; b += src[idx + 2];
              count++;
            }
          }
          const outIdx = (y * w + x) * 4;
          dst[outIdx] = r / count; dst[outIdx + 1] = g / count; dst[outIdx + 2] = b / count; dst[outIdx + 3] = 255;
        }
      }
      return out;
    }
  },

  invert: {
    name: 'ネガポジ反転',
    defaults: {},
    params: [],
    apply(imgData) {
      const { width: w, height: h, data: src } = imgData;
      const out = new ImageData(new Uint8ClampedArray(src), w, h);
      const dst = out.data;
      for (let i = 0; i < dst.length; i += 4) {
        dst[i] = 255 - dst[i];
        dst[i + 1] = 255 - dst[i + 1];
        dst[i + 2] = 255 - dst[i + 2];
      }
      return out;
    }
  },

  emboss: {
    name: 'エンボス',
    defaults: { strength: 1.5, angle: 135 },
    params: [
      { key: 'strength', label: '強さ', type: 'range', min: 0.2, max: 5.0, step: 0.2 },
      { key: 'angle', label: '光源角度', type: 'range', min: 0, max: 360, step: 15 }
    ],
    apply(imgData, p) {
      const { width: w, height: h, data: src } = imgData;
      const out = new ImageData(w, h);
      const dst = out.data;
      const strength = Number(p.strength);
      const rad = (Number(p.angle) * Math.PI) / 180;
      const ox = Math.round(Math.cos(rad));
      const oy = Math.round(Math.sin(rad));

      const lum = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const idx = i * 4;
        lum[i] = src[idx] * 0.299 + src[idx + 1] * 0.587 + src[idx + 2] * 0.114;
      }

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const x1 = (x + ox + w) % w, y1 = (y + oy + h) % h;
          const x2 = (x - ox + w) % w, y2 = (y - oy + h) % h;
          const diff = (lum[y1 * w + x1] - lum[y2 * w + x2]) * strength;
          const idx = (y * w + x) * 4;
          dst[idx]     = src[idx] + diff;
          dst[idx + 1] = src[idx + 1] + diff;
          dst[idx + 2] = src[idx + 2] + diff;
          dst[idx + 3] = 255;
        }
      }
      return out;
    }
  },

  sharpen: {
    name: 'シャープ',
    defaults: { strength: 0.8 },
    params: [
      { key: 'strength', label: '強さ', type: 'range', min: 0.2, max: 3.0, step: 0.2 }
    ],
    apply(imgData, p) {
      const { width: w, height: h, data: src } = imgData;
      const out = new ImageData(w, h);
      const dst = out.data;
      const strength = Number(p.strength);

      for (let y = 0; y < h; y++) {
        const yp = (y - 1 + h) % h, yn = (y + 1) % h;
        for (let x = 0; x < w; x++) {
          const xp = (x - 1 + w) % w, xn = (x + 1) % w;
          const idx  = (y * w + x) * 4;
          const idxU = (yp * w + x) * 4, idxD = (yn * w + x) * 4;
          const idxL = (y * w + xp) * 4, idxR = (y * w + xn) * 4;
          for (let c = 0; c < 3; c++) {
            const center = src[idx + c];
            const avg = (src[idxU + c] + src[idxD + c] + src[idxL + c] + src[idxR + c]) * 0.25;
            dst[idx + c] = center + (center - avg) * strength;
          }
          dst[idx + 3] = 255;
        }
      }
      return out;
    }
  },

  posterize: {
    name: '階調化（ポスタライズ）',
    defaults: { levels: 6 },
    params: [
      { key: 'levels', label: '階調数', type: 'range', min: 2, max: 32, step: 1 }
    ],
    apply(imgData, p) {
      const { width: w, height: h, data: src } = imgData;
      const out = new ImageData(new Uint8ClampedArray(src), w, h);
      const dst = out.data;
      const levels = Math.max(2, Number(p.levels));
      const step = 255 / (levels - 1);
      for (let i = 0; i < dst.length; i += 4) {
        dst[i]     = Math.round(Math.round(dst[i] / step) * step);
        dst[i + 1] = Math.round(Math.round(dst[i + 1] / step) * step);
        dst[i + 2] = Math.round(Math.round(dst[i + 2] / step) * step);
      }
      return out;
    }
  }
};
