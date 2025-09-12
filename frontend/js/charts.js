// Enhanced Charts and Data Visualization
class ChartsManager {
    constructor() {
        this.charts = new Map();
        this.currentTheme = 'light';
        this.animationDuration = 1000;
        this.currentChartTypes = {
            power: 'line',
            report: 'usage'
        };
        
        this.colors = {
            primary: '#1e3a5f',
            secondary: '#4a90b8',
            accent: '#2c5f7d',
            success: '#4caf50',
            warning: '#ff9800',
            danger: '#f44336',
            info: '#2196f3',
            purple: '#9c27b0',
            teal: '#009688',
            background: '#f5f1eb',
            text: '#2c3e50',
            chartColors: [
                '#1e3a5f', '#4a90b8', '#4caf50', '#ff9800', 
                '#f44336', '#9c27b0', '#009688', '#795548',
                '#607d8b', '#e91e63', '#3f51b5', '#00bcd4'
            ]
        };

        this.chartTypes = {
            power: ['line', 'area', 'bar', 'scatter'],
            report: ['usage', 'cost', 'time', 'efficiency']
        };
    }

    initializeCharts() {
        this.createChartControls();
        this.createPowerChart();
        this.createReportChart();
        this.setupEventListeners();
    }

    createChartControls() {
        // Create power chart controls
        const powerChartContainer = document.getElementById('powerChart')?.parentElement;
        if (powerChartContainer) {
            this.createControlPanel(powerChartContainer, 'power');
        }

        // Create report chart controls
        const reportChartContainer = document.getElementById('reportChart')?.parentElement;
        if (reportChartContainer) {
            this.createControlPanel(reportChartContainer, 'report');
        }
    }

    createControlPanel(container, chartType) {
        const existingControls = container.querySelector('.chart-controls');
        if (existingControls) {
            existingControls.remove();
        }

        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'chart-controls';
        controlsDiv.style.cssText = `
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 10px;
            margin-bottom: 15px;
            flex-wrap: wrap;
            background: rgba(255, 255, 255, 0.9);
            padding: 15px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        `;

        const title = document.createElement('span');
        title.textContent = chartType === 'power' ? 'Power Chart Type:' : 'Analysis Type:';
        title.style.cssText = `
            font-weight: bold;
            color: ${this.colors.primary};
            margin-right: 10px;
            font-size: 14px;
        `;
        controlsDiv.appendChild(title);

        const options = chartType === 'power' 
            ? [
                { value: 'line', label: 'Line Chart', icon: '📈' },
                { value: 'area', label: 'Area Chart', icon: '📊' },
                { value: 'bar', label: 'Bar Chart', icon: '📋' },
                { value: 'scatter', label: 'Scatter Plot', icon: '🎯' }
            ]
            : [
                { value: 'usage', label: 'Usage Analysis', icon: '⚡' },
                { value: 'cost', label: 'Cost Analysis', icon: '💰' },
                { value: 'time', label: 'Time Analysis', icon: '⏰' },
                { value: 'efficiency', label: 'Efficiency', icon: '🎯' }
            ];

        options.forEach(option => {
            const button = document.createElement('button');
            button.className = `chart-type-btn ${this.currentChartTypes[chartType] === option.value ? 'active' : ''}`;
            button.dataset.type = option.value;
            button.dataset.chart = chartType;
            button.innerHTML = `${option.icon} ${option.label}`;
            button.style.cssText = `
                padding: 8px 16px;
                border: 2px solid ${this.colors.secondary};
                background: ${this.currentChartTypes[chartType] === option.value ? this.colors.secondary : 'white'};
                color: ${this.currentChartTypes[chartType] === option.value ? 'white' : this.colors.secondary};
                border-radius: 25px;
                cursor: pointer;
                font-size: 12px;
                font-weight: 500;
                transition: all 0.3s ease;
                min-width: 100px;
                text-align: center;
            `;

            button.addEventListener('mouseenter', () => {
                if (!button.classList.contains('active')) {
                    button.style.background = this.colors.secondary;
                    button.style.color = 'white';
                    button.style.transform = 'translateY(-2px)';
                }
            });

            button.addEventListener('mouseleave', () => {
                if (!button.classList.contains('active')) {
                    button.style.background = 'white';
                    button.style.color = this.colors.secondary;
                    button.style.transform = 'translateY(0)';
                }
            });

            controlsDiv.appendChild(button);
        });

        container.insertBefore(controlsDiv, container.firstChild);
    }

    setupEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('chart-type-btn')) {
                const chartType = e.target.dataset.chart;
                const type = e.target.dataset.type;
                
                // Update active button
                const container = e.target.parentElement;
                container.querySelectorAll('.chart-type-btn').forEach(btn => {
                    btn.classList.remove('active');
                    btn.style.background = 'white';
                    btn.style.color = this.colors.secondary;
                });
                
                e.target.classList.add('active');
                e.target.style.background = this.colors.secondary;
                e.target.style.color = 'white';

                this.currentChartTypes[chartType] = type;

                if (chartType === 'power') {
                    this.updatePowerChart(type);
                } else {
                    this.updateReportChart(type);
                }
            }
        });
    }

    createPowerChart() {
        const canvas = document.getElementById('powerChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Set canvas size with better dimensions
        const container = canvas.parentElement;
        canvas.width = container.offsetWidth - 40;
        canvas.height = 550; // Increased height for better text spacing

        const data = this.generatePowerData();
        this.drawPowerChart(ctx, data, canvas.width, canvas.height, this.currentChartTypes.power);

        this.charts.set('powerChart', {
            canvas,
            ctx,
            data,
            type: this.currentChartTypes.power
        });
    }

    generatePowerData() {
        const hours = [];
        const data = [];
        const baseConsumption = window.wattrixApp ? window.wattrixApp.calculateAveragePower() : 1500;

        for (let i = 0; i < 24; i++) {
            hours.push(`${i.toString().padStart(2, '0')}:00`);
            
            let consumption = baseConsumption;
            
            if (i >= 6 && i <= 9) { // Morning peak
                consumption *= (1.5 + Math.random() * 0.5);
            } else if (i >= 18 && i <= 22) { // Evening peak
                consumption *= (1.8 + Math.random() * 0.7);
            } else if (i >= 23 || i <= 5) { // Night low
                consumption *= (0.3 + Math.random() * 0.2);
            } else {
                consumption *= (0.8 + Math.random() * 0.4);
            }
            
            data.push(Math.round(consumption));
        }

        return { labels: hours, values: data };
    }

    drawPowerChart(ctx, data, width, height, chartType = 'line') {
        const padding = 80; // Increased padding for better text spacing
        const chartWidth = width - (padding * 2);
        const chartHeight = height - (padding * 2);

        ctx.clearRect(0, 0, width, height);

        const maxValue = Math.max(...data.values) * 1.1;
        const minValue = 0;

        // Draw background
        ctx.fillStyle = 'rgba(245, 241, 235, 0.3)';
        ctx.fillRect(0, 0, width, height);

        // Draw grid lines
        this.drawGrid(ctx, padding, chartWidth, chartHeight, maxValue, minValue);

        // Draw axes with better spacing
        this.drawAxes(ctx, padding, width, height, data.labels, maxValue, '24-Hour Power Consumption');

        // Draw chart based on type
        switch (chartType) {
            case 'line':
                this.drawAnimatedLine(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue);
                setTimeout(() => {
                    this.drawDataPoints(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue);
                }, this.animationDuration / 2);
                break;
            case 'area':
                this.drawAreaChart(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue);
                break;
            case 'bar':
                this.drawPowerBarChart(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue);
                break;
            case 'scatter':
                this.drawScatterPlot(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue);
                break;
        }
    }

    drawGrid(ctx, padding, chartWidth, chartHeight, maxValue, minValue) {
        ctx.strokeStyle = 'rgba(127, 140, 141, 0.2)';
        ctx.lineWidth = 1;

        // Horizontal grid lines
        const steps = 10; // More grid lines for better readability
        for (let i = 0; i <= steps; i++) {
            const y = padding + (chartHeight * i / steps);
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(padding + chartWidth, y);
            ctx.stroke();
        }

        // Vertical grid lines
        const hourSteps = 24; // More vertical lines
        for (let i = 0; i <= hourSteps; i++) {
            const x = padding + (chartWidth * i / hourSteps);
            ctx.beginPath();
            ctx.moveTo(x, padding);
            ctx.lineTo(x, padding + chartHeight);
            ctx.stroke();
        }
    }

    drawAxes(ctx, padding, width, height, labels, maxValue, title) {
        ctx.strokeStyle = this.colors.text;
        ctx.lineWidth = 2;
        ctx.font = '13px Segoe UI'; // Slightly larger font
        ctx.fillStyle = this.colors.text;

        // X-axis
        ctx.beginPath();
        ctx.moveTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // Y-axis
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.stroke();

        // X-axis labels with better spacing
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const labelStep = 2; // Show every 2 hours
        for (let i = 0; i < labels.length; i += labelStep) {
            const x = padding + ((width - 2 * padding) * i / (labels.length - 1));
            ctx.fillText(labels[i], x, height - padding + 15);
        }

        // Y-axis labels with better formatting
        const steps = 8;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let i = 0; i <= steps; i++) {
            const value = (maxValue * (steps - i) / steps);
            const y = padding + ((height - 2 * padding) * i / steps);
            const formattedValue = value >= 1000 ? `${(value/1000).toFixed(1)}kW` : `${value.toFixed(0)}W`;
            ctx.fillText(formattedValue, padding - 15, y);
        }

        // Chart title with better positioning
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.font = 'bold 18px Segoe UI';
        ctx.fillStyle = this.colors.primary;
        ctx.fillText(title, width / 2, 15);

        // Add axis labels
        ctx.font = '14px Segoe UI';
        ctx.fillStyle = this.colors.text;
        ctx.textAlign = 'center';
        ctx.fillText('Time (Hours)', width / 2, height - 15);
        
        ctx.save();
        ctx.translate(20, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Power Consumption', 0, 0);
        ctx.restore();
    }

    drawAreaChart(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue) {
        let progress = 0;
        const animate = () => {
            if (progress >= 1) return;

            progress += 0.015;
            const currentProgress = this.easeOutCubic(progress);

            ctx.save();

            // Create gradient
            const gradient = ctx.createLinearGradient(0, padding, 0, padding + chartHeight);
            gradient.addColorStop(0, 'rgba(74, 144, 184, 0.6)');
            gradient.addColorStop(0.5, 'rgba(74, 144, 184, 0.3)');
            gradient.addColorStop(1, 'rgba(74, 144, 184, 0.1)');

            // Draw area
            ctx.beginPath();
            ctx.fillStyle = gradient;

            const endPoint = Math.floor(data.values.length * currentProgress);

            if (endPoint > 0) {
                const firstX = padding;
                const firstY = padding + chartHeight - ((data.values[0] - minValue) / (maxValue - minValue)) * chartHeight;

                ctx.moveTo(firstX, padding + chartHeight);
                ctx.lineTo(firstX, firstY);

                for (let i = 0; i <= endPoint; i++) {
                    const x = padding + (chartWidth * i / (data.values.length - 1));
                    const y = padding + chartHeight - ((data.values[i] - minValue) / (maxValue - minValue)) * chartHeight;
                    ctx.lineTo(x, y);
                }

                const lastX = padding + (chartWidth * endPoint / (data.values.length - 1));
                ctx.lineTo(lastX, padding + chartHeight);
                ctx.closePath();
                ctx.fill();

                // Draw border line
                ctx.beginPath();
                ctx.strokeStyle = this.colors.secondary;
                ctx.lineWidth = 3;
                
                for (let i = 0; i <= endPoint; i++) {
                    const x = padding + (chartWidth * i / (data.values.length - 1));
                    const y = padding + chartHeight - ((data.values[i] - minValue) / (maxValue - minValue)) * chartHeight;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }

            ctx.restore();

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    drawPowerBarChart(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue) {
        const barWidth = chartWidth / data.values.length * 0.6;
        const barSpacing = chartWidth / data.values.length * 0.4;

        data.values.forEach((value, index) => {
            setTimeout(() => {
                this.drawAnimatedPowerBar(ctx, value, index, padding, barWidth, barSpacing, chartHeight, maxValue, data.values.length);
            }, index * 50);
        });
    }

    drawAnimatedPowerBar(ctx, value, index, padding, barWidth, barSpacing, chartHeight, maxValue, totalBars) {
        let currentHeight = 0;
        const targetHeight = (value / maxValue) * chartHeight;
        const x = padding + (index * (chartWidth / totalBars)) + (barSpacing / 2);

        const animate = () => {
            currentHeight += targetHeight * 0.1;

            if (currentHeight >= targetHeight) {
                currentHeight = targetHeight;
            }

            // Clear previous bar
            ctx.clearRect(x - 1, padding, barWidth + 2, chartHeight + 1);

            // Draw bar with gradient
            const gradient = ctx.createLinearGradient(0, padding, 0, padding + chartHeight);
            gradient.addColorStop(0, this.colors.secondary);
            gradient.addColorStop(1, this.colors.secondary + '80');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, padding + chartHeight - currentHeight, barWidth, currentHeight);

            // Add border
            ctx.strokeStyle = this.colors.primary;
            ctx.lineWidth = 1;
            ctx.strokeRect(x, padding + chartHeight - currentHeight, barWidth, currentHeight);

            if (currentHeight < targetHeight) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    drawScatterPlot(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue) {
        data.values.forEach((value, index) => {
            setTimeout(() => {
                const x = padding + (chartWidth * index / (data.values.length - 1));
                const y = padding + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;
                
                this.animateScatterPoint(ctx, x, y, value);
            }, index * 100);
        });
    }

    animateScatterPoint(ctx, x, y, value) {
        let radius = 0;
        const maxRadius = Math.max(6, Math.min(value / 200, 12));

        const animate = () => {
            radius += 0.5;

            ctx.save();
            
            // Outer glow
            ctx.beginPath();
            ctx.arc(x, y, Math.min(radius * 1.5, maxRadius * 1.5), 0, 2 * Math.PI);
            ctx.fillStyle = 'rgba(74, 144, 184, 0.3)';  // stronger glow
            ctx.fill();

            // Main point
            ctx.beginPath();
            ctx.arc(x, y, Math.min(radius, maxRadius), 0, 2 * Math.PI);
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, maxRadius);
            gradient.addColorStop(0, this.colors.secondary);
            gradient.addColorStop(1, this.colors.primary);
            ctx.fillStyle = gradient;
            ctx.fill();

            ctx.strokeStyle = 'rgba(74, 144, 184, 0.5)';
            ctx.lineWidth = 1;
            ctx.stroke(); // gives a subtle outer glow



            // Border
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.stroke();

            ctx.restore();

            if (radius < maxRadius) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    // Continue with remaining methods...
    drawAnimatedLine(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue) {
        let progress = 0;
        const animate = () => {
            if (progress >= 1) return;

            progress += 0.02;
            const currentProgress = this.easeOutCubic(progress);

            ctx.save();
            ctx.globalCompositeOperation = 'source-over';

            // Draw line
            ctx.beginPath();
            ctx.strokeStyle = this.colors.secondary;
            ctx.lineWidth = 4;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';

            const endPoint = Math.floor(data.values.length * currentProgress);

            for (let i = 0; i <= endPoint; i++) {
                const x = padding + (chartWidth * i / (data.values.length - 1));
                const y = padding + chartHeight - ((data.values[i] - minValue) / (maxValue - minValue)) * chartHeight;

                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }

            ctx.stroke();
            ctx.restore();

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    drawDataPoints(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue) {
        data.values.forEach((value, index) => {
            setTimeout(() => {
                const x = padding + (chartWidth * index / (data.values.length - 1));
                const y = padding + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;
                this.animatePoint(ctx, x, y);
            }, index * 50);
        });
    }

    animatePoint(ctx, x, y) {
        let radius = 0;
        const maxRadius = 6;

        const animate = () => {
            radius += 0.3;

            ctx.save();
            ctx.beginPath();
            ctx.arc(x, y, Math.min(radius, maxRadius), 0, 2 * Math.PI);
            ctx.fillStyle = this.colors.primary;
            ctx.fill();

            // Outer glow
            ctx.beginPath();
            ctx.arc(x, y, Math.min(radius * 1.5, maxRadius * 1.5), 0, 2 * Math.PI);
            ctx.fillStyle = 'rgba(30, 58, 95, 0.3)';
            ctx.fill();

            ctx.restore();

            if (radius < maxRadius) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    createReportChart() {
        const canvas = document.getElementById('reportChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');

        // Set canvas size with better dimensions
        const container = canvas.parentElement;
        canvas.width = container.offsetWidth - 40;
        canvas.height = 550; // Increased height

        this.charts.set('reportChart', {
            canvas,
            ctx,
            type: this.currentChartTypes.report,
            data: null
        });

        this.updateReportChart(this.currentChartTypes.report);
    }

    updateReportChart(type) {
        const chart = this.charts.get('reportChart');
        if (!chart) return;

        const { ctx, canvas } = chart;
        chart.type = type;

        let data, chartTitle;

        switch (type) {
            case 'usage':
                data = this.generateUsageData();
                chartTitle = 'Power Usage by Appliance';
                this.drawBarChart(ctx, data, canvas.width, canvas.height, chartTitle);
                break;

            case 'cost':
                data = this.generateCostData();
                chartTitle = 'Weekly Cost Analysis (₹)';
                this.drawLineChart(ctx, data, canvas.width, canvas.height, chartTitle);
                break;

            case 'time':
                data = this.generateTimeData();
                chartTitle = 'Daily Usage Duration';
                this.drawDoughnutChart(ctx, data, canvas.width, canvas.height, chartTitle);
                break;

            case 'efficiency':
                data = this.generateEfficiencyData();
                chartTitle = 'Energy Efficiency Rating';
                this.drawRadarChart(ctx, data, canvas.width, canvas.height, chartTitle);
                break;
        }

        chart.data = data;
    }

    updatePowerChart(type = 'line') {
        const chart = this.charts.get('powerChart');
        if (!chart) return;

        const newData = this.generatePowerData();
        chart.data = newData;
        chart.type = type;
        this.drawPowerChart(chart.ctx, newData, chart.canvas.width, chart.canvas.height, type);
    }

    generateUsageData() {
        if (!window.wattrixApp) {
            return {
                labels: ['Washing Machine', 'AC Unit', 'Refrigerator', 'Water Heater', 'Mixer Grinder', 'Coffee Maker'],
                values: [2500, 1800, 250, 2000, 750, 600]
            };
        }

        const labels = [];
        const values = [];

        Object.keys(window.wattrixApp.appliances).forEach(key => {
            const appliance = window.wattrixApp.appliances[key];
            labels.push(appliance.name);
            values.push(appliance.powerPerMinute * 60);
        });

        return { labels, values };
    }

    generateCostData() {
        return {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            values: [145, 167, 189, 156, 178, 203, 234]
        };
    }

    generateTimeData() {
        if (!window.wattrixApp) {
            return {
                labels: ['AC Unit', 'Refrigerator', 'Washing Machine', 'Water Heater', 'Mixer Grinder', 'Coffee Maker'],
                values: [8.5, 24, 1.5, 2, 0.5, 0.3]
            };
        }

        const labels = [];
        const values = [];

        Object.keys(window.wattrixApp.appliances).forEach(key => {
            const appliance = window.wattrixApp.appliances[key];
            labels.push(appliance.name);
            values.push((appliance.totalTime || 0) / 60); // Convert to hours
        });

        return { labels, values };
    }

    generateEfficiencyData() {
        return {
            labels: ['Energy Usage', 'Cost Effectiveness', 'Performance', 'Sustainability', 'Maintenance', 'Smart Features'],
            values: [78, 85, 92, 67, 74, 88]
        };
    }

    drawBarChart(ctx, data, width, height, title) {
        ctx.clearRect(0, 0, width, height);

        const padding = 100; // Increased padding
        const chartWidth = width - (padding * 2);
        const chartHeight = height - (padding * 2);

        const maxValue = Math.max(...data.values) * 1.1;
        const barWidth = chartWidth / data.labels.length * 0.7;
        const barSpacing = chartWidth / data.labels.length;

        // Draw background
        ctx.fillStyle = 'rgba(245, 241, 235, 0.3)';
        ctx.fillRect(0, 0, width, height);

        // Draw title
        ctx.font = 'bold 20px Segoe UI';
        ctx.fillStyle = this.colors.primary;
        ctx.textAlign = 'center';
        ctx.fillText(title, width / 2, 35);

        // Draw axes
        this.drawBarAxes(ctx, padding, width, height, data.labels, maxValue);

        // Draw bars with animation
        data.values.forEach((value, index) => {
            setTimeout(() => {
                this.drawAnimatedBar(ctx, value, index, padding, barWidth, barSpacing, chartHeight, maxValue, data.labels[index]);
            }, index * 200);
        });
    }

    drawBarAxes(ctx, padding, width, height, labels, maxValue) {
        ctx.strokeStyle = this.colors.text;
        ctx.lineWidth = 2;
        ctx.font = '13px Segoe UI';
        ctx.fillStyle = this.colors.text;

        // X-axis
        ctx.beginPath();
        ctx.moveTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // Y-axis
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.stroke();

        // Y-axis labels
        const steps = 6;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let i = 0; i <= steps; i++) {
            const value = (maxValue * (steps - i) / steps);
            const y = padding + ((height - 2 * padding) * i / steps);
            const formattedValue = value >= 1000 ? `${(value/1000).toFixed(1)}kW` : `${value.toFixed(0)}W`;
            ctx.fillText(formattedValue, padding - 15, y);
        }

        // X-axis labels with rotation for better fit
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const barSpacing = (width - 2 * padding) / labels.length;
        
        labels.forEach((label, index) => {
            const x = padding + (barSpacing * index) + (barSpacing / 2);
            
            ctx.save();
            ctx.translate(x, height - padding + 20);
            ctx.rotate(-Math.PI / 6); // 30-degree rotation
            ctx.fillText(label.length > 10 ? label.substring(0, 8) + '...' : label, 0, 0);
            ctx.restore();
        });
    }

    drawAnimatedBar(ctx, value, index, padding, barWidth, barSpacing, chartHeight, maxValue, label) {
        let currentHeight = 0;
        const targetHeight = (value / maxValue) * chartHeight;
        const x = padding + (index * barSpacing) + (barSpacing - barWidth) / 2;

        const animate = () => {
            currentHeight += targetHeight * 0.08;

            if (currentHeight >= targetHeight) {
                currentHeight = targetHeight;
            }

            // Clear previous bar area
            ctx.clearRect(x - 2, padding, barWidth + 4, chartHeight + 5);

            // Draw bar with gradient
            const gradient = ctx.createLinearGradient(0, padding, 0, padding + chartHeight);
            const color = this.colors.chartColors[index % this.colors.chartColors.length];
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, color + '80');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, padding + chartHeight - currentHeight, barWidth, currentHeight);

            // Add border and shadow effect
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.strokeRect(x, padding + chartHeight - currentHeight, barWidth, currentHeight);

            // Draw value label on top
            if (currentHeight >= targetHeight * 0.9) {
                ctx.fillStyle = this.colors.text;
                ctx.font = 'bold 12px Segoe UI';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                const formattedValue = value >= 1000 ? `${(value/1000).toFixed(1)}kW` : `${value.toFixed(0)}W`;
                ctx.fillText(formattedValue, x + barWidth / 2, padding + chartHeight - currentHeight - 8);
            }

            if (currentHeight < targetHeight) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    drawLineChart(ctx, data, width, height, title) {
        ctx.clearRect(0, 0, width, height);

        const padding = 100;
        const chartWidth = width - (padding * 2);
        const chartHeight = height - (padding * 2);

        // Draw background
        ctx.fillStyle = 'rgba(245, 241, 235, 0.3)';
        ctx.fillRect(0, 0, width, height);

        // Draw title
        ctx.font = 'bold 20px Segoe UI';
        ctx.fillStyle = this.colors.primary;
        ctx.textAlign = 'center';
        ctx.fillText(title, width / 2, 35);

        const maxValue = Math.max(...data.values) * 1.1;
        const minValue = Math.min(...data.values) * 0.9;

        // Draw grid
        this.drawGrid(ctx, padding, chartWidth, chartHeight, maxValue, minValue);

        // Draw axes
        this.drawLineAxes(ctx, padding, width, height, data, maxValue, minValue);

        // Draw line with animation
        setTimeout(() => {
            this.drawAnimatedCostLine(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue);
        }, 300);
    }

    drawLineAxes(ctx, padding, width, height, data, maxValue, minValue) {
        ctx.strokeStyle = this.colors.text;
        ctx.lineWidth = 2;
        ctx.font = '14px Segoe UI';
        ctx.fillStyle = this.colors.text;

        // Axes
        ctx.beginPath();
        ctx.moveTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.stroke();

        // X-axis labels
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        data.labels.forEach((label, index) => {
            const x = padding + (width - 2 * padding) * index / (data.labels.length - 1);
            ctx.fillText(label, x, height - padding + 15);
        });

        // Y-axis labels
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        const steps = 6;
        for (let i = 0; i <= steps; i++) {
            const value = minValue + (maxValue - minValue) * (steps - i) / steps;
            const y = padding + (height - 2 * padding) * i / steps;
            ctx.fillText(`₹${value.toFixed(0)}`, padding - 15, y);
        }

        // Add axis labels
        ctx.font = '14px Segoe UI';
        ctx.textAlign = 'center';
        ctx.fillText('Days of Week', width / 2, height - 15);
        
        ctx.save();
        ctx.translate(20, height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('Cost (₹)', 0, 0);
        ctx.restore();
    }

    drawAnimatedCostLine(ctx, data, padding, chartWidth, chartHeight, maxValue, minValue) {
        let progress = 0;

        const animate = () => {
            progress += 0.03;
            const currentProgress = this.easeOutCubic(Math.min(progress, 1));

            ctx.save();

            // Create gradient for area fill
            const gradient = ctx.createLinearGradient(0, padding, 0, padding + chartHeight);
            gradient.addColorStop(0, 'rgba(255, 152, 0, 0.6)');
            gradient.addColorStop(1, 'rgba(255, 152, 0, 0.1)');

            // Draw line
            ctx.beginPath();
            ctx.strokeStyle = this.colors.warning;
            ctx.lineWidth = 4;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';

            const endIndex = Math.floor((data.values.length - 1) * currentProgress);

            data.values.slice(0, endIndex + 1).forEach((value, index) => {
                const x = padding + (chartWidth * index / (data.values.length - 1));
                const y = padding + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;

                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });

            ctx.stroke();

            // Draw area fill
            if (endIndex > 0) {
                ctx.beginPath();
                ctx.fillStyle = gradient;

                const firstX = padding;
                const firstY = padding + chartHeight - ((data.values[0] - minValue) / (maxValue - minValue)) * chartHeight;

                ctx.moveTo(firstX, padding + chartHeight);
                ctx.lineTo(firstX, firstY);

                data.values.slice(0, endIndex + 1).forEach((value, index) => {
                    const x = padding + (chartWidth * index / (data.values.length - 1));
                    const y = padding + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;
                    ctx.lineTo(x, y);
                });

                const lastX = padding + (chartWidth * endIndex / (data.values.length - 1));
                ctx.lineTo(lastX, padding + chartHeight);
                ctx.closePath();
                ctx.fill();
            }

            // Draw data points
            data.values.slice(0, endIndex + 1).forEach((value, index) => {
                const x = padding + (chartWidth * index / (data.values.length - 1));
                const y = padding + chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;

                ctx.beginPath();
                ctx.arc(x, y, 6, 0, 2 * Math.PI);
                ctx.fillStyle = this.colors.warning;
                ctx.fill();
                ctx.strokeStyle = 'white';
                ctx.lineWidth = 3;
                ctx.stroke();

                // Value labels
                ctx.fillStyle = this.colors.text;
                ctx.font = 'bold 11px Segoe UI';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillText(`₹${value}`, x, y - 12);
            });

            ctx.restore();

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    drawDoughnutChart(ctx, data, width, height, title) {
        ctx.clearRect(0, 0, width, height);

        // Draw background
        ctx.fillStyle = 'rgba(245, 241, 235, 0.3)';
        ctx.fillRect(0, 0, width, height);

        // Draw title
        ctx.font = 'bold 20px Segoe UI';
        ctx.fillStyle = this.colors.primary;
        ctx.textAlign = 'center';
        ctx.fillText(title, width / 2, 35);

        const centerX = width / 2;
        const centerY = height / 2 + 20;
        const radius = Math.min(width, height) / 4;
        const innerRadius = radius * 0.55;

        const total = data.values.reduce((sum, value) => sum + value, 0);

        let startAngle = -Math.PI / 2;
        let legendY = centerY + radius + 60;

        // Draw legend background
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(20, legendY - 20, width - 40, 120);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 1;
        ctx.strokeRect(20, legendY - 20, width - 40, 120);

        data.values.forEach((value, index) => {
            setTimeout(() => {
                const sliceAngle = (value / total) * 2 * Math.PI;
                const color = this.colors.chartColors[index % this.colors.chartColors.length];
                
                this.drawAnimatedSlice(ctx, centerX, centerY, radius, innerRadius, startAngle, sliceAngle, color, data.labels[index], value);
                
                // Draw legend item
                const legendX = 40 + (index % 3) * (width / 3 - 20);
                const legendItemY = legendY + Math.floor(index / 3) * 25;
                
                setTimeout(() => {
                    // Legend color box
                    ctx.fillStyle = color;
                    ctx.fillRect(legendX, legendItemY, 15, 15);
                    ctx.strokeStyle = this.colors.text;
                    ctx.lineWidth = 1;
                    ctx.strokeRect(legendX, legendItemY, 15, 15);
                    
                    // Legend text
                    ctx.fillStyle = this.colors.text;
                    ctx.font = '12px Segoe UI';
                    ctx.textAlign = 'left';
                    ctx.textBaseline = 'middle';
                    const truncatedLabel = data.labels[index].length > 12 ? 
                        data.labels[index].substring(0, 10) + '...' : data.labels[index];
                    ctx.fillText(`${truncatedLabel}: ${value.toFixed(1)}h`, legendX + 20, legendItemY + 7.5);
                }, 200);
                
                startAngle += sliceAngle;
            }, index * 300);
        });

        // Draw center text
        setTimeout(() => {
            ctx.fillStyle = this.colors.text;
            ctx.font = 'bold 18px Segoe UI';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('Total', centerX, centerY - 12);
            ctx.font = 'bold 24px Segoe UI';
            ctx.fillStyle = this.colors.primary;
            ctx.fillText(`${total.toFixed(1)}h`, centerX, centerY + 12);
        }, data.values.length * 300);
    }

    drawAnimatedSlice(ctx, centerX, centerY, radius, innerRadius, startAngle, sliceAngle, color, label, value) {
        let currentAngle = 0;
        const targetAngle = sliceAngle;

        const animate = () => {
            currentAngle += targetAngle * 0.05;

            if (currentAngle >= targetAngle) {
                currentAngle = targetAngle;
            }

            ctx.save();
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + currentAngle);
            ctx.arc(centerX, centerY, innerRadius, startAngle + currentAngle, startAngle, true);
            ctx.closePath();

            // Create gradient
            const gradient = ctx.createRadialGradient(centerX, centerY, innerRadius, centerX, centerY, radius);
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, color + 'AA');

            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Draw percentage text on slice
            if (currentAngle >= targetAngle * 0.8 && sliceAngle > 0.3) {
                const labelAngle = startAngle + currentAngle / 2;
                const labelRadius = (radius + innerRadius) / 2;
                const labelX = centerX + Math.cos(labelAngle) * labelRadius;
                const labelY = centerY + Math.sin(labelAngle) * labelRadius;

                ctx.fillStyle = '#fff';
                ctx.font = 'bold 12px Segoe UI';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.strokeStyle = color;
                ctx.lineWidth = 3;
                ctx.strokeText(`${value.toFixed(1)}h`, labelX, labelY);
                ctx.fillText(`${value.toFixed(1)}h`, labelX, labelY);
            }

            ctx.restore();

            if (currentAngle < targetAngle) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    drawRadarChart(ctx, data, width, height, title) {
        ctx.clearRect(0, 0, width, height);

        // Draw background
        ctx.fillStyle = 'rgba(245, 241, 235, 0.3)';
        ctx.fillRect(0, 0, width, height);

        // Draw title
        ctx.font = 'bold 20px Segoe UI';
        ctx.fillStyle = this.colors.primary;
        ctx.textAlign = 'center';
        ctx.fillText(title, width / 2, 35);

        const centerX = width / 2;
        const centerY = height / 2 + 20;
        const radius = Math.min(width, height) / 3;
        const levels = 5;

        // Draw radar grid
        for (let level = 1; level <= levels; level++) {
            const levelRadius = (radius * level) / levels;
            
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(127, 140, 141, 0.3)';
            ctx.lineWidth = 1;
            
            // Draw polygon for this level
            for (let i = 0; i < data.labels.length; i++) {
                const angle = (i * 2 * Math.PI) / data.labels.length - Math.PI / 2;
                const x = centerX + Math.cos(angle) * levelRadius;
                const y = centerY + Math.sin(angle) * levelRadius;
                
                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            ctx.closePath();
            ctx.stroke();
        }

        // Draw axis lines and labels
        ctx.strokeStyle = 'rgba(127, 140, 141, 0.5)';
        ctx.lineWidth = 2;
        ctx.font = '13px Segoe UI';
        ctx.fillStyle = this.colors.text;

        data.labels.forEach((label, index) => {
            const angle = (index * 2 * Math.PI) / data.labels.length - Math.PI / 2;
            const x = centerX + Math.cos(angle) * radius;
            const y = centerY + Math.sin(angle) * radius;
            
            // Draw axis line
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(x, y);
            ctx.stroke();
            
            // Draw label
            const labelX = centerX + Math.cos(angle) * (radius + 25);
            const labelY = centerY + Math.sin(angle) * (radius + 25);
            
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const truncatedLabel = label.length > 12 ? label.substring(0, 10) + '...' : label;
            ctx.fillText(truncatedLabel, labelX, labelY);
        });

        // Animate radar chart data
        setTimeout(() => {
            this.drawAnimatedRadarData(ctx, data, centerX, centerY, radius);
        }, 500);
    }

    drawAnimatedRadarData(ctx, data, centerX, centerY, radius) {
        let progress = 0;

        const animate = () => {
            progress += 0.02;
            const currentProgress = this.easeOutCubic(Math.min(progress, 1));

            ctx.save();

            // Draw filled area
            ctx.beginPath();
            ctx.fillStyle = 'rgba(74, 144, 184, 0.3)';
            ctx.strokeStyle = this.colors.secondary;
            ctx.lineWidth = 3;

            data.values.forEach((value, index) => {
                const angle = (index * 2 * Math.PI) / data.labels.length - Math.PI / 2;
                const dataRadius = (value / 100) * radius * currentProgress;
                const x = centerX + Math.cos(angle) * dataRadius;
                const y = centerY + Math.sin(angle) * dataRadius;

                if (index === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });

            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Draw data points
            data.values.forEach((value, index) => {
                const angle = (index * 2 * Math.PI) / data.labels.length - Math.PI / 2;
                const dataRadius = (value / 100) * radius * currentProgress;
                const x = centerX + Math.cos(angle) * dataRadius;
                const y = centerY + Math.sin(angle) * dataRadius;

                ctx.beginPath();
                ctx.arc(x, y, 6, 0, 2 * Math.PI);
                ctx.fillStyle = this.colors.secondary;
                ctx.fill();
                ctx.strokeStyle = 'white';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Value labels
                if (currentProgress > 0.8) {
                    ctx.fillStyle = this.colors.text;
                    ctx.font = 'bold 11px Segoe UI';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'bottom';
                    ctx.fillText(`${value}%`, x, y - 10);
                }
            });

            ctx.restore();

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }

    resizeCharts() {
        this.charts.forEach((chart, key) => {
            const container = chart.canvas.parentElement;
            if (!container) return;

            const newWidth = container.offsetWidth - 40;
            const newHeight = key === 'powerChart' ? 450 : 550;

            chart.canvas.width = newWidth;
            chart.canvas.height = newHeight;

            // Redraw chart with new dimensions
            if (key === 'powerChart') {
                this.drawPowerChart(chart.ctx, chart.data, newWidth, newHeight, chart.type);
            } else if (key === 'reportChart') {
                this.updateReportChart(chart.type);
            }
        });
    }

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    destroy() {
        this.charts.clear();
        // Clean up event listeners
        document.removeEventListener('click', this.handleChartTypeChange);
    }
}

// Initialize charts manager
let chartsManager;

document.addEventListener('DOMContentLoaded', () => {
    chartsManager = new ChartsManager();
    
    // Initialize charts after a short delay to ensure DOM is ready
    setTimeout(() => {
        chartsManager.initializeCharts();
    }, 500);
});

// Handle window resize
window.addEventListener('resize', () => {
    if (chartsManager) {
        clearTimeout(window.resizeTimeout);
        window.resizeTimeout = setTimeout(() => {
            chartsManager.resizeCharts();
        }, 300);
    }
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.ChartsManager = chartsManager;
}

// Add CSS styles dynamically if needed
if (typeof document !== 'undefined') {
    const style = document.createElement('style');
    style.textContent = `
        .chart-controls {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        
        .chart-type-btn {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            user-select: none;
        }
        
        .chart-type-btn:hover {
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        
        .chart-type-btn:active {
            transform: translateY(1px);
        }
        
        .chart-type-btn.active {
            box-shadow: 0 2px 8px rgba(74, 144, 184, 0.3);
        }
        
        @media (max-width: 768px) {
            .chart-controls {
                flex-direction: column;
                gap: 8px;
            }
            
            .chart-type-btn {
                min-width: 120px;
                font-size: 11px;
                padding: 6px 12px;
            }
        }
    `;
    document.head.appendChild(style);
}