// Enhanced Renewable Energy Dashboard - Advanced JavaScript
// Government of Rajasthan - Smart India Hackathon 2025

// Global variables
let charts = {};
let animationFrames = {};
let systemData = {
    solar: 0,
    wind: 0,
    battery: 65,
    load: 0,
    grid: 0,
    efficiency: 85,
    renewable: 68,
    savings: 0
};

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initSystemClock();
    initNavigation();
    initDashboard();
    initCharts();
    initControls();
    initAnimations();
    initWebSocket();
    initTheme();
    startRealTimeUpdates();
});

// Preloader
function initPreloader() {
    setTimeout(() => {
        const preloader = document.getElementById('preloader');
        if (preloader) {
            preloader.style.opacity = '0';
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 500);
        }
    }, 2000);
}

// System Clock
function initSystemClock() {
    function updateClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-IN', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        const clockElement = document.getElementById('current-time');
        if (clockElement) {
            clockElement.textContent = timeString;
        }
    }
    
    updateClock();
    setInterval(updateClock, 1000);
    
    // Update weather simulation
    updateWeatherSimulation();
    setInterval(updateWeatherSimulation, 300000); // Every 5 minutes
}

function updateWeatherSimulation() {
    const weather = ['Clear', 'Partly Cloudy', 'Cloudy', 'Sunny'];
    const temps = [28, 30, 32, 35, 33, 31];
    
    const weatherEl = document.getElementById('weather');
    const tempEl = document.getElementById('temp');
    
    if (weatherEl && tempEl) {
        weatherEl.textContent = weather[Math.floor(Math.random() * weather.length)];
        tempEl.textContent = temps[Math.floor(Math.random() * temps.length)] + '°C';
    }
}

// Navigation System
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page-content');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active states
            navLinks.forEach(l => l.parentElement.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active'));
            
            // Add active state
            link.parentElement.classList.add('active');
            const pageId = link.dataset.page;
            const targetPage = document.getElementById(pageId);
            
            if (targetPage) {
                targetPage.classList.add('active');
                
                // Page-specific initialization
                switch(pageId) {
                    case 'dashboard':
                        updateDashboard();
                        break;
                    case 'forecast':
                        initForecastPage();
                        break;
                    case 'control':
                        initControlCenter();
                        break;
                    case 'reports':
                        initReportsPage();
                        break;
                    case 'alerts':
                        initAlertsPage();
                        break;
                    case 'campus':
                        initCampusMap();
                        break;
                }
            }
        });
    });
}

// Dashboard Initialization
function initDashboard() {
    updateDashboard();
    initMiniCharts();
    initPowerFlowCanvas();
    animateKPICards();
}

function updateDashboard() {
    const hour = new Date().getHours();
    
    // Simulate realistic data based on time
    systemData.solar = generateSolarPower(hour);
    systemData.wind = generateWindPower();
    systemData.load = generateLoadDemand(hour);
    systemData.battery = updateBatterySOC();
    
    // Calculate grid exchange
    const renewableGen = systemData.solar + systemData.wind;
    systemData.grid = Math.max(0, systemData.load - renewableGen);
    
    // Update KPI values with animation
    animateValue('solar-gen', 0, systemData.solar, 1000);
    animateValue('wind-gen', 0, systemData.wind, 1000);
    animateValue('battery-soc', 0, systemData.battery, 1000);
    animateValue('grid-power', 0, systemData.grid, 1000);
    
    // Calculate and update CO2 savings
    const co2Saved = (renewableGen * 0.0007).toFixed(2);
    animateValue('co2-saved', 0, parseFloat(co2Saved), 1000);
    
    // Update tree equivalent
    const trees = Math.round(co2Saved * 50);
    const treesElement = document.getElementById('trees-saved');
    if (treesElement) {
        treesElement.textContent = `${trees} Trees`;
    }
    
    // Update battery fill
    const batteryFill = document.getElementById('battery-fill');
    if (batteryFill) {
        batteryFill.style.width = `${systemData.battery}%`;
    }
    
    // Update efficiency and renewable share
    systemData.efficiency = 75 + Math.random() * 20;
    systemData.renewable = Math.round((renewableGen / systemData.load) * 100) || 0;
    
    updateRadialProgress('efficiency-circle', 'efficiency-value', systemData.efficiency);
    updateRadialProgress('renewable-circle', 'renewable-value', systemData.renewable);
    
    // Update savings
    systemData.savings = Math.round(renewableGen * 3.5);
    animateValue('cost-savings', 0, systemData.savings, 1000);
    
    // Update grid direction indicator
    updateGridDirection();
    
    // Update mini charts
    updateMiniCharts();
}

