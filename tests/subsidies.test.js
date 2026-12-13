// Subsidy rules, each with a number worked out by hand from the rate and the rule's source.
// Run `python3 build.py` first.
//
// Sources (checked December 2026):
// - direct payments and coupled support 2026: MRiRW regulations of 24 Nov 2026, Dz.U. 2026 poz. 1560–1565
// - organic payment: gov.pl/web/rolnictwo/rolnictwo-ekologiczne2 and gov.pl/web/arimr/ogolne-zasady4
// - cows and young cattle (20 head, minimum 1 or 3 by voivodeship): gov.pl/web/arimr/platnosc-do-krow-2026
// - animal welfare 2025: MRiRW regulation of 22 Apr 2026, Dz.U. 2026 poz. 560

const assert = require('node:assert/strict');
const { test } = require('node:test');
const model = require('../build/model.js');

const ANIMAL_COUNT_IDS = [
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
];
const NO_ANIMALS = Object.fromEntries(ANIMAL_COUNT_IDS.map(id => [id, 0]));
// 10 ha of farmed land: 12 ha owned minus a 2 ha farmyard, no orchard and no market garden
const TEN_HECTARES = { ownedHa: 12, leasedHa: 0, farmyardHa: 2, orchardHa: 0, marketGardenHa: 0 };

const simulate = changes => model.simulateFarm({ ...model.defaultParams(), ...changes });
const assertClose = (actual, expected, message) =>
  assert.ok(Math.abs(actual - expected) < 0.005, `${message}: ${actual} instead of ${expected}`);
const warningKeys = results => results.warnings.map(warning => warning.key);

// ---------- Area payments 2026 ----------

test('area payments use the final 2026 rates, the redistributive one on the first 30 ha', () => {
  const small = simulate({ ...TEN_HECTARES, youngFarmerEligible: true });
  assert.equal(small.farmedHa, 10);
  assertClose(small.subsidyItems.basicPayment, 5056.7, 'basic 455.51 + complementary 50.16 zł/ha × 10 ha');
  assertClose(small.subsidyItems.redistributive, 1870.3, 'redistributive 187.03 zł/ha × 10 ha');
  assertClose(small.subsidyItems.youngFarmer, 2596.9, 'young farmer 259.69 zł/ha × 10 ha');

  const big = simulate({ ownedHa: 25, leasedHa: 25, farmyardHa: 2, orchardHa: 0, marketGardenHa: 0 });
  assert.equal(big.farmedHa, 48);
  assertClose(big.subsidyItems.redistributive, 5610.9, 'redistributive 187.03 zł/ha × 30 ha only');
  assert.equal(big.subsidyItems.youngFarmer, 0, 'young farmer payment only when eligible');
});

test('sheep from 10 ewes and goats from 5 get the 2026 coupled payment', () => {
  const nine = simulate({ sheep: 9, goats: 4 });
  assert.equal(nine.subsidyItems.sheep, 0);
  assert.equal(nine.subsidyItems.goats, 0);
  const ten = simulate({ sheep: 10, goats: 5 });
  assertClose(ten.subsidyItems.sheep, 1137.2, '113.72 zł × 10 ewes');
  assertClose(ten.subsidyItems.goats, 248.35, '49.67 zł × 5 goats');
});

// ---------- Cows and young cattle ----------

test('the cow payment is capped at 20 head, dairy and suckler cows together', () => {
  const results = simulate({ location: 'mazovia', dairyCows: 10, sucklerCows: 15 });
  assert.equal(results.coupledCattle.cows, 25);
  assert.equal(results.coupledCattle.cowsPaid, 20);
  assertClose(results.subsidyItems.dairyCows, 8518.6, '425.93 zł × 20 cows');
  assert.ok(warningKeys(results).includes('cowPaymentCap'));

  const twenty = simulate({ location: 'mazovia', dairyCows: 20, sucklerCows: 0 });
  assertClose(twenty.subsidyItems.dairyCows, 8518.6, '425.93 zł × 20 cows');
  assert.ok(!warningKeys(twenty).includes('cowPaymentCap'));
});

