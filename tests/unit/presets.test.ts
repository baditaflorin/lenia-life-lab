import { describe, expect, it } from "vitest";
import { CpuLeniaEngine } from "../../src/features/lenia/cpuEngine";
import { starterSpecies } from "../../src/features/lenia/presets";

const SIZE = 96;

// Total mass, and the centre of mass on a field whose edges are joined.
function weigh(cells: Float32Array) {
  const sums = { mass: 0, x: [0, 0], y: [0, 0] };
  cells.forEach((value, index) => {
    const add = (sum: number[], place: number) => {
      sum[0] += value * Math.cos((2 * Math.PI * place) / SIZE);
      sum[1] += value * Math.sin((2 * Math.PI * place) / SIZE);
    };
    sums.mass += value;
    add(sums.x, index % SIZE);
    add(sums.y, Math.floor(index / SIZE));
  });
  const place = ([c, s]: number[]) => (Math.atan2(s, c) * SIZE) / (2 * Math.PI);
  return { mass: sums.mass, x: place(sums.x), y: place(sums.y) };
}

const shift = (from: number, to: number) => ((to - from + SIZE * 1.5) % SIZE) - SIZE / 2;

describe("starter creatures", () => {
  it.each(starterSpecies.map((species) => [species.name, species] as const))(
    "%s lives and swims",
    async (_, species) => {
      const engine = new CpuLeniaEngine(species, SIZE);
      let before = weigh((await engine.step(110)).cells);
      const start = before.mass;
      let x = 0;
      let y = 0;

      for (let part = 0; part < 2; part += 1) {
        const now = weigh((await engine.step(20)).cells);
        x += shift(before.x, now.x);
        y += shift(before.y, now.y);
        before = now;
      }

      // Neither an empty nor a full field, and at least a third of a square per step.
      expect(before.mass).toBeGreaterThan(50);
      expect(before.mass).toBeLessThan(1000);
      expect(Math.abs(before.mass / start - 1)).toBeLessThan(0.15);
      expect(Math.hypot(x, y)).toBeGreaterThan(13);
    },
    60_000
  );
});