// Data Generation Functions
function generateSolarPower(hour) {
    const peakHour = 13;
    const maxPower = 150;
    const cloudFactor = 0.8 + Math.random() * 0.2;
    
    if (hour < 6 || hour > 18) return 0;
    
    const basePower = maxPower * Math.exp(-Math.pow(hour - peakHour, 2) / 18);
    const variance = (Math.random() - 0.5) * 20;
    
    return Math.max(0, Math.round(basePower * cloudFactor + variance));
}

function generateWindPower() {
    const basePower = 40;
    const windSpeed = 5 + Math.random() * 15; // m/s
    const cutInSpeed = 3;
    const ratedSpeed = 12;
    
    let power = 0;
    if (windSpeed >= cutInSpeed && windSpeed < ratedSpeed) {
        power = basePower * (windSpeed - cutInSpeed) / (ratedSpeed - cutInSpeed);
    } else if (windSpeed >= ratedSpeed) {
        power = basePower;
    }
    
    return Math.round(power + (Math.random() - 0.5) * 10);
}

function generateLoadDemand(hour) {
    const morningPeak = 9;
    const eveningPeak = 19;
    const baseLoad = 60;
    const peakLoad = 120;
    
    let load = baseLoad;
    
    // Morning peak
    if (hour >= 7 && hour <= 11) {
        load += (peakLoad - baseLoad) * Math.exp(-Math.pow(hour - morningPeak, 2) / 4);
    }
    
    // Evening peak
    if (hour >= 17 && hour <= 22) {
        load += (peakLoad - baseLoad) * Math.exp(-Math.pow(hour - eveningPeak, 2) / 6);
    }
    
    // Add random variation
    load += (Math.random() - 0.5) * 20;
    
    return Math.round(load);
}

function updateBatterySOC() {
    const currentSOC = systemData.battery || 65;
    const chargeRate = 5;
    const dischargeRate = 3;
    
    const excess = (systemData.solar + systemData.wind) - systemData.load;
    
    let newSOC = currentSOC;
    if (excess > 0 && currentSOC < 95) {
        // Charging
        newSOC = Math.min(95, currentSOC + chargeRate * Math.random());
    } else if (excess < 0 && currentSOC > 20) {
        // Discharging
        newSOC = Math.max(20, currentSOC - dischargeRate * Math.random());
    }
    
    return Math.round(newSOC);
}

