"""
Processador de Dados Financeiros
Trata a planilha Excel, calcula KPIs e formata dados para o dashboard.
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import json


class FinancialDataProcessor:
    """Processa dados financeiros de movimentações e calcula KPIs."""

    COLUMN_MAP = {
        'Numero Movimentacao': 'numero',
        'Nome': 'nome',
        'Município': 'municipio',
        'Municí­pio': 'municipio',
        'Munic\u00edpio': 'municipio',
        'Data da Movimentacao': 'data',
        'Data da Movimentação': 'data',
        'Valor da Movimentação': 'valor',
        'Valor da Movimentaçao': 'valor',
        'Valor da Movimenta\u00e7\u00e3o': 'valor',
        'Tipo': 'tipo',
        'Banco': 'banco',
        'Imagem': 'imagem',
        'Forma Pagamento': 'forma_pagamento',
    }

    def __init__(self):
        self.df = None
        self.kpis = {}
        self.charts_data = {}

    def load_excel(self, file_or_path):
        """Carrega o arquivo Excel e normaliza as colunas."""
        self.df = pd.read_excel(file_or_path)
        self._normalize_columns()
        self._clean_data()
        return self

    def _normalize_columns(self):
        """Normaliza nomes de colunas para padrão interno."""
        rename_map = {}
        for col in self.df.columns:
            col_stripped = col.strip()
            for key, value in self.COLUMN_MAP.items():
                if key.lower() == col_stripped.lower() or key == col_stripped:
                    rename_map[col] = value
                    break
            if col not in rename_map:
                # Fallback: tentar match parcial
                col_lower = col_stripped.lower()
                if 'munic' in col_lower:
                    rename_map[col] = 'municipio'
                elif 'valor' in col_lower and 'movimenta' in col_lower:
                    rename_map[col] = 'valor'
                elif 'data' in col_lower and 'movimenta' in col_lower:
                    rename_map[col] = 'data'
                elif 'numero' in col_lower or 'movimentacao' == col_lower:
                    rename_map[col] = 'numero'
                elif 'nome' == col_lower:
                    rename_map[col] = 'nome'
                elif 'tipo' == col_lower:
                    rename_map[col] = 'tipo'
                elif 'banco' == col_lower:
                    rename_map[col] = 'banco'
                elif 'imagem' == col_lower:
                    rename_map[col] = 'imagem'
                elif 'forma' in col_lower and 'pagamento' in col_lower:
                    rename_map[col] = 'forma_pagamento'

        self.df.rename(columns=rename_map, inplace=True)

    def _clean_data(self):
        """Limpa e trata os dados."""
        # Converter data
        if 'data' in self.df.columns:
            self.df['data'] = pd.to_datetime(self.df['data'], errors='coerce')
            self.df.dropna(subset=['data'], inplace=True)

        # Converter valor
        if 'valor' in self.df.columns:
            self.df['valor'] = pd.to_numeric(self.df['valor'], errors='coerce').fillna(0)

        # Limpar strings
        for col in ['nome', 'municipio', 'tipo', 'banco', 'forma_pagamento']:
            if col in self.df.columns:
                self.df[col] = self.df[col].astype(str).str.strip()

        # Criar colunas auxiliares
        if 'data' in self.df.columns:
            self.df['ano'] = self.df['data'].dt.year
            self.df['mes'] = self.df['data'].dt.month
            self.df['mes_nome'] = self.df['data'].dt.strftime('%b/%Y')
            self.df['dia_semana'] = self.df['data'].dt.day_name()
            self.df['trimestre'] = self.df['data'].dt.quarter

        # Separar recebimentos e pagamentos
        if 'tipo' in self.df.columns:
            self.df['tipo_norm'] = self.df['tipo'].str.lower().str.strip()

    def calculate_kpis(self):
        """Calcula todos os KPIs financeiros."""
        df = self.df

        # Recebimentos e Pagamentos
        recebimentos = df[df['tipo_norm'] == 'recebimento']['valor']
        pagamentos = df[df['tipo_norm'] == 'pagamento']['valor']

        total_recebimentos = float(recebimentos.sum())
        total_pagamentos = float(abs(pagamentos.sum()))
        saldo_liquido = total_recebimentos - total_pagamentos

        # Contagens
        total_movimentacoes = len(df)
        qtd_recebimentos = len(recebimentos)
        qtd_pagamentos = len(pagamentos)

        # Médias
        ticket_medio_recebimento = float(recebimentos.mean()) if qtd_recebimentos > 0 else 0
        ticket_medio_pagamento = float(abs(pagamentos.mean())) if qtd_pagamentos > 0 else 0

        # Maior e menor movimentação
        maior_recebimento = float(recebimentos.max()) if qtd_recebimentos > 0 else 0
        maior_pagamento = float(abs(pagamentos.min())) if qtd_pagamentos > 0 else 0

        # Período
        data_inicio = df['data'].min().strftime('%d/%m/%Y') if 'data' in df.columns else 'N/A'
        data_fim = df['data'].max().strftime('%d/%m/%Y') if 'data' in df.columns else 'N/A'
        periodo_dias = (df['data'].max() - df['data'].min()).days if 'data' in df.columns else 0

        # Média diária
        media_diaria_receb = total_recebimentos / max(periodo_dias, 1)
        media_diaria_pagam = total_pagamentos / max(periodo_dias, 1)

        # Crescimento mês a mês (último vs penúltimo)
        if 'mes' in df.columns and 'ano' in df.columns:
            monthly = df[df['tipo_norm'] == 'recebimento'].groupby(
                [df['data'].dt.to_period('M')]
            )['valor'].sum()
            if len(monthly) >= 2:
                ultimo_mes = float(monthly.iloc[-1])
                penultimo_mes = float(monthly.iloc[-2])
                crescimento = ((ultimo_mes - penultimo_mes) / abs(penultimo_mes) * 100) if penultimo_mes != 0 else 0
            else:
                crescimento = 0
        else:
            crescimento = 0

        # Margem (Receita - Despesa) / Receita
        margem = (saldo_liquido / total_recebimentos * 100) if total_recebimentos > 0 else 0

        self.kpis = {
            'total_recebimentos': round(total_recebimentos, 2),
            'total_pagamentos': round(total_pagamentos, 2),
            'saldo_liquido': round(saldo_liquido, 2),
            'total_movimentacoes': total_movimentacoes,
            'qtd_recebimentos': qtd_recebimentos,
            'qtd_pagamentos': qtd_pagamentos,
            'ticket_medio_recebimento': round(ticket_medio_recebimento, 2),
            'ticket_medio_pagamento': round(ticket_medio_pagamento, 2),
            'maior_recebimento': round(maior_recebimento, 2),
            'maior_pagamento': round(maior_pagamento, 2),
            'data_inicio': data_inicio,
            'data_fim': data_fim,
            'periodo_dias': periodo_dias,
            'media_diaria_receb': round(media_diaria_receb, 2),
            'media_diaria_pagam': round(media_diaria_pagam, 2),
            'crescimento_mensal': round(crescimento, 2),
            'margem': round(margem, 2),
        }

        return self.kpis

    def get_chart_data(self):
        """Gera dados formatados para todos os gráficos."""
        df = self.df

        # 1. Evolução mensal (Recebimentos vs Pagamentos)
        monthly_receb = df[df['tipo_norm'] == 'recebimento'].groupby(
            df['data'].dt.to_period('M')
        )['valor'].sum()
        monthly_pagam = df[df['tipo_norm'] == 'pagamento'].groupby(
            df['data'].dt.to_period('M')
        )['valor'].agg(lambda x: abs(x.sum()))

        all_months = sorted(set(monthly_receb.index) | set(monthly_pagam.index))
        evolucao_mensal = {
            'labels': [str(m) for m in all_months],
            'recebimentos': [float(monthly_receb.get(m, 0)) for m in all_months],
            'pagamentos': [float(monthly_pagam.get(m, 0)) for m in all_months],
        }

        # 2. Evolução Mensal por Banco (Fluxo Total de Movimentações)
        # Agrupa os valores de movimentação (em valor absoluto) por mês e banco
        banco_mensal = df.groupby([df['data'].dt.to_period('M'), 'banco'])['valor'].agg(lambda x: float(abs(x).sum())).unstack().fillna(0)
        
        dist_banco = {
            'labels': [str(m) for m in banco_mensal.index],
            'bancos': {col: [round(v, 2) for v in banco_mensal[col].tolist()] for col in banco_mensal.columns}
        }

        # 3. Distribuição por Forma de Pagamento
        forma_data = df.groupby('forma_pagamento').agg(
            total=('valor', lambda x: float(abs(x).sum())),
            count=('valor', 'count')
        ).sort_values('total', ascending=False)

        dist_forma = {
            'labels': forma_data.index.tolist(),
            'valores': [round(v, 2) for v in forma_data['total'].tolist()],
            'contagens': forma_data['count'].tolist(),
        }

        # 4. Top 10 Clientes/Fornecedores por valor
        top_receb = df[df['tipo_norm'] == 'recebimento'].groupby('nome')['valor'].sum().nlargest(10)
        top_clientes = {
            'labels': top_receb.index.tolist(),
            'valores': [round(v, 2) for v in top_receb.values.tolist()],
        }

        top_pagam = df[df['tipo_norm'] == 'pagamento'].groupby('nome')['valor'].agg(
            lambda x: abs(x.sum())
        ).nlargest(10)
        top_fornecedores = {
            'labels': top_pagam.index.tolist(),
            'valores': [round(v, 2) for v in top_pagam.values.tolist()],
        }

        # 5. Movimentação por Município
        mun_data = df.groupby('municipio').agg(
            total=('valor', lambda x: float(abs(x).sum())),
            count=('valor', 'count')
        ).sort_values('total', ascending=False).head(10)

        dist_municipio = {
            'labels': mun_data.index.tolist(),
            'valores': [round(v, 2) for v in mun_data['total'].tolist()],
            'contagens': mun_data['count'].tolist(),
        }

        # 6. Tendência diária (últimos 90 dias ou todo o período)
        daily = df.groupby(df['data'].dt.date).agg(
            recebimentos=('valor', lambda x: float(x[x > 0].sum())),
            pagamentos=('valor', lambda x: float(abs(x[x < 0].sum()))),
            saldo=('valor', lambda x: float(x.sum())),
        )
        # Média móvel de 7 dias
        daily['media_movel_7d'] = daily['saldo'].rolling(window=7, min_periods=1).mean()

        tendencia_diaria = {
            'labels': [d.strftime('%d/%m/%Y') for d in daily.index],
            'recebimentos': [round(v, 2) for v in daily['recebimentos'].tolist()],
            'pagamentos': [round(v, 2) for v in daily['pagamentos'].tolist()],
            'saldo': [round(v, 2) for v in daily['saldo'].tolist()],
            'media_movel': [round(v, 2) for v in daily['media_movel_7d'].tolist()],
        }

        # 7. Heatmap: Dia da semana × Mês
        if 'dia_semana' in df.columns:
            heat = df.groupby([df['data'].dt.day_name(), df['data'].dt.month])['valor'].count()
            dias_ordem = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
            dias_pt = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
            meses_pt = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

            heatmap_data = []
            for i, dia in enumerate(dias_ordem):
                for mes in range(1, 13):
                    try:
                        val = int(heat.get((dia, mes), 0))
                    except:
                        val = 0
                    heatmap_data.append({'x': meses_pt[mes - 1], 'y': dias_pt[i], 'v': val})

            heatmap = {
                'data': heatmap_data,
                'dias': dias_pt,
                'meses': meses_pt,
            }
        else:
            heatmap = {'data': [], 'dias': [], 'meses': []}

        # 8. Recebimento vs Pagamento (tipo) — para gauge / donut
        tipo_resumo = {
            'labels': ['Recebimentos', 'Pagamentos'],
            'valores': [
                round(float(df[df['tipo_norm'] == 'recebimento']['valor'].sum()), 2),
                round(float(abs(df[df['tipo_norm'] == 'pagamento']['valor'].sum())), 2),
            ]
        }

        self.charts_data = {
            'evolucao_mensal': evolucao_mensal,
            'dist_banco': dist_banco,
            'dist_forma': dist_forma,
            'top_clientes': top_clientes,
            'top_fornecedores': top_fornecedores,
            'dist_municipio': dist_municipio,
            'tendencia_diaria': tendencia_diaria,
            'heatmap': heatmap,
            'tipo_resumo': tipo_resumo,
        }

        return self.charts_data

    def get_summary_for_ai(self):
        """Gera um resumo textual dos dados para alimentar a IA."""
        kpis = self.kpis if self.kpis else self.calculate_kpis()
        df = self.df

        # Detectar anomalias
        anomalias = self._detect_anomalies()

        summary = f"""
