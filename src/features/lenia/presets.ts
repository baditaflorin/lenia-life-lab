import { createSpecies, type Species } from "./species";

// A Lenia creature is a pair: the numbers of the rule and the start it grows from.
// With other starts the same numbers mostly give an empty field or a full one, so each
// seed here was searched for: in the simulation its spots turn into one creature within
// about 100 steps, and the creature still swims after 6,000.
//
// The first four use numbers published by Bert Wang-Chak Chan, who found and named these
// creatures. The last three are our own finds with the same rule.
//   Chan, B. W.-C. "Lenia: Biology of Artificial Life", Complex Systems 28-3 (2019).
//   https://chakazul.github.io/lenia.html
// Hydrogeminium, Fish and others need a kernel with several rings, which this app does not have.
export const starterSpecies: Species[] = [
  createSpecies({
    name: "Orbium",
    seed: 294,
    radius: 13,
    mu: 0.15,
    sigma: 0.015,
    dt: 0.1,
    growth: 1.0,
    colorway: "aurora",
    parents: [],
    notes: "Orbium unicaudatus, the first creature Chan found. A round body that swims in a straight line."
  }),
  createSpecies({
    name: "Scutium",
    seed: 1_897,
    radius: 13,
    mu: 0.29,
    sigma: 0.045,
    dt: 0.1,
    growth: 1.0,
    colorway: "ember",
    parents: [],
    notes: "Scutium solidus. A small thick shield, slower than Orbium."
  }),
  createSpecies({
    name: "Gyrorbium",
    seed: 4_130,
    radius: 13,
    mu: 0.133,
    sigma: 0.0177,
    dt: 0.1,
    growth: 1.0,
    colorway: "reef",
    parents: [],
    notes: "The numbers of Gyrorbium revolvens. From this start it swims in a straight line."
  }),
  createSpecies({
    name: "Orbium bicaudatus",
    seed: 852,
    radius: 13,
    mu: 0.15,
    sigma: 0.014,
    dt: 0.1,
    growth: 1.0,
    colorway: "violet",
    parents: [],
    notes: "The two-tailed Orbium: the same ring with a slightly stricter rule."
  }),
  createSpecies({
    name: "Double shield",
    seed: 34_619,
    radius: 16,
    mu: 0.336,
    sigma: 0.0489,
    dt: 0.1,
    growth: 1.0,
    colorway: "solar",
    parents: [],
    notes: "Two shields side by side that swim as one."
  }),
  createSpecies({
    name: "Triple shield",
    seed: 81_418,
    radius: 14,
    mu: 0.307,
    sigma: 0.043,
    dt: 0.1,
    growth: 1.0,
    colorway: "aurora",
    parents: [],
    notes: "Three shields in a row. The long body swims sideways."
  }),
  createSpecies({
    name: "Big glider",
    seed: 3_014,
    radius: 18,
    mu: 0.129,
    sigma: 0.0147,
    dt: 0.1,
    growth: 1.0,
    colorway: "ember",
    parents: [],
    notes: "A relative of Orbium with a wider ring. The fastest of the seven."
  })
];

export function defaultSpecies(): Species {
  return starterSpecies[0];
}
