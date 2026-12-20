import { PSD_ICON_LAYERS } from '../../data/brandData';

export type SceneId = 'mark' | 'modular' | 'signal' | 'brackets';

export interface SceneSpec {
  id: SceneId;
  index: string;
  label: string;
  titleLines: [string, string];
  description: string;
  spriteNote: string;
}

export const PIXEL_SCENES: SceneSpec[] = [
  {
    id: 'mark',
    index: '01',
    label: 'IDENTITY',
    titleLines: ['Structured Workflow,', 'Shared Ventures.'],
    description:
      'Exact mathematical rasterization of the 4-polygon mark from nebtra-logo.psd with 180° rotational symmetry and Signal Coral anchor pillars.',
    spriteNote: '4 PSD polygons · 185×180 normalized geometry · #FF4D2A pillars',
  },
  {
    id: 'modular',
    index: '02',
    label: 'ARCHITECTURE',
    titleLines: ['Modular Systems,', 'Built To Ship.'],
    description:
      'Architectural 3×3 interlocking blocks representing deterministic workflow gates, custom web platforms, and a Signal Coral core module.',
    spriteNote: '3×3 modular grid · hollow wireframe corners · Signal Coral core',
  },
  {
    id: 'signal',
    index: '03',
    label: 'AI SYSTEMS',
    titleLines: ['Real Intelligence,', 'Not Decoration.'],
    description:
      'Circular wave-interference lattice with subtle idle phase modulation — designed for AI tooling, LLM pipelines, and live telemetry views.',
    spriteNote: 'Wave-interference aperture · live phase breath · cursor-reactive',
  },
  {
    id: 'brackets',
    index: '04',
    label: 'OWNERSHIP',
    titleLines: ['Clean Code,', 'Yours To Scale.'],
    description:
      'Geometric <> code brackets with a diagonal Signal Coral slash aligned to the 41°/90° slope of the official NEBTRA monogram mark.',
    spriteNote: '41°/90° matched slope · </> brackets + coral slash',
  },
];

export type PixelTone = 'ink' | 'accent' | 'muted' | 'subtle';

export interface LogicalPixel {
  gx: number;
  gy: number;
  tone: PixelTone;
  phase: number;
}

export const GRID_COLS = 49;
export const GRID_ROWS = 41;

function parsePolygon(pointsStr: string): Array<[number, number]> {
  return pointsStr
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(',').map(Number);
      return [x, y] as [number, number];
    });
}

function pointInPolygon(x: number, y: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function gxHash(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function buildMarkScene(): LogicalPixel[] {
  const parsed = PSD_ICON_LAYERS.map((layer) => ({
    role: layer.role,
    poly: parsePolygon(layer.points),
  }));

  const scale = 0.172;
  const offsetX = (GRID_COLS - 185 * scale) / 2;
  const offsetY = (GRID_ROWS - 180 * scale) / 2;

  const pixels: LogicalPixel[] = [];
  for (let gy = 0; gy < GRID_ROWS; gy++) {
    for (let gx = 0; gx < GRID_COLS; gx++) {
      const mx = (gx + 0.5 - offsetX) / scale;
      const my = (gy + 0.5 - offsetY) / scale;
      for (const item of parsed) {
        if (pointInPolygon(mx, my, item.poly)) {
          pixels.push({
            gx,
            gy,
            tone: item.role === 'accent' ? 'accent' : 'ink',
            phase: gx * 0.21 + gy * 0.17,
          });
          break;
        }
      }
    }
  }
  return pixels;
}

function buildModularScene(): LogicalPixel[] {
  const pixels: LogicalPixel[] = [];
  const blockW = 8;
  const blockH = 7;
  const gapX = 2;
  const gapY = 2;
  const totalW = 3 * blockW + 2 * gapX;
  const totalH = 3 * blockH + 2 * gapY;
  const startX = Math.floor((GRID_COLS - totalW) / 2);
  const startY = Math.floor((GRID_ROWS - totalH) / 2);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const bx = startX + col * (blockW + gapX);
      const by = startY + row * (blockH + gapY);

      const isCore = row === 1 && col === 1;
      const isCornerAccent = (row === 0 && col === 2) || (row === 2 && col === 0);
      const isSkippedCorner = (row === 0 && col === 0) || (row === 2 && col === 2);

      for (let ly = 0; ly < blockH; ly++) {
        for (let lx = 0; lx < blockW; lx++) {
          const isEdge = lx === 0 || lx === blockW - 1 || ly === 0 || ly === blockH - 1;
          const isInnerDot = lx >= 2 && lx <= blockW - 3 && ly >= 2 && ly <= blockH - 3;

          if (isCore) {
            if (!(lx === 0 && ly === 0) && !(lx === blockW - 1 && ly === blockH - 1)) {
              pixels.push({
                gx: bx + lx,
                gy: by + ly,
                tone: 'accent',
                phase: (lx + ly) * 0.35,
              });
            }
          } else if (isCornerAccent) {
            if (isEdge || isInnerDot) {
              pixels.push({
                gx: bx + lx,
                gy: by + ly,
                tone: isInnerDot ? 'accent' : 'ink',
                phase: (col * 1.4 + row) * 0.7,
              });
            }
          } else if (isSkippedCorner) {
            if (isEdge && (lx + ly) % 2 === 0) {
              pixels.push({
                gx: bx + lx,
                gy: by + ly,
                tone: 'muted',
                phase: gxHash(bx + lx, by + ly) * 6.28,
              });
            }
          } else {
            const bevel = lx === blockW - 1 && ly === 0;
            if (!bevel && !(row === 1 && lx === 3 && ly === 3)) {
              pixels.push({
                gx: bx + lx,
                gy: by + ly,
                tone: 'ink',
                phase: col * 0.9 + row * 0.6,
              });
            }
          }
        }
      }
    }
  }
  return pixels;
}

