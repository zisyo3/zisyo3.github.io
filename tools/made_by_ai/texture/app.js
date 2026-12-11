// フィルタ定義カタログ
const FILTER_DEFS = {
  clouds: {
    name: '雲模様（シームレス）',
    defaults: { seed: 1234, octaves: 6, contrast: 1.4, fg: '#000000', bg: '#ffffff' },
    params: [
      { key: 'seed', label: 'シード値', type: 'number', min: 1, max: 999999 },
      { key: 'octaves', label: '細かさ(オクターブ)', type: 'range', min: 2, max: 8, step: 1 },
      { key: 'contrast', label: 'コントラスト', type: 'range', min: 0.5, max: 3.0, step: 0.1 },
      { key: 'fg', label: '描画色(暗部)', type: 'color' },
      { key: 'bg', label: '背景色(明部)', type: 'color' }
    ]
  },
  noise: {
    name: 'ノイズ（シームレス）',
    defaults: { seed: 555, amount: 0.5, monochrome: true },
    params: [
      { key: 'seed', label: 'シード値', type: 'number', min: 1, max: 999999 },
      { key: 'amount', label: '強さ', type: 'range', min: 0.05, max: 1.0, step: 0.05 },
      { key: 'monochrome', label: 'グレースケール', type: 'checkbox' }
    ]
  },
  motionBlur: {
    name: 'モーションブラー',
    defaults: { distance: 10, angle: 45 },
    params: [
      { key: 'distance', label: '距離', type: 'range', min: 1, max: 40, step: 1 },
      { key: 'angle', label: '角度', type: 'range', min: 0, max: 360, step: 5 }
    ]
  },
  gaussianBlur: {
    name: 'ガウスぼかし',
    defaults: { radius: 2 },
    params: [
      { key: 'radius', label: '半径', type: 'range', min: 1, max: 10, step: 1 }
    ]
  },
  invert: {
    name: 'ネガポジ反転',
    defaults: {},
    params: []
  },
  emboss: {
    name: 'エンボス',
    defaults: { strength: 1.5, angle: 135 },
    params: [
      { key: 'strength', label: '強さ', type: 'range', min: 0.2, max: 5.0, step: 0.2 },
      { key: 'angle', label: '光源角度', type: 'range', min: 0, max: 360, step: 15 }
    ]
  },
  sharpen: {
    name: 'シャープ',
    defaults: { strength: 0.8 },
    params: [
      { key: 'strength', label: '強さ', type: 'range', min: 0.2, max: 3.0, step: 0.2 }
    ]
  },
  posterize: {
    name: '階調化（ポスタライズ）',
    defaults: { levels: 6 },
    params: [
      { key: 'levels', label: '階調数', type: 'range', min: 2, max: 32, step: 1 }
    ]
  }
};

// 合成モード一覧
const BLEND_MODES = [
  { value: 'source-over', label: '通常' },
  { value: 'multiply', label: '乗算' },
  { value: 'screen', label: 'スクリーン' },
  { value: 'overlay', label: 'オーバーレイ' },
  { value: 'soft-light', label: 'ソフトライト' },
  { value: 'hard-light', label: 'ハードライト' },
  { value: 'difference', label: '差の絶対値' },
  { value: 'darken', label: '比較(暗)' },
  { value: 'lighten', label: '比較(明)' },
  { value: 'color', label: 'カラー' }
];

// レイヤ状態管理
const state = {
  layers: []
};

function createId() {
  return Math.random().toString(36).substring(2, 11);
}

// プリセット1：AzPainter 岩肌風テクスチャ
function loadRockPreset() {
  state.layers = [
    {
      id: createId(),
      name: 'ベース雲模様',
      blend: 'source-over',
      opacity: 1.0,
      visible: true,
      isAdjustment: false,
      filters: [
        { id: createId(), type: 'clouds', params: { seed: 1234, octaves: 6, contrast: 1.4, fg: '#000000', bg: '#ffffff' } }
      ]
    },
    {
      id: createId(),
      name: '複製加工（ブラー＆反転）',
      blend: 'overlay',
      opacity: 1.0,
      visible: true,
      isAdjustment: false,
      filters: [
        { id: createId(), type: 'clouds', params: { seed: 1234, octaves: 6, contrast: 1.4, fg: '#000000', bg: '#ffffff' } },
        { id: createId(), type: 'motionBlur', params: { distance: 10, angle: 45 } },
        { id: createId(), type: 'invert', params: {} }
      ]
    },
    {
      id: createId(),
      name: '着色用雲模様',
      blend: 'multiply',
      opacity: 1.0,
      visible: true,
      isAdjustment: false,
      filters: [
        { id: createId(), type: 'clouds', params: { seed: 9876, octaves: 6, contrast: 1.3, fg: '#6e655f', bg: '#c2b8b0' } }
      ]
    },
    {
      id: createId(),
      name: '仕上げ（結合後フィルタ相当）',
      blend: 'source-over',
      opacity: 1.0,
      visible: true,
      isAdjustment: true,
      filters: [
        { id: createId(), type: 'emboss', params: { strength: 1.6, angle: 135 } },
        { id: createId(), type: 'sharpen', params: { strength: 0.8 } }
      ]
    }
  ];
  renderUI();
  renderCanvas();
}

