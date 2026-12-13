// Parameter ids used before the code was translated to English (version 1 of saved settings).
// Settings saved in the browser or exported to a file with the old ids are migrated on load.

const LEGACY_PARAMETER_IDS = {
  etaty: 'fullTimeWorkers',
  polEtaty: 'halfTimeWorkers',
  cwiercEtaty: 'quarterTimeWorkers',
  limitTydz: 'weeklyHoursLimit',
  celNetto: 'minimumNetIncome',
  hEtat: 'fullTimeHoursPerYear',
  areaTotal: 'ownedHa',
  dzierzawa: 'leasedHa',
  czynsz: 'leaseRentPerHa',
  obejscie: 'farmyardHa',
  sad: 'orchardHa',
  warzywnik: 'kitchenGardenHa',
  pastwisko: 'pastureHa',
  laka: 'meadowHa',
  udzialIII: 'soilClassIIIShare',
  udzialV: 'soilClassVShare',
  udzialVI: 'soilClassVIShare',
  plodLat: 'rotationFields',
  zbozaUdzial: 'cerealShare',
  krowy: 'dairyCows',
  mleko: 'milkPerCow',
  mlekoUzyt: 'milkUsedShare',
  ser: 'cheeseShare',
  cenaMleka: 'milkPrice',
  cenaSera: 'cheesePrice',
  wydSera: 'cheeseYield',
  laktacje: 'lactationsPerCow',
  byk: 'ownBull',
  owiesKrowa: 'oatsPerCow',
  cenaCielaka: 'calfPrice',
  cenaKrowyBrak: 'cullCowPrice',
  kury: 'layingHens',
  niesnosc: 'eggsPerHen',
  cenaJaja: 'eggPrice',
  jajaSprz: 'eggsSoldShare',
  paszaKura: 'henFeedGramsPerDay',
  oszczPast: 'rangeFeedSaving',
  wymianaKur: 'flockReplacementYears',
  wylegWlasny: 'ownHatching',
  cenaKoguta: 'cockerelPrice',
  paszaKogut: 'cockerelGrainKg',
  paszaKurka: 'pulletGrainKg',
  kWylegSzt: 'hatchingCostPerChick',
  hWylegSzt: 'hatchingHoursPerChick',
  tunelZima: 'winterPolytunnel',
  kSciolkaTunel: 'tunnelBeddingCostPerHen',
  cenaKurki: 'pulletPrice',
  brojlery: 'broilers',
  wagaTuszki: 'broilerCarcassKg',
  cenaTuszki: 'broilerPricePerKg',
  paszaBrojler: 'broilerFeedKg',
  gesi: 'geese',
  cenaGesi: 'goosePrice',
  kaczki: 'ducks',
  wagaKaczki: 'duckCarcassKg',
  cenaKaczki: 'duckPricePerKg',
  paszaKaczka: 'duckGrainKg',
  indyki: 'turkeys',
  wagaIndyka: 'turkeyCarcassKg',
  cenaIndyka: 'turkeyPricePerKg',
  paszaIndyk: 'turkeyGrainKg',
  perliczki: 'guineaFowl',
  wagaPerliczki: 'guineaFowlCarcassKg',
  cenaPerliczki: 'guineaFowlPricePerKg',
  paszaPerliczka: 'guineaFowlGrainKg',
  kroliki: 'rabbits',
  odchowKrol: 'rabbitsRearedPerDoe',
  cenaKrol: 'rabbitPrice',
  mamki: 'sucklerCows',
  sprzOdsadki: 'weanersSoldShare',
  wagaOdsadka: 'weanerWeightKg',
  cenaOdsadka: 'weanerPricePerKg',
  wagaOpas: 'finisherWeightKg',
  opasyMieso: 'finishersSoldAsMeatShare',
  cenaWolowiny: 'beefBoxPricePerKg',
  cenaZywcaOpas: 'finisherLivePricePerKg',
  wydRzOpas: 'finisherKillingOut',
  kBydloMies: 'beefCattleCostPerHead',
  kUbojOpas: 'finisherSlaughterCost',
  hMamka: 'hoursPerSucklerCow',
  hOpas: 'hoursPerFinisher',
  owce: 'sheep',
  wykoty: 'lambingsPerEwe',
  odchowJag: 'lambsPerLambing',
  cenaJag: 'lambLivePrice',
  jagMieso: 'lambsSoldAsMeatShare',
  wagaJag: 'lambLiveWeightKg',
  cenaMiesaJag: 'lambMeatPricePerKg',
  wydRzeznaJag: 'lambKillingOut',
  kUbojJag: 'lambSlaughterCost',
  kRozbior: 'butcheryCostPerKg',
  odlRzeznia: 'abattoirDistanceKm',
  jagNaKurs: 'lambsPerAbattoirTrip',
  kKm: 'trailerCostPerKm',
  remontOwiec: 'eweReplacementShare',
  kozy: 'goats',
  kozySprz: 'kidsSoldShare',
  wagaKozla: 'kidCarcassKg',
  cenaKoziny: 'kidMeatPricePerKg',
  swinie: 'pigsForHome',
  swinieSprz: 'pigsForSale',
  wagaTuszySw: 'pigCarcassKg',
  cenaWieprzowiny: 'porkBoxPricePerKg',
  kUbojSw: 'pigSlaughterCost',
  kUbojKoz: 'kidSlaughterCost',
  konie: 'horses',
  kKon: 'horseCost',
  hKon: 'hoursPerHorse',
  warzywaSprz: 'marketGardenHa',
  cenaWarzywHa: 'vegetableSalesPerHa',
  kWarzywaProc: 'vegetableCostShare',
  hWarzywaHa: 'vegetableHoursPerHa',
  owoceSprz: 'fruitSoldShare',
  plonSad: 'orchardYield',
  cenaOwocow: 'fruitPricePerKg',
  kOwocProc: 'fruitCostShare',
  hOwocT: 'fruitHoursPerTonne',
  klody: 'mushroomLogs',
  plonKloda: 'mushroomYieldPerLog',
  cenaGrzybow: 'mushroomPrice',
  kKloda: 'mushroomLogCost',
  hKloda: 'mushroomLogHours',
  ule: 'beehives',
  miodUl: 'honeyPerHive',
  cenaMiodu: 'honeyPrice',
  kUl: 'hiveCost',
  hUl: 'hiveHours',
  przetwGesi: 'geeseProcessedShare',
  wartPrzetGes: 'processedValuePerGoose',
  przetwKaczki: 'ducksProcessedShare',
  wartPrzetKaczka: 'processedValuePerDuck',
  przetwJag: 'lambProcessedShare',
  wartPrzetJag: 'processedValuePerLambKg',
  kPrzetwProc: 'processingMaterialsShare',
  hPrzetwGes: 'processingHoursPerGoose',
  hPrzetwKaczka: 'processingHoursPerDuck',
  hPrzetwJagKg: 'processingHoursPerLambKg',
  hPrzetwStale: 'processingFixedHours',
  wysylka: 'shippedShare',
  kPaczki: 'parcelCost',
  oplataKlienta: 'shippingFeeCharged',
  paczkaKg: 'parcelWeightKg',
  hPaczka: 'hoursPerParcel',
  dniWypasu: 'grazingDays',
  wspolWypas: 'mixedGrazingBonus',
  plonPast: 'pastureYield',
  plonLaki: 'meadowYield',
  plonKoniczyny: 'cloverYield',
  plonZboz: 'cerealYield',
  plonSlomy: 'strawYield',
  kOrne: 'arableCostPerHa',
  kLaka: 'meadowCostPerHa',
  kPast: 'pastureCostPerHa',
  kKrowa: 'costPerCow',
  kInsem: 'inseminationCost',
  kByk: 'bullCost',
  kMlekoOpak: 'milkPackagingCostPerLitre',
  kSer: 'cheeseCostPerKg',
  kKuraDod: 'henExtrasCost',
  kOpakJaj: 'eggPackagingCost',
  kBrojler: 'costPerBroiler',
  kGes: 'costPerGoose',
  kKaczka: 'costPerDuck',
  kIndyk: 'costPerTurkey',
  kPerliczka: 'costPerGuineaFowl',
  kKrolik: 'costPerRabbitDoe',
  kOwca: 'costPerEwe',
  kKoza: 'costPerGoat',
  kSwinia: 'costPerPig',
  kStale: 'fixedCosts',
  kSprzedaz: 'salesCosts',
  kEnergia: 'energyCosts',
  cenaZiarnaKup: 'grainPurchasePrice',
  cenaSianaKup: 'hayPurchasePrice',
  trociny: 'sawdustForStraw',
  cenaTrocin: 'sawdustPrice',
  trocinyNaSlome: 'sawdustPerStrawTonne',
  cenaSlomyKup: 'strawPurchasePrice',
  iWiata: 'investCattleShed',
  iOwczarnia: 'investSheepShed',
  iKurnik: 'investHenHouse',
  iBrojl: 'investBroilerPens',
  iDrobInny: 'investOtherPoultryShelters',
  iKrolik: 'investRabbitHutches',
  iOgrodz: 'investElectricFencing',
  iWoda: 'investPastureWater',
  iMleczarnia: 'investDairy',
  iSerownia: 'investCheeseRoom',
  iMaszyny: 'investMachinery',
  iWarzywa: 'investMarketGarden',
  iUl: 'investBeehive',
  iWyleg: 'investHatchery',
  iTunelDrob: 'investPoultryTunnel',
  iKon: 'investHorseStable',
  iPrzetw: 'investProcessingRoom',
  eko: 'organicPayment',
  premiaObsada: 'livestockDensityBonus',
  miedzyplony: 'catchCrops',
  wegObornik: 'carbonManure',
  wegStruktura: 'carbonCropDiversity',
  wartPkt: 'ecoSchemePointValue',
  kMiedzyplon: 'catchCropCostPerHa',
  hMiedzyplon: 'catchCropHoursPerHa',
  paszaMiedzyplon: 'catchCropForageYield',
  mpMix: 'catchCropMix',
  poplonScier: 'stubbleCrop',
  scMix: 'stubbleCropMix',
  paszaPoplon: 'stubbleCropForageYield',
  kPoplon: 'stubbleCropCostPerHa',
  ekstTUZ: 'extensiveGrasslandScheme',
  mlodyRolnik: 'youngFarmerEligible',
  onw: 'lessFavouredAreaRate',
  dbKrowy: 'welfareCowsGrazing',
  dbKrowyPow: 'welfareCowsSpace',
  dbOwceKozy: 'welfareSheepGoats',
  dbKury: 'welfareHens',
  dobrostan: 'otherWelfarePayments',
  hKrowyStale: 'dairyFixedHours',
  hKrowa: 'hoursPerCow',
  hSer: 'cheeseHoursPer100Litres',
  hSprzMleko: 'milkSalesHoursPer100Litres',
  hSprzJaja: 'eggSalesHoursPer100',
  hSprzStale: 'salesFixedHours',
  hKuryStale: 'hensFixedHours',
  hKura: 'hoursPerHen',
  hBrojler: 'hoursPerBroiler',
  hGes: 'hoursPerGoose',
  hKaczka: 'hoursPerDuck',
  hIndyk: 'hoursPerTurkey',
  hPerliczka: 'hoursPerGuineaFowl',
  hKrolik: 'hoursPerRabbitDoe',
  hOwca: 'hoursPerEwe',
  hKursRzeznia: 'abattoirTripHours',
  hSprzMieso: 'lambSalesHoursPerLamb',
  hKoza: 'hoursPerGoat',
  hSwinia: 'hoursPerPig',
  hSiano: 'hayHoursPerHa',
  hZboza: 'cerealHoursPerHa',
  hOgolne: 'generalHours',
  hOgrod: 'gardenHoursPerHa',
  celZBudzetu: 'targetFromHouseholdBudget',
  wydDom: 'householdMonthlySpending',
  zapasDom: 'householdSafetyMargin',
  odkladDom: 'householdSavings',
  gotowkaStart: 'openingCash',
  dzieci800: 'childBenefitChildren',
  gCeny: 'pessimisticPriceDrop',
  gPlony: 'pessimisticYieldDrop',
  gWyd: 'pessimisticAnimalOutputDrop',
  gGodz: 'pessimisticExtraHours',
  gKoszty: 'pessimisticCostIncrease',
};