test('the cow payment needs 3 head in Lower Silesia and 1 head in Masovia', () => {
  const lowerSilesiaTwo = simulate({ location: 'sudetenForeland', dairyCows: 2, sucklerCows: 0 });
  assert.equal(lowerSilesiaTwo.coupledCattle.minimumHead, 3);
  assert.equal(lowerSilesiaTwo.subsidyItems.dairyCows, 0);
  assert.ok(warningKeys(lowerSilesiaTwo).includes('cowPaymentMinimum'));

  const lowerSilesiaThree = simulate({ location: 'sudetenForeland', dairyCows: 3, sucklerCows: 0 });
  assertClose(lowerSilesiaThree.subsidyItems.dairyCows, 1277.79, '425.93 zł × 3 cows');
  assert.ok(!warningKeys(lowerSilesiaThree).includes('cowPaymentMinimum'));

  const masovia = simulate({ location: 'mazovia', dairyCows: 1, sucklerCows: 0 });
  assert.equal(masovia.coupledCattle.minimumHead, 1);
  assertClose(masovia.subsidyItems.dairyCows, 425.93, '425.93 zł × 1 cow');
});

test('every location knows the minimum herd of its voivodeship', () => {
  const minimumByLocation = Object.fromEntries(
    model.LOCATIONS.map(location => [location.id, location.coupledCattleMinimumHead])
  );
  assert.deepEqual(minimumByLocation, {
    sudetenForeland: 3,
    sudetes: 3,
    lowerSilesianPlain: 3,
    lubuskie: 3,
    wielkopolska: 3,
    westPomerania: 3,
    pomeraniaKashubia: 3,
    warmiaMasuria: 3,
    podlasie: 3,
    mazovia: 1,
    centralPoland: 1,
    lublinRoztocze: 1,
    lesserPolandFoothills: 1,
    mountains: 1,
  });
});

test('young cattle get 332.91 zł a head, at most 20 head and from the regional minimum', () => {
  const herd = simulate({ location: 'mazovia', dairyCows: 0, sucklerCows: 40, weanersSoldShare: 0 });
  assert.ok(herd.coupledCattle.youngCattle > 20, `young cattle ${herd.coupledCattle.youngCattle}`);
  assert.equal(herd.coupledCattle.youngCattlePaid, 20);
  assertClose(herd.subsidyItems.beefCattle, 6658.2, '332.91 zł × 20 head');
  assert.ok(warningKeys(herd).includes('youngCattlePaymentCap'));

  // 4 dairy cows replaced every 4 lactations rear 2 heifers: below the minimum of 3 in Lower Silesia
  const fewHeifers = simulate({
    location: 'sudetenForeland',
    dairyCows: 4,
    sucklerCows: 0,
    lactationsPerCow: 4,
  });
  assert.equal(fewHeifers.coupledCattle.youngCattle, 2);
  assert.equal(fewHeifers.subsidyItems.beefCattle, 0);
  assert.ok(warningKeys(fewHeifers).includes('youngCattlePaymentMinimum'));

  const masovia = simulate({ location: 'mazovia', dairyCows: 4, sucklerCows: 0, lactationsPerCow: 4 });
  assertClose(masovia.subsidyItems.beefCattle, 665.82, '332.91 zł × 2 heifers');
});

test('the dairy and beef enterprises share the cattle payments without counting them twice', () => {
  const results = simulate({ location: 'mazovia', dairyCows: 8, sucklerCows: 8 });
  const subsidyOf = id => results.enterprises.find(enterprise => enterprise.id === id).subsidy;
  const cattlePayments = results.subsidyItems.dairyCows + results.subsidyItems.beefCattle;
  assertClose(subsidyOf('milk') + subsidyOf('beefCattle'), cattlePayments, 'milk + beef = cattle payments');
  assertClose(subsidyOf('milk') / subsidyOf('beefCattle') > 0 ? 1 : 0, 1, 'both enterprises get a share');
  assertClose(results.coupledCattle.dairyCowShare, 0.5, '8 of 16 cows are dairy cows');
});

