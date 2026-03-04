export interface Stats {
  sport: string;
  year: string;
  gender: string;
  daysTraining: number;
  dietaryRestrictions: string[];
}

export interface Friction {
  backupPlan: string;
  desperationTime: string;
  criticalWindow: string;
  starbucksFrequency: string;
}

export interface Loadout {
  coreFlavors: string[];
  performanceUpgrades: string[];
}

export interface VanWestendorp {
  tooCheap: number;
  bargain: number;
  gettingExpensive: number;
  tooExpensive: number;
}

export interface Economics {
  size: string;
  vanWestendorp: VanWestendorp;
  diningDollarFrequency: string;
  externalFuelSpend: string;
}

export interface TheVerdict {
  desireLevel: string;
  openComm: string;
}

export interface AthleteResponse {
  id: string;
  timestamp: string;
  stats: Stats;
  friction: Friction;
  loadout: Loadout;
  economics: Economics;
  theVerdict: TheVerdict;
}
