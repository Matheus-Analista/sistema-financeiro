/**
 * App.js — Main application logic
 * Handles upload, data rendering, KPI cards, AI panel, and data table
 */

// ============================================
// Global State
// ============================================
let appState = {
    data: null,
    currentPage: 1,
    rowsPerPage: 20,
    sortColumn: null,
    sortDirection: 'asc',
    searchQuery: '',
    filterBanco: '',
    filterTipo: '',
};

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    setChartDefaults();
    initUploadZone();
    loadSampleData();
});

// ============================================
// Upload Zone
// ============================================
function initUploadZone() {
    const zone = document.getElementById('upload-zone');
    const input = document.getElementById('file-input');

    if (!zone || !input) return;

    // Click to upload
    zone.addEventListener('click', (e) => {
        if (e.target.tagName !== 'BUTTON') {
            input.click();
        }
    });

    // Button click
    const btn = zone.querySelector('.upload-btn');
    if (btn) {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            input.click();
        });
    }

    // File selected
    input.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            uploadFile(e.target.files[0]);
        }
    });

    // Drag & Drop
    zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('drag-over');
    });

    zone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
    });

    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
        if (e.dataTransfer.files.length > 0) {
            uploadFile(e.dataTransfer.files[0]);
        }
    });
}

// ============================================
// File Upload
// ============================================
async function uploadFile(file) {
    const allowedExts = ['xlsx', 'xls', 'csv'];
    const ext = file.name.split('.').pop().toLowerCase();

    if (!allowedExts.includes(ext)) {
        showToast('Formato não suportado. Use .xlsx, .xls ou .csv', 'error');
        return;
    }

    showLoading('Processando arquivo...');

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
        });

        const result = await response.json();

        if (result.success) {
            appState.data = result.data;
            renderDashboard(result.data);
            showToast(`✅ ${file.name} processado com sucesso!`, 'success');
        } else {
            showToast(`❌ ${result.error}`, 'error');
        }
    } catch (error) {
        showToast(`❌ Erro de conexão: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

// ============================================
// Load Sample Data on Startup
// ============================================
async function loadSampleData() {
    showLoading('Carregando dados de exemplo...');

    try {
        const response = await fetch('/api/sample-data');
        const result = await response.json();

        if (result.success) {
            appState.data = result.data;
            renderDashboard(result.data);

            // Update status
            const statusEl = document.querySelector('.header-status span:last-child');
            if (statusEl) statusEl.textContent = 'Dados de exemplo carregados';
        } else {
            console.warn('Dados de exemplo não disponíveis');
        }
    } catch (error) {
        console.warn('Erro ao carregar dados de exemplo:', error);
    } finally {
        hideLoading();
    }
}

// ============================================
// Render Dashboard
// ============================================
function renderDashboard(data) {
    const dashboard = document.getElementById('dashboard-content');
    if (dashboard) {
        dashboard.classList.add('visible');
    }

    renderKPICards(data.kpis);
    renderCharts(data.charts);
    renderAISummary(data.ai_summary, data.kpi_explanations);
    renderDataTable(data.table);
    populateFilters(data.table);

    // Scroll to dashboard
    dashboard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================
// KPI Cards
// ============================================
function renderKPICards(kpis) {
    const kpiData = [
        {
            id: 'total_recebimentos',
            icon: '💰',
            label: 'Total Recebimentos',
            value: kpis.total_recebimentos,
            format: 'currency',
            accent: 'accent-1',
            trend: kpis.crescimento_mensal,
        },
        {
            id: 'total_pagamentos',
            icon: '💳',
            label: 'Total Pagamentos',
            value: kpis.total_pagamentos,
            format: 'currency',
            accent: 'accent-4',
            trend: null,
        },
        {
            id: 'saldo_liquido',
            icon: '📊',
            label: 'Saldo Líquido',
            value: kpis.saldo_liquido,
            format: 'currency',
            accent: kpis.saldo_liquido >= 0 ? 'accent-3' : 'accent-4',
            trend: null,
        },
        {
            id: 'margem',
            icon: '📈',
            label: 'Margem',
            value: kpis.margem,
            format: 'percent',
            accent: 'accent-2',
            trend: null,
        },
        {
            id: 'ticket_medio_recebimento',
            icon: '🎫',
            label: 'Ticket Médio Receb.',
            value: kpis.ticket_medio_recebimento,
            format: 'currency',
            accent: 'accent-5',
            trend: null,
        },
        {
            id: 'total_movimentacoes',
            icon: '📋',
            label: 'Total Movimentações',
            value: kpis.total_movimentacoes,
            format: 'number',
            accent: 'accent-6',
            trend: null,
        },
    ];

    const grid = document.getElementById('kpi-grid');
    if (!grid) return;

    grid.innerHTML = kpiData.map((kpi, i) => {
        let formattedValue;
        switch (kpi.format) {
            case 'currency':
                formattedValue = formatCurrencyFull(kpi.value);
                break;
            case 'percent':
                formattedValue = kpi.value.toFixed(1) + '%';
                break;
            default:
                formattedValue = formatNumber(kpi.value);
        }

        let trendHtml = '';
        if (kpi.trend !== null) {
            const trendClass = kpi.trend > 0 ? 'up' : kpi.trend < 0 ? 'down' : 'neutral';
            const trendIcon = kpi.trend > 0 ? '↑' : kpi.trend < 0 ? '↓' : '→';
            trendHtml = `<span class="kpi-trend ${trendClass}">${trendIcon} ${Math.abs(kpi.trend).toFixed(1)}%</span>`;
        }

        return `
            <div class="kpi-card ${kpi.accent} animate-in" style="animation-delay: ${i * 0.08}s">
                <div class="kpi-card-header">
                    <div class="kpi-icon">${kpi.icon}</div>
                    ${trendHtml}
                </div>
                <div class="kpi-value" data-target="${kpi.value}" data-format="${kpi.format}">${formattedValue}</div>
                <div class="kpi-label">${kpi.label}</div>
            </div>
        `;
    }).join('');

    // Animate count-up
    animateCountUp();
}

function animateCountUp() {
    const valueEls = document.querySelectorAll('.kpi-value[data-target]');
    valueEls.forEach(el => {
        const target = parseFloat(el.dataset.target);
        const format = el.dataset.format;
        const duration = 1500;
        const start = performance.now();

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            const current = target * eased;

            switch (format) {
                case 'currency':
                    el.textContent = formatCurrencyFull(current);
                    break;
                case 'percent':
                    el.textContent = current.toFixed(1) + '%';
                    break;
                default:
                    el.textContent = formatNumber(Math.round(current));
            }

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    });
}

function initMesBancoFilter(distBancoData) {
    const select = document.getElementById('select-mes-banco');
    if (!select) return;

    // Save current selection to restore if we re-render, default to 'todos'
    const currentValue = select.value || 'todos';

    // Clear existing options except the first one
    select.innerHTML = '<option value="todos">Todos os Meses</option>';

    // Add options from distBancoData.labels
    if (distBancoData && distBancoData.labels) {
        distBancoData.labels.forEach(label => {
            const option = document.createElement('option');
            option.value = label;
            // Format "2020-01" to "01/2020"
            const parts = label.split('-');
            option.textContent = parts.length === 2 ? `${parts[1]}/${parts[0]}` : label;
            select.appendChild(option);
        });
    }

    // Restore value if it exists
    if ([...select.options].some(o => o.value === currentValue)) {
        select.value = currentValue;
    } else {
        select.value = 'todos';
    }

    // Add change event listener if not already initialized
    if (!select.dataset.listenerInitialized) {
        select.addEventListener('change', () => {
            if (appState.data && appState.data.charts && appState.data.charts.dist_banco) {
                ChartFactory.createDistBanco('chart-bancos', appState.data.charts.dist_banco, select.value);
            }
        });
        select.dataset.listenerInitialized = 'true';
    }
}

// ============================================
// Charts
// ============================================
function renderCharts(charts) {
    ChartFactory.destroyAll();

    if (charts.evolucao_mensal) {
        ChartFactory.createEvolucaoMensal('chart-evolucao', charts.evolucao_mensal);
    }
    if (charts.dist_banco) {
        initMesBancoFilter(charts.dist_banco);
        const selectedMonth = document.getElementById('select-mes-banco')?.value || 'todos';
        ChartFactory.createDistBanco('chart-bancos', charts.dist_banco, selectedMonth);
    }
    if (charts.dist_forma) {
        ChartFactory.createDistFormaPagamento('chart-forma', charts.dist_forma);
    }
    if (charts.top_clientes) {
        ChartFactory.createTopClientes('chart-top-clientes', charts.top_clientes);
    }
    if (charts.dist_municipio) {
        ChartFactory.createDistMunicipio('chart-municipio', charts.dist_municipio);
    }
    if (charts.tipo_resumo) {
        ChartFactory.createTipoResumo('chart-tipo', charts.tipo_resumo);
    }
}

// ============================================
// AI Summary
// ============================================
function renderAISummary(aiSummary, kpiExplanations) {
    const contentEl = document.getElementById('ai-summary-content');
    const badgeEl = document.getElementById('ai-badge');

    if (!contentEl || !aiSummary) return;

    // Set badge
    if (badgeEl) {
        badgeEl.textContent = aiSummary.source === 'gemini' ? '✨ Gemini AI' : '🔧 Análise Local';
        badgeEl.className = `ai-badge ${aiSummary.source}`;
    }

    // Typing animation
    typeText(contentEl, aiSummary.summary);

    // Render KPI explanations
    renderKPIExplanations(kpiExplanations);
}

function typeText(element, text, speed = 8) {
    element.innerHTML = '';
    let i = 0;
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';

    function type() {
        if (i < text.length) {
            // Add chunks of characters for speed
            const chunk = text.substring(i, i + 3);
            element.textContent += chunk;
            i += 3;
            element.appendChild(cursor);
            setTimeout(type, speed);
        } else {
            cursor.remove();
        }
    }

    type();
}

function renderKPIExplanations(explanations) {
    const container = document.getElementById('kpi-explanations');
    if (!container || !explanations) return;

    const entries = Object.entries(explanations);
    if (entries.length === 0) return;

    container.innerHTML = entries.map(([key, exp]) => `
        <div class="kpi-explanation-card">
            <div class="kpi-explanation-header">
                <span class="icon">${exp.icon || '📌'}</span>
                <span class="title">${exp.title || key}</span>
            </div>
            <div class="kpi-explanation-desc">${exp.desc || ''}</div>
            <div class="kpi-explanation-insight">${exp.insight || ''}</div>
        </div>
    `).join('');
}

// ============================================
// Data Table
// ============================================
function renderDataTable(tableData) {
    if (!tableData || tableData.length === 0) return;

    appState.tableData = tableData;
    appState.currentPage = 1;
    renderTablePage();
}

function renderTablePage() {
    const tableData = getFilteredData();
    const totalRows = tableData.length;
    const totalPages = Math.ceil(totalRows / appState.rowsPerPage);
    const start = (appState.currentPage - 1) * appState.rowsPerPage;
    const end = start + appState.rowsPerPage;
    const pageData = tableData.slice(start, end);

    const tbody = document.getElementById('table-body');
    if (!tbody) return;

    tbody.innerHTML = pageData.map(row => {
        const isPositive = row.valor >= 0;
        const valorClass = isPositive ? 'valor-positivo' : 'valor-negativo';
        const valorPrefix = isPositive ? '+' : '';

        const bancoImg = row.imagem
            ? `<span class="banco-badge"><img src="${row.imagem}" alt="${row.banco}" loading="lazy">${row.banco}</span>`
            : row.banco;

        return `
            <tr>
                <td>${row.numero || ''}</td>
                <td>${row.nome || ''}</td>
                <td>${row.municipio || ''}</td>
                <td>${row.data_fmt || ''}</td>
                <td class="${valorClass}">${valorPrefix}${row.valor_fmt || ''}</td>
                <td>${row.tipo || ''}</td>
                <td>${bancoImg}</td>
                <td>${row.forma_pagamento || ''}</td>
            </tr>
        `;
    }).join('');

    // Pagination
    const infoEl = document.getElementById('pagination-info');
    if (infoEl) {
        infoEl.textContent = `Mostrando ${start + 1}–${Math.min(end, totalRows)} de ${totalRows}`;
    }

    renderPagination(totalPages);
}

function getFilteredData() {
    let data = [...(appState.tableData || [])];

    // Search filter
    if (appState.searchQuery) {
        const q = appState.searchQuery.toLowerCase();
        data = data.filter(row =>
            (row.nome || '').toLowerCase().includes(q) ||
            (row.municipio || '').toLowerCase().includes(q) ||
            (row.banco || '').toLowerCase().includes(q) ||
            (row.forma_pagamento || '').toLowerCase().includes(q)
        );
    }

    // Banco filter
    if (appState.filterBanco) {
        data = data.filter(row => row.banco === appState.filterBanco);
    }

    // Tipo filter
    if (appState.filterTipo) {
        data = data.filter(row => row.tipo === appState.filterTipo);
    }

    // Sort
    if (appState.sortColumn) {
        data.sort((a, b) => {
            let aVal = a[appState.sortColumn];
            let bVal = b[appState.sortColumn];

            if (typeof aVal === 'string') aVal = aVal.toLowerCase();
            if (typeof bVal === 'string') bVal = bVal.toLowerCase();

            if (aVal < bVal) return appState.sortDirection === 'asc' ? -1 : 1;
            if (aVal > bVal) return appState.sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }

    return data;
}

function renderPagination(totalPages) {
    const container = document.getElementById('pagination-buttons');
    if (!container) return;

    let html = '';
    html += `<button class="pagination-btn" onclick="goToPage(${appState.currentPage - 1})" ${appState.currentPage <= 1 ? 'disabled' : ''}>‹</button>`;

    const maxVisible = 5;
    let startPage = Math.max(1, appState.currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    startPage = Math.max(1, endPage - maxVisible + 1);

    for (let p = startPage; p <= endPage; p++) {
        html += `<button class="pagination-btn ${p === appState.currentPage ? 'active' : ''}" onclick="goToPage(${p})">${p}</button>`;
    }

    html += `<button class="pagination-btn" onclick="goToPage(${appState.currentPage + 1})" ${appState.currentPage >= totalPages ? 'disabled' : ''}>›</button>`;

    container.innerHTML = html;
}

function goToPage(page) {
    const totalPages = Math.ceil(getFilteredData().length / appState.rowsPerPage);
    if (page < 1 || page > totalPages) return;
    appState.currentPage = page;
    renderTablePage();
}

function populateFilters(tableData) {
    if (!tableData) return;

    // Banco filter
    const bancoSelect = document.getElementById('filter-banco');
    if (bancoSelect) {
        const bancos = [...new Set(tableData.map(r => r.banco).filter(Boolean))].sort();
        bancoSelect.innerHTML = '<option value="">Todos os Bancos</option>' +
            bancos.map(b => `<option value="${b}">${b}</option>`).join('');
    }

    // Tipo filter
    const tipoSelect = document.getElementById('filter-tipo');
    if (tipoSelect) {
        const tipos = [...new Set(tableData.map(r => r.tipo).filter(Boolean))].sort();
        tipoSelect.innerHTML = '<option value="">Todos os Tipos</option>' +
            tipos.map(t => `<option value="${t}">${t}</option>`).join('');
    }
}

// ============================================
// Table Event Handlers
// ============================================
function onSearchInput(e) {
    appState.searchQuery = e.target.value;
    appState.currentPage = 1;
    renderTablePage();
}

function onFilterBanco(e) {
    appState.filterBanco = e.target.value;
    appState.currentPage = 1;
    renderTablePage();
}

function onFilterTipo(e) {
    appState.filterTipo = e.target.value;
    appState.currentPage = 1;
    renderTablePage();
}

function sortTable(column) {
    if (appState.sortColumn === column) {
        appState.sortDirection = appState.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        appState.sortColumn = column;
        appState.sortDirection = 'asc';
    }
    renderTablePage();
}

// ============================================
// Loading Overlay
// ============================================
function showLoading(text = 'Processando...') {
    const overlay = document.getElementById('loading-overlay');
    const textEl = document.getElementById('loading-text');
    if (overlay) overlay.classList.add('active');
    if (textEl) textEl.textContent = text;
}

function hideLoading() {
    const overlay = document.getElementById('loading-overlay');
    if (overlay) overlay.classList.remove('active');
}

// ============================================
// Toast Notifications
// ============================================
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ============================================
// Regenerate AI Summary
// ============================================
async function regenerateAISummary() {
    if (!appState.data) return;

    const btn = document.querySelector('.ai-regenerate-btn');
    if (btn) btn.textContent = '⏳ Gerando...';

    try {
        const response = await fetch('/api/ai-summary', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                summary_text: appState.data.summary_text,
                kpis: appState.data.kpis,
            }),
        });

        const result = await response.json();
        if (result.success) {
            renderAISummary(result.data, appState.data.kpi_explanations);
            showToast('✅ Resumo regenerado!', 'success');
        } else {
            showToast(`❌ ${result.error}`, 'error');
        }
    } catch (error) {
        showToast(`❌ Erro: ${error.message}`, 'error');
    } finally {
        if (btn) btn.innerHTML = '🔄 Regenerar Resumo';
    }
}