// ---------- Organic payment ----------

test('the crop-and-livestock bonus is paid from 0.3 to 1.5 LU per hectare', () => {
  const withSheep = sheep =>
    simulate({
      ...TEN_HECTARES,
      ...NO_ANIMALS,
      sheep,
      pastureHa: 5,
      meadowHa: 1,
      livestockDensityBonus: true,
    });
  // 30 ewes × 0.1 LU = 3 LU on 10 ha = 0.3 LU/ha, the lower bound
  const atLowerBound = withSheep(30);
  assertClose(atLowerBound.livestockUnitsPerHa, 0.3, 'stocking');
  assertClose(atLowerBound.subsidyItems.livestockBonus, 5730, '573 zł × 10 ha');
  assert.ok(!warningKeys(atLowerBound).includes('stockingOutsideBonusRange'));

  const belowLowerBound = withSheep(29);
  assert.equal(belowLowerBound.subsidyItems.livestockBonus, 0);
  assert.ok(warningKeys(belowLowerBound).includes('stockingOutsideBonusRange'));

  // 10 horses × 1.2 LU + 30 ewes × 0.1 LU = 15 LU on 10 ha = 1.5 LU/ha, the upper bound
  const upper = horses =>
    simulate({ ...TEN_HECTARES, ...NO_ANIMALS, horses, sheep: 30, pastureHa: 5, meadowHa: 1 });
  assertClose(upper(10).livestockUnitsPerHa, 1.5, 'stocking');
  assert.ok(upper(10).subsidyItems.livestockBonus > 0);
  assert.equal(upper(11).subsidyItems.livestockBonus, 0);
});

test('the default farm (0.48 LU/ha) gets the 573 zł bonus on all its 10.5 ha', () => {
  const results = simulate({});
  assertClose(results.livestockUnitsPerHa, 0.48, 'stocking of the default farm');
  assert.equal(results.farmedHa, 10.5);
  assertClose(results.subsidyItems.livestockBonus, 6016.5, '573 zł × 10.5 ha');
});

test('the bonus needs the organic payment and its own switch', () => {
  assert.equal(simulate({ organicPayment: false }).subsidyItems.livestockBonus, 0);
  assert.equal(simulate({ livestockDensityBonus: false }).subsidyItems.livestockBonus, 0);
  assert.equal(simulate({ organicPayment: false }).subsidyItems.organic, 0);
});

test('grassland is paid only up to grazing livestock units ÷ 0.3, forage crops from what is left', () => {
  // 10 ha: 5 ha pasture + 1 ha meadow, 4 ha arable (72% cereals = 2.88 ha, 1.12 ha clover)
  const results = simulate({
    ...TEN_HECTARES,
    ...NO_ANIMALS,
    sheep: 12,
    pastureHa: 5,
    meadowHa: 1,
    cerealShare: 72,
  });
  const organic = results.organicPayment;
  assert.equal(organic.package, 'standard');
  // 12 ewes × 0.1 LU = 1.2 LU → 4 ha of the 6 ha grassland; nothing left for the clover
  assertClose(organic.grasslandPaidHa, 4, 'grassland paid');
  assertClose(organic.foragePaidHa, 0, 'forage paid');
  assertClose(results.subsidyItems.organic, 8696.48, '1043 × 4 ha + 1571 × 2.88 ha of cereals');
  // the small-farm package would pay 1640 zł × (4 ha arable + 1 ha grassland, 20% of 5 ha)
  assertClose(organic.smallFarmPayment, 8200, 'small-farm package');
  const keys = warningKeys(results);
  assert.ok(keys.includes('organicGrasslandNeedsAnimals'));
  assert.ok(keys.includes('organicForageNeedsAnimals'));
});