// プリセット2：木目風
function loadWoodPreset() {
  state.layers = [
    {
      id: createId(),
      name: '木目ベース',
      blend: 'source-over',
      opacity: 1.0,
      visible: true,
      isAdjustment: false,
      filters: [
        { id: createId(), type: 'clouds', params: { seed: 420, octaves: 4, contrast: 1.8, fg: '#5c3a21', bg: '#b88655' } },
        { id: createId(), type: 'posterize', params: { levels: 10 } },
        { id: createId(), type: 'motionBlur', params: { distance: 25, angle: 90 } }
      ]
    },
    {
      id: createId(),
      name: '導管ノイズ',
      blend: 'overlay',
      opacity: 0.4,
      visible: true,
      isAdjustment: false,
      filters: [
        { id: createId(), type: 'noise', params: { seed: 111, amount: 0.8, monochrome: true } },
        { id: createId(), type: 'motionBlur', params: { distance: 15, angle: 90 } }
      ]
    },
    {
      id: createId(),
      name: '質感仕上げ',
      blend: 'source-over',
      opacity: 1.0,
      visible: true,
      isAdjustment: true,
      filters: [
        { id: createId(), type: 'emboss', params: { strength: 0.8, angle: 0 } },
        { id: createId(), type: 'sharpen', params: { strength: 0.6 } }
      ]
    }
  ];
  renderUI();
  renderCanvas();
}

