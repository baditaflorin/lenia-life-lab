import { PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { FIELD_DRIFT, FIELD_OF_VIEW, FIELD_SIDE, PEAK_HEIGHT, placeCamera } from "../../src/rendering/camera";

describe("camera", () => {
  const shapes = [0.4, 0.67, 0.99, 1, 1.1, 1.6, 2.8, 4];
  const cases = shapes.flatMap((shape): [number, boolean][] => [
    [shape, true],
    [shape, false]
  ]);

  it.each(cases)("keeps every corner in the picture at shape %f, turning %s", (aspect, turns) => {
    const { position, target } = placeCamera(aspect, turns);
    const camera = new PerspectiveCamera(FIELD_OF_VIEW, aspect, 0.01, 100);
    camera.position.set(...position);
    camera.lookAt(...target);
    camera.updateMatrixWorld();
    let widest = 0;

    for (let degree = 0; degree < (turns ? 360 : 1); degree += 3) {
      const angle = (degree * Math.PI) / 180;
      for (const x of [-FIELD_SIDE / 2, FIELD_SIDE / 2]) {
        for (const y of [-FIELD_SIDE / 2, FIELD_SIDE / 2]) {
          for (const drift of [-FIELD_DRIFT / 2, FIELD_DRIFT / 2]) {
            for (const z of [0, PEAK_HEIGHT]) {
              const corner = new Vector3(
                x * Math.cos(angle) - y * Math.sin(angle) + drift,
                x * Math.sin(angle) + y * Math.cos(angle) + drift,
                z
              ).project(camera);
              widest = Math.max(widest, Math.abs(corner.x), Math.abs(corner.y));
            }
          }
        }
      }
    }

    expect(widest).toBeLessThan(1);
    expect(widest).toBeGreaterThan(0.9);
  });
});
