// Data size and data rate. Plain "GB" is ambiguous: SI says 10⁹ bytes,
// Windows and RAM say 2³⁰. Both readings show, decimal first (ADR 0002);
// "GiB" or "binary gigabyte" narrows to binary, "decimal gigabyte" to
// decimal. Bits (networking) are always decimal.

import { test } from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/engine/answer.mjs";

const clean = (x) => Number(x.toPrecision(15));

const cases = [
  ["1 KiB to B", 1024],
  ["1 GiB to MiB", 1024],
  ["1 MB to kB", 1000],
  ["1 gigabyte to megabytes", 1000],
  ["1 byte to bits", 8],
  ["1 nibble to bit", 4],
  ["1 Gb to MB", 125],
  ["1 TiB to GiB", 1024],
  ["1 Gibit to Mibit", 1024],
  ["100 Mbps to MB/s", 12.5],
  ["1 Gbit/s to Mbit/s", 1000],
  ["1 MiB/s to KiB/s", 1024],
  ["8 kbps to B/s", 1000],
];

for (const [query, expected] of cases) {
  test(`${query} = ${expected}`, () => {
    const [top] = answer(query);
    assert.ok(top, `no Result for "${query}"`);
    assert.equal(top.value, expected);
  });
}

test("1 GB to B shows the decimal reading, then the binary one", () => {
  assert.deepEqual(answer("1 GB to B").map((r) => [r.from, r.value]), [
    ["gigabyte", 1e9],
    ["gibibyte", 2 ** 30],
  ]);
});

test("500 GB to GiB: the drive label's 465.66 GiB first", () => {
  assert.deepEqual(answer("500 GB to GiB").map((r) => r.value), [clean((500e9) / 2 ** 30), 500]);
});

test("KB (JEDEC capital K) is as ambiguous as kB", () => {
  assert.deepEqual(answer("1 KB to B").map((r) => r.value), [1000, 1024]);
});

test("decimal and binary names narrow to one reading each", () => {
  assert.deepEqual(answer("1 decimal gigabyte to binary gigabytes").map((r) => r.value), [clean(1e9 / 2 ** 30)]);
});

test("100 Mbps to MB/s shows decimal and binary megabytes per second", () => {
  assert.deepEqual(answer("100 Mbps to MB/s").map((r) => r.value), [12.5, clean(100e6 / 8 / 2 ** 20)]);
});

test("lowercase mb is not guessed as megabyte or millibit", () => {
  assert.deepEqual(answer("1 mb to kb"), []);
});