/**
 * Returns settings keyed by current parameter ids.
 * @param {object} saved - settings that may use the old ids
 * @returns {object}
 */
function migrateLegacyParameterIds(saved) {
  const migrated = {};
  for (const [key, value] of Object.entries(saved || {})) migrated[LEGACY_PARAMETER_IDS[key] || key] = value;
  return mergeSplitParameters(migrated);
}

/** Location ids renamed after version 3 was first published: old id → new id. */
const RENAMED_LOCATIONS = { boleslawiecJeleniaGora: 'sudetenForeland' };

/**
 * Parameters replaced in version 3: pigs for the household and for sale became one number of
 * pigs, and the soil class shares of the whole farm became shares for each land use.
 */
function mergeSplitParameters(settings) {
  const merged = { ...settings };
  if ('pigsForHome' in merged || 'pigsForSale' in merged) {
    // the old default of two pigs for the household is not a choice the user made
    const pigsForHome = merged.pigsForHome === 2 ? 0 : merged.pigsForHome || 0;
    merged.pigs = pigsForHome + (merged.pigsForSale || 0);
    delete merged.pigsForHome;
    delete merged.pigsForSale;
  }
  if (merged.location in RENAMED_LOCATIONS) merged.location = RENAMED_LOCATIONS[merged.location];
  const oldSoilShares = { III: 'soilClassIIIShare', V: 'soilClassVShare', VI: 'soilClassVIShare' };
  for (const [soilClass, oldId] of Object.entries(oldSoilShares)) {
    if (!(oldId in merged)) continue;
    // the old default of 20% class V soil is not a choice the user made
    const share = oldId === 'soilClassVShare' && merged[oldId] === 20 ? 0 : merged[oldId];
    for (const landUse of SOIL_LAND_USES) merged[soilShareId(landUse, soilClass)] = share;
    delete merged[oldId];
  }
  return merged;
}

