// The model gives finite numbers for any settings the sliders allow. Run `python3 build.py` first.

const assert = require('node:assert/strict');
const { test } = require('node:test');
const model = require('../build/model.js');

// fewer runs can be asked for where speed matters more, e.g. in mutation testing
const RANDOM_SETTINGS = Number(process.env.RANDOM_SETTINGS_RUNS) || 3000;

/** Small deterministic random generator (mulberry32), so a failure can be repeated. */
function randomGenerator(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A value of the parameter picked at random within its slider, switch or choice. */
function randomValue(parameter, random) {
  if (parameter.type === 'boolean') return random() < 0.5;
  if (parameter.type === 'choice') return parameter.options[Math.floor(random() * parameter.options.length)];
  const steps = Math.round((parameter.max - parameter.min) / parameter.step);
  return parameter.min + Math.floor(random() * (steps + 1)) * parameter.step;
}

/** Paths of every number that is NaN or infinite. */
function invalidNumbers(value, path = 'results', found = []) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) found.push(path);
  } else if (value !== null && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) invalidNumbers(item, `${path}.${key}`, found);
  }
  return found;
}

test(`${RANDOM_SETTINGS} random settings within the slider ranges give no NaN or infinity`, () => {
  const random = randomGenerator(20261213);
  for (let run = 0; run < RANDOM_SETTINGS; run++) {
    const params = Object.fromEntries(
      model.PARAMETERS.map(parameter => [parameter.id, randomValue(parameter, random)])
    );
    const results = model.simulateFarm(params);
    assert.deepEqual(invalidNumbers(results), [], `run ${run}: ${JSON.stringify(params)}`);
  }
});

test('pig and goat paddocks taking the whole pasture leave the land per enterprise finite', () => {
  const results = model.simulateFarm({
    ...model.defaultParams(),
    pastureHa: 2,
    meadowHa: 0,
    cerealShare: 100,
    pigs: 40,
    pigsOnPasture: true,
    pigsPerHaOfPaddock: 10,
    goats: 20,
  });
  assert.equal(results.grazingSupply + results.haySupply, 0, 'no own forage');
  for (const enterprise of results.enterprises)
    assert.ok(Number.isFinite(enterprise.landHa), `${enterprise.id}: ${enterprise.landHa} ha`);
});

const landOf = (results, id) => results.enterprises.find(enterprise => enterprise.id === id).landHa;
const assertClose = (actual, expected, message) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${message}: ${actual} instead of ${expected}`);

test('feed land per enterprise uses the forage yield of the farm: grazing and hay per forage hectare', () => {
  const params = model.defaultParams();
  const results = model.simulateFarm(params);
  const { forageNeedByAnimal: forage, grainNeedByAnimal: grain } = results;
  const forageLandHa = params.pastureHa + params.meadowHa + results.cloverHa;
  const forageYieldPerHa = (results.grazingSupply + results.haySupply) / forageLandHa;
  const expected =
    (forage.dairyCows + forage.replacementHeifers + forage.bull) / forageYieldPerHa +
    grain.dairyCows / params.cerealYield;
  assert.ok(expected > 0);
  assertClose(landOf(results, 'milk'), expected, 'milk hectares');
});

test('without forage land, catch crops alone do not make the feed land of enterprises vanish', () => {
  const params = { ...model.defaultParams(), pastureHa: 0, meadowHa: 0, cerealShare: 100, catchCrops: true };
  const results = model.simulateFarm(params);
  assert.ok(results.grazingSupply > 0, 'catch crops are grazed');
  const { forageNeedByAnimal: forage, grainNeedByAnimal: grain } = results;
  // no forage hectares to divide by: the forage is valued at the pasture yield
  const expected =
    (forage.dairyCows + forage.replacementHeifers + forage.bull) / params.pastureYield +
    grain.dairyCows / params.cerealYield;
  assertClose(landOf(results, 'milk'), expected, 'milk hectares');
});

test('without own forage the feed land of enterprises is valued at the pasture yield', () => {
  const params = { ...model.defaultParams(), pastureHa: 2, meadowHa: 0, cerealShare: 100, goats: 20 };
  const paddocks = { ...params, pigs: 40, pigsOnPasture: true, pigsPerHaOfPaddock: 10 };
  const results = model.simulateFarm(paddocks);
  assert.equal(results.grazingSupply + results.haySupply, 0, 'no own forage');
  const expected =
    results.forageNeedByAnimal.goats / paddocks.pastureYield +
    results.grainNeedByAnimal.goats / paddocks.cerealYield;
  assertClose(landOf(results, 'goats'), expected, 'goat hectares');
});
