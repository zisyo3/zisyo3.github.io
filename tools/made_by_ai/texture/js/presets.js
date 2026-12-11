export const PRESETS = {
  gravel: {
    label: 'プリセット：砂利（AzPainter方式）',
    layers: [
      {
        name: '砂利ベース（白→ノイズ→メディアン→油絵×2→メディアン→エンボス）',
        blend: 'source-over',
        opacity: 1.0,
        visible: true,
        isAdjustment: false,
        filters: [
          { type: 'solidColor', params: { color: '#ffffff' } },
          { type: 'noise', params: { seed: 777, amount: 1.0, monochrome: true } },
          { type: 'median', params: { radius: 1 } },
          { type: 'oilPaint', params: { radius: 3, levels: 20 } },
          { type: 'oilPaint', params: { radius: 2, levels: 20 } },
          { type: 'median', params: { radius: 1 } },
          { type: 'emboss', params: { strength: 6.0, angle: 135, invert: true } }
        ]
      },
      {
        name: '着色レイヤ（オーバーレイ / 焼き込み）',
        blend: 'overlay',
        opacity: 1.0,
        visible: true,
        isAdjustment: false,
        filters: [
          { type: 'solidColor', params: { color: '#9c8c7c' } }
        ]
      }
    ]
  },

  rock: {
    label: 'プリセット：岩肌風（AzPainter方式）',
    layers: [
      {
        name: 'ベース雲模様',
        blend: 'source-over',
        opacity: 1.0,
        visible: true,
        isAdjustment: false,
        filters: [
          { type: 'clouds', params: { seed: 1234, octaves: 6, contrast: 1.4, fg: '#000000', bg: '#ffffff' } }
        ]
      },
      {
        name: '複製加工（ブラー＆反転）',
        blend: 'overlay',
        opacity: 1.0,
        visible: true,
        isAdjustment: false,
        filters: [
          { type: 'clouds', params: { seed: 1234, octaves: 6, contrast: 1.4, fg: '#000000', bg: '#ffffff' } },
          { type: 'motionBlur', params: { distance: 10, angle: 45 } },
          { type: 'invert', params: {} }
        ]
      },
      {
        name: '着色用雲模様',
        blend: 'multiply',
        opacity: 1.0,
        visible: true,
        isAdjustment: false,
        filters: [
          { type: 'clouds', params: { seed: 9876, octaves: 6, contrast: 1.3, fg: '#6e655f', bg: '#c2b8b0' } }
        ]
      },
      {
        name: '仕上げ（結合後フィルタ）',
        blend: 'source-over',
        opacity: 1.0,
        visible: true,
        isAdjustment: true,
        filters: [
          { type: 'emboss', params: { strength: 1.6, angle: 135, invert: false } },
          { type: 'sharpen', params: { strength: 0.8 } }
        ]
      }
    ]
  },

  wood: {
    label: 'プリセット：木目風',
    layers: [
      {
        name: '木目ベース',
        blend: 'source-over',
        opacity: 1.0,
        visible: true,
        isAdjustment: false,
        filters: [
          { type: 'clouds', params: { seed: 420, octaves: 4, contrast: 1.8, fg: '#5c3a21', bg: '#b88655' } },
          { type: 'posterize', params: { levels: 10 } },
          { type: 'motionBlur', params: { distance: 25, angle: 90 } }
        ]
      },
      {
        name: '導管ノイズ',
        blend: 'overlay',
        opacity: 0.4,
        visible: true,
        isAdjustment: false,
        filters: [
          { type: 'noise', params: { seed: 111, amount: 0.8, monochrome: true } },
          { type: 'motionBlur', params: { distance: 15, angle: 90 } }
        ]
      },
      {
        name: '質感仕上げ',
        blend: 'source-over',
        opacity: 1.0,
        visible: true,
        isAdjustment: true,
        filters: [
          { type: 'emboss', params: { strength: 0.8, angle: 0, invert: false } },
          { type: 'sharpen', params: { strength: 0.6 } }
        ]
      }
    ]
  },

  stoneTile: {
    label: 'プリセット：石畳・細胞模様風',
    layers: [
      {
        name: '細胞ベース',
        blend: 'source-over',
        opacity: 1.0,
        visible: true,
        isAdjustment: false,
        filters: [
          { type: 'cellular', params: { seed: 77, points: 18, invert: true, fg: '#3f3f46', bg: '#d4d4d8' } },
          { type: 'posterize', params: { levels: 8 } }
        ]
      },
      {
        name: '表面のザラつき',
        blend: 'overlay',
        opacity: 0.6,
        visible: true,
        isAdjustment: false,
        filters: [
          { type: 'clouds', params: { seed: 303, octaves: 7, contrast: 1.5, fg: '#27272a', bg: '#f4f4f5' } }
        ]
      },
      {
        name: '立体感仕上げ',
        blend: 'source-over',
        opacity: 1.0,
        visible: true,
        isAdjustment: true,
        filters: [
          { type: 'emboss', params: { strength: 1.8, angle: 120, invert: false } },
          { type: 'sharpen', params: { strength: 0.7 } }
        ]
      }
    ]
  }
};
