/**
 * App.js — Main application logic (100% Client-Side)
 * Handles upload, data processing, KPI cards, AI panel, and data table
 * Uses SheetJS for Excel/CSV processing directly in the browser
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
// Column Mapping (matches Python data_processor.py)
// ============================================
const COLUMN_MAP = {
    'numero movimentacao': 'numero',
    'nome': 'nome',
    'município': 'municipio',
    'municí­pio': 'municipio',
    'município': 'municipio',
    'data da movimentacao': 'data',
    'data da movimentação': 'data',
    'valor da movimentação': 'valor',
    'valor da movimentaçao': 'valor',
    'tipo': 'tipo',
    'banco': 'banco',
    'imagem': 'imagem',
    'forma pagamento': 'forma_pagamento',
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

    zone.addEventListener('click', (e) => {
        if (e.target.tagName !== 'BUTTON') {
            input.click();
        }
    });

    const btn = zone.querySelector('.upload-btn');
    if (btn) {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            input.click();
        });
    }

    input.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            uploadFile(e.target.files[0]);
        }
    });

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
// File Upload & Processing (SheetJS)
// ============================================
async function uploadFile(file) {
    const allowedExts = ['xlsx', 'xls', 'csv'];
    const ext = file.name.split('.').pop().toLowerCase();

    if (!allowedExts.includes(ext)) {
        showToast('Formato não suportado. Use .xlsx, .xls ou .csv', 'error');
        return;
    }

    showLoading('Processando arquivo...');

    try {
        const data = await readFileAsync(file);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
            showToast('Arquivo vazio ou formato inválido', 'error');
            return;
        }

        const processedData = processExcelData(jsonData);
        appState.data = processedData;
        renderDashboard(processedData);
        showToast(`${file.name} processado com sucesso!`, 'success');
    } catch (error) {
        console.error('Erro ao processar arquivo:', error);
        showToast(`Erro ao processar: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

function readFileAsync(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(new Uint8Array(e.target.result));
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

// ============================================
// Process Excel Data (Client-Side)
// ============================================
function processExcelData(jsonData) {
    const rows = jsonData.map(row => normalizeRow(row)).filter(r => r.data && !isNaN(r.valor));

    rows.forEach(row => {
        const date = new Date(row.data);
        row.ano = date.getFullYear();
        row.mes = date.getMonth() + 1;
        row.mes_nome = `${date.toLocaleString('pt-BR', { month: 'short' })}/${date.getFullYear()}`;
        row.data_fmt = date.toLocaleDateString('pt-BR');
        row.valor_fmt = `R$ ${row.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
        row.tipo_norm = (row.tipo || '').toLowerCase().trim();
    });

    const kpis = calculateKPIs(rows);
    const charts = generateChartData(rows);
    const table = rows.slice(0, 200).map(r => ({
        numero: r.numero,
        nome: r.nome,
        municipio: r.municipio,
        data_fmt: r.data_fmt,
        valor: r.valor,
        valor_fmt: r.valor_fmt,
        tipo: r.tipo,
        banco: r.banco,
        forma_pagamento: r.forma_pagamento,
        imagem: r.imagem
    }));

    return {
        kpis,
        charts,
        table,
        summary_text: generateSummaryText(kpis, rows),
        ai_summary: null,
        kpi_explanations: null
    };
}

function normalizeRow(row) {
    const result = {};
    for (const [key, value] of Object.entries(row)) {
        const normalizedKey = key.trim().toLowerCase();
        for (const [mapKey, mapValue] of Object.entries(COLUMN_MAP)) {
            if (normalizedKey === mapKey || normalizedKey.includes(mapKey)) {
                result[mapValue] = value;
                break;
            }
        }
        if (!Object.values(COLUMN_MAP).some(v => result[v] !== undefined)) {
            result[normalizedKey] = value;
        }
    }
    return {
        numero: result.numero || '',
        nome: result.nome || '',
        municipio: result.municipio || '',
        data: parseDate(result.data),
        valor: parseFloat(result.valor) || 0,
        tipo: result.tipo || '',
        banco: result.banco || '',
        imagem: result.imagem || '',
        forma_pagamento: result.forma_pagamento || ''
    };
}

function parseDate(dateStr) {
    if (!dateStr) return null;
    if (dateStr instanceof Date) return dateStr;
    const str = String(dateStr).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
        const d = new Date(str);
        return isNaN(d.getTime()) ? null : d;
    }
    if (/^\d{2}\/\d{2}\/\d{4}/.test(str)) {
        const [d, m, y] = str.split('/');
        const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
        return isNaN(date.getTime()) ? null : date;
    }
    return null;
}

// ============================================
// KPI Calculations (Client-Side)
// ============================================
function calculateKPIs(rows) {
    const recebimentos = rows.filter(r => r.tipo_norm === 'recebimento');
    const pagamentos = rows.filter(r => r.tipo_norm === 'pagamento');

    const total_recebimentos = recebimentos.reduce((s, r) => s + r.valor, 0);
    const total_pagamentos = Math.abs(pagamentos.reduce((s, r) => s + r.valor, 0));
    const saldo_liquido = total_recebimentos - total_pagamentos;

    const total_movimentacoes = rows.length;
    const qtd_recebimentos = recebimentos.length;
    const qtd_pagamentos = pagamentos.length;

    const ticket_medio_recebimento = qtd_recebimentos > 0 ? total_recebimentos / qtd_recebimentos : 0;
    const ticket_medio_pagamento = qtd_pagamentos > 0 ? total_pagamentos / qtd_pagamentos : 0;

    const maior_recebimento = qtd_recebimentos > 0 ? Math.max(...recebimentos.map(r => r.valor)) : 0;
    const maior_pagamento = qtd_pagamentos > 0 ? Math.max(...pagamentos.map(r => Math.abs(r.valor))) : 0;

    const datas = rows.filter(r => r.data).map(r => r.data);
    const data_inicio = datas.length > 0 ? new Date(Math.min(...datas)).toLocaleDateString('pt-BR') : 'N/A';
    const data_fim = datas.length > 0 ? new Date(Math.max(...datas)).toLocaleDateString('pt-BR') : 'N/A';
    const periodo_dias = datas.length > 0 ? Math.ceil((Math.max(...datas) - Math.min(...datas)) / (1000 * 60 * 60 * 24)) : 0;

    const media_diaria_receb = total_recebimentos / Math.max(periodo_dias, 1);
    const media_diaria_pagam = total_pagamentos / Math.max(periodo_dias, 1);

    let crescimento = 0;
    const monthlyReceb = {};
    recebimentos.forEach(r => {
        if (r.data) {
            const key = `${r.data.getFullYear()}-${String(r.data.getMonth() + 1).padStart(2, '0')}`;
            monthlyReceb[key] = (monthlyReceb[key] || 0) + r.valor;
        }
    });
    const monthKeys = Object.keys(monthlyReceb).sort();
    if (monthKeys.length >= 2) {
        const ultimo = monthlyReceb[monthKeys[monthKeys.length - 1]];
        const penultimo = monthlyReceb[monthKeys[monthKeys.length - 2]];
        crescimento = penultimo !== 0 ? ((ultimo - penultimo) / Math.abs(penultimo) * 100) : 0;
    }

    const margem = total_recebimentos > 0 ? (saldo_liquido / total_recebimentos * 100) : 0;

    return {
        total_recebimentos: round2(total_recebimentos),
        total_pagamentos: round2(total_pagamentos),
        saldo_liquido: round2(saldo_liquido),
        total_movimentacoes,
        qtd_recebimentos,
        qtd_pagamentos,
        ticket_medio_recebimento: round2(ticket_medio_recebimento),
        ticket_medio_pagamento: round2(ticket_medio_pagamento),
        maior_recebimento: round2(maior_recebimento),
        maior_pagamento: round2(maior_pagamento),
        data_inicio,
        data_fim,
        periodo_dias,
        media_diaria_receb: round2(media_diaria_receb),
        media_diaria_pagam: round2(media_diaria_pagam),
        crescimento_mensal: round2(crescimento),
        margem: round2(margem)
    };
}

function round2(n) { return Math.round(n * 100) / 100; }

// ============================================
// Chart Data Generation (Client-Side)
// ============================================
function generateChartData(rows) {
    const recebimentos = rows.filter(r => r.tipo_norm === 'recebimento');
    const pagamentos = rows.filter(r => r.tipo_norm === 'pagamento');

    const monthlyReceb = {};
    const monthlyPagam = {};
    recebimentos.forEach(r => {
        if (r.data) {
            const key = `${r.data.getFullYear()}-${String(r.data.getMonth() + 1).padStart(2, '0')}`;
            monthlyReceb[key] = (monthlyReceb[key] || 0) + r.valor;
        }
    });
    pagamentos.forEach(r => {
        if (r.data) {
            const key = `${r.data.getFullYear()}-${String(r.data.getMonth() + 1).padStart(2, '0')}`;
            monthlyPagam[key] = (monthlyPagam[key] || 0) + Math.abs(r.valor);
        }
    });
    const allMonths = [...new Set([...Object.keys(monthlyReceb), ...Object.keys(monthlyPagam)])].sort();

    const evolucao_mensal = {
        labels: allMonths,
        recebimentos: allMonths.map(m => round2(monthlyReceb[m] || 0)),
        pagamentos: allMonths.map(m => round2(monthlyPagam[m] || 0))
    };

    const bancoMensal = {};
    rows.forEach(r => {
        if (r.data && r.banco) {
            const key = `${r.data.getFullYear()}-${String(r.data.getMonth() + 1).padStart(2, '0')}`;
            if (!bancoMensal[key]) bancoMensal[key] = {};
            bancoMensal[key][r.banco] = (bancoMensal[key][r.banco] || 0) + Math.abs(r.valor);
        }
    });
    const bancosSet = [...new Set(rows.map(r => r.banco).filter(Boolean))];
    const dist_banco = {
        labels: allMonths,
        bancos: {}
    };
    bancosSet.forEach(b => {
        dist_banco.bancos[b] = allMonths.map(m => round2((bancoMensal[m] && bancoMensal[m][b]) || 0));
    });

    const formaGroup = {};
    rows.forEach(r => {
        const f = r.forma_pagamento || 'Não informado';
        formaGroup[f] = (formaGroup[f] || 0) + Math.abs(r.valor);
    });
    const formaSorted = Object.entries(formaGroup).sort((a, b) => b[1] - a[1]);
    const dist_forma = {
        labels: formaSorted.map(e => e[0]),
        valores: formaSorted.map(e => round2(e[1])),
        contagens: formaSorted.map(e => rows.filter(r => r.forma_pagamento === e[0]).length)
    };

    const clienteGroup = {};
    recebimentos.forEach(r => {
        if (r.nome) clienteGroup[r.nome] = (clienteGroup[r.nome] || 0) + r.valor;
    });
    const topClientes = Object.entries(clienteGroup).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const top_clientes = {
        labels: topClientes.map(e => e[0]),
        valores: topClientes.map(e => round2(e[1]))
    };

    const munGroup = {};
    rows.forEach(r => {
        if (r.municipio) munGroup[r.municipio] = (munGroup[r.municipio] || 0) + Math.abs(r.valor);
    });
    const munSorted = Object.entries(munGroup).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const dist_municipio = {
        labels: munSorted.map(e => e[0]),
        valores: munSorted.map(e => round2(e[1])),
        contagens: munSorted.map(e => rows.filter(r => r.municipio === e[0]).length)
    };

    const tipo_resumo = {
        labels: ['Recebimentos', 'Pagamentos'],
        valores: [
            round2(recebimentos.reduce((s, r) => s + r.valor, 0)),
            round2(Math.abs(pagamentos.reduce((s, r) => s + r.valor, 0)))
        ]
    };

    return { evolucao_mensal, dist_banco, dist_forma, top_clientes, dist_municipio, tipo_resumo };
}

function generateSummaryText(kpis, rows) {
    let text = `DADOS FINANCEIROS — RESUMO PARA ANÁLISE\n\n`;
    text += `Período: ${kpis.data_inicio} a ${kpis.data_fim} (${kpis.periodo_dias} dias)\n`;
    text += `Total de Movimentações: ${kpis.total_movimentacoes}\n\n`;
    text += `INDICADORES PRINCIPAIS:\n`;
    text += `- Total de Recebimentos: R$ ${kpis.total_recebimentos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (${kpis.qtd_recebimentos} operações)\n`;
    text += `- Total de Pagamentos: R$ ${kpis.total_pagamentos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (${kpis.qtd_pagamentos} operações)\n`;
    text += `- Saldo Líquido: R$ ${kpis.saldo_liquido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n`;
    text += `- Margem: ${kpis.margem}%\n`;
    return text;
}

// ============================================
// Load Sample Data on Startup
// ============================================
function loadSampleData() {
    showLoading('Carregando dados de exemplo...');

    try {
        appState.data = SAMPLE_DATA;
        renderDashboard(SAMPLE_DATA);

        const statusEl = document.querySelector('.header-status span:last-child');
        if (statusEl) statusEl.textContent = 'Dados de exemplo carregados';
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
    if (dashboard) dashboard.classList.add('visible');

    renderKPICards(data.kpis);
    renderCharts(data.charts);

    if (data.ai_summary) {
        renderAISummary(data.ai_summary, data.kpi_explanations);
    } else {
        const summary = generateLocalSummary(data);
        const explanations = generateKPIExplanations(data.kpis);
        renderAISummary({ summary, source: 'local' }, explanations);
    }

    renderDataTable(data.table);
    populateFilters(data.table);
    dashboard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================
// KPI Cards
// ============================================
function renderKPICards(kpis) {
    const kpiData = [
        { id: 'total_recebimentos', icon: '💰', label: 'Total Recebimentos', value: kpis.total_recebimentos, format: 'currency', accent: 'accent-1', trend: kpis.crescimento_mensal },
        { id: 'total_pagamentos', icon: '💳', label: 'Total Pagamentos', value: kpis.total_pagamentos, format: 'currency', accent: 'accent-4', trend: null },
        { id: 'saldo_liquido', icon: '📊', label: 'Saldo Líquido', value: kpis.saldo_liquido, format: 'currency', accent: kpis.saldo_liquido >= 0 ? 'accent-3' : 'accent-4', trend: null },
        { id: 'margem', icon: '📈', label: 'Margem', value: kpis.margem, format: 'percent', accent: 'accent-2', trend: null },
        { id: 'ticket_medio_recebimento', icon: '🎫', label: 'Ticket Médio Receb.', value: kpis.ticket_medio_recebimento, format: 'currency', accent: 'accent-5', trend: null },
        { id: 'total_movimentacoes', icon: '📋', label: 'Total Movimentações', value: kpis.total_movimentacoes, format: 'number', accent: 'accent-6', trend: null },
    ];

    const grid = document.getElementById('kpi-grid');
    if (!grid) return;

    grid.innerHTML = kpiData.map((kpi, i) => {
        let formattedValue;
        switch (kpi.format) {
            case 'currency': formattedValue = formatCurrencyFull(kpi.value); break;
            case 'percent': formattedValue = kpi.value.toFixed(1) + '%'; break;
            default: formattedValue = formatNumber(kpi.value);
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
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = target * eased;

            switch (format) {
                case 'currency': el.textContent = formatCurrencyFull(current); break;
                case 'percent': el.textContent = current.toFixed(1) + '%'; break;
                default: el.textContent = formatNumber(Math.round(current));
            }

            if (progress < 1) requestAnimationFrame(update);
        }

        requestAnimationFrame(update);
    });
}

function initMesBancoFilter(distBancoData) {
    const select = document.getElementById('select-mes-banco');
    if (!select) return;

    const currentValue = select.value || 'todos';
    select.innerHTML = '<option value="todos">Todos os Meses</option>';

    if (distBancoData && distBancoData.labels) {
        distBancoData.labels.forEach(label => {
            const option = document.createElement('option');
            option.value = label;
            const parts = label.split('-');
            option.textContent = parts.length === 2 ? `${parts[1]}/${parts[0]}` : label;
            select.appendChild(option);
        });
    }

    if ([...select.options].some(o => o.value === currentValue)) {
        select.value = currentValue;
    } else {
        select.value = 'todos';
    }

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

    if (charts.evolucao_mensal) ChartFactory.createEvolucaoMensal('chart-evolucao', charts.evolucao_mensal);
    if (charts.dist_banco) {
        initMesBancoFilter(charts.dist_banco);
        const selectedMonth = document.getElementById('select-mes-banco')?.value || 'todos';
        ChartFactory.createDistBanco('chart-bancos', charts.dist_banco, selectedMonth);
    }
    if (charts.dist_forma) ChartFactory.createDistFormaPagamento('chart-forma', charts.dist_forma);
    if (charts.top_clientes) ChartFactory.createTopClientes('chart-top-clientes', charts.top_clientes);
    if (charts.dist_municipio) ChartFactory.createDistMunicipio('chart-municipio', charts.dist_municipio);
    if (charts.tipo_resumo) ChartFactory.createTipoResumo('chart-tipo', charts.tipo_resumo);
}

// ============================================
// AI Summary (Local)
// ============================================
function renderAISummary(aiSummary, kpiExplanations) {
    const contentEl = document.getElementById('ai-summary-content');
    const badgeEl = document.getElementById('ai-badge');

    if (!contentEl || !aiSummary) return;

    if (badgeEl) {
        badgeEl.textContent = aiSummary.source === 'gemini' ? '✨ Gemini AI' : '🔧 Análise Local';
        badgeEl.className = `ai-badge ${aiSummary.source}`;
    }

    typeText(contentEl, aiSummary.summary);
    renderKPIExplanations(kpiExplanations);
}

function typeText(element, text, speed = 8) {
    element.innerHTML = '';
    let i = 0;
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';

    function type() {
        if (i < text.length) {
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

    const infoEl = document.getElementById('pagination-info');
    if (infoEl) infoEl.textContent = `Mostrando ${start + 1}–${Math.min(end, totalRows)} de ${totalRows}`;

    renderPagination(totalPages);
}

function getFilteredData() {
    let data = [...(appState.tableData || [])];

    if (appState.searchQuery) {
        const q = appState.searchQuery.toLowerCase();
        data = data.filter(row =>
            (row.nome || '').toLowerCase().includes(q) ||
            (row.municipio || '').toLowerCase().includes(q) ||
            (row.banco || '').toLowerCase().includes(q) ||
            (row.forma_pagamento || '').toLowerCase().includes(q)
        );
    }

    if (appState.filterBanco) data = data.filter(row => row.banco === appState.filterBanco);
    if (appState.filterTipo) data = data.filter(row => row.tipo === appState.filterTipo);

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

    const bancoSelect = document.getElementById('filter-banco');
    if (bancoSelect) {
        const bancos = [...new Set(tableData.map(r => r.banco).filter(Boolean))].sort();
        bancoSelect.innerHTML = '<option value="">Todos os Bancos</option>' +
            bancos.map(b => `<option value="${b}">${b}</option>`).join('');
    }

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
