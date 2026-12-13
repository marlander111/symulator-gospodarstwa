// Subsidy rates and rules in PLN.
// - Direct payments and coupled support for 2026: final rates, MRiRW regulations of 24 November 2026
//   (Dz.U. 2026 poz. 1560–1565, EUR at 4.3690 PLN).
// - Organic farming: rates of the CAP Strategic Plan 2023–2027 (gov.pl/web/rolnictwo/rolnictwo-ekologiczne2),
//   conditions as described by ARiMR (gov.pl/web/arimr/ogolne-zasady4), checked December 2026.
// - Animal welfare: the last published rates, for 2025 (MRiRW regulation of 22 April 2026,
//   Dz.U. 2026 poz. 560); the 2026 ones come only with the final payments in spring 2027.

const SUBSIDY_RATES = {
  // area payments, per hectare of farmed land
  basicPayment: 505.67, // basic income support 455.51 (poz. 1560) + complementary basic payment 50.16 (poz. 1565)
  redistributive: 187.03, // first 30 ha only (poz. 1561)
  youngFarmer: 259.69, // poz. 1562

  // coupled support, per animal (poz. 1563)
  dairyCows: 425.93, // cows older than 24 months
  beefCattle: 332.91, // cattle up to 24 months
  sheep: 113.72, // from 10 ewes
  goats: 49.67, // from 5 goats

  // organic farming after conversion, per hectare
  organicGrassland: 1043,
  organicArable: 1571, // agricultural crops: cereals
  organicForage: 1504, // forage crops on arable land: clover, fodder roots
  organicOrchard: 1961,
  organicVegetables: 2391,
  organicSmallFarm: 1640, // package for small organic farms, every crop group
  livestockBonus: 573, // organic crop and livestock farm at 0.3–1.5 LU/ha

  // eco-schemes, per hectare: extensive grassland with livestock, 5 points × 96.86 PLN (poz. 1564)
  extensiveGrasslandScheme: 484.3,

  // animal welfare 2025, per animal; cattle practices are points × 80.83 PLN (poz. 560)
  welfareCowGrazing: 250.57, // 3.1 points
  welfareCowBedding: 80.83, // 1 point
  welfareCowSpace: 557.72, // 6.9 points, rounded down as ARiMR does
  welfareEwe: 124.89,
  welfareGoat: 120.61,
  welfareHen: 11.43,
};

/** Organic payment per hectare during conversion: the first 3 years of the commitment. */
const ORGANIC_CONVERSION_RATES = {
  organicGrassland: 1043,
  organicArable: 1697,
  organicForage: 1638,
  organicOrchard: 3105,
  organicVegetables: 3021,
};

/** Conditions of the organic payment (CAP Strategic Plan 2023–2027, as described by ARiMR). */
const ORGANIC_RULES = {
  // grassland and forage crops are paid up to (livestock units ÷ 0.3) hectares
  livestockUnitsPerForageHa: 0.3,
  // crop-and-livestock bonus: livestock units per hectare of all farmed land
  bonusMinLivestockUnitsPerHa: 0.3,
  bonusMaxLivestockUnitsPerHa: 1.5,
  // package for small farms: farmed land at most 10 ha, grassland paid on at most 20% of the area
  smallFarmMaxHa: 10,
  smallFarmMaxGrasslandShare: 0.2,
};

/** Coupled support for cows and for young cattle: paid for at most this many head of each. */
const COUPLED_CATTLE_MAX_HEAD = 20;

/** Eco-scheme "carbon farming": points per hectare and the share of farmed land needed to qualify. */
const CARBON_FARMING = {
  catchCropPointsPerHa: 5,
  manurePointsPerHa: 2,
  cropDiversityPointsPerHa: 3,
  extensiveGrasslandPointsPerHa: 5,
  minimumShareOfFarmedArea: 0.25,
};

/** Monthly child benefit ("800+") per child, PLN. */
const CHILD_BENEFIT_PER_MONTH = 800;