/**
 * Reads the contents of a settings file saved by any version of the app.
 * Version 1 used Polish field names ("nazwa", "ustawienia") and Polish parameter ids.
 * @param {object} contents - parsed JSON of the file
 * @returns {{name: string, settings: object}} settings keyed by current parameter ids
 */
function readSettingsFile(contents) {
  const name = contents.name || contents.nazwa || '';
  const settings = contents.settings || contents.ustawienia || contents;
  return { name, settings: migrateLegacyParameterIds(settings) };
}

/** Version of the default values; settings saved before it are moved to the new defaults below. */
const DEFAULTS_VERSION = 4;

/** Defaults changed in each version: id → [old default, new default]. */
const CHANGED_DEFAULTS_BY_VERSION = {
  2: {
    fullTimeWorkers: [2, 1],
    halfTimeWorkers: [2, 1],
    quarterTimeWorkers: [3, 0],
    householdMonthlySpending: [5100, 5000],
    pessimisticYieldDrop: [17, 20],
    minimumNetIncome: [120000, 60000],
    energyCosts: [2500, 3500],
    vegetableHoursPerHa: [3000, 4000],
    ecoSchemePointValue: [100, 93],
  },
  3: {
    ownedHa: [14, 12],
    layingHens: [200, 50],
    sheep: [12, 0],
    goats: [3, 0],
    grazingDays: [200, 195],
    milkUsedShare: [85, 88],
    eggsSoldShare: [90, 96],
    porkBoxPricePerKg: [22, 26],
    kidsSoldShare: [0, 80],
  },
  4: {
    ecoSchemePointValue: [93, 96.86],
  },
};

/**
 * Returns settings saved with older defaults, with every value the user never changed (still at
 * the old default) moved to the new default.
 * @param {object} saved - settings keyed by current parameter ids
 * @param {number} savedVersion - DEFAULTS_VERSION the settings were saved with (1 if unknown)
 */
function migrateChangedDefaults(saved, savedVersion) {
  const migrated = { ...saved };
  for (const [version, changes] of Object.entries(CHANGED_DEFAULTS_BY_VERSION)) {
    if (savedVersion >= +version) continue;
    for (const [id, [oldDefault, newDefault]] of Object.entries(changes))
      if (migrated[id] === oldDefault) migrated[id] = newDefault;
  }
  return migrated;
}
