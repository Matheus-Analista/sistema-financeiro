"""
Motor de IA para geração de resumos executivos e explicação de indicadores.
Utiliza Google Gemini API com fallback para análise local.
"""

import os
import json

try:
    import google.generativeai as genai
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False


class AIAnalyzer:
    """Gera resumos executivos e explica indicadores usando IA."""

    def __init__(self, api_key=None):
        self.api_key = api_key or os.getenv('GEMINI_API_KEY')
        self.model = None

        if self.api_key and GENAI_AVAILABLE and self.api_key != 'your_api_key_here':
            try:
                genai.configure(api_key=self.api_key)
                self.model = genai.GenerativeModel('gemini-2.0-flash')
            except Exception as e:
                print(f"[AI] Erro ao configurar Gemini: {e}")
                self.model = None

    def generate_executive_summary(self, summary_text, kpis):
        """Gera o resumo executivo usando IA ou fallback local."""
        if self.model:
            return self._generate_with_gemini(summary_text, kpis)
        else:
            return self._generate_local_summary(kpis)

    def _generate_with_gemini(self, summary_text, kpis):
        """Gera resumo usando Google Gemini."""
        prompt = f"""
Você é um analista financeiro sênior. Analise os dados financeiros abaixo e gere um RESUMO EXECUTIVO profissional em português brasileiro.

{summary_text}

INSTRUÇÕES:
1. Comece com um parágrafo de visão geral do período.
2. Destaque os principais pontos positivos e negativos.
3. Identifique tendências e padrões importantes.
4. Aponte riscos e oportunidades.
5. Dê recomendações acionáveis e específicas.
6. Use dados concretos (números e percentuais) para embasar cada ponto.
7. Escreva de forma clara e direta, como um relatório para a diretoria.

FORMATO: Use marcadores (•) para organizar os pontos. Máximo 500 palavras.
Não use markdown headers (#), apenas texto corrido com marcadores.
"""
        try:
            response = self.model.generate_content(prompt)
            return {
                'summary': response.text,
                'source': 'gemini',
                'success': True
            }
        except Exception as e:
            print(f"[AI] Erro Gemini: {e}")
            return self._generate_local_summary(kpis)

    def _generate_local_summary(self, kpis):
        """Gera resumo executivo localmente (sem IA externa)."""
        summary_parts = []

        # Visão geral
        summary_parts.append(
            f"📊 RESUMO EXECUTIVO — Período de {kpis['data_inicio']} a {kpis['data_fim']}"
        )
        summary_parts.append("")

        # Saldo
        saldo = kpis['saldo_liquido']
        if saldo > 0:
            summary_parts.append(
                f"• O período analisado ({kpis['periodo_dias']} dias) apresentou saldo líquido "
                f"POSITIVO de R$ {saldo:,.2f}, indicando boa saúde financeira."
            )
        else:
            summary_parts.append(
                f"• ⚠️ ATENÇÃO: O período analisado ({kpis['periodo_dias']} dias) apresentou saldo "
                f"líquido NEGATIVO de R$ {saldo:,.2f}, exigindo ação imediata."
            )

        # Volume
        summary_parts.append(
            f"\n• Foram processadas {kpis['total_movimentacoes']} movimentações no período: "
            f"{kpis['qtd_recebimentos']} recebimentos (R$ {kpis['total_recebimentos']:,.2f}) e "
            f"{kpis['qtd_pagamentos']} pagamentos (R$ {kpis['total_pagamentos']:,.2f})."
        )

        # Margem
        margem = kpis['margem']
        if margem > 20:
            summary_parts.append(
                f"\n• A margem operacional de {margem:.1f}% está em patamar saudável, "
                f"demonstrando equilíbrio entre receitas e despesas."
            )
        elif margem > 0:
            summary_parts.append(
                f"\n• A margem operacional de {margem:.1f}% está apertada. "
                f"Recomenda-se revisar custos para ampliar essa margem."
            )
        else:
            summary_parts.append(
                f"\n• ⚠️ Margem operacional negativa ({margem:.1f}%). "
                f"As despesas superam as receitas — situação requer intervenção urgente."
            )

        # Crescimento
        cresc = kpis['crescimento_mensal']
        if cresc > 5:
            summary_parts.append(
                f"\n• 📈 Tendência positiva: crescimento de {cresc:.1f}% nos recebimentos "
                f"do último mês em relação ao mês anterior."
            )
        elif cresc < -5:
            summary_parts.append(
                f"\n• 📉 Tendência de queda: recebimentos caíram {abs(cresc):.1f}% "
                f"no último mês em relação ao mês anterior. Investigar causas."
            )
        else:
            summary_parts.append(
                f"\n• Recebimentos estáveis no último mês (variação de {cresc:.1f}%)."
            )

        # Ticket médio
        summary_parts.append(
            f"\n• O ticket médio de recebimento é R$ {kpis['ticket_medio_recebimento']:,.2f}, "
            f"enquanto o de pagamento é R$ {kpis['ticket_medio_pagamento']:,.2f}."
        )

        # Maior operação
        summary_parts.append(
            f"\n• Maior recebimento individual: R$ {kpis['maior_recebimento']:,.2f}. "
            f"Maior pagamento individual: R$ {kpis['maior_pagamento']:,.2f}."
        )

        # Média diária
        summary_parts.append(
            f"\n• Média diária: R$ {kpis['media_diaria_receb']:,.2f} em recebimentos "
            f"e R$ {kpis['media_diaria_pagam']:,.2f} em pagamentos."
        )

        # Recomendações
        summary_parts.append("\n\n💡 RECOMENDAÇÕES:")
        if saldo < 0:
            summary_parts.append("• Renegociar prazos de pagamento para aliviar o fluxo de caixa.")
            summary_parts.append("• Intensificar cobrança de recebíveis em atraso.")
        if margem < 15:
            summary_parts.append("• Revisar contratos de fornecedores buscando redução de custos.")
        if cresc < 0:
            summary_parts.append("• Investigar queda de receita — verificar perda de clientes ou sazonalidade.")
        summary_parts.append("• Diversificar formas de recebimento para reduzir dependência de um único canal.")
        summary_parts.append("• Monitorar concentração em poucos clientes/fornecedores para mitigar riscos.")

        return {
            'summary': '\n'.join(summary_parts),
            'source': 'local',
            'success': True
        }

    def explain_kpi(self, kpi_name, value, context=None):
        """Explica um KPI específico de forma didática."""
        explanations = {
            'total_recebimentos': {
                'title': 'Total de Recebimentos',
                'icon': '💰',
                'desc': f'Soma de todas as entradas de dinheiro no período: R$ {value:,.2f}.',
                'insight': 'Representa o faturamento bruto. Compare com períodos anteriores para identificar tendências.'
            },
            'total_pagamentos': {
                'title': 'Total de Pagamentos',
                'icon': '💳',
                'desc': f'Soma de todas as saídas de dinheiro no período: R$ {value:,.2f}.',
                'insight': 'Monitore o crescimento dos pagamentos versus recebimentos para manter margem saudável.'
            },
            'saldo_liquido': {
                'title': 'Saldo Líquido',
                'icon': '📊',
                'desc': f'Diferença entre recebimentos e pagamentos: R$ {value:,.2f}.',
                'insight': 'Saldo positivo indica geração de caixa. Negativo exige atenção imediata ao fluxo.'
            },
            'margem': {
                'title': 'Margem Operacional',
                'icon': '📈',
                'desc': f'Percentual do faturamento que sobra após os pagamentos: {value:.1f}%.',
                'insight': 'Margem acima de 20% é considerada saudável. Abaixo de 10% requer otimização de custos.'
            },
            'crescimento_mensal': {
                'title': 'Crescimento Mensal',
                'icon': '🚀',
                'desc': f'Variação dos recebimentos do último mês vs anterior: {value:.1f}%.',
                'insight': 'Crescimento sustentado indica expansão. Quedas consecutivas sinalizam alerta.'
            },
            'ticket_medio_recebimento': {
                'title': 'Ticket Médio de Recebimento',
                'icon': '🎫',
                'desc': f'Valor médio por operação de recebimento: R$ {value:,.2f}.',
                'insight': 'Ticket médio crescente pode indicar clientes maiores ou aumento de preços.'
            },
        }

        if kpi_name in explanations:
            return explanations[kpi_name]

        return {
            'title': kpi_name.replace('_', ' ').title(),
            'icon': '📌',
            'desc': f'Valor: {value}',
            'insight': 'Analise este indicador em conjunto com os demais para uma visão completa.'
        }
