// Control Panel Management with Real-time Simulation
class ControlPanelManager {
    constructor() {
        this.isOpen = false;
        this.dragOffset = { x: 0, y: 0 };
        this.isDragging = false;
        this.animationTimers = new Map();
        this.simulationTimers = new Map();
        this.displayUpdateTimer = null;
        
        this.init();
    }
    
    init() {
        this.setupPanelInteractions();
        this.createKeyboardShortcuts();
        this.setupDragFunctionality();
        this.startDisplayUpdates();
    }
    
    setupPanelInteractions() {
        const overlay = document.getElementById('controlPanelOverlay');
        const panel = overlay?.querySelector('.control-panel');
        
        if (overlay && panel) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay && !this.isDragging) {
                    this.closePanel();
                }
            });
            
            panel.addEventListener('click', (e) => {
                e.stopPropagation();
            });
            
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.closePanel();
                }
            });
        }
    }
    
    setupDragFunctionality() {
        const panel = document.querySelector('.control-panel');
        const header = document.querySelector('.panel-header');
        
        if (!panel || !header) return;
        
        let startX, startY, startPanelX, startPanelY;
        
        header.style.cursor = 'move';
        header.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('close-btn')) return;
            
            this.isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            
            const rect = panel.getBoundingClientRect();
            startPanelX = rect.left;
            startPanelY = rect.top;
            
            panel.style.position = 'fixed';
            panel.style.left = startPanelX + 'px';
            panel.style.top = startPanelY + 'px';
            panel.style.transform = 'none';
            panel.style.cursor = 'grabbing';
            
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });
        
        const onMouseMove = (e) => {
            if (!this.isDragging) return;
            
            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;
            
            const newX = Math.max(0, Math.min(window.innerWidth - panel.offsetWidth, startPanelX + deltaX));
            const newY = Math.max(0, Math.min(window.innerHeight - panel.offsetHeight, startPanelY + deltaY));
            
            panel.style.left = newX + 'px';
            panel.style.top = newY + 'px';
        };
        
        const onMouseUp = () => {
            this.isDragging = false;
            panel.style.cursor = 'default';
            header.style.cursor = 'move';
            
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            
            this.snapToEdge(panel);
        };
    }
    
    snapToEdge(panel) {
        const rect = panel.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const snapThreshold = 50;
        
        if (centerX < window.innerWidth / 2) {
            if (rect.left < snapThreshold) {
                panel.style.left = '20px';
                panel.style.animation = 'snapLeft 0.3s ease-out';
            }
        } else {
            if (rect.right > window.innerWidth - snapThreshold) {
                panel.style.left = (window.innerWidth - rect.width - 20) + 'px';
                panel.style.animation = 'snapRight 0.3s ease-out';
            }
        }
    }
    
    createKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyC') {
                e.preventDefault();
                this.togglePanel();
            }
            
            if (this.isOpen && e.code.startsWith('Digit')) {
                const number = parseInt(e.code.replace('Digit', ''));
                if (number >= 1 && number <= 6) {
                    this.toggleApplianceByIndex(number - 1);
                }
            }
        });
    }
    
    toggleApplianceByIndex(index) {
        const switches = document.querySelectorAll('.control-switch input[type="checkbox"]');
        if (switches[index]) {
            switches[index].click();
            this.createSwitchFeedback(switches[index]);
        }
    }
    
    openPanel() {
        const overlay = document.getElementById('controlPanelOverlay');
        if (!overlay) return;
        
        overlay.classList.remove('hidden');
        this.isOpen = true;
        document.body.style.overflow = 'hidden';
        
        const panel = overlay.querySelector('.control-panel');
        if (panel) {
            panel.style.animation = 'panelSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            
            const switches = panel.querySelectorAll('.appliance-control');
            switches.forEach((switchEl, index) => {
                setTimeout(() => {
                    switchEl.style.animation = 'slideInLeft 0.5s ease-out forwards';
                }, index * 100);
            });
        }
        
        // Create appliance controls if not exist
        this.createApplianceControls();
        this.createPowerUsageIndicator();
        this.addBulkControls();
        
        const firstSwitch = panel.querySelector('input[type="checkbox"]');
        if (firstSwitch) {
            setTimeout(() => firstSwitch.focus(), 400);
        }
    }
    
    closePanel() {
        const overlay = document.getElementById('controlPanelOverlay');
        if (!overlay) return;
        
        const panel = overlay.querySelector('.control-panel');
        if (panel) {
            panel.style.animation = 'panelSlideOut 0.3s ease-out forwards';
            
            setTimeout(() => {
                overlay.classList.add('hidden');
                this.isOpen = false;
                document.body.style.overflow = 'auto';
                
                panel.style.position = '';
                panel.style.left = '';
                panel.style.top = '';
                panel.style.transform = '';
            }, 300);
        }
    }
    
    togglePanel() {
        if (this.isOpen) {
            this.closePanel();
        } else {
            this.openPanel();
        }
    }
    
    // NEW: Create appliance controls with simulation
    createApplianceControls() {
        const applianceControls = document.getElementById('applianceControls');
        if (!applianceControls || !window.APPLIANCES_DATA) return;
        
        applianceControls.innerHTML = '';
        
        Object.keys(window.APPLIANCES_DATA).forEach((key, index) => {
            const appliance = window.APPLIANCES_DATA[key];
            const control = document.createElement('div');
            control.className = 'appliance-control animate-slide-up';
            control.setAttribute('data-appliance', key);
            
            control.innerHTML = `
                <div class="control-info">
                    <div class="control-name">${appliance.name}</div>
                    <div class="control-power">${appliance.baseConsumption}W</div>
                    <div class="control-timer" id="timer-${key}">00:00:00</div>
                    <div class="control-kwh" id="kwh-${key}">0.00 kWh</div>
                </div>
                <div class="control-switch">
                    <input type="checkbox" id="switch-${key}" ${appliance.status ? 'checked' : ''}>
                    <span class="control-switch-slider"></span>
                </div>
            `;
            
            const checkbox = control.querySelector(`#switch-${key}`);
            checkbox.addEventListener('change', (e) => {
                this.toggleAppliance(key, e.target.checked);
                this.createSwitchFeedback(e.target);
            });
            
            applianceControls.appendChild(control);
        });
    }
    
    // NEW: Toggle appliance with simulation logic
    toggleAppliance(applianceKey, isOn) {
        if (!window.APPLIANCES_DATA[applianceKey]) return;
        
        const appliance = window.APPLIANCES_DATA[applianceKey];
        appliance.status = isOn;
        
        if (isOn) {
            // Start the appliance
            appliance.startTime = Date.now();
            appliance.lastUpdate = Date.now();
            this.startApplianceSimulation(applianceKey);
        } else {
            // Stop the appliance
            if (appliance.startTime) {
                const runTime = (Date.now() - appliance.startTime) / (1000 * 60); // minutes
                appliance.totalTime += runTime;
            }
            appliance.startTime = null;
            appliance.lastUpdate = null;
            this.stopApplianceSimulation(applianceKey);
        }
        
        // Update displays
        this.updateApplianceDisplay(applianceKey);
        this.updatePowerIndicator();
        
        // Update main app if available
        if (window.wattrixApp) {
            window.wattrixApp.appliances[applianceKey] = appliance;
            window.wattrixApp.updateDashboard();
            window.wattrixApp.renderPowerConsumption();
            window.wattrixApp.renderApplianceStatus();
            window.wattrixApp.renderApplianceBill();
            window.wattrixApp.renderAIAnalytics();
        }
    }
    
    // NEW: Start power consumption simulation for an appliance
    startApplianceSimulation(applianceKey) {
        if (!window.SIMULATION_CONFIG) return;
        
        const timer = setInterval(() => {
            const appliance = window.APPLIANCES_DATA[applianceKey];
            if (!appliance || !appliance.status) {
                clearInterval(timer);
                this.simulationTimers.delete(applianceKey);
                return;
            }
            
            // Add power consumption every 2 minutes
            const minutesSinceLastUpdate = (Date.now() - appliance.lastUpdate) / (1000 * 60);
            if (minutesSinceLastUpdate >= 2) {
                appliance.totalKW += (appliance.powerPerMinute * 2) / 1000; // Convert to kWh
                appliance.lastUpdate = Date.now();
                
                // Update displays
                this.updateApplianceDisplay(applianceKey);
                this.updatePowerIndicator();
                
                // Update main app
                if (window.wattrixApp) {
                    window.wattrixApp.appliances[applianceKey] = appliance;
                    window.wattrixApp.updateDashboard();
                }
                
                console.log(`${appliance.name}: +${appliance.powerPerMinute * 2}W, Total: ${appliance.totalKW.toFixed(3)} kWh`);
            }
        }, window.SIMULATION_CONFIG.updateInterval);
        
        this.simulationTimers.set(applianceKey, timer);
    }
    
    // NEW: Stop power consumption simulation for an appliance
    stopApplianceSimulation(applianceKey) {
        const timer = this.simulationTimers.get(applianceKey);
        if (timer) {
            clearInterval(timer);
            this.simulationTimers.delete(applianceKey);
        }
    }
    
    // NEW: Update appliance display with current stats
    updateApplianceDisplay(applianceKey) {
        const appliance = window.APPLIANCES_DATA[applianceKey];
        const timerEl = document.getElementById(`timer-${applianceKey}`);
        const kwhEl = document.getElementById(`kwh-${applianceKey}`);
        
        if (appliance.status && appliance.startTime) {
            const runTime = (Date.now() - appliance.startTime) / 1000; // seconds
            const hours = Math.floor(runTime / 3600);
            const minutes = Math.floor((runTime % 3600) / 60);
            const seconds = Math.floor(runTime % 60);
            
            if (timerEl) {
                timerEl.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
                timerEl.style.color = 'var(--green)';
            }
        } else {
            if (timerEl) {
                timerEl.textContent = '00:00:00';
                timerEl.style.color = 'var(--text-light)';
            }
        }
        
        if (kwhEl) {
            kwhEl.textContent = `${appliance.totalKW.toFixed(3)} kWh`;
        }
    }
    
    // NEW: Start display updates every second
    startDisplayUpdates() {
        this.displayUpdateTimer = setInterval(() => {
            if (this.isOpen) {
                Object.keys(window.APPLIANCES_DATA || {}).forEach(key => {
                    if (window.APPLIANCES_DATA[key].status) {
                        this.updateApplianceDisplay(key);
                    }
                });
                this.updatePowerIndicator();
            }
        }, 1000);
    }
    
    createSwitchFeedback(switchElement) {
        const switchContainer = switchElement.closest('.control-switch');
        if (!switchContainer) return;
        
        switchContainer.style.animation = 'switchPulse 0.3s ease-out';
        this.playClickSound(switchElement.checked);
        
        if (navigator.vibrate) {
            navigator.vibrate(switchElement.checked ? [50, 30, 50] : [30]);
        }
        
        setTimeout(() => {
            switchContainer.style.animation = '';
        }, 300);
    }
    
    playClickSound(isOn) {
        if (!this.audioContext) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                return;
            }
        }
        
        const frequency = isOn ? 800 : 400;
        const duration = 0.1;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.01);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + duration);
        
        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    createPowerUsageIndicator() {
        const panelContent = document.querySelector('.panel-content');
        if (!panelContent) return;
        
        let indicator = document.getElementById('power-usage-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'power-usage-indicator';
            indicator.className = 'power-usage-indicator';
            
            indicator.innerHTML = `
                <div class="usage-header">
                    <h4>Real-time Usage</h4>
                    <div class="usage-total" id="usage-total">0W</div>
                </div>
                <div class="usage-bar">
                    <div class="usage-fill" id="usage-fill" style="width: 0%"></div>
                </div>
                <div class="usage-labels">
                    <span>0W</span>
                    <span>5000W</span>
                </div>
                <div class="usage-details">
                    <span>Total kWh: <span id="total-kwh">0.000</span></span>
                    <span>Estimated Bill: ₹<span id="estimated-bill">0</span></span>
                </div>
            `;
            
            panelContent.insertBefore(indicator, panelContent.firstChild);
        }
        
        this.updatePowerIndicator();
    }
    
    updatePowerIndicator() {
        if (!window.APPLIANCES_DATA) return;
        
        let totalPower = 0;
        let totalKWh = 0;
        
        Object.values(window.APPLIANCES_DATA).forEach(appliance => {
            if (appliance.status) {
                totalPower += appliance.baseConsumption;
            }
            totalKWh += appliance.totalKW;
        });
        
        const maxPower = 5000;
        const percentage = Math.min((totalPower / maxPower) * 100, 100);
        
        const totalElement = document.getElementById('usage-total');
        const fillElement = document.getElementById('usage-fill');
        const totalKWhElement = document.getElementById('total-kwh');
        const estimatedBillElement = document.getElementById('estimated-bill');
        
        if (totalElement) {
            totalElement.textContent = `${totalPower.toFixed(0)}W`;
            
            if (totalPower > 3000) {
                totalElement.style.color = 'var(--red)';
            } else if (totalPower > 1500) {
                totalElement.style.color = 'var(--orange)';
            } else {
                totalElement.style.color = 'var(--green)';
            }
        }
        
        if (fillElement) {
            fillElement.style.width = `${percentage}%`;
            fillElement.style.backgroundColor = this.getPowerColor(percentage);
            fillElement.style.transition = 'all 0.5s ease-out';
        }
        
        if (totalKWhElement) {
            totalKWhElement.textContent = totalKWh.toFixed(3);
        }
        
        if (estimatedBillElement && window.calculateGovernmentBill) {
            const estimatedBill = window.calculateGovernmentBill(totalKWh);
            estimatedBillElement.textContent = estimatedBill.toFixed(0);
        }
    }
    
    getPowerColor(percentage) {
        if (percentage > 60) return 'var(--red)';
        if (percentage > 30) return 'var(--orange)';
        return 'var(--green)';
    }
    
    addBulkControls() {
        const panelContent = document.querySelector('.panel-content');
        if (!panelContent) return;
        
        let bulkControls = document.getElementById('bulk-controls');
        if (!bulkControls) {
            bulkControls = document.createElement('div');
            bulkControls.id = 'bulk-controls';
            bulkControls.className = 'bulk-controls';
            
            bulkControls.innerHTML = `
                <div class="bulk-controls-header">
                    <h4>Quick Actions</h4>
                </div>
                <div class="bulk-buttons">
                    <button class="bulk-btn" id="turn-all-on">Turn All On</button>
                    <button class="bulk-btn" id="turn-all-off">Turn All Off</button>
                    <button class="bulk-btn" id="energy-saver">Energy Saver</button>
                    <button class="bulk-btn" id="reset-data">Reset Data</button>
                </div>
            `;
            
            panelContent.appendChild(bulkControls);
            this.setupBulkControlListeners();
        }
    }
    
    setupBulkControlListeners() {
        const turnAllOnBtn = document.getElementById('turn-all-on');
        const turnAllOffBtn = document.getElementById('turn-all-off');
        const energySaverBtn = document.getElementById('energy-saver');
        const resetDataBtn = document.getElementById('reset-data');
        
        if (turnAllOnBtn) {
            turnAllOnBtn.addEventListener('click', () => {
                this.bulkToggleAppliances(true);
                this.showBulkAction('All appliances turned ON');
            });
        }
        
        if (turnAllOffBtn) {
            turnAllOffBtn.addEventListener('click', () => {
                this.bulkToggleAppliances(false);
                this.showBulkAction('All appliances turned OFF');
            });
        }
        
        if (energySaverBtn) {
            energySaverBtn.addEventListener('click', () => {
                this.enableEnergySaverMode();
                this.showBulkAction('Energy Saver mode activated');
            });
        }
        
        if (resetDataBtn) {
            resetDataBtn.addEventListener('click', () => {
                this.resetAllData();
                this.showBulkAction('All data reset');
            });
        }
    }
    
    bulkToggleAppliances(turnOn) {
        Object.keys(window.APPLIANCES_DATA || {}).forEach((key, index) => {
            setTimeout(() => {
                const checkbox = document.getElementById(`switch-${key}`);
                if (checkbox && checkbox.checked !== turnOn) {
                    checkbox.click();
                }
            }, index * 100);
        });
    }
    
    enableEnergySaverMode() {
        Object.keys(window.APPLIANCES_DATA || {}).forEach((key, index) => {
            const appliance = window.APPLIANCES_DATA[key];
            setTimeout(() => {
                const checkbox = document.getElementById(`switch-${key}`);
                if (appliance.category === 'heavy' && checkbox && checkbox.checked) {
                    checkbox.click();
                }
            }, index * 100);
        });
    }
    
    // NEW: Reset all consumption data
    resetAllData() {
        Object.keys(window.APPLIANCES_DATA || {}).forEach(key => {
            const appliance = window.APPLIANCES_DATA[key];
            appliance.totalTime = 0;
            appliance.totalKW = 0;
            appliance.startTime = appliance.status ? Date.now() : null;
            appliance.lastUpdate = appliance.status ? Date.now() : null;
            
            this.updateApplianceDisplay(key);
        });
        
        this.updatePowerIndicator();
        
        if (window.wattrixApp) {
            window.wattrixApp.appliances = { ...window.APPLIANCES_DATA };
            window.wattrixApp.updateDashboard();
        }
    }
    
    showBulkAction(message) {
        const panelHeader = document.querySelector('.panel-header');
        if (!panelHeader) return;
        
        const notification = document.createElement('div');
        notification.className = 'panel-notification';
        notification.textContent = message;
        
        notification.style.cssText = `
            position: absolute;
            top: 100%;
            left: 50%;
            transform: translateX(-50%);
            background: var(--green);
            color: var(--white);
            padding: 0.5rem 1rem;
            border-radius: 20px;
            font-size: 0.8rem;
            white-space: nowrap;
            animation: notificationSlide 2s ease-out forwards;
            z-index: 1002;
        `;
        
        panelHeader.style.position = 'relative';
        panelHeader.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 2000);
    }
    
    destroy() {
        // Clear all simulation timers
        this.simulationTimers.forEach(timer => clearInterval(timer));
        this.simulationTimers.clear();
        
        // Clear display update timer
        if (this.displayUpdateTimer) {
            clearInterval(this.displayUpdateTimer);
        }
        
        // Clear other timers
        this.animationTimers.forEach(timer => clearTimeout(timer));
        this.animationTimers.clear();
        
        if (this.audioContext) {
            this.audioContext.close();
        }
    }
}

