import { FILTERS } from './filters.js';
import { PRESETS } from './presets.js';
import { state, createId, setLayers, renderUI, renderCanvas } from './engine.js';

// プリセットドロップダウンを初期化
const presetSelect = document.getElementById('presetSelect');
Object.entries(PRESETS).forEach(([key, preset]) => {
  const opt = document.createElement('option');
  opt.value = key;
  opt.textContent = preset.label;
  presetSelect.appendChild(opt);
});

presetSelect.addEventListener('change', e => {
  const preset = PRESETS[e.target.value];
  if (preset) {
    setLayers(preset.layers);
    renderUI();
    renderCanvas();
  }
});

// サイズ変更
document.getElementById('canvasSize').addEventListener('change', renderCanvas);

// 通常レイヤ追加
document.getElementById('addLayerBtn').addEventListener('click', () => {
  state.layers.push({
    id: createId(),
    name: `新規レイヤ ${state.layers.length + 1}`,
    blend: 'overlay',
    opacity: 1.0,
    visible: true,
    isAdjustment: false,
    filters: [
      { id: createId(), type: 'clouds', params: { ...FILTERS.clouds.defaults, seed: Math.floor(Math.random() * 10000) } }
    ]
  });
  renderUI();
  renderCanvas();
});

// 調整レイヤ追加
document.getElementById('addAdjLayerBtn').addEventListener('click', () => {
  state.layers.push({
    id: createId(),
    name: `調整レイヤ ${state.layers.length + 1}`,
    blend: 'source-over',
    opacity: 1.0,
    visible: true,
    isAdjustment: true,
    filters: [
      { id: createId(), type: 'emboss', params: { ...FILTERS.emboss.defaults } }
    ]
  });
  renderUI();
  renderCanvas();
});

// レシピJSON保存
document.getElementById('exportJsonBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state.layers, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.download = 'texture-recipe.json';
  link.href = URL.createObjectURL(blob);
  link.click();
});

// レシピJSON読込
const importInput = document.getElementById('importJsonInput');
document.getElementById('importJsonBtn').addEventListener('click', () => importInput.click());
importInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const parsed = JSON.parse(ev.target.result);
      if (Array.isArray(parsed)) {
        setLayers(parsed);
        renderUI();
        renderCanvas();
      }
    } catch {
      alert('JSONファイルの読み込みに失敗しました。');
    }
  };
  reader.readAsText(file);
  importInput.value = '';
});

// PNG保存
document.getElementById('downloadBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'seamless-texture.png';
  link.href = document.getElementById('mainCanvas').toDataURL('image/png');
  link.click();
});

// 初期起動（岩肌レシピ）
setLayers(PRESETS.rock.layers);
renderUI();
renderCanvas();