// Animation Functions
function animateValue(id, start, end, duration) {
    const element = document.getElementById(id);
    if (!element) return;
    
    const range = end - start;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const value = start + range * easeOutQuad(progress);
        
        if (id.includes('co2')) {
            element.textContent = value.toFixed(2);
        } else {
            element.textContent = Math.round(value);
        }
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

function easeOutQuad(t) {
    return t * (2 - t);
}

function updateRadialProgress(circleId, valueId, percentage) {
    const circle = document.getElementById(circleId);
    const valueElement = document.getElementById(valueId);
    
    if (circle && valueElement) {
        const circumference = 2 * Math.PI * 85;
        const offset = circumference - (percentage / 100 * circumference);
        
        circle.style.strokeDashoffset = offset;
        animateValue(valueId, 0, percentage, 1000);
    }
}

function updateGridDirection() {
    const gridDirection = document.getElementById('grid-direction');
    if (!gridDirection) return;
    
    if (systemData.grid > 0) {
        gridDirection.innerHTML = '<i class="fas fa-arrow-down"></i><span>Importing</span>';
    } else {
        gridDirection.innerHTML = '<i class="fas fa-arrow-up"></i><span>Exporting</span>';
    }
}

// Mini Charts
function initMiniCharts() {
    // Solar mini chart
    const solarCtx = document.getElementById('solar-mini-chart');
    if (solarCtx) {
        charts.solarMini = new Chart(solarCtx, {
            type: 'line',
            data: {
                labels: Array(12).fill(''),
                datasets: [{
                    data: Array(12).fill(0),
                    borderColor: '#ffa500',
                    backgroundColor: 'rgba(255, 165, 0, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: { display: false },
                    y: { display: false }
                }
            }
        });
    }
    
    // Wind mini chart
    const windCtx = document.getElementById('wind-mini-chart');
    if (windCtx) {
        charts.windMini = new Chart(windCtx, {
            type: 'line',
            data: {
                labels: Array(12).fill(''),
                datasets: [{
                    data: Array(12).fill(0),
                    borderColor: '#4a90e2',
                    backgroundColor: 'rgba(74, 144, 226, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: { display: false },
                    y: { display: false }
                }
            }
        });
    }
}

function updateMiniCharts() {
    // Update solar mini chart
    if (charts.solarMini) {
        const data = charts.solarMini.data.datasets[0].data;
        data.shift();
        data.push(systemData.solar);
        charts.solarMini.update('none');
    }
    
    // Update wind mini chart
    if (charts.windMini) {
        const data = charts.windMini.data.datasets[0].data;
        data.shift();
        data.push(systemData.wind);
        charts.windMini.update('none');
    }
}

// Power Flow Canvas
function initPowerFlowCanvas() {
    const canvas = document.getElementById('flow-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    function drawPowerFlow() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw energy sources
        const sources = [
            { name: 'Solar', x: 100, y: 100, color: '#ffa500', value: systemData.solar },
            { name: 'Wind', x: 100, y: 200, color: '#4a90e2', value: systemData.wind },
            { name: 'Battery', x: 100, y: 300, color: '#28a745', value: systemData.battery }
        ];
        
        const load = { name: 'Campus Load', x: canvas.width / 2, y: 200, color: '#1e3a5f', value: systemData.load };
        const grid = { name: 'Grid', x: canvas.width - 100, y: 200, color: '#6c757d', value: systemData.grid };
        
        // Draw nodes
        [...sources, load, grid].forEach(node => {
            // Draw circle
            ctx.beginPath();
            ctx.arc(node.x, node.y, 40, 0, Math.PI * 2);
            ctx.fillStyle = node.color + '20';
            ctx.fill();
            ctx.strokeStyle = node.color;
            ctx.lineWidth = 3;
            ctx.stroke();
            
            // Draw label
            ctx.fillStyle = '#333';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(node.name, node.x, node.y - 50);
            
            // Draw value
            ctx.font = 'bold 14px Arial';
            ctx.fillText(`${node.value} kW`, node.x, node.y + 5);
        });
        
        // Animate flow lines
        const time = Date.now() / 100;
        
        // Solar to Load
        if (systemData.solar > 0) {
            drawAnimatedLine(ctx, sources[0], load, '#ffa500', time);
        }
        
        // Wind to Load
        if (systemData.wind > 0) {
            drawAnimatedLine(ctx, sources[1], load, '#4a90e2', time);
        }
        
        // Battery to/from Load
        if (systemData.battery > 50) {
            drawAnimatedLine(ctx, sources[2], load, '#28a745', time);
        }
        
        // Grid to/from Load
        if (systemData.grid > 0) {
            drawAnimatedLine(ctx, grid, load, '#6c757d', time);
        }
    }
    
    function drawAnimatedLine(ctx, from, to, color, offset) {
        ctx.beginPath();
        ctx.moveTo(from.x + 40, from.y);
        ctx.lineTo(to.x - 40, to.y);
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 5]);
        ctx.lineDashOffset = -offset;
        ctx.stroke();
        ctx.setLineDash([]);
    }
    
    function animate() {
        drawPowerFlow();
        animationFrames.powerFlow = requestAnimationFrame(animate);
    }
    
    animate();
}

// Forecast Page
function initForecastPage() {
    initForecastChart();
    initPredictionCharts();
    generateAIRecommendations();
    initOptimizationModes();
}

function initForecastChart() {
    const ctx = document.getElementById('forecastChart');
    if (!ctx) return;
    
    // Generate 48-hour forecast data
    const hours = Array.from({length: 48}, (_, i) => {
        const hour = new Date();
        hour.setHours(hour.getHours() + i);
        return hour.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    });
    
    const solarData = hours.map((_, i) => {
        const hour = (new Date().getHours() + i) % 24;
        return generateSolarPower(hour);
    });
    
    const windData = hours.map(() => generateWindPower());
    const loadData = hours.map((_, i) => {
        const hour = (new Date().getHours() + i) % 24;
        return generateLoadDemand(hour);
    });
    
    if (charts.forecast) {
        charts.forecast.destroy();
    }
    
    charts.forecast = new Chart(ctx, {
        type: 'line',
        data: {
            labels: hours,
            datasets: [{
                label: 'Solar Generation',
                data: solarData,
                borderColor: '#ffa500',
                backgroundColor: 'rgba(255, 165, 0, 0.1)',
                borderWidth: 3,
                tension: 0.4
            }, {
                label: 'Wind Generation',
                data: windData,
                borderColor: '#4a90e2',
                backgroundColor: 'rgba(74, 144, 226, 0.1)',
                borderWidth: 3,
                tension: 0.4
            }, {
                label: 'Load Demand',
                data: loadData,
                borderColor: '#dc3545',
                backgroundColor: 'rgba(220, 53, 69, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                borderDash: [5, 5]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + context.parsed.y + ' kW';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Power (kW)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Time'
                    }
                }
            }
        }
    });
}

