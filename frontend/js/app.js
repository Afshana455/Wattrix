// Main Application Logic with Control Panel Integration
class WattrixApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.appliances = { ...APPLIANCES_DATA };
        this.powerRate = POWER_RATE;
        this.startTimes = {};
        this.updateInterval = null;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.showWelcomeScreen();
        this.startRealTimeUpdates();
    }
    
    setupEventListeners() {
        // Welcome screen
        const enterBtn = document.getElementById('enterBtn');
        if (enterBtn) {
            enterBtn.addEventListener('click', () => this.enterApp());
        }
        
        // Navigation
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const page = item.dataset.page;
                if (page) {
                    this.navigateToPage(page);
                }
            });
        });
        
        // Control panel
        const controlPanelBtn = document.getElementById('controlPanelBtn');
        if (controlPanelBtn) {
            controlPanelBtn.addEventListener('click', () => this.openControlPanel());
        }
        
        // Settings
        const powerRateInput = document.getElementById('powerRate');
        if (powerRateInput) {
            powerRateInput.addEventListener('change', (e) => {
                this.powerRate = parseFloat(e.target.value) || POWER_RATE;
                this.updateDashboard();
            });
        }
        
        // Chart controls
        const chartBtns = document.querySelectorAll('.chart-btn');
        chartBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const chartType = btn.dataset.chart;
                if (chartType) {
                    this.switchChart(chartType);
                }
            });
        });
    }
    
    showWelcomeScreen() {
        const welcomeScreen = document.getElementById('welcomeScreen');
        const mainApp = document.getElementById('mainApp');
        
        if (welcomeScreen) welcomeScreen.classList.remove('hidden');
        if (mainApp) mainApp.classList.add('hidden');
    }
    
    enterApp() {
        const welcomeScreen = document.getElementById('welcomeScreen');
        const mainApp = document.getElementById('mainApp');
        
        if (welcomeScreen) {
            welcomeScreen.style.animation = 'fadeOut 0.5s ease-out forwards';
            setTimeout(() => {
                welcomeScreen.classList.add('hidden');
                if (mainApp) {
                    mainApp.classList.remove('hidden');
                    mainApp.style.animation = 'fadeIn 0.5s ease-out forwards';
                }
                this.initializeApp();
            }, 500);
        }
    }
    
    initializeApp() {
        // Sync with APPLIANCES_DATA from control panel
        this.appliances = { ...APPLIANCES_DATA };
        
        this.updateDashboard();
        this.renderPowerConsumption();
        this.renderApplianceStatus();
        this.renderApplianceBill();
        this.renderAIAnalytics();
        
        // Initialize charts if available
        if (typeof window.ChartsManager !== 'undefined') {
            window.ChartsManager.initializeCharts();
        }
    }
    
    navigateToPage(pageId) {
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        document.querySelector(`[data-page="${pageId}"]`).classList.add('active');
        
        // Update pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        const targetPage = document.getElementById(pageId);
        if (targetPage) {
            targetPage.classList.add('active');
            targetPage.style.animation = 'fadeIn 0.5s ease-out';
        }
        
        this.currentPage = pageId;
        
        // Update page-specific content
        if (pageId === 'dashboard') {
            this.updateDashboard();
        } else if (pageId === 'power-consumption') {
            this.renderPowerConsumption();
        } else if (pageId === 'appliance-status') {
            this.renderApplianceStatus();
        } else if (pageId === 'appliance-bill') {
            this.renderApplianceBill();
        } else if (pageId === 'ai-analytics') {
            this.renderAIAnalytics();
        } else if (pageId === 'graphical-reports' && typeof window.ChartsManager !== 'undefined') {
            window.ChartsManager.updateReportChart('usage');
        }
    }
    
    updateDashboard() {
        // Sync with latest appliance data
        this.appliances = { ...APPLIANCES_DATA };
        
        const totalPower = this.calculateTotalPower();
        const averagePower = this.calculateAveragePower();
        const dailyCost = this.calculateDailyCost();
        
        // Update stat cards
        this.updateElement('currentPower', `${totalPower.toFixed(1)}`);
        this.updateElement('averagePower', `${averagePower.toFixed(1)}`);
        this.updateElement('dailyCost', `₹${dailyCost.toFixed(0)}`);
        
        // Update power chart if available
        if (typeof window.ChartsManager !== 'undefined') {
            window.ChartsManager.updatePowerChart();
        }
    }
    
    renderPowerConsumption() {
        const powerGrid = document.getElementById('powerGrid');
        if (!powerGrid) return;
        
        powerGrid.innerHTML = '';
        
        Object.keys(this.appliances).forEach(key => {
            const appliance = this.appliances[key];
            
            // Calculate current power consumption
            let currentPower = 0;
            if (appliance.status) {
                currentPower = appliance.baseConsumption;
            }
            
            // Calculate runtime if appliance is on
            let runtime = '';
            if (appliance.status && appliance.startTime) {
                const runTimeSeconds = (Date.now() - appliance.startTime) / 1000;
                const hours = Math.floor(runTimeSeconds / 3600);
                const minutes = Math.floor((runTimeSeconds % 3600) / 60);
                runtime = `Running: ${hours}h ${minutes}m`;
            }
            
            const card = this.createApplianceCard(
                appliance, 
                `${currentPower.toFixed(0)}W`, 
                appliance.status ? 'on' : 'off',
                runtime,
                appliance.totalKW
            );
            powerGrid.appendChild(card);
        });
    }
    
    renderApplianceStatus() {
        const statusGrid = document.getElementById('statusGrid');
        if (!statusGrid) return;
        
        statusGrid.innerHTML = '';
        
        Object.keys(this.appliances).forEach(key => {
            const appliance = this.appliances[key];
            const statusCard = document.createElement('div');
            statusCard.className = 'status-card animate-slide-up';
            
            // Calculate total runtime
            let totalRuntime = appliance.totalTime;
            if (appliance.status && appliance.startTime) {
                totalRuntime += (Date.now() - appliance.startTime) / (1000 * 60); // minutes
            }
            
            const hours = Math.floor(totalRuntime / 60);
            const minutes = Math.floor(totalRuntime % 60);
            
            statusCard.innerHTML = `
                <div class="status-info">
                    <div class="${appliance.icon}"></div>
                    <div>
                        <span class="appliance-name">${appliance.name}</span>
                        <div class="status-details">
                            <small>Total Runtime: ${hours}h ${minutes}m</small>
                            <small>Total Energy: ${appliance.totalKW.toFixed(3)} kWh</small>
                        </div>
                    </div>
                </div>
                <div class="status-indicator ${appliance.status ? 'on' : ''}"></div>
            `;
            
            statusGrid.appendChild(statusCard);
        });
    }

    renderApplianceBill() {
        // Sync with latest control panel data
        this.appliances = { ...APPLIANCES_DATA };
        
        // Calculate total bill using government tariff
        const totalKWh = this.calculateTotalKWh();
        const totalBill = this.calculateGovernmentBill(totalKWh);
        
        this.updateElement('totalBill', `₹${totalBill.toFixed(0)}`);
        
        const billBreakdown = document.getElementById('billBreakdown');
        if (!billBreakdown) return;
        
        billBreakdown.innerHTML = '';
        
        // Add government tariff explanation
        const tariffExplanation = document.createElement('div');
        tariffExplanation.className = 'tariff-explanation';
        tariffExplanation.innerHTML = `
            <h4>Government Electricity Tariff (Tamil Nadu)</h4>
            <div class="current-usage">
                <strong>Current Total Usage: ${totalKWh.toFixed(3)} kWh</strong>
            </div>
            <div class="tariff-slabs">
                <div class="tariff-slab">0-100 units: FREE</div>
                <div class="tariff-slab">101-200 units: ₹2.25/unit</div>
                <div class="tariff-slab">201-400 units: ₹4.5/unit</div>
                <div class="tariff-slab">401-500 units: ₹6/unit</div>
                <div class="tariff-slab">501-600 units: ₹6/unit</div>
                <div class="tariff-slab">601-800 units: ₹9/unit</div>
                <div class="tariff-slab">801+ units: ₹11/unit</div>
            </div>
            <div class="bill-breakdown-detail">
                ${this.generateBillBreakdownText(totalKWh)}
            </div>
        `;
        billBreakdown.appendChild(tariffExplanation);
        
        // Add individual appliance consumption
        Object.keys(this.appliances).forEach(key => {
            const appliance = this.appliances[key];
            let applianceKWh = appliance.totalKW;
            
            // Add current session if running
            if (appliance.status && appliance.startTime) {
                const currentSessionMinutes = (Date.now() - appliance.startTime) / (1000 * 60);
                applianceKWh += (appliance.powerPerMinute * currentSessionMinutes) / 1000;
            }
            
            if (applianceKWh > 0) {
                const billItem = document.createElement('div');
                billItem.className = 'bill-item animate-slide-left';
                
                billItem.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <div class="${appliance.icon}"></div>
                        <div>
                            <strong>${appliance.name}</strong>
                            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
                                ${applianceKWh.toFixed(3)} kWh
                            </p>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <strong style="color: var(--rich-blue);">Contribution to bill</strong>
                    </div>
                `;
                
                billBreakdown.appendChild(billItem);
            }
        });
    }

    // Add this new function to generate detailed bill breakdown
    generateBillBreakdownText(totalKWh) {
        if (!window.ELECTRICITY_TARIFF) return '';
        
        let breakdown = '<div class="bill-calculation"><h5>Bill Calculation:</h5>';
        let remainingUnits = totalKWh;
        let runningTotal = 0;
        
        for (const slab of window.ELECTRICITY_TARIFF.slabs) {
            if (remainingUnits <= 0) break;
            
            const slabUnits = Math.min(remainingUnits, slab.max - slab.min + 1);
            const slabCost = slabUnits * slab.rate;
            
            if (slabUnits > 0) {
                breakdown += `<div class="slab-calculation">
                    ${slab.min}-${slab.max === Infinity ? '∞' : slab.max} units: 
                    ${slabUnits.toFixed(2)} × ₹${slab.rate} = ₹${slabCost.toFixed(2)}
                </div>`;
            }
            
            runningTotal += slabCost;
            remainingUnits -= slabUnits;
            
            if (slab.max === Infinity) break;
        }
        
        breakdown += `<div class="total-calculation"><strong>Total Bill: ₹${runningTotal.toFixed(2)}</strong></div>`;
        breakdown += '</div>';
        
        return breakdown;
    }

    async renderAIAnalytics() {
        const insightsList = document.getElementById('insightsList');
        const recommendationsList = document.getElementById('recommendationsList');
        if (!insightsList || !recommendationsList) return;
        
        insightsList.innerHTML = '';
        recommendationsList.innerHTML = '';
        
        // Generate AI insights based on current usage
        const totalPower = this.calculateTotalPower();
        const totalKWh = this.calculateTotalKWh();
        const totalBill = this.calculateGovernmentBill();
        const highPowerAppliances = [];
        
        Object.keys(this.appliances).forEach(key => {
            const appliance = this.appliances[key];
            if (appliance.status && appliance.baseConsumption > 1000) {
                highPowerAppliances.push(appliance);
            }
        });
        
        // Enhanced Insights with bill information
        const insights = [
            `Current total power consumption: ${totalPower.toFixed(0)}W`,
            `Total energy consumed: ${totalKWh.toFixed(3)} kWh`,
            `Estimated electricity bill: ₹${totalBill.toFixed(0)}`,
            `Active appliances: ${Object.values(this.appliances).filter(a => a.status).length}`,
        ];
        
        if (highPowerAppliances.length > 0) {
            insights.push(`High-power devices: ${highPowerAppliances.map(a => a.name).join(', ')}`);
        }
        
        insights.forEach(insight => {
            const insightItem = document.createElement('div');
            insightItem.className = 'insight-item animate-fade-in';
            insightItem.innerHTML = `
            <div class="insight-title">💡 Smart Energy Insight</div>
            <div class="insight-description">${insight}</div>
            `;
            insightsList.appendChild(insightItem);
        });
        
        // Show loading for AI recommendations
        const loadingItem = document.createElement('div');
        loadingItem.className = 'recommendation-item animate-fade-in';
        loadingItem.innerHTML = `
        <div class="recommendation-title">🤖 AI Recommendations</div>
        <div class="recommendation-description">Generating personalized energy saving tips...</div>
        `;
        recommendationsList.appendChild(loadingItem);
        
        // Get AI-powered recommendations
        try {
            const aiRecommendations = await this.generateAIRecommendations();
            
            // Clear loading message
            recommendationsList.innerHTML = '';
            
            // Display AI recommendations
            aiRecommendations.forEach((recommendation, index) => {
                const recommendationItem = document.createElement('div');
                recommendationItem.className = 'recommendation-item animate-fade-in';
                recommendationItem.style.animationDelay = `${index * 0.2}s`;
                recommendationItem.innerHTML = `
                <div class="recommendation-title">🤖 AI Energy Advisor</div>
                <div class="recommendation-description">${recommendation}</div>
                `;
                recommendationsList.appendChild(recommendationItem);
            });
        
        } catch (error) {
            console.error('Error loading AI recommendations:', error);
            // Show fallback recommendations
            recommendationsList.innerHTML = '';
            const fallbackRecommendations = this.getFallbackRecommendations();
            
            fallbackRecommendations.forEach(recommendation => {
                const recommendationItem = document.createElement('div');
                recommendationItem.className = 'recommendation-item animate-fade-in';
                recommendationItem.innerHTML = `
                <div class="recommendation-title">💡 Smart Recommendation</div>
                <div class="recommendation-description">${recommendation}</div>
                `;
                recommendationsList.appendChild(recommendationItem);
            });
        }
    }
    
    // Add this function inside your WattrixApp class
    async generateAIRecommendations() {
        const HF_API_URL = "https://api-inference.huggingface.co/models/your-model-name";
        const HF_API_TOKEN = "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";
        
        try {
            const response = await fetch(HF_API_URL, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${HF_API_TOKEN}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ inputs: this.appliances })
            });
            
            const result = await response.json();
            
            // If model returns array of strings:
            if (Array.isArray(result)) return result;
            
            // If model returns text in a 'generated_text' field:
            if (result.generated_text) return [result.generated_text];
            
            // Fallback
            return ["Use energy-efficient appliances", "Turn off unused devices"];
        } catch (error) {
            console.error("AI Recommendation Error:", error);
            return ["Use energy-efficient appliances", "Turn off unused devices"];
        }
    }

    getFallbackRecommendations() {
        const totalPower = this.calculateTotalPower();
        const totalKWh = this.calculateTotalKWh();
        const recommendations = [];
        
        if (totalPower > 3000) {
            recommendations.push('High power consumption detected. Consider turning off non-essential appliances.');
        }
        
        const highPowerAppliances = Object.values(this.appliances).filter(a => a.status && a.baseConsumption > 1000);
        if (highPowerAppliances.length > 2) {
            recommendations.push('Multiple high-power appliances are running. Stagger their usage to reduce peak load.');
        }
        
        const estimatedBill = this.calculateGovernmentBill();
        if (estimatedBill > 1000) {
            recommendations.push('Monthly bill projection exceeds ₹1000. Optimize usage during peak hours.');
        }
        
        if (recommendations.length === 0) {
            recommendations.push('Good energy management! Continue monitoring your usage patterns.');
        }
        
        return recommendations;
    }
    
    openControlPanel() {
        if (window.controlPanelManager) {
            window.controlPanelManager.openPanel();
        }
    }
    
    calculateTotalPower() {
        let total = 0;
        Object.values(this.appliances).forEach(appliance => {
            if (appliance.status) {
                total += appliance.baseConsumption;
            }
        });
        return total;
    }
    
    calculateTotalKWh() {
        let total = 0;
        Object.values(this.appliances).forEach(appliance => {
            total += appliance.totalKW;
            
            // Add current session if running
            if (appliance.status && appliance.startTime) {
                const currentSessionMinutes = (Date.now() - appliance.startTime) / (1000 * 60);
                total += (appliance.powerPerMinute * currentSessionMinutes * 200) / 1000;
            }
        });
        return total;
    }
    
    calculateAveragePower() {
        const activePowers = Object.values(this.appliances)
            .filter(appliance => appliance.status)
            .map(appliance => appliance.baseConsumption);
            
        if (activePowers.length === 0) return 0;
        
        const total = activePowers.reduce((sum, power) => sum + power, 0);
        return total / activePowers.length;
    }
    
    calculateDailyCost() {
        const totalKWh = this.calculateTotalKWh();
        return this.calculateGovernmentBill(totalKWh);
    }
    
    calculateGovernmentBill(totalKWh = null) {
        if (totalKWh === null) {
            totalKWh = this.calculateTotalKWh();
        }
        
        if (window.calculateGovernmentBill) {
            return window.calculateGovernmentBill(totalKWh);
        }
        
        // Fallback calculation
        return totalKWh * this.powerRate;
    }
    
    calculateApplianceBill(kWh) {
        if (window.calculateGovernmentBill) {
            return window.calculateGovernmentBill(kWh);
        }
        return kWh * this.powerRate;
    }
    
    createApplianceCard(appliance, powerText, statusClass, runtime = '', totalKWh = 0) {
        const card = document.createElement('div');
        card.className = `appliance-card animate-slide-up ${statusClass}`;
        card.innerHTML = `
            <div class="appliance-icon ${appliance.icon}"></div>
            <div class="appliance-info">
                <div class="appliance-name">${appliance.name}</div>
                <div class="appliance-power">${powerText}</div>
                <div class="appliance-status ${statusClass}">
                    ${appliance.status ? 'ON' : 'OFF'}
                </div>
                ${runtime ? `<div class="appliance-runtime">${runtime}</div>` : ''}
                <div class="appliance-total">Total: ${totalKWh.toFixed(3)} kWh</div>
            </div>
        `;
        return card;
    }
    
    updateElement(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    }
    
    startRealTimeUpdates() {
        // Update every 5 seconds to sync with control panel
        this.updateInterval = setInterval(() => {
            if (this.currentPage === 'dashboard') {
                this.updateDashboard();
            } else if (this.currentPage === 'power-consumption') {
                this.renderPowerConsumption();
            } else if (this.currentPage === 'appliance-status') {
                this.renderApplianceStatus();
            } else if (this.currentPage === 'appliance-bill') {
                this.renderApplianceBill();
            } else if (this.currentPage === 'ai-analytics') {
                this.renderAIAnalytics();
            }
        }, 5000);
    }
    
    switchChart(type) {
        if (typeof window.ChartsManager !== 'undefined') {
            window.ChartsManager.updateReportChart(type);
        }
        
        // Update active chart button
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-chart="${type}"]`).classList.add('active');
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    window.wattrixApp = new WattrixApp();
});

// Add fadeOut animation and additional styles
const appStyles = document.createElement('style');
appStyles.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    .appliance-runtime {
        font-size: 0.8rem;
        color: var(--green);
        font-weight: 600;
        margin-top: 0.25rem;
    }
    
    .appliance-total {
        font-size: 0.8rem;
        color: var(--rich-blue);
        font-weight: 600;
        margin-top: 0.25rem;
    }
    
    .status-details {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        margin-top: 0.5rem;
    }
    
    .status-details small {
        color: var(--text-light);
        font-size: 0.8rem;
    }
    
    .tariff-explanation {
        background: var(--beige);
        padding: 1.5rem;
        border-radius: var(--border-radius);
        margin-bottom: 2rem;
        border-left: 4px solid var(--rich-blue);
    }
    
    .tariff-explanation h4 {
        color: var(--rich-blue);
        margin-bottom: 1rem;
        font-size: 1.1rem;
    }
    
    .current-usage {
        background: var(--white);
        padding: 1rem;
        border-radius: 6px;
        margin: 1rem 0;
        border: 2px solid var(--green);
    }
    
    .tariff-slabs {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 0.5rem;
        margin-bottom: 1rem;
    }
    
    .tariff-slab {
        background: var(--white);
        padding: 0.75rem;
        border-radius: 6px;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--text-dark);
        border: 1px solid var(--dark-beige);
    }
    
    .bill-calculation {
        background: var(--white);
        padding: 1rem;
        border-radius: 6px;
        margin-top: 1rem;
    }
    
    .bill-calculation h5 {
        color: var(--rich-blue);
        margin-bottom: 0.5rem;
    }
    
    .slab-calculation {
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--beige);
        font-size: 0.9rem;
    }
    
    .total-calculation {
        padding: 0.5rem 0;
        font-size: 1.1rem;
        color: var(--green);
    }
`;
document.head.appendChild(appStyles);