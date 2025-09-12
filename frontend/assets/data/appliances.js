// Appliance Data and Configuration
const APPLIANCES_DATA = {
    'washing-machine': {
        name: 'Washing Machine',
        powerPerMinute: 2.5, // kW per minute
        icon: 'washing-machine-icon',
        status: false,
        totalTime: 0, // in minutes
        category: 'heavy'
    },
    'ac': {
        name: 'Air Conditioner',
        powerPerMinute: 1.8,
        icon: 'ac-icon',
        status: false,
        totalTime: 0,
        category: 'heavy'
    },
    'fridge': {
        name: 'Refrigerator',
        powerPerMinute: 0.25,
        icon: 'fridge-icon',
        status: false,
        totalTime: 0,
        category: 'continuous'
    },
    'geyser': {
        name: 'Water Heater',
        powerPerMinute: 2.0,
        icon: 'geyser-icon',
        status: false,
        totalTime: 0,
        category: 'medium'
    },
    'mixer': {
        name: 'Mixer',
        powerPerMinute: 0.75,
        icon: 'mixer-icon',
        status: false,
        totalTime: 0,
        category: 'light'
    },
    'grinder': {
        name: 'Grinder',
        powerPerMinute: 0.6,
        icon: 'grinder-icon',
        status: false,
        totalTime: 0,
        category: 'light'
    }
};

// Power rate configuration (₹ per kWh)
const POWER_RATE = 3.5;

// Usage patterns for AI analytics
const USAGE_PATTERNS = {
    'washing-machine': {
        optimalTime: 'morning',
        avgUsageTime: 45, // minutes per cycle
        recommendation: 'Use during off-peak hours (6 AM - 9 AM) for cost savings'
    },
    'ac': {
        optimalTime: 'night',
        avgUsageTime: 480, // 8 hours
        recommendation: 'Set temperature to 24°C for optimal energy efficiency'
    },
    'fridge': {
        optimalTime: 'continuous',
        avgUsageTime: 1440, // 24 hours
        recommendation: 'Keep temperature at 3-4°C for best efficiency'
    },
    'geyser': {
        optimalTime: 'morning-evening',
        avgUsageTime: 30,
        recommendation: 'Use timer switch to heat water only when needed'
    },
    'mixer': {
        optimalTime: 'any',
        avgUsageTime: 10,
        recommendation: 'Use for short bursts to minimize power consumption'
    },
    'grinder': {
        optimalTime: 'any',
        avgUsageTime: 5,
        recommendation: 'Pre-soak ingredients to reduce grinding time'
    }
};

// Efficiency tips and insights
const AI_INSIGHTS = [
    {
        type: 'cost-saving',
        title: 'Peak Hour Alert',
        message: 'Your AC usage during peak hours (6 PM - 10 PM) is increasing costs by 15%',
        priority: 'high'
    },
    {
        type: 'efficiency',
        title: 'Refrigerator Optimization',
        message: 'Your fridge is consuming 12% more power than average. Check door seals.',
        priority: 'medium'
    },
    {
        type: 'usage-pattern',
        title: 'Morning Usage Spike',
        message: 'High power consumption detected between 7-9 AM due to multiple appliances',
        priority: 'low'
    },
    {
        type: 'maintenance',
        title: 'AC Filter Alert',
        message: 'AC efficiency can improve by 20% with regular filter cleaning',
        priority: 'medium'
    }
];

// Monthly recommendations
const AI_RECOMMENDATIONS = [
    {
        category: 'timing',
        title: 'Optimal Usage Schedule',
        description: 'Run washing machine during 6-9 AM for 20% cost reduction',
        savings: '₹180/month'
    },
    {
        category: 'settings',
        title: 'Temperature Adjustment',
        description: 'Set AC to 25°C instead of 22°C to save energy',
        savings: '₹250/month'
    },
    {
        category: 'usage',
        title: 'Load Optimization',
        description: 'Run washing machine with full loads to maximize efficiency',
        savings: '₹120/month'
    },
    {
        category: 'upgrade',
        title: 'Energy Star Rating',
        description: 'Consider upgrading to 5-star rated appliances for long-term savings',
        savings: '₹400/month'
    }
];

// Chart data for trends (sample data for demonstration)
const CHART_DATA = {
    hourlyUsage: [
        { time: '00:00', power: 0.8 },
        { time: '01:00', power: 0.6 },
        { time: '02:00', power: 0.5 },
        { time: '03:00', power: 0.5 },
        { time: '04:00', power: 0.5 },
        { time: '05:00', power: 0.6 },
        { time: '06:00', power: 1.2 },
        { time: '07:00', power: 2.8 },
        { time: '08:00', power: 3.5 },
        { time: '09:00', power: 2.1 },
        { time: '10:00', power: 1.8 },
        { time: '11:00', power: 2.2 },
        { time: '12:00', power: 2.8 },
        { time: '13:00', power: 3.2 },
        { time: '14:00', power: 3.8 },
        { time: '15:00', power: 4.2 },
        { time: '16:00', power: 3.9 },
        { time: '17:00', power: 4.5 },
        { time: '18:00', power: 5.2 },
        { time: '19:00', power: 4.8 },
        { time: '20:00', power: 4.1 },
        { time: '21:00', power: 3.5 },
        { time: '22:00', power: 2.8 },
        { time: '23:00', power: 1.5 }
    ],
    dailyCost: [
        { day: 'Mon', cost: 85 },
        { day: 'Tue', cost: 92 },
        { day: 'Wed', cost: 78 },
        { day: 'Thu', cost: 88 },
        { day: 'Fri', cost: 95 },
        { day: 'Sat', cost: 110 },
        { day: 'Sun', cost: 102 }
    ],
    monthlyTrend: [
        { month: 'Jan', usage: 340, cost: 1190 },
        { month: 'Feb', usage: 320, cost: 1120 },
        { month: 'Mar', usage: 380, cost: 1330 },
        { month: 'Apr', usage: 420, cost: 1470 },
        { month: 'May', usage: 480, cost: 1680 },
        { month: 'Jun', usage: 520, cost: 1820 },
        { month: 'Jul', usage: 510, cost: 1785 },
        { month: 'Aug', usage: 495, cost: 1733 },
        { month: 'Sep', usage: 460, cost: 1610 },
        { month: 'Oct', usage: 410, cost: 1435 },
        { month: 'Nov', usage: 370, cost: 1295 },
        { month: 'Dec', usage: 350, cost: 1225 }
    ]
};

// Export data for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        APPLIANCES_DATA,
        POWER_RATE,
        USAGE_PATTERNS,
        AI_INSIGHTS,
        AI_RECOMMENDATIONS,
        CHART_DATA
    };
}