function buildSignalScene(): LogicalPixel[] {
  const pixels: LogicalPixel[] = [];
  const cx = (GRID_COLS - 1) / 2;
  const cy = (GRID_ROWS - 1) / 2;

  for (let gy = 5; gy < GRID_ROWS - 5; gy++) {
    for (let gx = 6; gx < GRID_COLS - 6; gx++) {
      const dx = (gx - cx) * 0.88;
      const dy = gy - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > 15.2) continue;

      const wave =
        Math.sin(dist * 0.88) * 0.55 +
        Math.cos((gx - cx) * 0.42 + (gy - cy) * 0.31) * 0.45;

      if (dist <= 3.1) {
        pixels.push({ gx, gy, tone: 'accent', phase: dist * 0.7 });
      } else if (wave > 0.36) {
        pixels.push({
          gx,
          gy,
          tone: dist > 9.5 && wave > 0.62 ? 'accent' : 'ink',
          phase: dist * 0.4 + Math.atan2(dy, dx),
        });
      } else if (Math.abs(dist - 14.5) < 0.75 && (gx + gy) % 2 === 0) {
        pixels.push({ gx, gy, tone: 'muted', phase: Math.atan2(dy, dx) * 2 });
      } else if (Math.abs(dy) < 0.8 && gx % 3 === 0) {
        pixels.push({ gx, gy, tone: 'subtle', phase: gx * 0.3 });
      }
    }
  }
  return pixels;
}

function buildBracketsScene(): LogicalPixel[] {
  const pixels: LogicalPixel[] = [];
  const cy = (GRID_ROWS - 1) / 2;
  const cx = (GRID_COLS - 1) / 2;

  for (let gy = 4; gy < GRID_ROWS - 4; gy++) {
    for (let gx = 4; gx < GRID_COLS - 4; gx++) {
      const dLeftTop = distToSegment(gx, gy, 15, cy - 11, 6, cy);
      const dLeftBot = distToSegment(gx, gy, 6, cy, 15, cy + 11);
      const inLeft = Math.min(dLeftTop, dLeftBot) < 2.25;

      const dRightTop = distToSegment(gx, gy, GRID_COLS - 16, cy - 11, GRID_COLS - 7, cy);
      const dRightBot = distToSegment(gx, gy, GRID_COLS - 7, cy, GRID_COLS - 16, cy + 11);
      const inRight = Math.min(dRightTop, dRightBot) < 2.25;

      const dSlash = distToSegment(gx, gy, cx + 5.2, cy - 13.5, cx - 5.2, cy + 13.5);
      const inSlash = dSlash < 2.15;

      if (inSlash) {
        pixels.push({ gx, gy, tone: 'accent', phase: gy * 0.28 });
      } else if (inLeft || inRight) {
        pixels.push({ gx, gy, tone: 'ink', phase: gx * 0.16 + Math.abs(gy - cy) * 0.15 });
      }
    }
  }
  return pixels;
}

const SCENE_CACHE: Partial<Record<SceneId, LogicalPixel[]>> = {};

export function getScenePixels(id: SceneId): LogicalPixel[] {
  if (!SCENE_CACHE[id]) {
    switch (id) {
      case 'mark':
        SCENE_CACHE[id] = buildMarkScene();
        break;
      case 'modular':
        SCENE_CACHE[id] = buildModularScene();
        break;
      case 'signal':
        SCENE_CACHE[id] = buildSignalScene();
        break;
      case 'brackets':
        SCENE_CACHE[id] = buildBracketsScene();
        break;
    }
  }
  return SCENE_CACHE[id]!;
}
