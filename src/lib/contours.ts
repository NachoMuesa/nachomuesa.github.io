// Marching squares over a scalar field sampled on a grid of cols x rows points, stored row by row.
// Coordinates are in grid units: the caller scales them to pixels.

/** Anything with moveTo/lineTo/closePath: a canvas context or a Path2D. */
export interface PathSink {
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  closePath(): void;
}

// Where the level crosses the edge between two samples, as a fraction from a to b.
const cross = (a: number, b: number, level: number) => (level - a) / (b - a);

/** Adds the contour line of `level` to `path`, one segment per cell edge pair. */
export function traceContour(field: Float32Array, cols: number, rows: number, level: number, path: PathSink): void {
  for (let y = 0; y < rows - 1; y++) {
    for (let x = 0; x < cols - 1; x++) {
      const i = y * cols + x;
      const tl = field[i];
      const tr = field[i + 1];
      const bl = field[i + cols];
      const br = field[i + cols + 1];
      const code = (tl >= level ? 8 : 0) | (tr >= level ? 4 : 0) | (br >= level ? 2 : 0) | (bl >= level ? 1 : 0);
      if (code === 0 || code === 15) continue;

      // Crossing points on the four edges of the cell.
      const topX = x + cross(tl, tr, level);
      const bottomX = x + cross(bl, br, level);
      const leftY = y + cross(tl, bl, level);
      const rightY = y + cross(tr, br, level);
      const segment = (x1: number, y1: number, x2: number, y2: number) => {
        path.moveTo(x1, y1);
        path.lineTo(x2, y2);
      };

      switch (code) {
        case 1:
        case 14:
          segment(x, leftY, bottomX, y + 1);
          break;
        case 2:
        case 13:
          segment(bottomX, y + 1, x + 1, rightY);
          break;
        case 3:
        case 12:
          segment(x, leftY, x + 1, rightY);
          break;
        case 4:
        case 11:
          segment(topX, y, x + 1, rightY);
          break;
        case 6:
        case 9:
          segment(topX, y, bottomX, y + 1);
          break;
        case 7:
        case 8:
          segment(x, leftY, topX, y);
          break;
        // Saddles: two segments; the cell average decides which corners stay connected.
        case 5:
        case 10: {
          const high = (tl + tr + bl + br) / 4 >= level;
          if ((code === 5) === high) {
            segment(x, leftY, topX, y);
            segment(bottomX, y + 1, x + 1, rightY);
          } else {
            segment(x, leftY, bottomX, y + 1);
            segment(topX, y, x + 1, rightY);
          }
          break;
        }
      }
    }
  }
}

/** Adds the area at or above `level` to `path`, as one polygon per cell. Fill the path once. */
export function traceBand(field: Float32Array, cols: number, rows: number, level: number, path: PathSink): void {
  for (let y = 0; y < rows - 1; y++) {
    for (let x = 0; x < cols - 1; x++) {
      const i = y * cols + x;
      // Most cells are entirely below the level: skip them before allocating anything.
      if (field[i] < level && field[i + 1] < level && field[i + cols] < level && field[i + cols + 1] < level) continue;
      // Corners clockwise from the top left: value, x, y.
      const corners = [
        [field[i], x, y],
        [field[i + 1], x + 1, y],
        [field[i + cols + 1], x + 1, y + 1],
        [field[i + cols], x, y + 1],
      ];
      let started = false;
      for (let c = 0; c < 4; c++) {
        const [value, cx, cy] = corners[c];
        const [nextValue, nx, ny] = corners[(c + 1) % 4];
        const inside = value >= level;
        if (inside) {
          path[started ? 'lineTo' : 'moveTo'](cx, cy);
          started = true;
        }
        if (inside !== nextValue >= level) {
          const t = cross(value, nextValue, level);
          path[started ? 'lineTo' : 'moveTo'](cx + (nx - cx) * t, cy + (ny - cy) * t);
          started = true;
        }
      }
      if (started) path.closePath();
    }
  }
}