function initPredictionCharts() {
    // Solar prediction
    const solarPredCtx = document.getElementById('solar-prediction');
    if (solarPredCtx) {
        charts.solarPred = new Chart(solarPredCtx, {
            type: 'area',
            data: {
                labels: Array.from({length: 24}, (_, i) => `${i}:00`),
                datasets: [{
                    data: Array.from({length: 24}, (_, i) => generateSolarPower(i)),
                    borderColor: '#ffa500',
                    backgroundColor: 'rgba(255, 165, 0, 0.3)',
                    fill: true
                }]
            },
            options: getSmallChartOptions()
        });
    }
    
    // Wind prediction
    const windPredCtx = document.getElementById('wind-prediction');
    if (windPredCtx) {
        charts.windPred = new Chart(windPredCtx, {
            type: 'bar',
            data: {
                labels: Array.from({length: 24}, (_, i) => `${i}:00`),
                datasets: [{
                    data: Array.from({length: 24}, () => generateWindPower()),
                    backgroundColor: '#4a90e2'
                }]
            },
            options: getSmallChartOptions()
        });
    }
    
    // Load prediction
    const loadPredCtx = document.getElementById('load-prediction');
    if (loadPredCtx) {
        charts.loadPred = new Chart(loadPredCtx, {
            type: 'line',
            data: {
                labels: Array.from({length: 24}, (_, i) => `${i}:00`),
                datasets: [{
                    data: Array.from({length: 24}, (_, i) => generateLoadDemand(i)),
                    borderColor: '#dc3545',
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    tension: 0.4
                }]
            },
            options: getSmallChartOptions()
        });
    }
}

function getSmallChartOptions() {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false }
        },
        scales: {
            x: { display: false },
            y: { display: false }
        }
    };
}

