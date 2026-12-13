// Land shortage: pasture, meadow and market garden set to more land than the farm has. The model
// shrinks them to fit, reports the missing hectares and offers two fixes. Run `python3 build.py` first.

const assert = require('node:assert/strict');
const { test } = require('node:test');
const model = require('../build/model.js');

// 10 ha outside the farmyard: 12 ha owned, no lease, 2 ha farmyard (with a 0.5 ha orchard)
const FARM = { ownedHa: 12, leasedHa: 0, farmyardHa: 2, orchardHa: 0.5, leaseRentPerHa: 800 };
// 9 + 2 + 1 = 12 ha wanted on 10 ha: 2 ha missing
const OVERFULL = { ...FARM, pastureHa: 9, meadowHa: 2, marketGardenHa: 1 };

const paramsWith = changes => ({ ...model.defaultParams(), ...changes });
const simulate = changes => model.simulateFarm(paramsWith(changes));
const assertClose = (actual, expected, message) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${message}: ${actual} instead of ${expected}`);

test('land uses that fit the farm are left as they are', () => {
  const params = paramsWith({ ...FARM, pastureHa: 6, meadowHa: 2, marketGardenHa: 2 });
  const fitted = model.fitLandUseToFarm(params);
  assert.equal(fitted.landShortageHa, 0);
  assert.equal(fitted.params, params);
  const results = model.simulateFarm(params);
  assert.equal(results.landShortageHa, 0);
  assert.equal(
    results.warnings.find(item => item.key === 'landOverAllocated'),
    undefined
  );
});

test('pasture, meadow and market garden are shrunk in proportion to the land there is', () => {
  const fitted = model.fitLandUseToFarm(paramsWith(OVERFULL));
  assertClose(fitted.landShortageHa, 2, 'missing land');
  // 10 ha of 12 ha wanted: each land use keeps 5/6 of its area
  assertClose(fitted.params.pastureHa, 7.5, 'pasture');
  assertClose(fitted.params.meadowHa, 2 * (10 / 12), 'meadow');
  assertClose(fitted.params.marketGardenHa, 1 * (10 / 12), 'market garden');
});

test('no payments or costs are counted on the missing hectares', () => {
  const results = simulate(OVERFULL);
  assertClose(results.landShortageHa, 2, 'missing land');
  // 10 ha outside the farmyard + 0.5 ha orchard, not the 12.5 ha the sliders ask for
  assertClose(results.farmedHa, 10.5, 'farmed land');
  assert.ok(Math.abs(results.subsidyItems.basicPayment - 505.67 * 10.5) < 0.005, 'basic payment on 10.5 ha');
  assert.equal(results.usableArableHa, 0);
  const warning = results.warnings.find(item => item.key === 'landOverAllocated');
  assert.equal(warning.level, 'bad');
  assert.equal(warning.values.hectares, model.formatNumber(2, 1));
});

test('a farmyard as big as the farm leaves no land for anything else', () => {
  const results = simulate({
    ownedHa: 4,
    leasedHa: 0,
    farmyardHa: 4,
    orchardHa: 0,
    pastureHa: 2,
    meadowHa: 1,
  });
  assertClose(results.landShortageHa, 3, 'missing land');
  assertClose(results.farmedHa, 0, 'farmed land');
  assert.ok(!/NaN|Infinity/.test(JSON.stringify(results)));
});

test('"lease the missing land" adds the missing hectares in slider steps, with their rent', () => {
  const params = paramsWith(OVERFULL);
  const lease = model.leaseMissingLand(params);
  assert.deepEqual(lease, { leasedHa: 2, addedHa: 2, yearlyRent: 1600, remainingHa: 0 });

  const fixed = model.simulateFarm({ ...params, leasedHa: lease.leasedHa });
  assert.equal(fixed.landShortageHa, 0);
  assert.equal(fixed.costItems.landLease, 1600, '2 ha × 800 zł rent');

  // 1.3 ha missing: the lease slider moves by 0.5 ha, so 1.5 ha are added
  const odd = model.leaseMissingLand(paramsWith({ ...OVERFULL, pastureHa: 8.3 }));
  assert.equal(odd.addedHa, 1.5);
  assert.equal(odd.remainingHa, 0);
});

test('"lease the missing land" stops at the slider maximum and tells what is still missing', () => {
  const params = paramsWith({
    ...FARM,
    ownedHa: 25,
    leasedHa: 24,
    pastureHa: 25,
    meadowHa: 20,
    marketGardenHa: 0,
  });
  // 25 + 24 − 2 = 47 ha for 45 ha wanted: no shortage yet; make it 3 ha short
  const short = { ...params, pastureHa: 25, meadowHa: 20, marketGardenHa: 5 };
  const lease = model.leaseMissingLand(short);
  assert.equal(lease.leasedHa, 25);
  assert.equal(lease.addedHa, 1);
  assertClose(lease.remainingHa, 2, 'still missing');
  const full = model.leaseMissingLand({ ...short, leasedHa: 25 });
  assert.equal(full.addedHa, 0);
});

test('"reduce the pasture" takes the missing land from the pasture', () => {
  const shrink = model.shrinkPastureToFit(paramsWith(OVERFULL));
  assert.deepEqual(shrink, { pastureHa: 7, meadowHa: 2, removedHa: 2, remainingHa: 0 });
  // a 1.05 ha market garden leaves 6.95 ha for the pasture; its slider moves by 0.1 ha, so 6.9 ha
  const odd = model.shrinkPastureToFit(paramsWith({ ...OVERFULL, marketGardenHa: 1.05 }));
  assert.equal(odd.pastureHa, 6.9);
  assert.equal(odd.remainingHa, 0);
});

test('"reduce the pasture" takes the rest from the meadow when the pasture is too small', () => {
  const shrink = model.shrinkPastureToFit(
    paramsWith({ ...FARM, ownedHa: 4, farmyardHa: 2, pastureHa: 1, meadowHa: 3 })
  );
  assert.deepEqual(shrink, { pastureHa: 0, meadowHa: 2, removedHa: 2, remainingHa: 0 });
});

test('"reduce the pasture" leaves the meadow alone when the pasture is enough', () => {
  // 9 + 1.55 + 0.45 = 11 ha on 10 ha: 1 ha missing, all of it taken from the pasture
  const shrink = model.shrinkPastureToFit(paramsWith({ ...OVERFULL, meadowHa: 1.55, marketGardenHa: 0.45 }));
  assert.deepEqual(shrink, { pastureHa: 8, meadowHa: 1.55, removedHa: 1, remainingHa: 0 });
});

test('"reduce the pasture" cannot help when the market garden alone is too big', () => {
  const params = paramsWith({
    ...FARM,
    ownedHa: 4,
    farmyardHa: 2,
    pastureHa: 0,
    meadowHa: 0,
    marketGardenHa: 3,
  });
  const shrink = model.shrinkPastureToFit(params);
  assert.deepEqual(shrink, { pastureHa: 0, meadowHa: 0, removedHa: 0, remainingHa: 1 });
});
