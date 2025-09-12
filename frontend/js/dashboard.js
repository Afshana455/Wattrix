// Dashboard Management Module
class DashboardManager {
    constructor() {
        this.updateInterval = null;
        this.animationFrameId = null;
        this.isUpdating = false;
    }
    
    initialize() {
        this.createStatCards();
        this.startPerformanceMonitoring();
    }
    
    createStatCards() {
        const statsContainer = document.querySelector('.dashboard-stats');
        if (!statsContainer) return;
        
        // Add smooth hover animations to stat cards
        const statCards = statsContainer.querySelectorAll('.stat-card');
        statCards.forEach((card, index) => {
            // Stagger the initial animation
            setTimeout(() => {
                card.style.animation = 'slideInUp 0.6s ease-out forwards';
            }, index * 100);
            
            // Add enhanced hover effects
            this.addCardInteractions(card);
        });
    }
    
    addCardInteractions(card) {
        let isHovered = false;
        
        card.addEventListener('mouseenter', () => {
            isHovered = true;
            this.animateCard(card, 'enter');
        });
        
        card.addEventListener('mouseleave', () => {
            isHovered = false;
            this.animateCard(card, 'leave');
        });
        
        // Add click ripple effect
        card.addEventListener('click', (e) => {
            this.createRippleEffect(e, card);
        });
    }
    
    animateCard(card, type) {
        const icon = card.querySelector('[class*="-icon"]');
        const statValue = card.querySelector('h3');
        
        if (type === 'enter') {
            card.style.transform = 'translateY(-8px) scale(1.02)';
            card.style.boxShadow = '0 12px 35px var(--shadow-dark)';
            
            if (icon) {
                icon.style.transform = 'scale(1.1) rotate(5deg)';
            }
            
            if (statValue) {
                statValue.style.color = 'var(--light-blue)';
            }
        } else {
            card.style.transform = 'translateY(-4px) scale(1)';
            card.style.boxShadow = '0 4px 15px var(--shadow)';
            
            if (icon) {
                icon.style.transform = 'scale(1) rotate(0deg)';
            }
            
            if (statValue) {
                statValue.style.color = 'var(--rich-blue)';
            }
        }
    }
    
    createRippleEffect(event, element) {
        const ripple = document.createElement('div');
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: radial-gradient(circle, rgba(74, 144, 184, 0.3) 0%, transparent 70%);
            border-radius: 50%;
            left: ${x}px;
            top: ${y}px;
            pointer-events: none;
            transform: scale(0);
            animation: rippleAnimation 0.6s ease-out;
            z-index: 1;
        `;
        
        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    }
    
    updateStatCards(data) {
        if (this.isUpdating) return;
        this.isUpdating = true;
        
        const updates = [
            { id: 'currentPower', value: data.currentPower, suffix: 'W' },
            { id: 'averagePower', value: data.averagePower, suffix: 'W' },
            { id: 'dailyCost', value: data.dailyCost, prefix: '₹' }
        ];
        
        updates.forEach((update, index) => {
            setTimeout(() => {
                this.animateValueChange(update.id, update.value, update.prefix, update.suffix);
            }, index * 150);
        });
        
        setTimeout(() => {
            this.isUpdating = false;
        }, 500);
    }
    
    animateValueChange(elementId, newValue, prefix = '', suffix = '') {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        const currentValue = parseFloat(element.textContent.replace(/[₹W]/g, '')) || 0;
        const targetValue = parseFloat(newValue) || 0;
        
        if (Math.abs(currentValue - targetValue) < 0.1) return;
        
        // Add pulse animation for significant changes
        if (Math.abs(currentValue - targetValue) > currentValue * 0.1) {
            element.style.animation = 'pulse 0.5s ease-in-out';
        }
        
        // Animate the number change
        this.animateNumber(element, currentValue, targetValue, prefix, suffix, 500);
    }
    
    animateNumber(element, start, end, prefix, suffix, duration) {
        const startTime = performance.now();
        const change = end - start;
        
        const updateNumber = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Use easing function for smooth animation
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = start + (change * easeOutQuart);
            
            element.textContent = `${prefix}${current.toFixed(current >= 100 ? 0 : 1)}${suffix}`;
            
            if (progress < 1) {
                this.animationFrameId = requestAnimationFrame(updateNumber);
            }
        };
        
        requestAnimationFrame(updateNumber);
    }
    
    startPerformanceMonitoring() {
        // Monitor performance and adjust update frequency
        let frameCount = 0;
        let lastTime = performance.now();
        
        const checkPerformance = () => {
            const currentTime = performance.now();
            frameCount++;
            
            if (currentTime - lastTime >= 1000) {
                const fps = frameCount;
                frameCount = 0;
                lastTime = currentTime;
                
                // Adjust update frequency based on performance
                if (fps < 30) {
                    console.warn('Low FPS detected, reducing update frequency');
                    this.adjustUpdateFrequency(true);
                } else if (fps > 55) {
                    this.adjustUpdateFrequency(false);
                }
            }
            
            requestAnimationFrame(checkPerformance);
        };
        
        requestAnimationFrame(checkPerformance);
    }
    
    adjustUpdateFrequency(reduce) {
        // This would be implemented to dynamically adjust update intervals
        // based on system performance
    }
    
    createNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon">
                    ${type === 'warning' ? '⚠️' : type === 'success' ? '✅' : 'ℹ️'}
                </div>
                <div class="notification-message">${message}</div>
                <button class="notification-close">×</button>
            </div>
        `;
        
        // Add styles for notifications
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: var(--white);
                    border-radius: var(--border-radius);
                    box-shadow: 0 8px 25px var(--shadow-dark);
                    z-index: 1001;
                    animation: slideInRight 0.3s ease-out;
                    border-left: 4px solid var(--light-blue);
                    min-width: 300px;
                }
                
