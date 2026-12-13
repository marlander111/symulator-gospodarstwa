// Land shortage: pasture, meadow and market garden set to more hectares than the farm has outside
// the farmyard. The model then counts them shrunk to fit (no payments or costs on missing land)
// and the interface greys out the result and offers two fixes: lease the missing land, or take it
// from the pasture (and then from the meadow).

/** Land uses that take whole hectares of the farm outside the farmyard and the arable fields. */
const FIXED_LAND_USE_IDS = ['pastureHa', 'meadowHa', 'marketGardenHa'];

/** Below this many hectares a shortage is a rounding error, not missing land. */
const LAND_SHORTAGE_TOLERANCE_HA = 1e-9;

/** Hectares of the farm outside the farmyard: owned and leased land minus the farmyard. */
function landOutsideFarmyardHa(params) {
  return Math.max(0, params.ownedHa + params.leasedHa - params.farmyardHa);
}

/** Hectares that pasture, meadow and market garden need beyond the land outside the farmyard. */
function landShortageHa(params) {
  const missingHa = sumBy(FIXED_LAND_USE_IDS, id => params[id]) - landOutsideFarmyardHa(params);
  // Stryker disable next-line EqualityOperator: a shortage of exactly the tolerance cannot be told apart
  return missingHa > LAND_SHORTAGE_TOLERANCE_HA ? missingHa : 0;
}

/**
 * Shrinks pasture, meadow and market garden in proportion so they fit the farm.
 * @param {object} params - params as set by the user
 * @returns {{params: object, landShortageHa: number}} params that fit the farm and the hectares missing
 */
function fitLandUseToFarm(params) {
  const missingHa = landShortageHa(params);
  if (missingHa === 0) return { params, landShortageHa: 0 };
  const wantedHa = sumBy(FIXED_LAND_USE_IDS, id => params[id]);
  const factor = landOutsideFarmyardHa(params) / wantedHa;
  const fitted = { ...params };
  for (const id of FIXED_LAND_USE_IDS) fitted[id] = params[id] * factor;
  return { params: fitted, landShortageHa: missingHa };
}

/** Value with float noise such as 6.8999999999 removed. */
function withoutFloatNoise(value) {
  return Number(value.toFixed(10));
}

/** Value rounded up to a multiple of the slider step (a tiny tolerance absorbs float noise). */
function ceilToStep(value, step) {
  return withoutFloatNoise(Math.ceil(value / step - 1e-9) * step);
}

/** Value rounded down to a multiple of the slider step (a tiny tolerance absorbs float noise). */
function floorToStep(value, step) {
  return withoutFloatNoise(Math.floor(value / step + 1e-9) * step);
}

/**
 * Fix 1: lease the missing land, in slider steps and at most up to the slider maximum.
 * @returns {{leasedHa: number, addedHa: number, yearlyRent: number, remainingHa: number}}
 */
function leaseMissingLand(params) {
  const lease = parameterById('leasedHa');
  const leasedHa = Math.min(lease.max, ceilToStep(params.leasedHa + landShortageHa(params), lease.step));
  const addedHa = Math.max(0, leasedHa - params.leasedHa);
  return {
    leasedHa,
    addedHa,
    yearlyRent: addedHa * params.leaseRentPerHa,
    remainingHa: landShortageHa({ ...params, leasedHa }),
  };
}

/**
 * Fix 2: take the missing land from the pasture and, when the pasture is not enough, from the
 * meadow; in slider steps and never below zero.
 * @returns {{pastureHa: number, meadowHa: number, removedHa: number, remainingHa: number}}
 */
function shrinkPastureToFit(params) {
  const pastureHa = Math.max(
    0,
    floorToStep(params.pastureHa - landShortageHa(params), parameterById('pastureHa').step)
  );
  const leftHa = landShortageHa({ ...params, pastureHa });
  const meadowHa =
    leftHa > 0
      ? Math.max(0, floorToStep(params.meadowHa - leftHa, parameterById('meadowHa').step))
      : params.meadowHa;
  return {
    pastureHa,
    meadowHa,
    removedHa: params.pastureHa - pastureHa + (params.meadowHa - meadowHa),
    remainingHa: landShortageHa({ ...params, pastureHa, meadowHa }),
  };
}
