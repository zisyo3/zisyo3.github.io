import { FILTERS } from './filters.js';

export const BLEND_MODES = [
  { value: 'source-over', label: '通常' },
  { value: 'multiply', label: '乗算' },
  { value: 'color-burn', label: '焼き込み' },
  { value: 'screen', label: 'スクリーン' },
  { value: 'color-dodge', label: '覆い焼き' },
  { value: 'overlay', label: 'オーバーレイ' },
  { value: 'soft-light', label: 'ソフトライト' },
  { value: 'hard-light', label: 'ハードライト' },
  { value: 'difference', label: '差の絶対値' },
  { value: 'darken', label: '比較(暗)' },
  { value: 'lighten', label: '比較(明)' },
  { value: 'color', label: 'カラー' }
];


export const state = {
  layers: []
};

export function createId() {
  return Math.random().toString(36).substring(2, 11);
}

// レイヤ配列にIDを付与してセット
export function setLayers(rawLayers) {
  state.layers = JSON.parse(JSON.stringify(rawLayers)).map(layer => ({
    ...layer,
    id: createId(),
    filters: layer.filters.map(f => ({ ...f, id: createId() }))
  }));
}

// Canvasレンダリング処理
export function renderCanvas() {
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
      const def = FILTERS[filter.type];
      if (def && typeof def.apply === 'function') {
        imgData = def.apply(imgData, filter.params);
      }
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

// UI自動構築処理
export function renderUI() {
  const container = document.getElementById('layersContainer');
  container.innerHTML = '';

  state.layers.forEach((layer, lIdx) => {
    const card = document.createElement('div');
    card.className = `layer-card ${layer.isAdjustment ? 'adjustment' : ''}`;

    // ヘッダ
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

    // 合成・不透明度設定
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

    // フィルタスタック一覧
    const filterList = document.createElement('div');
    filterList.className = 'filter-list';

    layer.filters.forEach((filter, fIdx) => {
      const def = FILTERS[filter.type];
      if (!def) return;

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

    // フィルタ追加バー
    const addBar = document.createElement('div');
    addBar.className = 'add-filter-bar';
    const filterOptions = Object.entries(FILTERS)
      .map(([k, v]) => `<option value="${k}">${v.name}</option>`)
      .join('');
    addBar.innerHTML = `
      <select class="new-filter-select">${filterOptions}</select>
      <button class="add-filter-btn">＋ フィルタ追加</button>
    `;
    addBar.querySelector('.add-filter-btn').addEventListener('click', () => {
      const type = addBar.querySelector('.new-filter-select').value;
      const defaults = JSON.parse(JSON.stringify(FILTERS[type].defaults));
      layer.filters.push({ id: createId(), type, params: defaults });
      renderUI();
      renderCanvas();
    });
    card.appendChild(addBar);

    container.appendChild(card);
  });
}