                .notification-warning {
                    border-left-color: var(--orange);
                }
                
                .notification-success {
                    border-left-color: var(--green);
                }
                
                .notification-content {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1rem;
                }
                
                .notification-message {
                    flex: 1;
                    font-size: 0.9rem;
                    color: var(--text-dark);
                }
                
                .notification-close {
                    background: none;
                    border: none;
                    font-size: 1.2rem;
                    cursor: pointer;
                    color: var(--text-light);
                    padding: 0;
                    width: 24px;
                    height: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    transition: var(--transition);
                }
                
                .notification-close:hover {
                    background: var(--beige);
                    color: var(--text-dark);
                }
                
                @keyframes slideInRight {
                    from {
                        opacity: 0;
                        transform: translateX(100%);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                
                @keyframes slideOutRight {
                    from {
                        opacity: 1;
                        transform: translateX(0);
                    }
                    to {
                        opacity: 0;
                        transform: translateX(100%);
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        // Add close functionality
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.style.animation = 'slideOutRight 0.3s ease-out forwards';
            setTimeout(() => notification.remove(), 300);
        });
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease-out forwards';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
        
        document.body.appendChild(notification);
    }
    
    generateInsights() {
        // Generate contextual insights based on current usage
        const insights = [];
        
        if (window.wattrixApp) {
            const totalPower = window.wattrixApp.calculateTotalPower();
            const dailyCost = window.wattrixApp.calculateDailyCost();
            
            if (totalPower > 3000) {
                insights.push({
                    type: 'warning',
                    message: 'High power consumption detected! Consider turning off non-essential appliances.'
                });
            }
            
            if (dailyCost > 100) {
                insights.push({
                    type: 'info',
                    message: `Today's cost is ₹${dailyCost.toFixed(0)}. You're on track for a ₹${(dailyCost * 30).toFixed(0)} monthly bill.`
                });
            }
            
            // Show insights as notifications
            insights.forEach(insight => {
                this.createNotification(insight.message, insight.type);
            });
        }
    }
    
    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
    }
}

// Initialize dashboard manager
let dashboardManager;

document.addEventListener('DOMContentLoaded', () => {
    dashboardManager = new DashboardManager();
    dashboardManager.initialize();
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.DashboardManager = DashboardManager;
}