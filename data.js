/**
 * Data.js — Dados de exemplo para demonstração
 * Dados fictícios de movimentações financeiras
 */

const SAMPLE_DATA = {
    kpis: {
        total_recebimentos: 2847563.42,
        total_pagamentos: 1923847.18,
        saldo_liquido: 923716.24,
        total_movimentacoes: 247,
        qtd_recebimentos: 156,
        qtd_pagamentos: 91,
        ticket_medio_recebimento: 18253.61,
        ticket_medio_pagamento: 21141.18,
        maior_recebimento: 185420.00,
        maior_pagamento: 98750.00,
        data_inicio: '02/01/2024',
        data_fim: '28/12/2024',
        periodo_dias: 361,
        media_diaria_receb: 7889.65,
        media_diaria_pagam: 5330.88,
        crescimento_mensal: 12.4,
        margem: 32.4
    },
    charts: {
        evolucao_mensal: {
            labels: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06', '2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12'],
            recebimentos: [198450.00, 215320.00, 247890.00, 232150.00, 268740.00, 289650.00, 245320.00, 278960.00, 298450.00, 312780.00, 287650.00, 272203.42],
            pagamentos: [145230.00, 156780.00, 178950.00, 162340.00, 189670.00, 198450.00, 167890.00, 185430.00, 192340.00, 198760.00, 178950.00, 168057.18]
        },
        dist_banco: {
            labels: ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06', '2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12'],
            bancos: {
                'Banco do Brasil': [89450.00, 95320.00, 112890.00, 105150.00, 128740.00, 139650.00, 112320.00, 128960.00, 138450.00, 142780.00, 132650.00, 125203.42],
                'Itaú Unibanco': [52450.00, 58320.00, 62890.00, 58150.00, 68740.00, 72650.00, 62320.00, 68960.00, 72450.00, 78780.00, 70650.00, 68203.42],
                'Bradesco': [34450.00, 38320.00, 42890.00, 38150.00, 45740.00, 48650.00, 38320.00, 45960.00, 48450.00, 52780.00, 45650.00, 42203.42],
                'Caixa Econômica': [22100.00, 23360.00, 29220.00, 30700.00, 25520.00, 28700.00, 32360.00, 35080.00, 39100.00, 38440.00, 39000.00, 36593.16]
            }
        },
        dist_forma: {
            labels: ['Transferência Bancária', 'PIX', 'Boleto', 'Cartão de Crédito', 'Cheque'],
            valores: [1245680.00, 892340.00, 423150.00, 198420.00, 111817.18],
            contagens: [89, 78, 42, 28, 10]
        },
        top_clientes: {
            labels: ['Tech Solutions Ltda', 'Grupo Silva & Associados', 'Construtora Horizonte', 'Distribuidora Norte', 'Auto Peças Brasil', 'Supermercado Central', 'Farmácia Vida', 'Escola Futuro', 'Padaria Pão Dourado', 'Oficina Mecânica São Paulo'],
            valores: [485230.00, 342150.00, 298760.00, 245320.00, 198450.00, 167890.00, 142350.00, 128960.00, 112450.00, 98760.00]
        },
        dist_municipio: {
            labels: ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Curitiba', 'Porto Alegre', 'Salvador', 'Brasília', 'Fortaleza', 'Manaus', 'Belém'],
            valores: [892340.00, 534210.00, 423150.00, 312780.00, 245320.00, 198450.00, 167890.00, 142350.00, 128960.00, 112450.00],
            contagens: [68, 42, 35, 28, 22, 18, 14, 10, 6, 4]
        },
        tipo_resumo: {
            labels: ['Recebimentos', 'Pagamentos'],
            valores: [2847563.42, 1923847.18]
        }
    },
    table: [
        { numero: '001', nome: 'Tech Solutions Ltda', municipio: 'São Paulo', data_fmt: '02/01/2024', valor: 45230.00, valor_fmt: 'R$ 45.230,00', tipo: 'Recebimento', banco: 'Banco do Brasil', forma_pagamento: 'Transferência Bancária' },
        { numero: '002', nome: 'Grupo Silva & Associados', municipio: 'Rio de Janeiro', data_fmt: '05/01/2024', valor: 38750.00, valor_fmt: 'R$ 38.750,00', tipo: 'Recebimento', banco: 'Itaú Unibanco', forma_pagamento: 'PIX' },
        { numero: '003', nome: 'Construtora Horizonte', municipio: 'Belo Horizonte', data_fmt: '08/01/2024', valor: -25430.00, valor_fmt: 'R$ -25.430,00', tipo: 'Pagamento', banco: 'Bradesco', forma_pagamento: 'Boleto' },
        { numero: '004', nome: 'Distribuidora Norte', municipio: 'Manaus', data_fmt: '10/01/2024', valor: 29870.00, valor_fmt: 'R$ 29.870,00', tipo: 'Recebimento', banco: 'Caixa Econômica', forma_pagamento: 'Transferência Bancária' },
        { numero: '005', nome: 'Auto Peças Brasil', municipio: 'Curitiba', data_fmt: '12/01/2024', valor: -18650.00, valor_fmt: 'R$ -18.650,00', tipo: 'Pagamento', banco: 'Banco do Brasil', forma_pagamento: 'PIX' },
        { numero: '006', nome: 'Supermercado Central', municipio: 'Porto Alegre', data_fmt: '15/01/2024', valor: 15420.00, valor_fmt: 'R$ 15.420,00', tipo: 'Recebimento', banco: 'Itaú Unibanco', forma_pagamento: 'Cartão de Crédito' },
        { numero: '007', nome: 'Farmácia Vida', municipio: 'Salvador', data_fmt: '18/01/2024', valor: 12380.00, valor_fmt: 'R$ 12.380,00', tipo: 'Recebimento', banco: 'Bradesco', forma_pagamento: 'Boleto' },
        { numero: '008', nome: 'Escola Futuro', municipio: 'Brasília', data_fmt: '20/01/2024', valor: -8920.00, valor_fmt: 'R$ -8.920,00', tipo: 'Pagamento', banco: 'Caixa Econômica', forma_pagamento: 'Transferência Bancária' },
        { numero: '009', nome: 'Padaria Pão Dourado', municipio: 'Fortaleza', data_fmt: '22/01/2024', valor: 6540.00, valor_fmt: 'R$ 6.540,00', tipo: 'Recebimento', banco: 'Banco do Brasil', forma_pagamento: 'PIX' },
        { numero: '010', nome: 'Oficina Mecânica São Paulo', municipio: 'São Paulo', data_fmt: '25/01/2024', valor: -4230.00, valor_fmt: 'R$ -4.230,00', tipo: 'Pagamento', banco: 'Itaú Unibanco', forma_pagamento: 'Cheque' },
        { numero: '011', nome: 'Tech Solutions Ltda', municipio: 'São Paulo', data_fmt: '28/01/2024', valor: 52340.00, valor_fmt: 'R$ 52.340,00', tipo: 'Recebimento', banco: 'Banco do Brasil', forma_pagamento: 'Transferência Bancária' },
        { numero: '012', nome: 'Grupo Silva & Associados', municipio: 'Rio de Janeiro', data_fmt: '01/02/2024', valor: 42180.00, valor_fmt: 'R$ 42.180,00', tipo: 'Recebimento', banco: 'Itaú Unibanco', forma_pagamento: 'PIX' },
        { numero: '013', nome: 'Construtora Horizonte', municipio: 'Belo Horizonte', data_fmt: '04/02/2024', valor: -31250.00, valor_fmt: 'R$ -31.250,00', tipo: 'Pagamento', banco: 'Bradesco', forma_pagamento: 'Boleto' },
        { numero: '014', nome: 'Distribuidora Norte', municipio: 'Manaus', data_fmt: '07/02/2024', valor: 34560.00, valor_fmt: 'R$ 34.560,00', tipo: 'Recebimento', banco: 'Caixa Econômica', forma_pagamento: 'Transferência Bancária' },
        { numero: '015', nome: 'Auto Peças Brasil', municipio: 'Curitiba', data_fmt: '10/02/2024', valor: -22180.00, valor_fmt: 'R$ -22.180,00', tipo: 'Pagamento', banco: 'Banco do Brasil', forma_pagamento: 'PIX' },
        { numero: '016', nome: 'Supermercado Central', municipio: 'Porto Alegre', data_fmt: '13/02/2024', valor: 18920.00, valor_fmt: 'R$ 18.920,00', tipo: 'Recebimento', banco: 'Itaú Unibanco', forma_pagamento: 'Cartão de Crédito' },
        { numero: '017', nome: 'Farmácia Vida', municipio: 'Salvador', data_fmt: '16/02/2024', valor: 14560.00, valor_fmt: 'R$ 14.560,00', tipo: 'Recebimento', banco: 'Bradesco', forma_pagamento: 'Boleto' },
        { numero: '018', nome: 'Escola Futuro', municipio: 'Brasília', data_fmt: '19/02/2024', valor: -10230.00, valor_fmt: 'R$ -10.230,00', tipo: 'Pagamento', banco: 'Caixa Econômica', forma_pagamento: 'Transferência Bancária' },
        { numero: '019', nome: 'Padaria Pão Dourado', municipio: 'Fortaleza', data_fmt: '22/02/2024', valor: 7890.00, valor_fmt: 'R$ 7.890,00', tipo: 'Recebimento', banco: 'Banco do Brasil', forma_pagamento: 'PIX' },
        { numero: '020', nome: 'Oficina Mecânica São Paulo', municipio: 'São Paulo', data_fmt: '25/02/2024', valor: -5670.00, valor_fmt: 'R$ -5.670,00', tipo: 'Pagamento', banco: 'Itaú Unibanco', forma_pagamento: 'Cheque' },
        { numero: '021', nome: 'Tech Solutions Ltda', municipio: 'São Paulo', data_fmt: '28/02/2024', valor: 58720.00, valor_fmt: 'R$ 58.720,00', tipo: 'Recebimento', banco: 'Banco do Brasil', forma_pagamento: 'Transferência Bancária' },
        { numero: '022', nome: 'Grupo Silva & Associados', municipio: 'Rio de Janeiro', data_fmt: '03/03/2024', valor: 48930.00, valor_fmt: 'R$ 48.930,00', tipo: 'Recebimento', banco: 'Itaú Unibanco', forma_pagamento: 'PIX' },
        { numero: '023', nome: 'Construtora Horizonte', municipio: 'Belo Horizonte', data_fmt: '06/03/2024', valor: -35670.00, valor_fmt: 'R$ -35.670,00', tipo: 'Pagamento', banco: 'Bradesco', forma_pagamento: 'Boleto' },
        { numero: '024', nome: 'Distribuidora Norte', municipio: 'Manaus', data_fmt: '09/03/2024', valor: 38920.00, valor_fmt: 'R$ 38.920,00', tipo: 'Recebimento', banco: 'Caixa Econômica', forma_pagamento: 'Transferência Bancária' },
        { numero: '025', nome: 'Auto Peças Brasil', municipio: 'Curitiba', data_fmt: '12/03/2024', valor: -26540.00, valor_fmt: 'R$ -26.540,00', tipo: 'Pagamento', banco: 'Banco do Brasil', forma_pagamento: 'PIX' }
    ],
    summary_text: `DADOS FINANCEIROS — RESUMO PARA ANÁLISE

Período: 02/01/2024 a 28/12/2024 (361 dias)
Total de Movimentações: 247

INDICADORES PRINCIPAIS:
- Total de Recebimentos: R$ 2.847.563,42 (156 operações)
- Total de Pagamentos: R$ 1.923.847,18 (91 operações)
- Saldo Líquido: R$ 923.716,24
- Margem: 32.4%
- Ticket Médio Recebimento: R$ 18.253,61
- Ticket Médio Pagamento: R$ 21.141,18
- Crescimento Mensal (último mês): 12.4%
- Média Diária de Recebimentos: R$ 7.889,65
- Média Diária de Pagamentos: R$ 5.330,88

TOP 5 CLIENTES (por recebimento):
- Tech Solutions Ltda: R$ 485.230,00
- Grupo Silva & Associados: R$ 342.150,00
- Construtora Horizonte: R$ 298.760,00
- Distribuidora Norte: R$ 245.320,00
- Auto Peças Brasil: R$ 198.450,00

TOP 5 BANCOS (por volume):
- Banco do Brasil: R$ 1.245.680,00
- Itaú Unibanco: R$ 892.340,00
- Bradesco: R$ 423.150,00
- Caixa Econômica: R$ 198.420,00

FORMAS DE PAGAMENTO:
- Transferência Bancária: 89 operações
- PIX: 78 operações
- Boleto: 42 operações
- Cartão de Crédito: 28 operações
- Cheque: 10 operações

MUNICÍPIOS:
- São Paulo: R$ 892.340,00
- Rio de Janeiro: R$ 534.210,00
- Belo Horizonte: R$ 423.150,00
- Curitiba: R$ 312.780,00
- Porto Alegre: R$ 245.320,00`
};