test('forage crops are paid from the livestock units the grassland does not need', () => {
  // 30 ewes = 3 LU → 6 ha grassland need 1.8 LU, the other 1.2 LU cover 4 ha of forage crops
  const results = simulate({
    ...TEN_HECTARES,
    ...NO_ANIMALS,
    sheep: 30,
    pastureHa: 2,
    meadowHa: 0,
    cerealShare: 50,
  });
  const organic = results.organicPayment;
  assertClose(organic.grasslandPaidHa, 2, 'all 2 ha of grassland');
  // 8 ha arable: 4 ha cereals, 4 ha clover; 3 LU ÷ 0.3 = 10 ha − 2 ha grassland = 8 ha ≥ 4 ha clover
  assertClose(organic.foragePaidHa, 4, 'all 4 ha of clover');
  assertClose(organic.standardPayment, 2086 + 6016 + 6284, '1043 × 2 + 1504 × 4 + 1571 × 4');
  // on 10 ha the small-farm package pays more: 1640 zł × 10 ha
  assert.equal(organic.package, 'smallFarm');
  assertClose(results.subsidyItems.organic, 16400, '1640 zł × 10 ha');
  assert.ok(!warningKeys(results).includes('organicGrasslandNeedsAnimals'));
});

test('a farm with 5 ha of grassland and no animals gets no organic payment for it, and is told why', () => {
  const results = simulate({
    ...NO_ANIMALS,
    ownedHa: 14,
    farmyardHa: 2,
    orchardHa: 0,
    pastureHa: 5,
    meadowHa: 0,
  });
  assert.ok(results.farmedHa > 10, 'too big for the small-farm package');
  assert.equal(results.organicPayment.grasslandPaidHa, 0);
  assert.ok(warningKeys(results).includes('organicGrasslandNeedsAnimals'));
});

test('cereals and forage crops have their own organic rates', () => {
  const results = simulate({
    ...TEN_HECTARES,
    ...NO_ANIMALS,
    pigs: 40,
    pastureHa: 0,
    meadowHa: 0,
    cerealShare: 50,
  });
  // 40 pigs × 7/12 of a year × 0.3 LU = 7 LU → up to 23.3 ha of forage crops: all 5 ha of clover
  const organic = results.organicPayment;
  assertClose(organic.foragePaidHa, 5, 'clover paid');
  assertClose(organic.standardPayment, 1571 * 5 + 1504 * 5, 'cereals 1571 and clover 1504 zł/ha');
});

test('pigs and poultry count for forage crops but not for grassland', () => {
  const results = simulate({
    ...TEN_HECTARES,
    ...NO_ANIMALS,
    ownedHa: 14,
    pigs: 40,
    pastureHa: 3,
    cerealShare: 50,
  });
  assert.equal(results.organicPayment.package, 'standard');
  assert.equal(results.organicPayment.grasslandPaidHa, 0);
  assertClose(results.organicPayment.grasslandLivestockUnits, 0, 'grazing livestock units');
});

test('a farm of up to 10 ha takes the small-farm package when it pays more', () => {
  // 7 ha: 3 ha pasture, 4 ha arable, no animals; standard: only 2.88 ha of cereals are paid
  const results = simulate({
    ...NO_ANIMALS,
    ownedHa: 9,
    farmyardHa: 2,
    orchardHa: 0,
    pastureHa: 3,
    meadowHa: 0,
  });
  const organic = results.organicPayment;
  assert.equal(results.farmedHa, 7);
  assert.equal(organic.package, 'smallFarm');
  // grassland at most 20% of the package area: 4 ha arable → 1 ha grassland; 5 ha × 1640 zł
  assertClose(organic.grasslandPaidHa, 1, 'grassland paid');
  assertClose(results.subsidyItems.organic, 8200, '1640 zł × 5 ha');
  assertClose(organic.standardPayment, 1571 * 2.88, 'standard rates: cereals only');
  assert.ok(warningKeys(results).includes('organicSmallFarmPackage'));
  assert.ok(!warningKeys(results).includes('organicGrasslandNeedsAnimals'));
});