function generateAIRecommendations() {
    const recommendations = [
        {
            time: '11:00 AM',
            title: 'Start Battery Charging',
            description: 'Solar generation will peak at 145kW. Charge batteries to 90% capacity.',
            impact: { cost: 2340, co2: 0.8 },
            priority: 'high'
        },
        {
            time: '12:30 PM',
            title: 'Schedule Heavy Loads',
            description: 'Run workshop machinery and HVAC at full capacity during solar peak.',
            impact: { cost: 1560, power: 85 },
            priority: 'medium'
        },
        {
            time: '3:00 PM',
            title: 'Grid Export Opportunity',
            description: 'Export 15kWh excess energy at premium feed-in tariff.',
            impact: { earn: 780, rate: 5.2 },
            priority: 'low'
        }
    ];
    
    // Render recommendations
    const container = document.querySelector('.recommendations-timeline');
    if (container) {
        container.innerHTML = recommendations.map(rec => `
            <div class="timeline-item priority-${rec.priority}">
                <div class="timeline-time">${rec.time}</div>
                <div class="timeline-content">
                    <div class="rec-icon">
                        <i class="fas fa-${rec.priority === 'high' ? 'battery-full' : rec.priority === 'medium' ? 'industry' : 'arrow-up'}"></i>
                    </div>
                    <div class="rec-details">
                        <h4>${rec.title}</h4>
                        <p>${rec.description}</p>
                        <div class="rec-impact">
                            ${rec.impact.cost ? `<span><i class="fas fa-rupee-sign"></i> Save ₹${rec.impact.cost}</span>` : ''}
                            ${rec.impact.earn ? `<span><i class="fas fa-rupee-sign"></i> Earn ₹${rec.impact.earn}</span>` : ''}
                            ${rec.impact.co2 ? `<span><i class="fas fa-leaf"></i> -${rec.impact.co2} tCO₂</span>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

function initOptimizationModes() {
    const modeCards = document.querySelectorAll('.mode-card');
    
    modeCards.forEach(card => {
        card.addEventListener('click', () => {
            modeCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            
            const mode = card.dataset.mode;
            updateOptimizationStrategy(mode);
        });
    });
}

function updateOptimizationStrategy(mode) {
    // Update recommendations based on selected mode
    console.log(`Optimization mode changed to: ${mode}`);
    generateAIRecommendations();
}

// Control Center
function initControlCenter() {
    initSystemControls();
    initLoadManagement();
    initScenarioSimulator();
}

function initSystemControls() {
    // Solar control slider
    const solarControl = document.getElementById('solar-control');
    if (solarControl) {
        solarControl.addEventListener('input', (e) => {
            const value = e.target.value;
            e.target.nextElementSibling.textContent = `${value}%`;
        });
    }
    
    // Control buttons
    document.querySelectorAll('.ctrl-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            console.log('Control action:', btn.textContent);
            showNotification(`${btn.textContent} command sent`, 'success');
        });
    });
}

function initLoadManagement() {
    const switches = document.querySelectorAll('.switch input');
    
    switches.forEach(switchEl => {
        switchEl.addEventListener('change', (e) => {
            const loadName = e.target.closest('.load-item').querySelector('.load-info span').textContent;
            const status = e.target.checked ? 'enabled' : 'disabled';
            console.log(`${loadName} ${status}`);
            showNotification(`${loadName} ${status}`, 'info');
        });
    });
}

function initScenarioSimulator() {
    const simulateBtn = document.querySelector('.simulate-btn');
    const simSliders = document.querySelectorAll('.sim-slider');
    
    simSliders.forEach(slider => {
        slider.addEventListener('input', (e) => {
            e.target.nextElementSibling.textContent = `${e.target.value}${slider.name === 'load' ? '%' : ' kW'}`;
        });
    });
    
    if (simulateBtn) {
        simulateBtn.addEventListener('click', () => {
            runSimulation();
        });
    }
}

function runSimulation() {
    // Simulate scenario
    setTimeout(() => {
        document.getElementById('sim-grid').textContent = Math.round(Math.random() * 30 + 10) + '%';
        document.getElementById('sim-cost').textContent = '₹' + Math.round(Math.random() * 20000 + 5000);
        document.getElementById('sim-co2').textContent = (Math.random() * 5 + 1).toFixed(1) + ' tCO₂';
        document.getElementById('sim-roi').textContent = (Math.random() * 3 + 2).toFixed(1) + ' Years';
        
        showNotification('Simulation completed', 'success');
    }, 1500);
}

// Reports Page
function initReportsPage() {
    initReportCharts();
    initExportButtons();
}