// プリセット3：水面風
function loadWaterPreset() {
  state.layers = [
    {
      id: createId(),
      name: '深層ベース',
      blend: 'source-over',
      opacity: 1.0,
      visible: true,
      isAdjustment: false,
      filters: [
        { id: createId(), type: 'clouds', params: { seed: 777, octaves: 5, contrast: 1.5, fg: '#0c4a6e', bg: '#38bdf8' } }
      ]
    },
    {
      id: createId(),
      name: '波紋ハイライト',
      blend: 'screen',
      opacity: 0.7,
      visible: true,
      isAdjustment: false,
      filters: [
        { id: createId(), type: 'clouds', params: { seed: 888, octaves: 6, contrast: 2.2, fg: '#000000', bg: '#bae6fd' } },
        { id: createId(), type: 'motionBlur', params: { distance: 8, angle: 15 } },
        { id: createId(), type: 'emboss', params: { strength: 2.0, angle: 120 } }
      ]
    }
  ];
  renderUI();
  renderCanvas();
}
// --- 画像処理アルゴリズム（すべてシームレス対応） ---
function mulberry32(a) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex) {
  const num = parseInt(hex.slice(1), 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function runFilter(imgData, filter) {
  const { width: w, height: h, data: src } = imgData;
  const p = filter.params;

  if (filter.type === 'clouds') {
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

  if (filter.type === 'noise') {
    const rand = mulberry32(Number(p.seed) || 1);
    const amt = Number(p.amount) * 255;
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

  if (filter.type === 'motionBlur') {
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
  if (filter.type === 'gaussianBlur') {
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

  if (filter.type === 'invert') {
    const out = new ImageData(new Uint8ClampedArray(src), w, h);
    const dst = out.data;
    for (let i = 0; i < dst.length; i += 4) {
      dst[i] = 255 - dst[i];
      dst[i + 1] = 255 - dst[i + 1];
      dst[i + 2] = 255 - dst[i + 2];
    }
    return out;
  }

  if (filter.type === 'emboss') {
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

  if (filter.type === 'sharpen') {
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

  if (filter.type === 'posterize') {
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

  return imgData;
}

// 全体のレンダリング実行
function renderCanvas() {
  const size = parseInt(document.getElementById('canvasSize').value, 10);
  const mainCanvas = document.getElementById('mainCanvas');
  mainCanvas.width = size;
  mainCanvas.height = size;
  const ctx = mainCanvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = size;
  tempCanvas.height = size;
  const tempCtx = tempCanvas.getContext('2d');

  for (const layer of state.layers) {
    if (!layer.visible) continue;

    let imgData;
    if (layer.isAdjustment) {
      imgData = ctx.getImageData(0, 0, size, size);
    } else {
      imgData = new ImageData(size, size);
      imgData.data.fill(128);
      for (let i = 3; i < imgData.data.length; i += 4) imgData.data[i] = 255;
    }

    for (const filter of layer.filters) {
      imgData = runFilter(imgData, filter);
    }

    tempCtx.putImageData(imgData, 0, 0);

    ctx.globalCompositeOperation = layer.isAdjustment ? 'source-over' : layer.blend;
    ctx.globalAlpha = layer.opacity;
    ctx.drawImage(tempCanvas, 0, 0);
  }

  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1.0;

  document.getElementById('tilePreview').style.backgroundImage = `url(${mainCanvas.toDataURL()})`;
}
// UI構築
function renderUI() {
  const container = document.getElementById('layersContainer');
  container.innerHTML = '';

  state.layers.forEach((layer, lIdx) => {
    const card = document.createElement('div');
    card.className = `layer-card ${layer.isAdjustment ? 'adjustment' : ''}`;

    // 1. レイヤヘッダ
    const header = document.createElement('div');
    header.className = 'layer-header';
    header.innerHTML = `
      <div class="layer-title-wrap">
        <input type="checkbox" ${layer.visible ? 'checked' : ''} title="表示切替">
        <input type="text" class="layer-name-input" value="${layer.name}">
      </div>
      <div class="layer-actions">
        <button class="icon-btn" data-act="dup" title="複製">複製</button>
        <button class="icon-btn" data-act="up" ${lIdx === 0 ? 'disabled' : ''}>↑</button>
        <button class="icon-btn" data-act="down" ${lIdx === state.layers.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="danger" data-act="del">削除</button>
      </div>
    `;

    header.querySelector('input[type="checkbox"]').addEventListener('change', e => {
      layer.visible = e.target.checked;
      renderCanvas();
    });
    header.querySelector('.layer-name-input').addEventListener('input', e => {
      layer.name = e.target.value;
    });
    header.querySelector('[data-act="dup"]').addEventListener('click', () => {
      const copy = JSON.parse(JSON.stringify(layer));
      copy.id = createId();
      copy.name += ' (コピー)';
      copy.filters.forEach(f => f.id = createId());
      state.layers.splice(lIdx + 1, 0, copy);
      renderUI();
      renderCanvas();
    });
    header.querySelector('[data-act="up"]').addEventListener('click', () => {
      [state.layers[lIdx - 1], state.layers[lIdx]] = [state.layers[lIdx], state.layers[lIdx - 1]];
      renderUI();
      renderCanvas();
    });
    header.querySelector('[data-act="down"]').addEventListener('click', () => {
      [state.layers[lIdx + 1], state.layers[lIdx]] = [state.layers[lIdx], state.layers[lIdx + 1]];
      renderUI();
      renderCanvas();
    });
    header.querySelector('[data-act="del"]').addEventListener('click', () => {
      state.layers.splice(lIdx, 1);
      renderUI();
      renderCanvas();
    });
    card.appendChild(header);

    // 2. レイヤ合成・不透明度設定
    const meta = document.createElement('div');
    meta.className = 'layer-meta';
    if (layer.isAdjustment) {
      meta.innerHTML = `<span>種別: <b>調整レイヤ（下層の結合結果に適用）</b></span>`;
    } else {
      const optionsHtml = BLEND_MODES.map(m =>
        `<option value="${m.value}" ${layer.blend === m.value ? 'selected' : ''}>${m.label}</option>`
      ).join('');
      meta.innerHTML = `
        <label>合成: <select class="blend-select">${optionsHtml}</select></label>
        <label>不透明度: <input type="range" class="opacity-range" min="0" max="1" step="0.05" value="${layer.opacity}"></label>
      `;
      meta.querySelector('.blend-select').addEventListener('change', e => {
        layer.blend = e.target.value;
        renderCanvas();
      });
      meta.querySelector('.opacity-range').addEventListener('input', e => {
        layer.opacity = parseFloat(e.target.value);
        renderCanvas();
      });
    }
    card.appendChild(meta);

    // 3. フィルタスタック一覧
    const filterList = document.createElement('div');
    filterList.className = 'filter-list';

    layer.filters.forEach((filter, fIdx) => {
      const def = FILTER_DEFS[filter.type];
      const fItem = document.createElement('div');
      fItem.className = 'filter-item';

      const fHeader = document.createElement('div');
      fHeader.className = 'filter-header';
      fHeader.innerHTML = `
        <span>${fIdx + 1}. ${def.name}</span>
        <div class="layer-actions">
          <button class="icon-btn" data-f-act="up" ${fIdx === 0 ? 'disabled' : ''}>↑</button>
          <button class="icon-btn" data-f-act="down" ${fIdx === layer.filters.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="danger" data-f-act="del">×</button>
        </div>
      `;

      fHeader.querySelector('[data-f-act="up"]').addEventListener('click', () => {
        [layer.filters[fIdx - 1], layer.filters[fIdx]] = [layer.filters[fIdx], layer.filters[fIdx - 1]];
        renderUI();
        renderCanvas();
      });
      fHeader.querySelector('[data-f-act="down"]').addEventListener('click', () => {
        [layer.filters[fIdx + 1], layer.filters[fIdx]] = [layer.filters[fIdx], layer.filters[fIdx + 1]];
        renderUI();
        renderCanvas();
      });
      fHeader.querySelector('[data-f-act="del"]').addEventListener('click', () => {
        layer.filters.splice(fIdx, 1);
        renderUI();
        renderCanvas();
      });
      fItem.appendChild(fHeader);

      // パラメータコントロール
      if (def.params.length > 0) {
        const paramsBox = document.createElement('div');
        paramsBox.className = 'filter-params';

        def.params.forEach(pDef => {
          const row = document.createElement('div');
          row.className = 'param-row';
          const val = filter.params[pDef.key];

          if (pDef.type === 'checkbox') {
            row.innerHTML = `<span>${pDef.label}</span><input type="checkbox" ${val ? 'checked' : ''}>`;
            row.querySelector('input').addEventListener('change', e => {
              filter.params[pDef.key] = e.target.checked;
              renderCanvas();
            });
          } else {
            row.innerHTML = `
              <span>${pDef.label}</span>
              <input type="${pDef.type}" value="${val}"
                ${pDef.min !== undefined ? `min="${pDef.min}"` : ''}
                ${pDef.max !== undefined ? `max="${pDef.max}"` : ''}
                ${pDef.step !== undefined ? `step="${pDef.step}"` : ''}>
            `;
            row.querySelector('input').addEventListener('input', e => {
              filter.params[pDef.key] = pDef.type === 'color' ? e.target.value : parseFloat(e.target.value);
              renderCanvas();
            });
          }
          paramsBox.appendChild(row);
        });
        fItem.appendChild(paramsBox);
      }

      filterList.appendChild(fItem);
    });
    card.appendChild(filterList);

    // 4. フィルタ追加バー
    const addBar = document.createElement('div');
    addBar.className = 'add-filter-bar';
    const filterOptions = Object.entries(FILTER_DEFS)
      .map(([k, v]) => `<option value="${k}">${v.name}</option>`)
      .join('');
    addBar.innerHTML = `
      <select class="new-filter-select">${filterOptions}</select>
      <button class="add-filter-btn">＋ フィルタ追加</button>
    `;
    addBar.querySelector('.add-filter-btn').addEventListener('click', () => {
      const type = addBar.querySelector('.new-filter-select').value;
      const defaults = JSON.parse(JSON.stringify(FILTER_DEFS[type].defaults));
      layer.filters.push({ id: createId(), type, params: defaults });
      renderUI();
      renderCanvas();
    });
    card.appendChild(addBar);

    container.appendChild(card);
  });
}

// グローバルイベント登録
document.getElementById('canvasSize').addEventListener('change', renderCanvas);

document.getElementById('addLayerBtn').addEventListener('click', () => {
  state.layers.push({
    id: createId(),
    name: `新規レイヤ ${state.layers.length + 1}`,
    blend: 'overlay',
    opacity: 1.0,
    visible: true,
    isAdjustment: false,
    filters: [
      { id: createId(), type: 'clouds', params: { ...FILTER_DEFS.clouds.defaults, seed: Math.floor(Math.random() * 10000) } }
    ]
  });
  renderUI();
  renderCanvas();
});

document.getElementById('addAdjLayerBtn').addEventListener('click', () => {
  state.layers.push({
    id: createId(),
    name: `調整レイヤ ${state.layers.length + 1}`,
    blend: 'source-over',
    opacity: 1.0,
    visible: true,
    isAdjustment: true,
    filters: [
      { id: createId(), type: 'emboss', params: { ...FILTER_DEFS.emboss.defaults } }
    ]
  });
  renderUI();
  renderCanvas();
});

document.getElementById('presetRockBtn').addEventListener('click', loadRockPreset);
document.getElementById('presetWoodBtn').addEventListener('click', loadWoodPreset);
document.getElementById('presetWaterBtn').addEventListener('click', loadWaterPreset);

document.getElementById('downloadBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'seamless-texture.png';
  link.href = document.getElementById('mainCanvas').toDataURL('image/png');
  link.click();
});

// 初期起動（岩肌レシピをロード）
loadRockPreset();