test('the small-farm package is open to farms of exactly 10 ha but not 10.5 ha', () => {
  const tenHa = simulate({ ...TEN_HECTARES, ...NO_ANIMALS, pastureHa: 0, meadowHa: 0 });
  assertClose(tenHa.organicPayment.smallFarmPayment, 16400, '1640 zł × 10 ha');
  const overTen = simulate({ ...TEN_HECTARES, ...NO_ANIMALS, ownedHa: 12.5, pastureHa: 0, meadowHa: 0 });
  assert.equal(overTen.farmedHa, 10.5);
  assert.equal(overTen.organicPayment.smallFarmPayment, 0);
  assert.equal(overTen.organicPayment.package, 'standard');
});

test('years 1–3 of the start are paid at the organic conversion rates', () => {
  const params = {
    ...model.defaultParams(),
    ...TEN_HECTARES,
    ...NO_ANIMALS,
    ownedHa: 13,
    pastureHa: 0,
    meadowHa: 0,
  };
  params.orchardHa = 1;
  params.marketGardenHa = 1;
  const years = model.simulateStartupYears(params);
  const first = years[0].results.organicPayment;
  assert.equal(first.conversion, true);
  const { cerealHa, cloverHa } = years[0].results;
  // no animals: clover is not paid; cereals 1697, orchard 3105, vegetables 3021 zł/ha in conversion
  assertClose(
    first.payment,
    1697 * cerealHa + 3105 * 1 + 3021 * years[0].params.marketGardenHa,
    'conversion'
  );
  assert.ok(cloverHa > 0);
  const full = years[3].results.organicPayment;
  assert.equal(full.conversion, false);
  assertClose(full.payment, 1571 * years[3].results.cerealHa + 1961 * 1 + 2391 * 1, 'after conversion');
});

test('conversion rates for grassland and forage crops', () => {
  const results = simulate({
    ...TEN_HECTARES,
    ...NO_ANIMALS,
    horses: 6,
    pastureHa: 2,
    meadowHa: 0,
    organicConversion: true,
  });
  // 6 horses × 1.2 LU = 7.2 LU: 2 ha of grassland and all the clover are covered
  const { organicPayment: organic, cerealHa, cloverHa } = results;
  assertClose(organic.standardPayment, 1043 * 2 + 1638 * cloverHa + 1697 * cerealHa, 'conversion rates');
});

// ---------- Animal welfare 2025 ----------

test('animal welfare uses the 2025 rates (80.83 zł per point)', () => {
  const results = simulate({
    ...NO_ANIMALS,
    dairyCows: 4,
    sheep: 10,
    goats: 5,
    layingHens: 50,
    welfareCowsGrazing: true,
    welfareCowsSpace: true,
    welfareSheepGoats: true,
    welfareHens: true,
    otherWelfarePayments: 100,
  });
  // cows: grazing 3.1 pt = 250.57 + bedding 1 pt = 80.83 + space 6.9 pt = 557.72 zł
  const expected = 100 + 4 * (250.57 + 80.83) + 4 * 557.72 + 10 * 124.89 + 5 * 120.61 + 50 * 11.43;
  assertClose(results.subsidyItems.animalWelfare, expected, 'welfare');

  const none = simulate({
    welfareCowsGrazing: false,
    welfareCowsSpace: false,
    welfareSheepGoats: false,
    welfareHens: false,
    otherWelfarePayments: 0,
  });
  assert.equal(none.subsidyItems.animalWelfare, 0);
});

// ---------- Eco-schemes ----------

test('extensive grassland pays 5 points × 96.86 zł a hectare, only with carbon farming', () => {
  const qualifies = simulate({ extensiveGrasslandScheme: true, catchCrops: true, pastureHa: 5, meadowHa: 1 });
  assert.ok(qualifies.carbonFarming.qualifies);
  assertClose(qualifies.subsidyItems.extensiveGrassland, 484.3 * 6, '484.30 zł × 6 ha');
  assertClose(
    qualifies.subsidyItems.carbonFarming,
    (qualifies.carbonFarming.catchCropPoints +
      qualifies.carbonFarming.manurePoints +
      qualifies.carbonFarming.diversityPoints) *
      96.86,
    'carbon farming points × 96.86 zł'
  );
  assert.equal(model.defaultParams().ecoSchemePointValue, 96.86);
  const slider = model.PARAMETERS.find(parameter => parameter.id === 'ecoSchemePointValue');
  assert.deepEqual([slider.step, slider.advanced], [0.01, true], 'set to the grosz, among advanced settings');
});