function initReportCharts() {
    // Stacked Area Chart
    const stackedCtx = document.getElementById('stackedAreaChart');
    if (stackedCtx) {
        charts.stacked = new Chart(stackedCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Solar',
                    data: [120, 140, 130, 145, 150, 110, 100],
                    borderColor: '#ffa500',
                    backgroundColor: 'rgba(255, 165, 0, 0.3)',
                    fill: true
                }, {
                    label: 'Wind',
                    data: [40, 45, 50, 48, 42, 38, 35],
                    borderColor: '#4a90e2',
                    backgroundColor: 'rgba(74, 144, 226, 0.3)',
                    fill: true
                }, {
                    label: 'Battery',
                    data: [20, 25, 22, 28, 30, 18, 15],
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.3)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        stacked: true
                    }
                }
            }
        });
    }
    
    // Donut Chart
    const donutCtx = document.getElementById('donutChart');
    if (donutCtx) {
        charts.donut = new Chart(donutCtx, {
            type: 'doughnut',
            data: {
                labels: ['Solar', 'Wind', 'Battery', 'Grid'],
                datasets: [{
                    data: [45, 25, 12, 18],
                    backgroundColor: ['#ffa500', '#4a90e2', '#28a745', '#6c757d']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
    
    // Cost Chart
    const costCtx = document.getElementById('costChart');
    if (costCtx) {
        charts.cost = new Chart(costCtx, {
            type: 'bar',
            data: {
                labels: ['Energy', 'Maintenance', 'Operations', 'Grid Charges'],
                datasets: [{
                    label: 'Before',
                    data: [45000, 12000, 8000, 15000],
                    backgroundColor: '#dc3545'
                }, {
                    label: 'After',
                    data: [25000, 10000, 7000, 5000],
                    backgroundColor: '#28a745'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

function initExportButtons() {
    document.getElementById('export-excel')?.addEventListener('click', () => {
        showNotification('Exporting to Excel...', 'info');
    });
    
    document.getElementById('export-pdf')?.addEventListener('click', () => {
        showNotification('Generating PDF report...', 'info');
    });
    
    document.getElementById('print-report')?.addEventListener('click', () => {
        window.print();
    });
    
    document.getElementById('schedule-report')?.addEventListener('click', () => {
        showNotification('Report scheduling opened', 'info');
    });
}

// Alerts Page
function initAlertsPage() {
    generateAlerts();
    initAlertFilters();
}

function generateAlerts() {
    const alerts = [
        { type: 'critical', icon: 'exclamation-circle', title: 'Low Battery SOC', message: 'Battery below 20%, switching to grid', time: '2 min ago' },
        { type: 'warning', icon: 'exclamation-triangle', title: 'High Grid Import', message: 'Grid import exceeding threshold', time: '15 min ago' },
        { type: 'info', icon: 'info-circle', title: 'Solar Peak Achieved', message: 'Maximum generation reached', time: '1 hour ago' },
        { type: 'success', icon: 'check-circle', title: 'Export Complete', message: 'Successfully exported 10kWh', time: '2 hours ago' }
    ];
    
    const container = document.getElementById('alerts-container');
    if (container) {
        container.innerHTML = alerts.map(alert => `
            <div class="alert-item ${alert.type} glass-effect">
                <i class="fas fa-${alert.icon} alert-icon"></i>
                <div class="alert-content">
                    <div class="alert-title">${alert.title}</div>
                    <div class="alert-message">${alert.message}</div>
                </div>
                <div class="alert-time">${alert.time}</div>
            </div>
        `).join('');
    }
}

function initAlertFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filter = btn.dataset.filter;
            filterAlerts(filter);
        });
    });
}

function filterAlerts(type) {
    const alerts = document.querySelectorAll('.alert-item');
    
    alerts.forEach(alert => {
        if (type === 'all' || alert.classList.contains(type)) {
            alert.style.display = 'flex';
        } else {
            alert.style.display = 'none';
        }
    });
}

// Campus Map
function initCampusMap() {
    const buildings = document.querySelectorAll('.building, .solar-panel, .wind-turbine, .battery-storage');
    const popup = document.getElementById('building-popup');
    
    buildings.forEach(building => {
        building.addEventListener('mouseenter', (e) => {
            const name = e.target.dataset.name || 'Energy Asset';
            const load = e.target.dataset.load || e.target.dataset.capacity || '0 kW';
            
            if (popup) {
                document.getElementById('popup-title').textContent = name;
                document.getElementById('popup-load').textContent = load;
                document.getElementById('popup-status').textContent = 'Active';
                
                popup.style.display = 'block';
                popup.style.left = e.pageX + 10 + 'px';
                popup.style.top = e.pageY + 10 + 'px';
            }
        });
        
        building.addEventListener('mouseleave', () => {
            if (popup) {
                popup.style.display = 'none';
            }
        });
    });
}

// Utility Functions
function initControls() {
    // Fullscreen toggle
    document.getElementById('fullscreen-btn')?.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    });
    
    // Emergency stop
    document.getElementById('emergency-stop')?.addEventListener('click', () => {
        if (confirm('Are you sure you want to initiate emergency shutdown?')) {
            showNotification('Emergency shutdown initiated', 'danger');
        }
    });
}

function initTheme() {
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'light';
    
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        if (themeToggle) {
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    }
    
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const isDark = document.body.classList.contains('dark-theme');
            
            themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        });
    }
}

function initAnimations() {
    // Animate KPI cards on scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    });
    
    document.querySelectorAll('.kpi-card, .metric-card').forEach(card => {
        observer.observe(card);
    });
}

function animateKPICards() {
    const cards = document.querySelectorAll('.kpi-card');
    
    cards.forEach((card, index) => {
        setTimeout(() => {
            card.style.animation = 'fadeInUp 0.5s ease forwards';
        }, index * 100);
    });
}

function initWebSocket() {
    // Simulate WebSocket connection for real-time data
    console.log('WebSocket connection initialized (simulated)');
}

function startRealTimeUpdates() {
    // Update dashboard every 5 seconds
    setInterval(() => {
        updateDashboard();
    }, 5000);
    
    // Update alerts every 30 seconds
    setInterval(() => {
        const alertBadge = document.querySelector('.alert-badge');
        if (alertBadge) {
            const count = Math.floor(Math.random() * 10);
            alertBadge.textContent = count;
        }
    }, 30000);
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Add CSS for notifications if not exists
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                padding: 15px 20px;
                border-radius: 10px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                display: flex;
                align-items: center;
                gap: 10px;
                z-index: 1000;
                animation: slideInRight 0.3s ease;
                min-width: 250px;
            }
            
            .notification.success {
                background: linear-gradient(135deg, #28a745, #20c997);
                color: white;
            }
            
            .notification.danger {
                background: linear-gradient(135deg, #dc3545, #c82333);
                color: white;
            }
            
            .notification.info {
                background: linear-gradient(135deg, #17a2b8, #138496);
                color: white;
            }
            
            .notification.warning {
                background: linear-gradient(135deg, #ffc107, #e0a800);
                color: white;
            }
            
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOutRight {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Chart.js Plugins
if (typeof Chart !== 'undefined') {
    Chart.register({
        id: 'customGradient',
        beforeDraw: (chart) => {
            const ctx = chart.ctx;
            const chartArea = chart.chartArea;
            
            if (!chartArea) return;
            
            // Create gradient for datasets
            chart.data.datasets.forEach((dataset, i) => {
                if (dataset.gradientFill) {
                    const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                    gradient.addColorStop(0, 'rgba(255,255,255,0)');
                    gradient.addColorStop(1, dataset.borderColor);
                    dataset.backgroundColor = gradient;
                }
            });
        }
    });
}

// Advanced Chart Configurations
function initCharts() {
    if (typeof Chart === 'undefined') return;
    
    Chart.defaults.font.family = "'Inter', 'Segoe UI', sans-serif";
    Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(30, 58, 95, 0.9)';
    Chart.defaults.plugins.tooltip.titleColor = '#fff';
    Chart.defaults.plugins.tooltip.bodyColor = '#fff';
    Chart.defaults.plugins.tooltip.borderColor = 'rgba(255, 255, 255, 0.2)';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.cornerRadius = 10;
    Chart.defaults.plugins.tooltip.padding = 12;
    
    // Initialize all charts
    initMiniCharts();
    initSavingsTrend();
}

function initSavingsTrend() {
    const ctx = document.getElementById('savings-trend');
    if (ctx) {
        charts.savingsTrend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['6AM', '9AM', '12PM', '3PM', '6PM', '9PM'],
                datasets: [{
                    data: [500, 1200, 2800, 3500, 2900, 1800],
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    pointRadius: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: { 
                        display: true,
                        grid: { display: false }
                    },
                    y: { 
                        display: false
                    }
                }
            }
        });
    }
}

// Performance Optimizations
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Optimize resize events
window.addEventListener('resize', debounce(() => {
    // Redraw charts on resize
    Object.values(charts).forEach(chart => {
        if (chart && typeof chart.resize === 'function') chart.resize();
    });
    
    // Reinitialize power flow canvas
    const canvas = document.getElementById('flow-canvas');
    if (canvas) {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
    }
}, 250));

// Keyboard Shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl + F for fullscreen
    if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        document.getElementById('fullscreen-btn')?.click();
    }
    
    // Ctrl + D for dashboard
    if (e.ctrlKey && e.key === 'd') {
        e.preventDefault();
        document.querySelector('[data-page="dashboard"]')?.click();
    }
    
    // Ctrl + R for reports
    if (e.ctrlKey && e.key === 'r') {
        e.preventDefault();
        document.querySelector('[data-page="reports"]')?.click();
    }
    
    // ESC to close notifications
    if (e.key === 'Escape') {
        document.querySelectorAll('.notification').forEach(n => n.remove());
    }
});

// Touch Support for Mobile
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > swipeThreshold) {
        const currentPage = document.querySelector('.nav-item.active');
        const navItems = Array.from(document.querySelectorAll('.nav-item'));
        const currentIndex = navItems.indexOf(currentPage);
        
        if (diff > 0 && currentIndex < navItems.length - 1) {
            // Swipe left - next page
            navItems[currentIndex + 1].querySelector('.nav-link').click();
        } else if (diff < 0 && currentIndex > 0) {
            // Swipe right - previous page
            navItems[currentIndex - 1].querySelector('.nav-link').click();
        }
    }
}

