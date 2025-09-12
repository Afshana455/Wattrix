// Main Application Logic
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
        const closePanelBtn = document.getElementById('closePanelBtn');
        const overlay = document.getElementById('controlPanelOverlay');
        
        if (controlPanelBtn) {
            controlPanelBtn.addEventListener('click', () => this.openControlPanel());
        }
        
        if (closePanelBtn) {
            closePanelBtn.addEventListener('click', () => this.closeControlPanel());
        }
        
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this.closeControlPanel();
                }
            });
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
        this.updateDashboard();
        this.renderPowerConsumption();
        this.renderApplianceStatus();
        this.renderApplianceBill();
        this.renderAIAnalytics();
        this.createControlPanel();
        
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
        } else if (pageId === 'graphical-reports' && typeof window.ChartsManager !== 'undefined') {
            window.ChartsManager.updateReportChart('usage');
        }
    }
    
    updateDashboard() {
        const totalPower = this.calculateTotalPower();
        const averagePower = this.calculateAveragePower();
        const dailyCost = this.calculateDailyCost();
        
        // Update stat cards
        this.updateElement('currentPower', `${totalPower.toFixed(1)}W`);
        this.updateElement('averagePower', `${averagePower.toFixed(1)}W`);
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
            const currentPower = appliance.status ? 
                (appliance.powerPerMinute * 60).toFixed(0) : '0';
            
            const card = this.createApplianceCard(appliance, `${currentPower}W`, 
                appliance.status ? 'on' : 'off');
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
            
            statusCard.innerHTML = `
                <div class="status-info">
                    <div class="${appliance.icon}"></div>
                    <span class="appliance-name">${appliance.name}</span>
                </div>
                <div class="status-indicator ${appliance.status ? 'on' : ''}"></div>
            `;
            
            statusGrid.appendChild(statusCard);
        });
    }
    
    renderApplianceBill() {
        const totalBill = this.calculateMonthlyBill();
        this.updateElement('totalBill', `₹${totalBill.toFixed(0)}`);
        
        const billBreakdown = document.getElementById('billBreakdown');
        if (!billBreakdown) return;
        
        billBreakdown.innerHTML = '';
        
        Object.keys(this.appliances).forEach(key => {
            const appliance = this.appliances[key];
            const monthlyConsumption = appliance.totalTime * appliance.powerPerMinute / 60; // kWh
            const monthlyCost = monthlyConsumption * this.powerRate;
            
            if (monthlyCost > 0) {
                const billItem = document.createElement('div');
                billItem.className = 'bill-item animate-slide-left';
                
                billItem.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <div class="${appliance.icon}"></div>
                        <div>
                            <strong>${appliance.name}</strong>
                            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0;">
                                ${monthlyConsumption.toFixed(1)} kWh
                            </p>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        <strong style="color: var(--rich-blue);">₹${monthlyCost.toFixed(0)}</strong>
                    </div>
                `;
                
                billBreakdown.appendChild(billItem);
            }
        });
    }
    
    renderAIAnalytics() {
        const insightsList = document.getElementById('insightsList');
        const recommendationsList = document.getElementById('recommendationsList');
        if (!insightsList || !recommendationsList) return;
        
        insightsList.innerHTML = '';
        recommendationsList.innerHTML = '';
        
        Object.keys(this.appliances).forEach(key => {
            const appliance = this.appliances[key];
            if (appliance.status && appliance.powerPerMinute > 100) {
                const insightItem = document.createElement('div');
                insightItem.className = 'insight-item animate-fade-in';
                insightItem.textContent = `High consumption detected on ${appliance.name}`;
                insightsList.appendChild(insightItem);
                
                const recommendationItem = document.createElement('div');
                recommendationItem.className = 'recommendation-item animate-fade-in';
                recommendationItem.textContent = `Consider reducing usage of ${appliance.name}`;
                recommendationsList.appendChild(recommendationItem);
            }
        });
    }
    
    createControlPanel() {
        const applianceControls = document.getElementById('applianceControls');
        if (!applianceControls) return;
        
        applianceControls.innerHTML = '';
        
        Object.keys(this.appliances).forEach(key => {
            const appliance = this.appliances[key];
            const control = document.createElement('div');
            control.className = 'appliance-control animate-slide-up';
            
            control.innerHTML = `
                <span>${appliance.name}</span>
                <label class="switch">
                    <input type="checkbox" ${appliance.status ? 'checked' : ''} data-key="${key}">
                    <span class="slider round"></span>
                </label>
            `;
            
            const checkbox = control.querySelector('input[type="checkbox"]');
            checkbox.addEventListener('change', (e) => {
                this.appliances[key].status = e.target.checked;
                this.updateDashboard();
                this.renderPowerConsumption();
                this.renderApplianceStatus();
                this.renderAIAnalytics();
            });
            
            applianceControls.appendChild(control);
        });
    }
    
    openControlPanel() {
        const overlay = document.getElementById('controlPanelOverlay');
        if (overlay) overlay.classList.remove('hidden');
    }
    
    closeControlPanel() {
        const overlay = document.getElementById('controlPanelOverlay');
        if (overlay) overlay.classList.add('hidden');
    }
    
    calculateTotalPower() {
        let total = 0;
        Object.values(this.appliances).forEach(appliance => {
            if (appliance.status) total += appliance.powerPerMinute * 60;
        });
        return total;
    }
    
    calculateAveragePower() {
        let totalPower = 0;
        let count = 0;
        Object.values(this.appliances).forEach(appliance => {
            if (appliance.status) {
                totalPower += appliance.powerPerMinute * 60;
                count++;
            }
        });
        return count ? totalPower / count : 0;
    }
    
    calculateDailyCost() {
        const totalPowerKWh = this.calculateTotalPower() / 1000; // W to kWh
        return totalPowerKWh * this.powerRate;
    }
    
    calculateMonthlyBill() {
        let total = 0;
        Object.values(this.appliances).forEach(appliance => {
            const monthlyConsumption = appliance.totalTime * appliance.powerPerMinute / 60;
            total += monthlyConsumption * this.powerRate;
        });
        return total;
    }
    
    createApplianceCard(appliance, powerText, statusClass) {
        const card = document.createElement('div');
        card.className = `appliance-card animate-slide-up ${statusClass}`;
        card.innerHTML = `
            <div class="appliance-icon ${appliance.icon}"></div>
            <div class="appliance-info">
                <span class="appliance-name">${appliance.name}</span>
                <span class="appliance-power">${powerText}</span>
            </div>
        `;
        return card;
    }
    
    updateElement(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    }
    
    startRealTimeUpdates() {
        this.updateInterval = setInterval(() => {
            this.updateDashboard();
            this.renderAIAnalytics();
        }, 5000);
    }
    
    switchChart(type) {
        if (typeof window.ChartsManager !== 'undefined') {
            window.ChartsManager.updateReportChart(type);
        }
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    window.wattrixApp = new WattrixApp();
});