test('settings saved with the old point value move to the final 2026 one', () => {
  const migrated = model.migrateChangedDefaults({ ecoSchemePointValue: 93 }, 3);
  assert.equal(migrated.ecoSchemePointValue, 96.86);
  const changedByUser = model.migrateChangedDefaults({ ecoSchemePointValue: 100 }, 3);
  assert.equal(changedByUser.ecoSchemePointValue, 100);
});

test('payments for less favoured areas follow the rate set for the farm', () => {
  const results = simulate({ ...TEN_HECTARES, lessFavouredAreaRate: 179 });
  assertClose(results.subsidyItems.lessFavouredArea, 1790, '179 zł × 10 ha (lowland zone I)');
});

test('carbon farming points: catch and undersown crops, manure and crop diversity', () => {
  // 3 ha of arable land in 5 fields of 0.6 ha: one catch-crop field, one undersown, two manured
  const results = simulate({
    ...TEN_HECTARES,
    pastureHa: 5.5,
    meadowHa: 1.5,
    rotationFields: 5,
    cerealShare: 60,
    catchCrops: true,
    carbonManure: true,
    carbonCropDiversity: true,
  });
  const points = results.carbonFarming;
  assert.ok(results.rotation.diversityOk);
  assertClose(points.catchCropPoints, 6, '(0.6 + 0.6 ha) × 5 points');
  assertClose(points.manurePoints, 2.4, '2 fields × 0.6 ha × 2 points');
  assertClose(points.diversityPoints, 9, '3 ha × 3 points');
  assertClose(points.requiredPoints, 12.5, '25% of 10 ha × 5 points');
  assertClose(points.totalPoints, 17.4, 'all points');
  assertClose(results.subsidyItems.carbonFarming, 17.4 * 96.86, '17.4 points × 96.86 zł');
});

test('crop diversity points need a diverse rotation, not only the switch', () => {
  const results = simulate({
    ...TEN_HECTARES,
    rotationFields: 3,
    carbonCropDiversity: true,
    catchCrops: true,
  });
  assert.equal(results.rotation.diversityOk, false);
  assert.equal(results.carbonFarming.diversityPoints, 0);
});

test('carbon farming pays nothing below 25% of the farmed land × 5 points', () => {
  // 3 ha arable in 3 fields: 1 ha catch crop + 1 ha undersown = 10 points < 12.5
  const results = simulate({
    ...TEN_HECTARES,
    pastureHa: 5.5,
    meadowHa: 1.5,
    rotationFields: 3,
    catchCrops: true,
  });
  assertClose(results.carbonFarming.totalPoints, 10, 'points');
  assert.equal(results.carbonFarming.qualifies, false);
  assert.equal(results.subsidyItems.carbonFarming, 0);
});

test('extensive grassland qualifies exactly at the 25% threshold and is lost just below it', () => {
  const withGrassland = pastureHa =>
    simulate({ ...TEN_HECTARES, pastureHa, meadowHa: 0, extensiveGrasslandScheme: true, catchCrops: false });
  // 2.5 ha × 5 points = 12.5 points = 25% of 10 ha × 5
  const atThreshold = withGrassland(2.5);
  assertClose(atThreshold.carbonFarming.extensivePoints, 12.5, 'extensive points');
  assert.equal(atThreshold.carbonFarming.qualifies, true);
  assertClose(atThreshold.subsidyItems.extensiveGrassland, 484.3 * 2.5, '484.30 zł × 2.5 ha');
  const below = withGrassland(2.4);
  assert.equal(below.carbonFarming.qualifies, false);
  assert.equal(below.subsidyItems.extensiveGrassland, 0);
});