function generateLocalSummary(data) {
    const kpis = data.kpis;
    let summary = `📊 RESUMO EXECUTIVO — ANÁLISE AUTOMATIZADA\n\n`;
    summary += `Período: ${kpis.data_inicio} a ${kpis.data_fim} (${kpis.periodo_dias} dias)\n`;
    summary += `Total de Movimentações: ${kpis.total_movimentacoes}\n\n`;

    summary += `💰 INDICADORES FINANCEIROS:\n`;
    summary += `• Total de Recebimentos: R$ ${kpis.total_recebimentos.toLocaleString('pt-BR', {minimumFractionDigits: 2})}\n`;
    summary += `• Total de Pagamentos: R$ ${kpis.total_pagamentos.toLocaleString('pt-BR', {minimumFractionDigits: 2})}\n`;
    summary += `• Saldo Líquido: R$ ${kpis.saldo_liquido.toLocaleString('pt-BR', {minimumFractionDigits: 2})}\n`;
    summary += `• Margem: ${kpis.margem}%\n\n`;

    summary += `📈 TENDÊNCIAS:\n`;
    summary += `• Crescimento mensal: ${kpis.crescimento_mensal > 0 ? '+' : ''}${kpis.crescimento_mensal}%\n`;
    summary += `• Ticket médio recebimento: R$ ${kpis.ticket_medio_recebimento.toLocaleString('pt-BR', {minimumFractionDigits: 2})}\n`;
    summary += `• Ticket médio pagamento: R$ ${kpis.ticket_medio_pagamento.toLocaleString('pt-BR', {minimumFractionDigits: 2})}\n\n`;

    summary += `⚠️ PONTOS DE ATENÇÃO:\n`;
    if (kpis.margem < 20) {
        summary += `• Margem abaixo de 20% — verificar custos operacionais\n`;
    }
    if (kpis.crescimento_mensal < 0) {
        summary += `• Crescimento negativo — atenção para queda de receita\n`;
    }
    if (kpis.ticket_medio_pagamento > kpis.ticket_medio_recebimento) {
        summary += `• Ticket médio de pagamentos superior ao de recebimentos\n`;
    }
    summary += `\n✅ Análise baseada em dados estatísticos locais.`;

    return summary;
}

