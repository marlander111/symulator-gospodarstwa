// Warnings that explain the subsidy rules: when each one shows, when it does not, and the numbers
// in its text. Run `python3 build.py` first.
//
// Sources (checked December 2026):
// - organic payment, 0.3 LU per hectare of grassland and forage crops, bonus 0.3–1.5 LU/ha:
//   gov.pl/web/rolnictwo/rolnictwo-ekologiczne2 and gov.pl/web/arimr/ogolne-zasady4
// - cows and young cattle (20 head, minimum 1 or 3 by voivodeship): gov.pl/web/arimr/platnosc-do-krow-2026

const assert = require('node:assert/strict');
const { test } = require('node:test');
const model = require('../build/model.js');

const NO_ANIMALS = Object.fromEntries(
  [
    'dairyCows',
    'sucklerCows',
    'layingHens',
    'broilers',
    'geese',
    'ducks',
    'turkeys',
    'guineaFowl',
    'rabbits',
    'sheep',
    'goats',
    'pigs',
    'horses',
  ].map(id => [id, 0])
);
// 10 ha of farmed land: 12 ha owned minus a 2 ha farmyard, no orchard and no market garden
const TEN_HECTARES = { ownedHa: 12, leasedHa: 0, farmyardHa: 2, orchardHa: 0, marketGardenHa: 0 };
// 12 ha of farmed land: too big for the small-farm package, so the standard package applies
const TWELVE_HECTARES = { ...TEN_HECTARES, ownedHa: 14 };

const simulate = changes => model.simulateFarm({ ...model.defaultParams(), ...changes });
const warning = (results, key) => results.warnings.find(item => item.key === key);
const hasWarning = (results, key) => warning(results, key) !== undefined;

// ---------- Livestock bonus ----------

test('the bonus warning gives the stocking and the 0.3–1.5 LU/ha range', () => {
  // 29 ewes × 0.1 LU = 2.9 LU on 10 ha = 0.29 LU/ha, just below the range
  const results = simulate({ ...TEN_HECTARES, ...NO_ANIMALS, sheep: 29, pastureHa: 5, meadowHa: 1 });
  assert.deepEqual(warning(results, 'stockingOutsideBonusRange'), {
    level: 'warn',
    key: 'stockingOutsideBonusRange',
    values: { density: '0,29', low: '0,3', high: '1,5' },
  });
});

// ---------- Organic payment for grassland and forage crops ----------

test('unpaid grassland and forage crops are explained with the hectares and livestock units', () => {
  // 12 ewes = 1.2 LU → 4 of the 6 ha of grassland; the 1.12 ha of clover get nothing
  const results = simulate({
    ...TEN_HECTARES,
    ...NO_ANIMALS,
    sheep: 12,
    pastureHa: 5,
    meadowHa: 1,
    cerealShare: 72,
  });
  assert.deepEqual(warning(results, 'organicGrasslandNeedsAnimals').values, {
    paid: '4,0',
    total: '6,0',
    units: '1,2',
    perHa: '0,3',
  });
  assert.deepEqual(warning(results, 'organicForageNeedsAnimals').values, {
    paid: '0,0',
    total: '1,1',
    perHa: '0,3',
  });
  assert.equal(warning(results, 'organicGrasslandNeedsAnimals').level, 'warn');
  assert.equal(warning(results, 'organicForageNeedsAnimals').level, 'warn');
});

test('fully paid grassland has no warning, even when the forage crops are short of animals', () => {
  // 30 ewes = 3 LU: 2 ha of grassland need 0.6 LU, the other 2.4 LU cover 8 ha, here only 5 ha of clover
  const grasslandPaid = simulate({
    ...TWELVE_HECTARES,
    ...NO_ANIMALS,
    sheep: 30,
    pastureHa: 2,
    meadowHa: 0,
    cerealShare: 50,
  });
  assert.equal(grasslandPaid.organicPayment.package, 'standard');
  assert.equal(hasWarning(grasslandPaid, 'organicGrasslandNeedsAnimals'), false);
  assert.equal(hasWarning(grasslandPaid, 'organicForageNeedsAnimals'), false);

  // 40 pigs = 7 LU cover all the clover but no grassland: pigs do not graze it
  const foragePaid = simulate({ ...TWELVE_HECTARES, ...NO_ANIMALS, pigs: 40, pastureHa: 3, cerealShare: 50 });
  assert.equal(foragePaid.organicPayment.package, 'standard');
  assert.equal(hasWarning(foragePaid, 'organicGrasslandNeedsAnimals'), true);
  assert.equal(hasWarning(foragePaid, 'organicForageNeedsAnimals'), false);
});

