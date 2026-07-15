/**
 * Charts.js — Chart.js configuration and custom themes
 * Premium dark mode chart configurations for financial data
 */

// ============================================
// Color Palettes
// ============================================
const ChartColors = {
    primary: '#667eea',
    secondary: '#764ba2',
    success: '#43e97b',
    danger: '#f5576c',
    warning: '#fee140',
    info: '#4facfe',
    cyan: '#00f2fe',
    pink: '#f093fb',
    orange: '#fa709a',
    mint: '#38f9d7',

    // Gradients for datasets
    gradients: [
        { start: '#667eea', end: '#764ba2' },
        { start: '#4facfe', end: '#00f2fe' },
        { start: '#43e97b', end: '#38f9d7' },
        { start: '#f5576c', end: '#f093fb' },
        { start: '#fa709a', end: '#fee140' },
        { start: '#a18cd1', end: '#fbc2eb' },
    ],

    // Solid palette for pie/doughnut
    palette: [
        '#667eea', '#4facfe', '#43e97b', '#f5576c',
        '#fee140', '#f093fb', '#00f2fe', '#fa709a',
        '#38f9d7', '#a18cd1', '#fbc2eb', '#764ba2',
    ],

    // Semi-transparent versions
    paletteBg: [
        'rgba(102,126,234,0.7)', 'rgba(79,172,254,0.7)', 'rgba(67,233,123,0.7)',
        'rgba(245,87,108,0.7)', 'rgba(254,225,64,0.7)', 'rgba(240,147,251,0.7)',
        'rgba(0,242,254,0.7)', 'rgba(250,112,154,0.7)', 'rgba(56,249,215,0.7)',
        'rgba(161,140,209,0.7)', 'rgba(251,194,235,0.7)', 'rgba(118,75,162,0.7)',
    ],

    // Grid & text
    grid: 'rgba(255, 255, 255, 0.04)',
    gridHover: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#f1f5f9',
    textSecondary: '#94a3b8',
    textMuted: '#64748b',
    tooltipBg: 'rgba(17, 24, 39, 0.95)',
    tooltipBorder: 'rgba(255, 255, 255, 0.1)',
};

// ============================================
// Helper: Create gradient
// ============================================
function createGradient(ctx, colorStart, colorEnd, vertical = true) {
    const gradient = vertical
        ? ctx.createLinearGradient(0, 0, 0, ctx.canvas.height)
        : ctx.createLinearGradient(0, 0, ctx.canvas.width, 0);
    gradient.addColorStop(0, colorStart);
    gradient.addColorStop(1, colorEnd);
    return gradient;
}

function createAreaGradient(ctx, color, opacity1 = 0.3, opacity2 = 0.01) {
    const gradient = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
    gradient.addColorStop(0, color.replace(')', `, ${opacity1})`).replace('rgb', 'rgba'));
    gradient.addColorStop(1, color.replace(')', `, ${opacity2})`).replace('rgb', 'rgba'));
    return gradient;
}

// ============================================
// Global Chart.js defaults
// ============================================
function setChartDefaults() {
    Chart.defaults.font.family = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
    Chart.defaults.font.size = 11;
    Chart.defaults.color = ChartColors.textMuted;
    Chart.defaults.responsive = true;
    Chart.defaults.maintainAspectRatio = false;

    // Animation
    Chart.defaults.animation.duration = 1200;
    Chart.defaults.animation.easing = 'easeOutQuart';

    // Tooltip
    Chart.defaults.plugins.tooltip.backgroundColor = ChartColors.tooltipBg;
    Chart.defaults.plugins.tooltip.borderColor = ChartColors.tooltipBorder;
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
    Chart.defaults.plugins.tooltip.padding = 12;
    Chart.defaults.plugins.tooltip.titleFont = { weight: '600', size: 12 };
    Chart.defaults.plugins.tooltip.bodyFont = { size: 11 };
    Chart.defaults.plugins.tooltip.displayColors = true;
    Chart.defaults.plugins.tooltip.boxPadding = 4;

    // Legend
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.pointStyle = 'circle';
    Chart.defaults.plugins.legend.labels.padding = 16;
    Chart.defaults.plugins.legend.labels.font = { size: 11, weight: '500' };
}

