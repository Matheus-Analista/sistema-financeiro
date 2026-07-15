"""
Sistema Inteligente de Monitoramento Financeiro
Servidor Flask com API para upload, processamento e análise de dados.
"""

import os
import json
from flask import Flask, request, jsonify, render_template, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
from data_processor import FinancialDataProcessor
from ai_engine import AIAnalyzer

load_dotenv()

app = Flask(__name__)
CORS(app)

# Configurações
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max
ALLOWED_EXTENSIONS = {'xlsx', 'xls', 'csv'}
SAMPLE_FILE = os.path.join(os.path.dirname(__file__), 'Base Financeiro.xlsx')

# Cache dos dados de exemplo para pré-carregamento
_sample_cache = None


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def get_sample_data():
    """Carrega e cacheia os dados de exemplo."""
    global _sample_cache
    if _sample_cache is None and os.path.exists(SAMPLE_FILE):
        processor = FinancialDataProcessor()
        processor.load_excel(SAMPLE_FILE)
        _sample_cache = processor.get_full_response()

        # Gerar resumo IA
        api_key = os.getenv('GEMINI_API_KEY')
        ai = AIAnalyzer(api_key)
        ai_result = ai.generate_executive_summary(
            _sample_cache['summary_text'],
            _sample_cache['kpis']
        )
        _sample_cache['ai_summary'] = ai_result

        # Gerar explicações dos KPIs
        kpi_explanations = {}
        for kpi_name, value in _sample_cache['kpis'].items():
            if isinstance(value, (int, float)):
                kpi_explanations[kpi_name] = ai.explain_kpi(kpi_name, value)
        _sample_cache['kpi_explanations'] = kpi_explanations

    return _sample_cache


@app.route('/')
def index():
    """Serve a página principal."""
    return render_template('index.html')


@app.route('/api/sample-data', methods=['GET'])
def sample_data():
    """Retorna os dados de exemplo pré-processados."""
    data = get_sample_data()
    if data:
        return jsonify({'success': True, 'data': data})
    return jsonify({'success': False, 'error': 'Arquivo de exemplo não encontrado'}), 404


@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Recebe e processa um arquivo Excel."""
    if 'file' not in request.files:
        return jsonify({'success': False, 'error': 'Nenhum arquivo enviado'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'success': False, 'error': 'Nenhum arquivo selecionado'}), 400

    if not allowed_file(file.filename):
        return jsonify({
            'success': False,
            'error': 'Formato não suportado. Use .xlsx, .xls ou .csv'
        }), 400

    try:
        processor = FinancialDataProcessor()
        processor.load_excel(file)
        result = processor.get_full_response()

        # Gerar resumo IA
        api_key = os.getenv('GEMINI_API_KEY')
        ai = AIAnalyzer(api_key)
        ai_result = ai.generate_executive_summary(
            result['summary_text'],
            result['kpis']
        )
        result['ai_summary'] = ai_result

        # Gerar explicações dos KPIs
        kpi_explanations = {}
        for kpi_name, value in result['kpis'].items():
            if isinstance(value, (int, float)):
                kpi_explanations[kpi_name] = ai.explain_kpi(kpi_name, value)
        result['kpi_explanations'] = kpi_explanations

        return jsonify({'success': True, 'data': result})

    except Exception as e:
        return jsonify({'success': False, 'error': f'Erro ao processar arquivo: {str(e)}'}), 500


@app.route('/api/ai-summary', methods=['POST'])
def ai_summary():
    """Gera resumo executivo via IA para dados já processados."""
    data = request.get_json()
    if not data or 'summary_text' not in data or 'kpis' not in data:
        return jsonify({'success': False, 'error': 'Dados insuficientes'}), 400

    try:
        api_key = os.getenv('GEMINI_API_KEY')
        ai = AIAnalyzer(api_key)
        result = ai.generate_executive_summary(data['summary_text'], data['kpis'])
        return jsonify({'success': True, 'data': result})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/explain-kpi', methods=['POST'])
def explain_kpi():
    """Explica um KPI específico."""
    data = request.get_json()
    if not data or 'kpi_name' not in data or 'value' not in data:
        return jsonify({'success': False, 'error': 'Dados insuficientes'}), 400

    try:
        api_key = os.getenv('GEMINI_API_KEY')
        ai = AIAnalyzer(api_key)
        result = ai.explain_kpi(data['kpi_name'], data['value'], data.get('context'))
        return jsonify({'success': True, 'data': result})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


if __name__ == '__main__':
    # Pré-carregar dados de exemplo ao iniciar
    print("Carregando dados de exemplo...")
    sample = get_sample_data()
    if sample:
        print(f"Dados carregados: {sample['kpis']['total_movimentacoes']} movimentacoes")
    else:
        print("Arquivo de exemplo nao encontrado")

    print("Servidor iniciando em http://localhost:5000")
    app.run(debug=True, port=5000)