function generateKPIExplanations(kpis) {
    return {
        total_recebimentos: {
            icon: '💰',
            title: 'Total de Recebimentos',
            desc: `R$ ${kpis.total_recebimentos.toLocaleString('pt-BR', {minimumFractionDigits: 2})} em ${kpis.qtd_recebimentos} operações`,
            insight: `Ticket médio de R$ ${kpis.ticket_medio_recebimento.toLocaleString('pt-BR', {minimumFractionDigits: 2})} por operação`
        },
        total_pagamentos: {
            icon: '💳',
            title: 'Total de Pagamentos',
            desc: `R$ ${kpis.total_pagamentos.toLocaleString('pt-BR', {minimumFractionDigits: 2})} em ${kpis.qtd_pagamentos} operações`,
            insight: `Ticket médio de R$ ${kpis.ticket_medio_pagamento.toLocaleString('pt-BR', {minimumFractionDigits: 2})} por operação`
        },
        saldo_liquido: {
            icon: '📊',
            title: 'Saldo Líquido',
            desc: `R$ ${kpis.saldo_liquido.toLocaleString('pt-BR', {minimumFractionDigits: 2})}`,
            insight: kpis.saldo_liquido >= 0 ? 'Resultado positivo no período' : 'Atenção: resultado negativo'
        },
        margem: {
            icon: '📈',
            title: 'Margem',
            desc: `${kpis.margem}%`,
            insight: kpis.margem >= 30 ? 'Margem saudável' : kpis.margem >= 20 ? 'Margem moderada' : 'Margem baixa — revisar custos'
        }
    };
}
