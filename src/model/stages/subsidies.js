// Area, organic, animal, welfare, ONW and eco-scheme payments.
// A stage of simulateFarm() (simulate-farm.js): reads params and earlier results, returns new results.

// ---------- Subsidies ----------

function computeSubsidies(params, results) {
  const { farmedHa, grasslandHa } = results;
  const rates = SUBSIDY_RATES;
  const coupledCattle = computeCoupledCattle(params, results);
  const organic = params.organicPayment ? computeOrganicPayment(params, results) : null;
  const subsidyItems = {
    basicPayment: rates.basicPayment * farmedHa,
    redistributive: rates.redistributive * Math.min(farmedHa, 30),
    dairyCows: rates.dairyCows * coupledCattle.cowsPaid,
    beefCattle: rates.beefCattle * coupledCattle.youngCattlePaid,
    sheep: params.sheep >= 10 ? rates.sheep * params.sheep : 0,
    goats: params.goats >= 5 ? rates.goats * params.goats : 0,
    organic: organic ? organic.payment : 0,
    livestockBonus:
      organic && params.livestockDensityBonus && organic.bonusQualifies
        ? rates.livestockBonus * organic.paidHa
        : 0,
    extensiveGrassland: params.extensiveGrasslandScheme ? rates.extensiveGrasslandScheme * grasslandHa : 0,
    carbonFarming: 0,
    youngFarmer: params.youngFarmerEligible ? rates.youngFarmer * farmedHa : 0,
    lessFavouredArea: params.lessFavouredAreaRate * farmedHa,
    animalWelfare: computeAnimalWelfare(params),
  };

  const carbonFarming = computeCarbonFarmingPoints(params, results);
  if (carbonFarming.qualifies)
    subsidyItems.carbonFarming =
      (carbonFarming.catchCropPoints + carbonFarming.manurePoints + carbonFarming.diversityPoints) *
      params.ecoSchemePointValue;
  // extensive grassland is paid only together with the carbon farming scheme
  else subsidyItems.extensiveGrassland = 0;

  return {
    subsidyItems,
    carbonFarming,
    coupledCattle,
    organicPayment: organic,
    subsidies: sumValues(subsidyItems),
  };
}

/**
 * Head of cattle paid under coupled support: at least the regional minimum (1 or 3 head, by
 * voivodeship) and at most 20 head, separately for cows and for young cattle (ARiMR, 2026).
 */
function computeCoupledCattle(params, results) {
  const minimumHead = locationById(params.location).coupledCattleMinimumHead;
  const paidHead = head => (head >= minimumHead ? Math.min(head, COUPLED_CATTLE_MAX_HEAD) : 0);
  const cows = params.dairyCows + results.sucklerCows;
  const dairyYoungCattle = results.replacementHeifers;
  const youngCattle = Math.floor(dairyYoungCattle + results.finishers + results.beefHeifers);
  return {
    minimumHead,
    cows,
    youngCattle,
    cowsPaid: paidHead(cows),
    youngCattlePaid: paidHead(youngCattle),
    // shares of each payment that belong to the dairy herd (the rest to the beef herd)
    dairyCowShare: cows > 0 ? params.dairyCows / cows : 0,
    dairyYoungCattleShare:
      youngCattle > 0 ? dairyYoungCattle / (dairyYoungCattle + results.finishers + results.beefHeifers) : 0,
  };
}

/**
 * Livestock units that qualify each kind of land for the organic payment: grassland only by
 * grazing animals, geese and rabbits; forage crops by every farm animal (ARiMR, packages 7 and 8).
 */
function organicLivestockUnits(results) {
  const units = results.livestockUnitsByAnimal;
  const grassland =
    units.dairyCows +
    units.replacementHeifers +
    units.bull +
    units.beefCattle +
    units.sheep +
    units.goats +
    units.horses +
    units.geese +
    units.rabbits;
  return { grassland, forage: results.livestockUnits };
}

/**
 * Organic payment: the standard packages or, on farms up to 10 ha, the small-farm package,
 * whichever pays more. Grassland and forage crops are paid only up to (livestock units ÷ 0.3) ha;
 * the animals that qualify grassland do not count again for forage crops.
 */