// Data Export Functions
function exportToCSV(data, filename) {
    const csv = convertToCSV(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
}

function convertToCSV(data) {
    const headers = Object.keys(data[0]);
    const csvHeaders = headers.join(',');
    const csvRows = data.map(row => 
        headers.map(header => row[header]).join(',')
    ).join('\n');
    
    return `${csvHeaders}\n${csvRows}`;
}

// System Health Check
function performHealthCheck() {
    const health = {
        solar: systemData.solar > 0 || new Date().getHours() < 6 || new Date().getHours() > 18,
        wind: systemData.wind > 0,
        battery: systemData.battery > 20,
        grid: true,
        overall: true
    };
    
    health.overall = health.solar && health.wind && health.battery && health.grid;
    
    if (!health.overall) {
        showNotification('System health check: Issues detected', 'warning');
    }
    
    return health;
}

// Run health check every minute
setInterval(performHealthCheck, 60000);

// Print Styles
const printStyles = `
    @media print {
        .gov-header, .main-nav, .gov-footer, .quick-actions {
            display: none !important;
        }
        
        .main-content {
            margin: 0;
            padding: 20px;
        }
        
        .glass-effect {
            box-shadow: none;
            border: 1px solid #ddd;
        }
        
        .page-content {
            display: block !important;
            page-break-after: always;
        }
    }
`;

const printStyleSheet = document.createElement('style');
printStyleSheet.textContent = printStyles;
document.head.appendChild(printStyleSheet);

// Service Worker Registration (for PWA support)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => console.log('ServiceWorker registered'))
            .catch(err => console.log('ServiceWorker registration failed'));
    });
}

// Analytics Tracking (placeholder)
function trackEvent(category, action, label) {
    console.log(`Analytics: ${category} - ${action} - ${label}`);
    // Integrate with actual analytics service
}

// Error Handling
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    showNotification('An error occurred. Please refresh the page.', 'danger');
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    // Cancel all animation frames
    Object.values(animationFrames).forEach(frame => {
        if (frame) cancelAnimationFrame(frame);
    });
    
    // Destroy all charts
    Object.values(charts).forEach(chart => {
        if (chart && typeof chart.destroy === 'function') chart.destroy();
    });
});

console.log('🌟 Hybrid Renewable Energy Orchestration Platform v2.0');
console.log('📍 Government of Rajasthan - DTE');
console.log('🏆 Smart India Hackathon 2025');
console.log('🚀 System initialized successfully');