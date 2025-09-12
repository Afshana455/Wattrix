// Appliance Data Configuration
const APPLIANCES_DATA = {
    ac: {
        name: 'Air Conditioner',
        icon: 'ac-icon',
        category: 'heavy',
        powerPerMinute: 50, // 50W per minute = 3000W/hour
        baseConsumption: 3000, // watts when running
        status: false,
        totalTime: 0, // total minutes running
        totalKW: 0, // total kilowatts consumed
        startTime: null,
        lastUpdate: null
    },
    fridge: {
        name: 'Refrigerator',
        icon: 'fridge-icon',
        category: 'essential',
        powerPerMinute: 3, // 3W per minute = 180W/hour
        baseConsumption: 180,
        status: false,
        totalTime: 0,
        totalKW: 0,
        startTime: null,
        lastUpdate: null
    },
    geyser: {
        name: 'Water Heater',
        icon: 'geyser-icon',
        category: 'heavy',
        powerPerMinute: 40, // 40W per minute = 2400W/hour
        baseConsumption: 2400,
        status: false,
        totalTime: 0,
        totalKW: 0,
        startTime: null,
        lastUpdate: null
    },
    mixer: {
        name: 'Mixer Grinder',
        icon: 'mixer-icon',
        category: 'medium',
        powerPerMinute: 8, // 8W per minute = 480W/hour
        baseConsumption: 480,
        status: false,
        totalTime: 0,
        totalKW: 0,
        startTime: null,
        lastUpdate: null
    },
    grinder: {
        name: 'Coffee Grinder',
        icon: 'grinder-icon',
        category: 'light',
        powerPerMinute: 5, // 5W per minute = 300W/hour
        baseConsumption: 300,
        status: false,
        totalTime: 0,
        totalKW: 0,
        startTime: null,
        lastUpdate: null
    },
    washingMachine: {
        name: 'Washing Machine',
        icon: 'washing-icon',
        category: 'heavy',
        powerPerMinute: 35, // 35W per minute = 2100W/hour
        baseConsumption: 2100,
        status: false,
        totalTime: 0,
        totalKW: 0,
        startTime: null,
        lastUpdate: null
    }
};

// Government Electricity Tariff Structure (Tamil Nadu)
const ELECTRICITY_TARIFF = {
    slabs: [
        { min: 0, max: 100, rate: 0 }, // Free up to 100 units
        { min: 101, max: 200, rate: 2.25 }, // ₹2.25 per unit
        { min: 201, max: 400, rate: 4.5 }, // ₹4.5 per unit
        { min: 401, max: 500, rate: 6.0 }, // ₹6 per unit
        { min: 501, max: 600, rate: 6.0 }, // ₹6 per unit
        { min: 601, max: 800, rate: 9.0 }, // ₹9 per unit
        { min: 801, max: Infinity, rate: 11.0 } // ₹11 per unit
    ]
};

// Calculate bill based on government tariff
function calculateGovernmentBill(totalUnits) {
    let totalBill = 0;
    let remainingUnits = totalUnits;
    
    for (const slab of ELECTRICITY_TARIFF.slabs) {
        if (remainingUnits <= 0) break;
        
        const slabUnits = Math.min(remainingUnits, slab.max - slab.min + 1);
        const slabCost = slabUnits * slab.rate;
        
        totalBill += slabCost;
        remainingUnits -= slabUnits;
        
        if (slab.max === Infinity) break;
    }
    
    return totalBill;
}

// Power rate for simple calculations (fallback)
const POWER_RATE = 3.5;

// Simulation settings
const SIMULATION_CONFIG = {
    updateInterval: 120000, // 2 minutes in milliseconds
    powerUpdateRate: 2, // Update every 2 minutes
    displayUpdateRate: 1000 // Update display every 1 second
};

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.APPLIANCES_DATA = APPLIANCES_DATA;
    window.ELECTRICITY_TARIFF = ELECTRICITY_TARIFF;
    window.calculateGovernmentBill = calculateGovernmentBill;
    window.POWER_RATE = POWER_RATE;
    window.SIMULATION_CONFIG = SIMULATION_CONFIG;
}