function computeOrganicPayment(params, results) {
  const rules = ORGANIC_RULES;
  const rates = params.organicConversion ? ORGANIC_CONVERSION_RATES : SUBSIDY_RATES;
  const { cerealHa, orchardHa, grasslandHa } = results;
  const vegetablesHa = params.marketGardenHa;
  const forageHa = results.cloverHa + results.rootCropHa;
  const livestockUnits = organicLivestockUnits(results);

  const grasslandPaidHa = Math.min(grasslandHa, livestockUnits.grassland / rules.livestockUnitsPerForageHa);
  const foragePaidHa = clamp(
    livestockUnits.forage / rules.livestockUnitsPerForageHa - grasslandPaidHa,
    0,
    forageHa
  );
  const standard = {
    package: 'standard',
    grasslandPaidHa,
    foragePaidHa,
    paidHa: grasslandPaidHa + foragePaidHa + cerealHa + orchardHa + vegetablesHa,
    payment:
      rates.organicGrassland * grasslandPaidHa +
      rates.organicForage * foragePaidHa +
      rates.organicArable * cerealHa +
      rates.organicOrchard * orchardHa +
      rates.organicVegetables * vegetablesHa,
  };

  const smallFarm = computeSmallFarmPackage(results, vegetablesHa, forageHa);
  // Stryker disable next-line EqualityOperator: on a tie both packages pay the same amount
  const chosen = smallFarm && smallFarm.payment > standard.payment ? smallFarm : standard;
  // a farm without farmed land has a stocking of 0 (computeLivestockUnits), so no bonus
  const density = results.livestockUnitsPerHa;
  return {
    ...chosen,
    grasslandHa,
    forageHa,
    grasslandLivestockUnits: livestockUnits.grassland,
    standardPayment: standard.payment,
    smallFarmPayment: smallFarm ? smallFarm.payment : 0,
    conversion: Boolean(params.organicConversion),
    bonusQualifies:
      density >= rules.bonusMinLivestockUnitsPerHa && density <= rules.bonusMaxLivestockUnitsPerHa,
  };
}

/**
 * Package for small organic farms (farmed land up to 10 ha): one rate for every crop group,
 * no livestock condition, grassland paid on at most 20% of the area under the package.
 * Returns null when the farm is too big.
 */
function computeSmallFarmPackage(results, vegetablesHa, forageHa) {
  const rules = ORGANIC_RULES;
  if (results.farmedHa > rules.smallFarmMaxHa) return null;
  const otherHa = results.cerealHa + forageHa + results.orchardHa + vegetablesHa;
  // grassland G may be at most a share s of (other + G), so G ≤ other × s ÷ (1 − s)
  const maxShare = rules.smallFarmMaxGrasslandShare;
  const grasslandPaidHa = Math.min(results.grasslandHa, (otherHa * maxShare) / (1 - maxShare));
  const paidHa = otherHa + grasslandPaidHa;
  return {
    package: 'smallFarm',
    grasslandPaidHa,
    foragePaidHa: forageHa,
    paidHa,
    payment: SUBSIDY_RATES.organicSmallFarm * paidHa,
  };
}

/** Animal welfare payments for the practices switched on, plus other welfare payments. */
function computeAnimalWelfare(params) {
  const rates = SUBSIDY_RATES;
  return (
    params.otherWelfarePayments +
    (params.welfareCowsGrazing ? params.dairyCows * (rates.welfareCowGrazing + rates.welfareCowBedding) : 0) +
    (params.welfareCowsSpace ? params.dairyCows * rates.welfareCowSpace : 0) +
    (params.welfareSheepGoats ? params.sheep * rates.welfareEwe + params.goats * rates.welfareGoat : 0) +
    (params.welfareHens ? params.layingHens * rates.welfareHen : 0)
  );
}

/** Eco-scheme "carbon farming": points earned against the minimum (25% of farmed land × 5). */
function computeCarbonFarmingPoints(params, results) {
  const { catchCropHa, undersownHa, rotation, fieldHa } = results;
  const rules = CARBON_FARMING;
  const catchCropPoints = (catchCropHa + undersownHa) * rules.catchCropPointsPerHa;
  const manurePoints = params.carbonManure ? rotation.manuredFields * fieldHa * rules.manurePointsPerHa : 0;
  const diversityPoints =
    params.carbonCropDiversity && rotation.diversityOk
      ? results.usableArableHa * rules.cropDiversityPointsPerHa
      : 0;
  const extensivePoints = params.extensiveGrasslandScheme
    ? results.grasslandHa * rules.extensiveGrasslandPointsPerHa
    : 0;
  const requiredPoints = rules.minimumShareOfFarmedArea * results.farmedHa * rules.catchCropPointsPerHa;
  const totalPoints = catchCropPoints + manurePoints + diversityPoints + extensivePoints;
  return {
    catchCropPoints,
    manurePoints,
    diversityPoints,
    extensivePoints,
    requiredPoints,
    totalPoints,
    qualifies: totalPoints >= requiredPoints,
  };
}