test('grassland counts cattle, bulls, heifers, sheep, goats, horses, geese and rabbits', () => {
  const results = simulate({
    ...NO_ANIMALS,
    dairyCows: 4,
    ownBull: true,
    sucklerCows: 5,
    sheep: 10,
    goats: 5,
    horses: 1,
    geese: 10,
    rabbits: 5,
    pigs: 10,
    layingHens: 100,
  });
  const units = results.livestockUnitsByAnimal;
  const grazing = [
    'dairyCows',
    'replacementHeifers',
    'bull',
    'beefCattle',
    'sheep',
    'goats',
    'horses',
    'geese',
    'rabbits',
  ];
  for (const id of grazing) assert.ok(units[id] > 0, `${id} has livestock units`);
  const expected = grazing.reduce((sum, id) => sum + units[id], 0);
  assertClose(results.organicPayment.grasslandLivestockUnits, expected, 'grazing livestock units');
  assert.ok(expected < results.livestockUnits, 'pigs and hens are left out');
});

test('fodder roots are paid at the forage crop rate together with clover', () => {
  const results = simulate({ rootCrops: true, rotationFields: 6 });
  assert.ok(results.rootCropHa > 0, 'the rotation has a root crop field');
  assertClose(results.organicPayment.forageHa, results.cloverHa + results.rootCropHa, 'forage crops');
});

test('the bonus is paid on every organic hectare, orchard and vegetables included', () => {
  const results = simulate({ marketGardenHa: 1, orchardHa: 0.5 });
  assert.equal(results.organicPayment.package, 'standard');
  assertClose(results.organicPayment.paidHa, results.farmedHa, 'organic hectares');
  assertClose(results.subsidyItems.livestockBonus, 573 * results.farmedHa, '573 zł × farmed land');
});

test('the small-farm package covers orchard and vegetables too', () => {
  // 9 ha: 1 ha orchard, 1 ha vegetables, 2 ha pasture, 5 ha arable; no animals
  const results = simulate({
    ...NO_ANIMALS,
    ownedHa: 10,
    farmyardHa: 2,
    orchardHa: 1,
    marketGardenHa: 1,
    pastureHa: 2,
    meadowHa: 0,
  });
  assert.equal(results.farmedHa, 9);
  const organic = results.organicPayment;
  assert.equal(organic.package, 'smallFarm');
  // other crops 7 ha → grassland up to 7 ÷ 4 = 1.75 ha; 8.75 ha × 1640 zł
  assertClose(organic.grasslandPaidHa, 1.75, 'grassland paid');
  assertClose(organic.payment, 14350, '1640 zł × 8.75 ha');
});

test('the young cattle payment is split between dairy heifers and beef cattle by head', () => {
  const results = simulate({
    location: 'mazovia',
    dairyCows: 8,
    lactationsPerCow: 4,
    sucklerCows: 8,
    weanersSoldShare: 0,
  });
  const { replacementHeifers, finishers, beefHeifers, coupledCattle, subsidyItems } = results;
  assert.equal(replacementHeifers, 4);
  assert.ok(finishers > 0 && beefHeifers > 0, 'both kinds of young cattle are kept');
  assertClose(coupledCattle.dairyYoungCattleShare, 4 / (4 + finishers + beefHeifers), 'dairy share');
  const milk = results.enterprises.find(enterprise => enterprise.id === 'milk');
  assertClose(
    milk.subsidy,
    subsidyItems.dairyCows * 0.5 + subsidyItems.beefCattle * coupledCattle.dairyYoungCattleShare,
    'milk subsidy'
  );
});

test('a farm without cattle has no share of cattle payments to split', () => {
  const results = simulate({ dairyCows: 0, sucklerCows: 0 });
  assert.equal(results.coupledCattle.dairyCowShare, 0);
  assert.equal(results.coupledCattle.dairyYoungCattleShare, 0);
  assert.equal(results.subsidyItems.dairyCows, 0);
});
