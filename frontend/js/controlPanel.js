// Control Panel Management
class ControlPanelManager {
    constructor() {
        this.isOpen = false;
        this.dragOffset = { x: 0, y: 0 };
        this.isDragging = false;
        this.animationTimers = new Map();
        
        this.init();
    }
    
    init() {
        this.setupPanelInteractions();
        this.createKeyboardShortcuts();
        this.setupDragFunctionality();
    }
    
    setupPanelInteractions() {
        const overlay = document.getElementById('controlPanelOverlay');
        const panel = overlay?.querySelector('.control-panel');
        
        if (overlay && panel) {
            // Enhanced overlay click handling
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay && !this.isDragging) {
                    this.closePanel();
                }
            });
            
            // Prevent panel clicks from closing overlay
            panel.addEventListener('click', (e) => {
                e.stopPropagation();
            });
            
            // Add escape key handling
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
            
            // Add snap-to-edge functionality
            this.snapToEdge(panel);
        };
        
        // Touch events for mobile
        header.addEventListener('touchstart', (e) => {
            if (e.target.classList.contains('close-btn')) return;
            
            const touch = e.touches[0];
            this.isDragging = true;
            startX = touch.clientX;
            startY = touch.clientY;
            
            const rect = panel.getBoundingClientRect();
            startPanelX = rect.left;
            startPanelY = rect.top;
            
            panel.style.position = 'fixed';
            panel.style.left = startPanelX + 'px';
            panel.style.top = startPanelY + 'px';
            panel.style.transform = 'none';
        });
        
        header.addEventListener('touchmove', (e) => {
            if (!this.isDragging) return;
            
            const touch = e.touches[0];
            const deltaX = touch.clientX - startX;
            const deltaY = touch.clientY - startY;
            
            const newX = Math.max(0, Math.min(window.innerWidth - panel.offsetWidth, startPanelX + deltaX));
            const newY = Math.max(0, Math.min(window.innerHeight - panel.offsetHeight, startPanelY + deltaY));
            
            panel.style.left = newX + 'px';
            panel.style.top = newY + 'px';
            
            e.preventDefault();
        });
        
        header.addEventListener('touchend', () => {
            this.isDragging = false;
            this.snapToEdge(panel);
        });
    }
    
    snapToEdge(panel) {
        const rect = panel.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const snapThreshold = 50;
        
        if (centerX < window.innerWidth / 2) {
            // Snap to left
            if (rect.left < snapThreshold) {
                panel.style.left = '20px';
                panel.style.animation = 'snapLeft 0.3s ease-out';
            }
        } else {
            // Snap to right
            if (rect.right > window.innerWidth - snapThreshold) {
                panel.style.left = (window.innerWidth - rect.width - 20) + 'px';
                panel.style.animation = 'snapRight 0.3s ease-out';
            }
        }
    }
    
    createKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + Shift + C to toggle control panel
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === 'KeyC') {
                e.preventDefault();
                this.togglePanel();
            }
            
            // Number keys 1-6 to toggle appliances when panel is open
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
        
        // Add panel opening animation
        const panel = overlay.querySelector('.control-panel');
        if (panel) {
            panel.style.animation = 'panelSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            
            // Animate switches with stagger effect
            const switches = panel.querySelectorAll('.appliance-control');
            switches.forEach((switchEl, index) => {
                setTimeout(() => {
                    switchEl.style.animation = 'slideInLeft 0.5s ease-out forwards';
                }, index * 100);
            });
        }
        
        // Focus management for accessibility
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
                
                // Reset panel position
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
    
    createSwitchFeedback(switchElement) {
        const switchContainer = switchElement.closest('.control-switch');
        if (!switchContainer) return;
        
        // Visual feedback
        switchContainer.style.animation = 'switchPulse 0.3s ease-out';
        
        // Audio feedback (if supported)
        this.playClickSound(switchElement.checked);
        
        // Haptic feedback (if supported)
        if (navigator.vibrate) {
            navigator.vibrate(switchElement.checked ? [50, 30, 50] : [30]);
        }
        
        // Clear animation after completion
        setTimeout(() => {
            switchContainer.style.animation = '';
        }, 300);
    }
    
    playClickSound(isOn) {
        // Create audio context for click sounds
        if (!this.audioContext) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                // Audio not supported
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
            `;
            
            panelContent.insertBefore(indicator, panelContent.firstChild);
        }
        
        // Update indicator
        this.updatePowerIndicator();
    }
    
    updatePowerIndicator() {
        if (!window.wattrixApp) return;
        
        const totalPower = window.wattrixApp.calculateTotalPower();
        const maxPower = 5000; // 5kW max
        const percentage = Math.min((totalPower / maxPower) * 100, 100);
        
        const totalElement = document.getElementById('usage-total');
        const fillElement = document.getElementById('usage-fill');
        
        if (totalElement) {
            totalElement.textContent = `${totalPower.toFixed(0)}W`;
            
            // Color coding based on usage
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
                    <button class="bulk-btn" id="turn-all-on">
                        <span>Turn All On</span>
                    </button>
                    <button class="bulk-btn" id="turn-all-off">
                        <span>Turn All Off</span>
                    </button>
                    <button class="bulk-btn" id="energy-saver">
                        <span>Energy Saver</span>
                    </button>
                </div>
            `;
            
            panelContent.appendChild(bulkControls);
            
            // Add event listeners
            this.setupBulkControlListeners();
        }
    }
    
    setupBulkControlListeners() {
        const turnAllOnBtn = document.getElementById('turn-all-on');
        const turnAllOffBtn = document.getElementById('turn-all-off');
        const energySaverBtn = document.getElementById('energy-saver');
        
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
    }
    
    bulkToggleAppliances(turnOn) {
        const switches = document.querySelectorAll('.control-switch input[type="checkbox"]');
        
        switches.forEach((switchEl, index) => {
            setTimeout(() => {
                if (switchEl.checked !== turnOn) {
                    switchEl.click();
                    this.createSwitchFeedback(switchEl);
                }
            }, index * 100);
        });
    }
    
    enableEnergySaverMode() {
        // Turn off high-power appliances, keep essential ones
        const switches = document.querySelectorAll('.control-switch input[type="checkbox"]');
        const applianceKeys = Object.keys(APPLIANCES_DATA);
        
        switches.forEach((switchEl, index) => {
            const applianceKey = applianceKeys[index];
            const appliance = APPLIANCES_DATA[applianceKey];
            
            setTimeout(() => {
                // Turn off high-power appliances
                if (appliance && appliance.category === 'heavy' && switchEl.checked) {
                    switchEl.click();
                    this.createSwitchFeedback(switchEl);
                }
            }, index * 100);
        });
    }
    
    showBulkAction(message) {
        // Create temporary notification within the panel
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
    
    startAutoUpdate() {
        this.updateInterval = setInterval(() => {
            if (this.isOpen) {
                this.updatePowerIndicator();
                this.updateApplianceStatus();
            }
        }, 2000);
    }
    
    updateApplianceStatus() {
        if (!window.wattrixApp) return;
        
        const switches = document.querySelectorAll('.control-switch input[type="checkbox"]');
        const applianceKeys = Object.keys(window.wattrixApp.appliances);
        
        switches.forEach((switchEl, index) => {
            const applianceKey = applianceKeys[index];
            const appliance = window.wattrixApp.appliances[applianceKey];
            
            if (appliance && switchEl.checked !== appliance.status) {
                switchEl.checked = appliance.status;
            }
        });
    }
    
    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        
        if (this.audioContext) {
            this.audioContext.close();
        }
        
        // Clear all animation timers
        this.animationTimers.forEach(timer => clearTimeout(timer));
        this.animationTimers.clear();
    }
}