test('the small-farm package is named with both payments and the unpaid grassland', () => {
  // 7 ha: 3 ha pasture, 4 ha arable; package 1640 zł × 5 ha, standard 1571 zł × 2.88 ha of cereals
  const results = simulate({
    ...NO_ANIMALS,
    ownedHa: 9,
    farmyardHa: 2,
    orchardHa: 0,
    pastureHa: 3,
    meadowHa: 0,
  });
  assert.deepEqual(warning(results, 'organicSmallFarmPackage'), {
    level: 'info',
    key: 'organicSmallFarmPackage',
    values: {
      payment: model.formatNumber(8200, 0),
      standard: model.formatNumber(4524.48, 0),
      grasslandUnpaid: '2,0',
    },
  });
});

// ---------- Cows and young cattle ----------

test('more than 20 cows: only 20 are paid, and the farm is told so', () => {
  const values = { minimum: 1, maximum: 20 };
  const capped = simulate({ location: 'mazovia', dairyCows: 21, sucklerCows: 0, lactationsPerCow: 4 });
  assert.deepEqual(warning(capped, 'cowPaymentCap'), { level: 'info', key: 'cowPaymentCap', values });
  // 40 suckler cows keeping all their calves have more than 20 young cattle
  const herd = simulate({ location: 'mazovia', dairyCows: 0, sucklerCows: 40, weanersSoldShare: 0 });
  assert.deepEqual(warning(herd, 'youngCattlePaymentCap'), {
    level: 'info',
    key: 'youngCattlePaymentCap',
    values,
  });
  // 20 cows kept for 2 lactations rear 20 heifers: both payments exactly at the cap
  const atCap = simulate({ location: 'mazovia', dairyCows: 20, sucklerCows: 0, lactationsPerCow: 2 });
  assert.equal(atCap.coupledCattle.cows, 20);
  assert.equal(atCap.coupledCattle.youngCattle, 20);
  assert.equal(hasWarning(atCap, 'cowPaymentCap'), false);
  assert.equal(hasWarning(atCap, 'youngCattlePaymentCap'), false);
});

test('fewer cows or young cattle than the regional minimum are not paid, and the farm is told so', () => {
  const values = { minimum: 3, maximum: 20 };
  // Lower Silesia needs at least 3 head
  const twoCows = simulate({
    location: 'sudetenForeland',
    dairyCows: 2,
    sucklerCows: 0,
    lactationsPerCow: 4,
  });
  assert.deepEqual(warning(twoCows, 'cowPaymentMinimum'), {
    level: 'info',
    key: 'cowPaymentMinimum',
    values,
  });
  // 4 dairy cows replaced every 4 lactations rear 2 heifers
  const twoHeifers = simulate({
    location: 'sudetenForeland',
    dairyCows: 4,
    sucklerCows: 0,
    lactationsPerCow: 4,
  });
  assert.deepEqual(warning(twoHeifers, 'youngCattlePaymentMinimum'), {
    level: 'info',
    key: 'youngCattlePaymentMinimum',
    values,
  });
  // 3 suckler cows keeping all 3 calves: exactly the minimum of both payments
  const atMinimum = simulate({
    location: 'sudetenForeland',
    dairyCows: 0,
    sucklerCows: 3,
    weanersSoldShare: 0,
  });
  assert.equal(atMinimum.coupledCattle.cows, 3);
  assert.equal(atMinimum.coupledCattle.youngCattle, 3);
  assert.equal(hasWarning(atMinimum, 'cowPaymentMinimum'), false);
  assert.equal(hasWarning(atMinimum, 'youngCattlePaymentMinimum'), false);
});

test('a farm without cattle gets no cattle payment warnings', () => {
  const results = simulate({ location: 'sudetenForeland', ...NO_ANIMALS });
  for (const key of [
    'cowPaymentCap',
    'cowPaymentMinimum',
    'youngCattlePaymentCap',
    'youngCattlePaymentMinimum',
  ])
    assert.equal(hasWarning(results, key), false, key);
});