DADOS FINANCEIROS — RESUMO PARA ANÁLISE

Período: {kpis['data_inicio']} a {kpis['data_fim']} ({kpis['periodo_dias']} dias)
Total de Movimentações: {kpis['total_movimentacoes']}

INDICADORES PRINCIPAIS:
- Total de Recebimentos: R$ {kpis['total_recebimentos']:,.2f} ({kpis['qtd_recebimentos']} operações)
- Total de Pagamentos: R$ {kpis['total_pagamentos']:,.2f} ({kpis['qtd_pagamentos']} operações)
- Saldo Líquido: R$ {kpis['saldo_liquido']:,.2f}
- Margem: {kpis['margem']:.1f}%
- Ticket Médio Recebimento: R$ {kpis['ticket_medio_recebimento']:,.2f}
- Ticket Médio Pagamento: R$ {kpis['ticket_medio_pagamento']:,.2f}
- Crescimento Mensal (último mês): {kpis['crescimento_mensal']:.1f}%
- Média Diária de Recebimentos: R$ {kpis['media_diaria_receb']:,.2f}
- Média Diária de Pagamentos: R$ {kpis['media_diaria_pagam']:,.2f}

TOP 5 CLIENTES (por recebimento):
"""
        top5 = df[df['tipo_norm'] == 'recebimento'].groupby('nome')['valor'].sum().nlargest(5)
        for nome, valor in top5.items():
            summary += f"- {nome}: R$ {valor:,.2f}\n"

        summary += "\nTOP 5 BANCOS (por volume):\n"
        top_bancos = df.groupby('banco')['valor'].agg(lambda x: abs(x).sum()).nlargest(5)
        for banco, valor in top_bancos.items():
            summary += f"- {banco}: R$ {valor:,.2f}\n"

        summary += "\nFORMAS DE PAGAMENTO:\n"
        formas = df.groupby('forma_pagamento')['valor'].count()
        for forma, qtd in formas.items():
            summary += f"- {forma}: {qtd} operações\n"

        summary += "\nMUNICÍPIOS:\n"
        municipios = df.groupby('municipio')['valor'].agg(lambda x: abs(x).sum()).nlargest(5)
        for mun, valor in municipios.items():
            summary += f"- {mun}: R$ {valor:,.2f}\n"

        if anomalias:
            summary += "\nANOMALIAS DETECTADAS:\n"
            for a in anomalias:
                summary += f"- {a}\n"

        return summary

    def _detect_anomalies(self):
        """Detecta anomalias e padrões relevantes nos dados."""
        anomalias = []
        df = self.df

        # 1. Meses com queda significativa de recebimento
        monthly_receb = df[df['tipo_norm'] == 'recebimento'].groupby(
            df['data'].dt.to_period('M')
        )['valor'].sum()

        if len(monthly_receb) >= 2:
            media = monthly_receb.mean()
            for periodo, valor in monthly_receb.items():
                if valor < media * 0.7:
                    queda = ((media - valor) / media * 100)
                    anomalias.append(
                        f"Em {periodo}, os recebimentos caíram {queda:.1f}% "
                        f"abaixo da média mensal (R$ {valor:,.2f} vs média R$ {media:,.2f})"
                    )

        # 2. Dias com movimentações muito altas
        daily_val = df.groupby(df['data'].dt.date)['valor'].agg(lambda x: abs(x).sum())
        media_diaria = daily_val.mean()
        for dia, valor in daily_val.items():
            if valor > media_diaria * 5:
                anomalias.append(
                    f"Dia {dia.strftime('%d/%m/%Y')} teve movimentação atípica: "
                    f"R$ {valor:,.2f} (5x acima da média diária)"
                )

        # 3. Concentração de pagamentos
        if 'tipo_norm' in df.columns:
            pagam = df[df['tipo_norm'] == 'pagamento']
            if len(pagam) > 0:
                top_fornecedor = pagam.groupby('nome')['valor'].agg(lambda x: abs(x.sum())).nlargest(1)
                if len(top_fornecedor) > 0:
                    total_pagam = abs(pagam['valor'].sum())
                    nome_top = top_fornecedor.index[0]
                    val_top = top_fornecedor.iloc[0]
                    pct = (val_top / total_pagam * 100) if total_pagam > 0 else 0
                    if pct > 30:
                        anomalias.append(
                            f"Alta concentração: {nome_top} representa {pct:.1f}% de todos os pagamentos"
                        )

        return anomalias[:10]  # Limitar a 10 anomalias

    def get_table_data(self, limit=100):
        """Retorna dados formatados para a tabela do frontend."""
        df = self.df.copy()
        df['data_fmt'] = df['data'].dt.strftime('%d/%m/%Y')
        df['valor_fmt'] = df['valor'].apply(lambda x: f"R$ {x:,.2f}")

        cols = ['numero', 'nome', 'municipio', 'data_fmt', 'valor_fmt', 'valor', 'tipo', 'banco', 'forma_pagamento', 'imagem']
        available_cols = [c for c in cols if c in df.columns]

        records = df[available_cols].head(limit).to_dict('records')
        return records

    def get_full_response(self):
        """Retorna a resposta completa para o frontend."""
        self.calculate_kpis()
        charts = self.get_chart_data()
        table = self.get_table_data(limit=200)

        return {
            'kpis': self.kpis,
            'charts': charts,
            'table': table,
            'summary_text': self.get_summary_for_ai(),
        }
