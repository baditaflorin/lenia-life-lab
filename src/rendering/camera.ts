// Where the camera stands so that the whole field is in the picture, whatever the shape of the canvas.

export const FIELD_SIDE = 2.8;
export const FIELD_DRIFT = 0.12;
export const PEAK_HEIGHT = 0.12;
export const FIELD_OF_VIEW = 42;

// From the middle to a corner, with the little drift of the field.
const REACH = ((FIELD_SIDE + FIELD_DRIFT) / 2) * Math.SQRT2;
const MARGIN = 1.02;

export interface CameraPlace {
  position: [number, number, number];
  target: [number, number, number];
  distance: number;
}

// A turning field needs room for its corners. On a small canvas it stands still and fills it.
export function fieldTurns(width: number, height: number): boolean {
  return Math.min(width, height) >= 500;
}

export function placeCamera(aspect: number, turns: boolean): CameraPlace {
  // Nearly from above on a narrow canvas, a little lower on a wide one.
  const tilt = ((aspect < 1 ? 80 : 60) * Math.PI) / 180;
  const slope = Math.tan((FIELD_OF_VIEW * Math.PI) / 360) / MARGIN;
  let above = 0;
  let below = 0;
  let beside = 0;

  // The four corners, or the whole circle that they run along.
  const points = turns ? 72 : 4;
  for (let point = 0; point < points; point += 1) {
    const angle = ((point + 0.5) / points) * 2 * Math.PI;
    const x = REACH * Math.cos(angle);
    const y = REACH * Math.sin(angle);

    for (const z of [0, PEAK_HEIGHT]) {
      const up = y * Math.sin(tilt) + z * Math.cos(tilt);
      const near = z * Math.sin(tilt) - y * Math.cos(tilt);
      above = Math.max(above, near + up / slope);
      below = Math.max(below, near - up / slope);
      beside = Math.max(beside, near + Math.abs(x) / (slope * aspect));
    }
  }

  const distance = Math.max((above + below) / 2, beside);
  const shift = ((above - below) / 2) * slope;
  const target: CameraPlace["target"] = [0, shift * Math.sin(tilt), shift * Math.cos(tilt)];

  return {
    position: [0, target[1] - distance * Math.cos(tilt), target[2] + distance * Math.sin(tilt)],
    target,
    distance
  };
}
