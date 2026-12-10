// Energy, power, torque and density. Expected values come from each Unit's
// definition, worked out independently of units.mjs.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const groups = {
  energy: [
    ["1 kJ to J", 1000],
    ["1 cal to J", 4.184],
    ["1 kcal to J", 4184],
    ["1 Cal to kcal", 1],
    ["1 Wh to J", 3600],
    ["1 kWh to MJ", 3.6],
    ["1 kWh to BTU", 3412.14163312794],
    ["1 BTU to kJ", 1.05505585262],
    ["1 eV to J", 1.602176634e-19],
    ["1 MeV to J", 1.602176634e-13],
    ["1 erg to J", 1e-7],
    ["1 ft·lbf to J", 1.3558179483314],
  ],
  power: [
    ["1 kW to W", 1000],
    ["1 PS to W", 735.49875],
    ["1 BTU/h to W", 0.293071070172222],
    ["1 TR to W", 3516.85284206667],
    ["1 ton of refrigeration to BTU/h", 12_000],
  ],
  torque: [
    ["1 kN·m to N·m", 1000],
    ["1 Nm to N·m", 1],
    ["1 lbf·ft to N·m", 1.3558179483314],
    ["1 N·m to lbf·in", 8.85074579132718],
    ["1 oz-in to N·m", 0.00706155181422604],
    ["1 kgf·cm to oz-in", 13.887386594323],
  ],
  density: [
    ["1 g/cm3 to kg/m3", 1000],
    ["1 g/mL to kg/L", 1],
    ["1 g/L to kg/m³", 1],
    ["1 lb/ft3 to kg/m3", 16.0184633739601],
    ["1 lb/in3 to kg/m3", 27679.9047102031],
    ["1 lb/usgal to kg/m3", 119.826427316897],
    ["1 lb/impgal to kg/m3", 99.7763726631017],
  ],
};

for (const [group, cases] of Object.entries(groups)) {
  for (const [query, expected] of cases) {
    test(`${group}: ${query} = ${expected}`, () => {
      const [top] = answer(query);
      assert.ok(top, `no Result for "${query}"`);
      assert.equal(top.value, expected);
    });
  }
}

// ADR 0002 readings.
test("calorie shows the small calorie and the food Calorie (1000× apart)", () => {
  const byReading = Object.fromEntries(answer("1 calorie to J").map((r) => [r.from, r.value]));
  assert.deepEqual(byReading, { calorie: 4.184, "food-calorie": 4184 });
});

test("hp shows mechanical, metric and electrical horsepower", () => {
  const byReading = Object.fromEntries(answer("1 hp to W").map((r) => [r.from, r.value]));
  assert.deepEqual(byReading, {
    "mechanical-horsepower": 745.69987158227,
    "metric-horsepower": 735.49875,
    "electrical-horsepower": 746,
  });
});

test("ft-lb is energy when the target is energy, torque when it's torque", () => {
  assert.deepEqual(answer("1 ft-lb to J").map((r) => r.from), ["foot-pound-force"]);
  assert.deepEqual(answer("1 ft-lb to N·m").map((r) => r.from), ["pound-force-foot"]);
});

test("torque and energy share N·m but never mix: 1 N·m to J gives nothing", () => {
  assert.deepEqual(answer("1 N·m to J"), []);
});

test("1 ton to W means a ton of refrigeration", () => {
  assert.deepEqual(answer("1 ton to W").map((r) => r.from), ["ton-of-refrigeration"]);
});