// ============================================
// Format currency for tooltips/labels
// ============================================
function formatCurrency(value) {
    if (Math.abs(value) >= 1e6) {
        return 'R$ ' + (value / 1e6).toFixed(2) + 'M';
    } else if (Math.abs(value) >= 1e3) {
        return 'R$ ' + (value / 1e3).toFixed(1) + 'K';
    }
    return 'R$ ' + value.toFixed(2);
}

function formatCurrencyFull(value) {
    return 'R$ ' + value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatNumber(value) {
    return value.toLocaleString('pt-BR');
}

// ============================================
// Chart Factory
// ============================================
const ChartFactory = {
    instances: {},

    destroy(id) {
        if (this.instances[id]) {
            this.instances[id].destroy();
            delete this.instances[id];
        }
    },

    destroyAll() {
        Object.keys(this.instances).forEach(id => this.destroy(id));
    },

    /**
     * Evolução Mensal — Recebimentos vs Pagamentos (bar + line)
     */
    createEvolucaoMensal(canvasId, data) {
        this.destroy(canvasId);
        const ctx = document.getElementById(canvasId)?.getContext('2d');
        if (!ctx) return;

        this.instances[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [
                    {
                        label: 'Recebimentos',
                        data: data.recebimentos,
                        backgroundColor: 'rgba(102, 126, 234, 0.7)',
                        borderColor: '#667eea',
                        borderWidth: 1,
                        borderRadius: 6,
                        borderSkipped: false,
                        order: 2,
                    },
                    {
                        label: 'Pagamentos',
                        data: data.pagamentos,
                        backgroundColor: 'rgba(245, 87, 108, 0.7)',
                        borderColor: '#f5576c',
                        borderWidth: 1,
                        borderRadius: 6,
                        borderSkipped: false,
                        order: 2,
                    },
                ]
            },
            options: {
                interaction: { intersect: false, mode: 'index' },
                scales: {
                    x: {
                        grid: { color: ChartColors.grid, drawBorder: false },
                        ticks: { maxRotation: 45, font: { size: 10 } }
                    },
                    y: {
                        grid: { color: ChartColors.grid, drawBorder: false },
                        ticks: {
                            callback: v => formatCurrency(v),
                            font: { family: "'JetBrains Mono', monospace", size: 10 }
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: ctx => `${ctx.dataset.label}: ${formatCurrencyFull(ctx.parsed.y)}`
                        }
                    }
                }
            }
        });
    },

    createDistBanco(canvasId, data, selectedMonth = 'todos') {
        this.destroy(canvasId);
        const ctx = document.getElementById(canvasId)?.getContext('2d');
        if (!ctx) return;

        // Establish stable colors for each bank based on the original order
        const bankNames = Object.keys(data.bancos);
        const bankColors = {};
        bankNames.forEach((banco, index) => {
            bankColors[banco] = {
                border: ChartColors.palette[index % ChartColors.palette.length],
                bg: ChartColors.paletteBg[index % ChartColors.paletteBg.length]
            };
        });

        // Compute values based on selectedMonth
        let bankValues = [];
        if (selectedMonth === 'todos') {
            bankValues = bankNames.map(banco => {
                const total = data.bancos[banco].reduce((sum, val) => sum + val, 0);
                return { banco, value: total };
            });
        } else {
            const monthIndex = data.labels.indexOf(selectedMonth);
            if (monthIndex !== -1) {
                bankValues = bankNames.map(banco => {
                    const value = data.bancos[banco][monthIndex] || 0;
                    return { banco, value };
                });
            } else {
                bankValues = bankNames.map(banco => ({ banco, value: 0 }));
            }
        }

        // Sort banks by value descending (from largest to smallest)
        bankValues.sort((a, b) => b.value - a.value);

        const labels = bankValues.map(item => item.banco);
        const values = bankValues.map(item => item.value);
        const backgroundColors = bankValues.map(item => bankColors[item.banco].bg);
        const borderColors = bankValues.map(item => bankColors[item.banco].border);

        this.instances[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Volume por Banco',
                    data: values,
                    backgroundColor: backgroundColors,
                    borderColor: borderColors,
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false
                }]
            },
            options: {
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { font: { size: 10 } }
                    },
                    y: {
                        grid: { color: ChartColors.grid, drawBorder: false },
                        ticks: {
                            callback: v => formatCurrency(v),
                            font: { family: "'JetBrains Mono', monospace", size: 10 }
                        }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => `${ctx.label}: ${formatCurrencyFull(ctx.parsed.y)}`
                        }
                    }
                }
            }
        });
    },

    /**
     * Distribuição por Forma de Pagamento — Polar Area
     */
    createDistFormaPagamento(canvasId, data) {
        this.destroy(canvasId);
        const ctx = document.getElementById(canvasId)?.getContext('2d');
        if (!ctx) return;

        this.instances[canvasId] = new Chart(ctx, {
            type: 'polarArea',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.valores,
                    backgroundColor: ChartColors.paletteBg.slice(0, data.labels.length),
                    borderColor: ChartColors.palette.slice(0, data.labels.length),
                    borderWidth: 2,
                }]
            },
            options: {
                scales: {
                    r: {
                        grid: { color: ChartColors.grid },
                        ticks: { display: false },
                    }
                },
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { padding: 12, font: { size: 10 } }
                    },
                    tooltip: {
                        callbacks: {
                            label: ctx => {
                                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                                const pct = ((ctx.parsed.r / total) * 100).toFixed(1);
                                return `${ctx.label}: ${formatCurrencyFull(ctx.parsed.r)} (${pct}%)`;
                            }
                        }
                    }
                }
            }
        });
    },

    /**
     * Top Clientes — Horizontal Bar
     */
    createTopClientes(canvasId, data) {
        this.destroy(canvasId);
        const ctx = document.getElementById(canvasId)?.getContext('2d');
        if (!ctx) return;

        this.instances[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Valor Total',
                    data: data.valores,
                    backgroundColor: ChartColors.paletteBg.slice(0, data.labels.length),
                    borderColor: ChartColors.palette.slice(0, data.labels.length),
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                }]
            },
            options: {
                indexAxis: 'y',
                scales: {
                    x: {
                        grid: { color: ChartColors.grid, drawBorder: false },
                        ticks: {
                            callback: v => formatCurrency(v),
                            font: { family: "'JetBrains Mono', monospace", size: 10 }
                        }
                    },
                    y: {
                        grid: { display: false },
                        ticks: {
                            font: { size: 10 },
                            callback: function(value) {
                                const label = this.getLabelForValue(value);
                                return label.length > 18 ? label.substring(0, 18) + '…' : label;
                            }
                        }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => formatCurrencyFull(ctx.parsed.x)
                        }
                    }
                }
            }
        });
    },

    /**
     * Movimentação por Município — Bar Chart
     */
    createDistMunicipio(canvasId, data) {
        this.destroy(canvasId);
        const ctx = document.getElementById(canvasId)?.getContext('2d');
        if (!ctx) return;

        this.instances[canvasId] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Volume',
                    data: data.valores,
                    backgroundColor: data.labels.map((_, i) =>
                        ChartColors.paletteBg[i % ChartColors.paletteBg.length]
                    ),
                    borderColor: data.labels.map((_, i) =>
                        ChartColors.palette[i % ChartColors.palette.length]
                    ),
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                }]
            },
            options: {
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { font: { size: 10 }, maxRotation: 45 }
                    },
                    y: {
                        grid: { color: ChartColors.grid, drawBorder: false },
                        ticks: {
                            callback: v => formatCurrency(v),
                            font: { family: "'JetBrains Mono', monospace", size: 10 }
                        }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: ctx => formatCurrencyFull(ctx.parsed.y)
                        }
                    }
                }
            }
        });
    },

    /**
     * Tipo Resumo — Recebimentos vs Pagamentos (Doughnut)
     */
    createTipoResumo(canvasId, data) {
        this.destroy(canvasId);
        const ctx = document.getElementById(canvasId)?.getContext('2d');
        if (!ctx) return;

        this.instances[canvasId] = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.valores,
                    backgroundColor: [
                        'rgba(67, 233, 123, 0.7)',
                        'rgba(245, 87, 108, 0.7)',
                    ],
                    borderColor: ['#43e97b', '#f5576c'],
                    borderWidth: 2,
                    hoverOffset: 10,
                }]
            },
            options: {
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { padding: 20, font: { size: 12, weight: '500' } }
                    },
                    tooltip: {
                        callbacks: {
                            label: ctx => {
                                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                                const pct = ((ctx.parsed / total) * 100).toFixed(1);
                                return `${ctx.label}: ${formatCurrencyFull(ctx.parsed)} (${pct}%)`;
                            }
                        }
                    }
                }
            }
        });
    },
};