// Add CSS for control panel enhancements
const controlPanelStyles = document.createElement('style');
controlPanelStyles.textContent = `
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
    
    @keyframes snapLeft {
        to { transform: translateX(0); }
    }
    
    @keyframes snapRight {
        to { transform: translateX(0); }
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
    
    .power-usage-indicator {
        background: var(--beige);
        padding: 1rem;
        border-radius: 8px;
        margin-bottom: 1rem;
    }
    
    .usage-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }
    
    .usage-header h4 {
        margin: 0;
        font-size: 1rem;
        color: var(--rich-blue);
    }
    
    .usage-total {
        font-weight: 700;
        font-size: 1.1rem;
    }
    
    .usage-bar {
        height: 8px;
        background: rgba(127, 140, 141, 0.2);
        border-radius: 4px;
        overflow: hidden;
        margin-bottom: 0.5rem;
    }
    
    .usage-fill {
        height: 100%;
        background: var(--green);
        transition: width 0.5s ease-out;
    }
    
    .usage-labels {
        display: flex;
        justify-content: space-between;
        font-size: 0.8rem;
        color: var(--text-light);
    }
    
    .bulk-controls {
        border-top: 1px solid var(--dark-beige);
        padding-top: 1rem;
        margin-top: 1rem;
    }
    
    .bulk-controls-header h4 {
        margin: 0 0 1rem 0;
        font-size: 1rem;
        color: var(--rich-blue);
    }
    
    .bulk-buttons {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
    }
    
    .bulk-btn {
        flex: 1;
        min-width: 120px;
        padding: 0.75rem;
        background: linear-gradient(45deg, var(--light-blue), var(--accent-blue));
        color: var(--white);
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.8rem;
        font-weight: 600;
        transition: var(--transition);
    }
    
    .bulk-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(74, 144, 184, 0.4);
    }
    
    .bulk-btn:active {
        transform: translateY(0);
    }
    
    .panel-notification {
        animation-fill-mode: forwards;
    }
`;
document.head.appendChild(controlPanelStyles);

// Initialize control panel manager
let controlPanelManager;

document.addEventListener('DOMContentLoaded', () => {
    controlPanelManager = new ControlPanelManager();
    
    // Setup control panel button
    const controlPanelBtn = document.getElementById('controlPanelBtn');
    if (controlPanelBtn) {
        controlPanelBtn.addEventListener('click', () => {
            controlPanelManager.openPanel();
            controlPanelManager.createPowerUsageIndicator();
            controlPanelManager.addBulkControls();
            controlPanelManager.startAutoUpdate();
        });
    }
    
    // Setup close button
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