import { shopThemeOf, type ShopThemeId, type ShopThemePalette } from '../../config';
import { COUNTER_HEIGHT, SHOP_GRID, counterSize, shopEntrance, tableSize, type shopGrid } from '../../engine/tablePlacement';
import type { Shop40Counter, TablePlacement } from '../../state/gameState';

type Grid = ReturnType<typeof shopGrid>;
type Point2 = [number, number];
type Vertex = [number, number, number?];
type Fill = string | CanvasGradient;
type Material = readonly [Fill, Fill, Fill];
type ColorSet = { top: string; shade: string; fabric: string; runner: string };
export type DrawTable = TablePlacement & { id: string; model: string };
type TableDrawing = TablePlacement & { model: string };
export type FloorPreview = TablePlacement & {
  kind: 'table' | 'counter' | 'equipment';
  model?: string;
  width: number;
  depth: number;
  valid: boolean;
  z?: number;
  compact?: boolean;
};
interface Options {
  preview: FloorPreview | null;
  counters: readonly Shop40Counter[];
  moving?: string;
  selected: FloorPreview | null;
  themeId?: ShopThemeId;
}
export interface WindowSpan {
  readonly start: number;
  readonly end: number;
}
const WALL_TOP = 2.05;
const WALL_THICKNESS = .13;
const elevation = .57;
const height = .86;
const timber: Material = ['#ce9458', '#ac663b', '#885035'];
const legWood: Material = ['#b17a49', '#8f5638', '#68432e'];

/** Balanced back-wall window spans for all 4 shop widths (12 / 24 m² = 6 m, 48 m² = 8 m, 80 m² = 10 m). */
export function windowSpans(columns: number): readonly WindowSpan[] {
  if (columns >= 9.6) {
    return [
      { start: 1.85, end: 4.05 },
      { start: 5.95, end: 8.15 },
    ];
  }
  if (columns >= 7.6) {
    return [{ start: 3.26, end: 5.63 }];
  }
  const margin = Math.max(0.45, columns * 0.12);
  const start = Math.min(2.55, Math.max(margin, columns * 0.42));
  const end = Math.min(columns - 0.95, start + 2.10);
  return end > start + 0.8 ? [{ start, end }] : [{ start: margin, end: Math.max(margin + 0.8, columns - margin) }];
}

function viewTransform() {
  const radians = Math.PI * 35 / 180;
  const c = Math.cos(radians);
  const s = Math.sin(radians);
  return {
    project(x: number, y: number, z = 0): Point2 {
      return [x * c - y * s, (x * s + y * c) * elevation - z * height];
    },
    inverse(u: number, v: number) {
      return { x: u * c + v / elevation * s, y: -u * s + v / elevation * c };
    },
    depth(x: number, y: number) {
      return x * s + y * c;
    },
  };
}

export const projection = viewTransform();
type Projection = typeof projection;

export function sceneBounds(grid: Grid) {
  const view = projection;
  const { width: columns, depth: rows } = grid;
  const corners = [];
  for (const x of [-.48, columns + .46]) {
    for (const y of [-.19, rows + .27]) {
      for (const z of [-.22, 0]) corners.push(view.project(x, y, z));
    }
  }
  for (const [x, y, z] of [[-WALL_THICKNESS, -WALL_THICKNESS, WALL_TOP], [columns, 0, WALL_TOP], [0, rows, WALL_TOP]]) {
    corners.push(view.project(x, y, z));
  }
  return {
    left: Math.min(...corners.map(([x]) => x)),
    right: Math.max(...corners.map(([x]) => x)),
    top: Math.min(...corners.map(([, y]) => y)),
    bottom: Math.max(...corners.map(([, y]) => y)),
  };
}