// Add enhanced CSS for control panel
const enhancedControlPanelStyles = document.createElement('style');
enhancedControlPanelStyles.textContent = `
    .control-info {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
    }
    
    .control-timer {
        font-family: 'Courier New', monospace;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--text-light);
    }
    
    .control-kwh {
        font-size: 0.8rem;
        color: var(--rich-blue);
        font-weight: 600;
    }
    
    .usage-details {
        display: flex;
        justify-content: space-between;
        margin-top: 0.5rem;
        font-size: 0.8rem;
        color: var(--text-light);
    }
    
    .usage-details span {
        font-weight: 600;
    }
    
    @keyframes panelSlideOut {
        from {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
        to {
            opacity: 0;
            transform: translateY(-30px) scale(0.95);
        }
    }
    
    @keyframes switchPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
    
    @keyframes notificationSlide {
        0% {
            opacity: 0;
            transform: translateX(-50%) translateY(-10px);
        }
        20% {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
        80% {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
        100% {
            opacity: 0;
            transform: translateX(-50%) translateY(-10px);
        }
    }
`;
document.head.appendChild(enhancedControlPanelStyles);

// Initialize control panel manager
let controlPanelManager;

document.addEventListener('DOMContentLoaded', () => {
    controlPanelManager = new ControlPanelManager();
    
    const controlPanelBtn = document.getElementById('controlPanelBtn');
    if (controlPanelBtn) {
        controlPanelBtn.addEventListener('click', () => {
            controlPanelManager.openPanel();
        });
    }
    
    const closePanelBtn = document.getElementById('closePanelBtn');
    if (closePanelBtn) {
        closePanelBtn.addEventListener('click', () => {
            controlPanelManager.closePanel();
        });
    }
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.ControlPanelManager = ControlPanelManager;
}