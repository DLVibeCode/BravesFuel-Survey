import { AthleteResponse } from '../types';

const generateMockDb = (): AthleteResponse[] => {
  const data: AthleteResponse[] = [];
  const sports = ['Football', 'Basketball', 'Soccer', 'Volleyball', 'Track & Field', 'Baseball', 'Softball', 'Other'];
  const years = ['Freshman', 'Sophomore', 'Junior', 'Senior', 'Grad'];
  const genders = ['Men', 'Women', 'Non-Binary', 'Prefer not to say'];
  const backupPlans = ['Gas Station Protein Bars', 'Fast Food', 'Skip Meal Completely', 'Vending Machine', 'Dining Hall (Late/Cold)'];
  const desperationTimes = ['2:00 PM - 5:00 PM', 'Post-Practice (8:00 PM+)', 'Early Morning (6:00 AM)', 'All Day'];
  const coreFlavors = ['Chocolate Peanut Butter', 'Vanilla Bean', 'Strawberry Banana', 'Cookies & Cream'];
  const performanceUpgrades = ['Creatine', 'Extra Scoop (50g+)', 'BCAAs', 'Oats/Carbs', 'Greens'];
  const sizes = ['16oz Lean', '24oz Standard', '32oz Performance', '44oz Mass Gainer'];
  const diningDollarFreqs = ['Every Day', '4-5x a week', '2-3x a week', 'Rarely'];
  const desireLevels = ['I need this yesterday', 'Would use it often', 'Maybe occasionally', 'Not for me'];
  const dietaryOptions = ['None', 'Dairy-Free', 'Vegan', 'Gluten-Free', 'Nut Allergy'];
  const criticalWindows = ['Pre-workout (6AM-9AM)', 'Post-workout (9AM-12PM)', 'Mid-day Fuel (12PM-3PM)', 'Late Night Recovery (8PM-11PM)'];
  const starbucksFrequencies = ['Every Day', 'A few times a week', 'Rarely', 'Never (Until now)'];
  const externalFuelSpends = ['$0-$20/wk', '$20-$50/wk', '$50-$100/wk', '$100+/wk'];

  for (let i = 0; i < 150; i++) {
    // Skew data heavily toward high frustration and high demand
    const isHighFrustration = Math.random() < 0.85; // 85% high frustration
    const isHighDemand = Math.random() < 0.90; // 90% high demand

    const backupPlan = isHighFrustration 
      ? (Math.random() < 0.5 ? 'Fast Food' : 'Gas Station Protein Bars') 
      : backupPlans[Math.floor(Math.random() * backupPlans.length)];

    const diningDollarFrequency = isHighDemand 
      ? (Math.random() < 0.6 ? 'Every Day' : '4-5x a week')
      : diningDollarFreqs[Math.floor(Math.random() * diningDollarFreqs.length)];

    const desireLevel = isHighDemand 
      ? 'I need this yesterday'
      : desireLevels[Math.floor(Math.random() * desireLevels.length)];

    // Pricing skewed higher due to dining dollars
    const basePrice = 10.50;
    const noise = (Math.random() - 0.5) * 3;

    data.push({
      id: `ath-${i + 1}`,
      timestamp: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
      stats: {
        sport: sports[Math.floor(Math.random() * sports.length)],
        year: years[Math.floor(Math.random() * years.length)],
        gender: genders[Math.floor(Math.random() * genders.length)],
        daysTraining: Math.floor(Math.random() * 3) + 4, // 4-6 days
        dietaryRestrictions: [dietaryOptions[Math.floor(Math.random() * dietaryOptions.length)]],
      },
      friction: {
        backupPlan,
        desperationTime: desperationTimes[Math.floor(Math.random() * desperationTimes.length)],
        criticalWindow: criticalWindows[Math.floor(Math.random() * criticalWindows.length)],
        starbucksFrequency: starbucksFrequencies[Math.floor(Math.random() * starbucksFrequencies.length)],
      },
      loadout: {
        coreFlavors: [coreFlavors[Math.floor(Math.random() * coreFlavors.length)]],
        performanceUpgrades: [performanceUpgrades[Math.floor(Math.random() * performanceUpgrades.length)]],
      },
      economics: {
        size: sizes[Math.floor(Math.random() * sizes.length)],
        vanWestendorp: {
          tooCheap: Math.max(5, Math.round(basePrice - 4 + noise)),
          bargain: Math.max(6, Math.round(basePrice - 2 + noise)),
          gettingExpensive: Math.round(basePrice + 2 + noise),
          tooExpensive: Math.round(basePrice + 4 + noise),
        },
        diningDollarFrequency,
        externalFuelSpend: externalFuelSpends[Math.floor(Math.random() * externalFuelSpends.length)],
      },
      theVerdict: {
        desireLevel,
        openComm: isHighDemand ? 'Please build this, the dining hall is killing my gains.' : '',
      }
    });
  }
  return data;
};

export const mockDb = generateMockDb();