function drawing(ctx: CanvasRenderingContext2D, view: Pick<Projection, 'project' | 'depth'>) {
  const { project } = view;
  function path(points: Point2[]) {
    ctx.beginPath();
    for (const [index, [x, y]] of points.entries()) {
      if (index) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
  function poly(vertices: Vertex[], fill: Fill | null, stroke?: string | null, width = .017) {
    path(vertices.map(([x, y, z]) => project(x, y, z)));
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function line(vertices: Vertex[], stroke: string, width = .014) {
    ctx.beginPath();
    for (const [index, vertex] of vertices.entries()) {
      const pair = project(...vertex);
      if (index) ctx.lineTo(...pair);
      else ctx.moveTo(...pair);
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function flat(x: number, y: number, z: number, w: number, d: number, fill: Fill | null, stroke?: string, width?: number) {
    poly([[x, y, z], [x+w, y, z], [x+w, y+d, z], [x, y+d, z]], fill, stroke, width);
  }
  function box(x: number, y: number, z: number, w: number, d: number, h: number, colors: Material, outline = '#38292147') {
    const r = x + w;
    const f = y + d;
    const t = z + h;
    const faceX = view.depth(r,y) > view.depth(x,y) ? r : x;
    const faceY = view.depth(x,f) > view.depth(x,y) ? f : y;
    poly([[faceX,y,z],[faceX,f,z],[faceX,f,t],[faceX,y,t]], colors[2], outline);
    poly([[x,faceY,z],[r,faceY,z],[r,faceY,t],[x,faceY,t]], colors[1], outline);
    flat(x, y, t, w, d, colors[0], outline);
  }
  function ellipse(x: number, y: number, z: number, rw: number, rh: number, color: string, outline?: string) {
    ctx.beginPath();
    ctx.ellipse(...project(x, y, z), rw, rh, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    if (outline) {
      ctx.lineWidth = .017;
      ctx.strokeStyle = outline;
      ctx.stroke();
    }
  }
  function light(a: Vertex, b: Vertex, start: string, end: string) {
    const gradient = ctx.createLinearGradient(...project(...a), ...project(...b));
    gradient.addColorStop(0, start);
    gradient.addColorStop(1, end);
    return gradient;
  }
  function shadow(x: number, y: number, radiusX: number, radiusY: number, strength: number) {
    ctx.save();
    ctx.translate(...project(x, y));
    ctx.scale(radiusX, radiusY);
    const fade = ctx.createRadialGradient(0, 0, .12, 0, 0, 1);
    fade.addColorStop(0, 'rgba(37, 25, 19, ' + strength + ')');
    fade.addColorStop(1, 'rgba(37, 25, 19, 0)');
    ctx.fillStyle = fade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  return { ctx, project, depth: view.depth, poly, line, flat, box, ellipse, light, shadow };
}

type Drawing = ReturnType<typeof drawing>;

function wallArt(d: Drawing, grid: Grid, palette: ShopThemePalette, windows: readonly WindowSpan[]) {
  const { width: columns, depth: rows } = grid;
  const { poly, box, light } = d;
  const right = (x: number, end: number, base: number, top: number, color: Fill, edge?: string | null, y = .007) =>
    poly([[x, y, base], [end, y, base], [end, y, top], [x, y, top]], color, edge);
  const left = (y: number, end: number, base: number, top: number, color: Fill, edge?: string | null, x = .007) =>
    poly([[x, y, base], [x, end, base], [x, end, top], [x, y, top]], color, edge);

  const warmWall = light([0, 0, WALL_TOP], [columns, 0, .6], palette.wallBackLightStart, palette.wallBackLightEnd);
  box(-WALL_THICKNESS, -WALL_THICKNESS, 0, columns + WALL_THICKNESS, WALL_THICKNESS, WALL_TOP,
    [palette.wallBackTop, warmWall, palette.wallBackSide]);
  box(-WALL_THICKNESS, 0, 0, WALL_THICKNESS, rows, WALL_TOP,
    [palette.wallLeftTop, palette.wallLeftFront, palette.wallLeftSide]);
  right(0, columns, 0, .57, palette.wainscotRight);
  left(0, rows, 0, .57, palette.wainscotLeft);
  for (let x = .35; x < columns; x += .37) right(x, x + .018, .05, .55, palette.wainscotGrooveRight);
  for (let y = .35; y < rows; y += .37) left(y, y + .018, .05, .55, palette.wainscotGrooveLeft);
  box(0, -.02, .55, columns, .07, .085, palette.chairRailRight);
  box(-.02, 0, .55, .07, rows, .085, palette.chairRailLeft);
  right(0, columns, 0, .09, palette.baseboardRight, null, .012);
  left(0, rows, 0, .09, palette.baseboardLeft, null, .012);

  // Back-wall windows scaled cleanly to shop width (1 window on 12/24/48 m², 2 windows on 80 m²).
  for (const span of windows) {
    const innerStart = span.start + .08;
    const innerEnd = span.end - .08;
    const mid = (innerStart + innerEnd) / 2;
    right(span.start, span.end, .87, 1.81, palette.windowFrame, palette.windowFrameEdge);
    right(innerStart, innerEnd, .94, 1.73,
      light([innerStart, 0, 1.73], [innerEnd, 0, .94], palette.windowGlassStart, palette.windowGlassEnd), null, .009);
    right(innerStart, innerEnd, .94, 1.13, palette.windowViewBand, null, .01);
    right(mid - .035, mid + .035, .94, 1.74, palette.windowMullion, palette.windowMullionEdge, .012);
    right(innerStart, innerEnd + .01, 1.30, 1.35, palette.windowMullion, palette.windowMullionEdge, .012);
    box(span.start - .04, -.02, .85, (span.end - span.start) + .08, .15, .09, palette.windowSill);
  }
}

function drawCounter(d: Drawing, counter: Omit<Shop40Counter, 'id'>, palette: ShopThemePalette) {
  const { x, y, quarterTurn } = counter;
  const { width, depth } = counterSize(quarterTurn, counter.compact);
  d.box(x+.055,y+.055,0,width-.11,depth-.11,COUNTER_HEIGHT-.12,
    quarterTurn
      ? [palette.counterBodyTop, palette.counterBodySide, palette.counterBodyFront]
      : [palette.counterBodyTop, palette.counterBodyFront, palette.counterBodySide]);
  d.box(x+.025,y+.025,COUNTER_HEIGHT-.12,width-.05,depth-.05,.12, palette.counterWorktop);
  for (let offset = .16; offset < Math.max(width, depth) - .10; offset += .18) {
    if (quarterTurn) d.line([[x+width-.052,y+offset,.12],[x+width-.052,y+offset,.72]], palette.counterGroove, .016);
    else d.line([[x+offset,y+depth-.052,.12],[x+offset,y+depth-.052,.72]], palette.counterGroove, .016);
  }
}

function drawFootprint(d: Drawing, item: FloorPreview, grid: Grid) {
  const { width: columns, depth: rows } = grid;
  const { x, y, width, depth } = item;
  const z = item.z ?? .023;
  const color = item.valid ? '#91c778ad' : '#de775f82';
  const edge = item.valid ? '#315f3e' : '#a23b32';
  const left = Math.max(0, x);
  const top = Math.max(0, y);
  const right = Math.min(columns, x + width);
  const front = Math.min(rows, y + depth);
  if (right <= left || front <= top) return;
  d.flat(left, top, z, right-left, front-top, color, edge, .040);
  for (let col = x + SHOP_GRID; col < right; col += SHOP_GRID) {
    if (col > left) d.line([[col,top,z],[col,front,z]], edge+'72', .014);
  }
  for (let row = y + SHOP_GRID; row < front; row += SHOP_GRID) {
    if (row > top) d.line([[left,row,z],[right,row,z]], edge+'72', .014);
  }
  if (!item.z) {
    d.line([[left,top,z],[right,top,z],[right,front,z],[left,front,z],[left,top,z]], item.valid ? '#527c4a' : edge, .084);
  }
}

type Facing = 'north' | 'south' | 'west' | 'east';
const CHAIR_WIDTH = .34;

function chair(d: Drawing, x: number, y: number, backsTo: Facing, fabric: string) {
  const { box } = d;
  const w = CHAIR_WIDTH;
  for (const dx of [.024,.254]) {
    for (const dy of [.024,.254]) box(x+dx, y+dy, 0, .061, .061, .33, legWood);
  }
  const colors: Material = [fabric, '#78976e', '#567c5e'];
  box(x, y, .29, w, w, .085, colors);
  const xSide = backsTo === 'west' || backsTo === 'east';
  const offset = backsTo === 'south' || backsTo === 'east' ? .284 : 0;
  const bx = xSide ? x+offset : x;
  const by = xSide ? y : y+offset;
  for (const n of [.035,.25]) {
    box(bx+(xSide ? 0 : n), by+(xSide ? n : 0), .355, .057, .057, .25, legWood);
  }
  box(bx, by, .54, xSide ? .052 : w, xSide ? w : .052, .18, colors);
}

const finishes: ColorSet[] = [
  { top: '#e9b67a', shade: '#c8834e', fabric: '#bccd97', runner: '#a44f45' },
  { top: '#d4b19a', shade: '#ac7a67', fabric: '#c8ae8b', runner: '#795c65' },
  { top: '#d2c39f', shade: '#9d8965', fabric: '#a9bdbe', runner: '#57776f' },
  { top: '#eee1bd', shade: '#bdad8e', fabric: '#d0b581', runner: '#906b47' },
  { top: '#ae8267', shade: '#87583d', fabric: '#b4c4a2', runner: '#755b59' },
];

function furniture(d: Drawing, set: TableDrawing, view: Projection) {
  const index = Number(set.model.match(/\d+$/)?.[0] ?? 0);
  const finish = finishes[index % finishes.length];
  const { width, depth } = tableSize();
  const centerX = width / 2;
  const centerY = depth / 2;
  const sideSeatRows = [centerY - .40, centerY + .40];
  const chairEdge = .024 + CHAIR_WIDTH / 2;
  const inset = .38;
  const topWidth = width - 2 * inset;
  const topDepth = depth - 2 * inset;
  const toWorld = (x: number, y: number): Point2 => set.quarterTurn
    ? [set.x + depth - y, set.y + x] : [set.x + x, set.y + y];
  const local = drawing(d.ctx, {
    project: (x, y, z) => view.project(...toWorld(x,y), z),
    depth: (x, y) => view.depth(...toWorld(x,y)),
  });
  const { box, flat, ellipse, light } = local;
  const seats = [
    { x: centerX, y: chairEdge, side: 'north' },
    { x: centerX, y: depth-chairEdge, side: 'south' },
    ...sideSeatRows.flatMap(y => [
      { x: chairEdge, y, side: 'west' as const },
      { x: width-chairEdge, y, side: 'east' as const },
    ]),
  ] satisfies { x: number; y: number; side: Facing }[];
  const placeSettings = [
    [centerX,inset+.14], [centerX,depth-inset-.14],
    ...sideSeatRows.flatMap(y => [[inset+.14,y],[width-inset-.14,y]]),
  ];
  const tabletop = () => {
    const oak = light([inset,inset,.76],[width-inset,depth-inset,.76],finish.top,finish.shade);
    for (const x of [inset+.05,width-inset-.14]) {
      for (const y of [inset+.05,depth-inset-.14]) box(x,y,0,.09,.09,.70,legWood);
    }
    box(inset,inset,.66,topWidth,topDepth,.10,[oak,timber[1],timber[2]],'#6f432e96');
    for (let y = inset+.17; y < depth-inset-.10; y += .17) flat(inset+.022,y,.762,topWidth-.044,.012,'#99613d56');
    flat(centerX-.096,inset+.02,.765,.192,topDepth-.04,finish.runner);
    flat(centerX-.078,inset+.023,.767,.015,topDepth-.046,'#dfa172');
    flat(centerX+.063,inset+.023,.767,.015,topDepth-.046,'#dfa172');
    for (const [x,y] of placeSettings) {
      ellipse(x+.012,y+.012,.77,.095,.053,'#88574168');
      ellipse(x,y,.777,.086,.050,'#fff1d1','#bd9270');
      ellipse(x,y,.783,.058,.031,'#f2d7b1','#d4aa81');
    }
    box(centerX-.036,centerY-.036,.771,.072,.072,.10,['#efe4b0','#6b966f','#567255']);
  };
  const parts = seats.map(({x,y,side}) => ({
    depth: local.depth(x,y),
    draw: () => chair(local,x-CHAIR_WIDTH/2,y-CHAIR_WIDTH/2,side,finish.fabric),
  }));
  parts.push({ depth: local.depth(centerX,centerY), draw: tabletop });
  for (const part of parts.sort((a,b) => a.depth-b.depth)) part.draw();
}

export function paintScene(ctx: CanvasRenderingContext2D, grid: Grid, tables: readonly DrawTable[], options: Options) {
  const palette = shopThemeOf(options.themeId).palette;
  const view = projection;
  const d = drawing(ctx, view);
  const { box, flat, poly, light, shadow } = d;
  const { width: columns, depth: rows } = grid;
  const entrance = shopEntrance(grid);
  const windows = windowSpans(columns);
  const rimDepth = .105;
  const baseOverhang = .10;
  const baseHeight = .20;
  const cutawayWallHeight = .17;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  shadow(columns*.54, rows*.64, columns*.62, rows*.43, .43);
  box(-baseOverhang, -baseOverhang, -baseHeight,
    columns+2*baseOverhang, rows+baseOverhang+rimDepth, baseHeight, palette.trim);
  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.columns; col++) {
      const x = col * SHOP_GRID;
      const y = row * SHOP_GRID;
      const color = (col+row)%2 ? palette.floorTileB : palette.floorTileA;
      flat(x, y, 0, SHOP_GRID, SHOP_GRID, color, palette.floorTileStroke);
      flat(x+.025,y+.028,.003,SHOP_GRID-.055,.009, palette.floorTileHighlight);
      flat(x+.087,y+.28,.003,.087,.008, palette.floorTileSpeck);
    }
  }
  // Cover the tile's outer stroke so the flush sill reads as one continuous surface.
  const tileEdgeOverlap = .012;
  box(entrance.x, rows-tileEdgeOverlap, -baseHeight,
    entrance.width, rimDepth+tileEdgeOverlap, baseHeight, palette.threshold, 'transparent');
  flat(0,0,.005,columns,Math.min(rows, 1.20),
    light([0,0,0],[0,Math.min(rows, 1.20),0], palette.floorWallShadowStart, palette.floorWallShadowEnd));
  const lightDepth = Math.min(rows - .12, 3.2);
  const rayShear = Math.min(0.85, lightDepth * 0.28);
  for (const span of windows) {
    const innerWidth = span.end - span.start - 0.16;
    const step = innerWidth / 3;
    const beamWidth = step * 0.82;
    for (let i = 0; i < 3; i += 1) {
      const x = span.start + 0.08 + i * step;
      const farLeft = Math.min(columns - 0.04, x + rayShear);
      const farRight = Math.min(columns - 0.04, x + beamWidth + rayShear);
      if (farRight <= farLeft + 0.05) continue;
      poly(
        [[x, .11, .006], [x + beamWidth, .11, .006], [farRight, lightDepth, .006], [farLeft, lightDepth, .006]],
        light([x, 0, 0], [x + beamWidth * 0.5 + rayShear, lightDepth, 0], palette.sunlightStart, palette.sunlightEnd),
      );
    }
  }
  wallArt(d, grid, palette, windows);

  const highlighted = options.preview ?? options.selected;
  if (highlighted && !highlighted.z) drawFootprint(d, highlighted, grid);

  const parts = tables.map(set => {
    const { width, depth } = tableSize(set.quarterTurn);
    return {
      depth: view.depth(set.x+width/2,set.y+depth/2),
      draw() {
        ctx.save();
        if (set.id === options.moving) ctx.globalAlpha = .27;
        shadow(set.x+width*.55,set.y+depth*.58,(width+depth)*.29,(width+depth)*.15,.28);
        furniture(d,set,view);
        ctx.restore();
      },
    };
  });
  for (const counter of options.counters) {
    const {width, depth} = counterSize(counter.quarterTurn, counter.compact);
    parts.push({ depth:view.depth(counter.x+width/2,counter.y+depth/2), draw() {
      ctx.save();
      if (options.moving === counter.id) ctx.globalAlpha = .29;
      shadow(counter.x+width*.55,counter.y+depth*.57,(width+depth)*.36,(width+depth)*.13,.24);
      drawCounter(d, counter, palette);
      ctx.restore();
    } });
  }
  if (options.preview?.valid && options.preview.kind !== 'equipment') {
    const item = options.preview;
    parts.push({
      depth: view.depth(item.x+item.width/2,item.y+item.depth/2),
      draw() {
        ctx.save();
        ctx.globalAlpha = .67;
        if (item.kind === 'counter') drawCounter(d, item, palette);
        else if (item.model) furniture(d,{...item, model:item.model},view);
        ctx.restore();
      },
    });
  }
  for (const part of parts.sort((a,b) => a.depth-b.depth)) part.draw();
  if (highlighted?.z) drawFootprint(d, highlighted, grid);
  if (highlighted?.kind === 'counter' && highlighted.valid) {
    // The raised worktop hides most of the floor below it. Repeat the cell
    // outline on the top so the full footprint can still be counted.
    const {x,y,width,depth} = highlighted;
    const z = COUNTER_HEIGHT + .013;
    d.flat(x,y,z,width,depth,'#95cc764f','#45714c',.037);
    for (let i = SHOP_GRID; i < width - .001; i += SHOP_GRID) d.line([[x+i,y,z],[x+i,y+depth,z]],'#49704886',.016);
    for (let i = SHOP_GRID; i < depth - .001; i += SHOP_GRID) d.line([[x,y+i,z],[x+width,y+i,z]],'#49704886',.016);
  }
  // The two cutaway wall ends frame the opening without crossing the sill.
  box(-baseOverhang, rows, -baseHeight, entrance.x+baseOverhang,
    rimDepth, baseHeight+cutawayWallHeight, palette.trim);
  box(columns, 0, -baseHeight, baseOverhang, rows+rimDepth,
    baseHeight+cutawayWallHeight, palette.trim);
}

export function paintIcon(ctx: CanvasRenderingContext2D, model: string, quarterTurn?: boolean, themeId?: ShopThemeId) {
  const palette = shopThemeOf(themeId).palette;
  const view = projection;
  const compact = model === 'counter_compact';
  const counter = compact || model === 'counter';
  const { width, depth } = counter ? counterSize(quarterTurn, compact) : tableSize(quarterTurn);
  const [x,y] = view.project(width/2,depth/2,.37);
  const scale = counter ? 43 : 35;
  ctx.setTransform(scale,0,0,scale,48-x*scale,47-y*scale);
  ctx.lineJoin = 'round';
  const d = drawing(ctx,view);
  if (counter) drawCounter(d,{x:0,y:0,quarterTurn,compact}, palette);
  else furniture(d,{x:0,y:0,model,quarterTurn},view);
}

/** Render a crisp miniature angled room preview for theme picker cards. */
export function paintThemePreview(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  themeId: ShopThemeId,
  grid: Grid,
) {
  const palette = shopThemeOf(themeId).palette;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = palette.backdropBg;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  const bounds = sceneBounds(grid);
  const spanX = bounds.right - bounds.left;
  const spanY = bounds.bottom - bounds.top;
  const pad = 10;
  const scale = Math.min((canvasWidth - pad * 2) / spanX, (canvasHeight - pad * 2) / spanY);
  const ox = canvasWidth / 2 - ((bounds.left + bounds.right) / 2) * scale;
  const oy = canvasHeight / 2 - ((bounds.top + bounds.bottom) / 2) * scale;
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  const sampleCounters: Shop40Counter[] = [{ id: 'preview_counter', x: 0.4, y: 0.4, compact: false }];
  paintScene(ctx, grid, [], {
    preview: null,
    selected: null,
    counters: sampleCounters,
    themeId,
  });
  ctx.restore();
}
