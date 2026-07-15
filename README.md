# 📊 FinMonitor — Sistema Inteligente de Monitoramento Financeiro

FinMonitor é um dashboard interativo moderno e de alta performance desenvolvido em Python (Flask) e JavaScript (Chart.js) que automatiza o processamento de planilhas financeiras, gera indicadores-chave (KPIs) e cria resumos executivos inteligentes com o poder da Inteligência Artificial do Google Gemini.

---

## 💬 Integração com WhatsApp
O sistema possui um botão flutuante posicionado de forma fixa e não-intrusiva no canto inferior direito para acesso rápido ao suporte ou equipe de atendimento.
* **Link Direto:** [Fale Conosco via WhatsApp](http://wa.me/5527988555606)

---

## 🚀 Como Executar o Projeto Localmente

### 1. Pré-requisitos
* **Python 3.9 a 3.12** instalado em sua máquina.
* Gerenciador de pacotes `pip` atualizado.

### 2. Configurando o Ambiente Virtual (`venv`)
No seu terminal ou prompt de comando (PowerShell/CMD) na raiz do projeto:

```bash
# Criar o ambiente virtual
python -m venv .venv

# Ativar o ambiente virtual
# No Windows (PowerShell):
.venv\Scripts\Activate.ps1
# No Windows (CMD):
.venv\Scripts\activate.bat
# No Linux/macOS:
source .venv/bin/activate
```

### 3. Instalando as Dependências
Com o ambiente virtual ativo, instale os pacotes necessários listados no `requirements.txt`:

```bash
pip install -r requirements.txt
```

### 4. Configurando Variáveis de Ambiente
Crie um arquivo chamado `.env` na raiz do projeto baseado no `.env.example`:

```env
GEMINI_API_KEY=sua_chave_de_api_aqui
```
> **Nota:** Se a variável `GEMINI_API_KEY` não for configurada ou for inválida, o sistema ativará automaticamente o motor de fallback local para gerar resumos e explicações baseados em regras predefinidas, sem que a aplicação trave.

### 5. Executando a Aplicação
Inicie o servidor de desenvolvimento:

```bash
python app.py
```
Acesse a aplicação no navegador através de: **`http://localhost:5000`**

---

## 📦 Como Enviar para o GitHub

Para publicar o projeto no seu repositório no GitHub:

1. **Crie um novo repositório** vazio no seu perfil do GitHub.
2. No seu terminal local na raiz do projeto, execute os comandos:

```bash
# Inicializar o repositório git local
git init

# Adicionar todos os arquivos ao controle de versão (o .gitignore evitará o upload do .env e pastas temporárias)
git add .

# Criar o primeiro commit
git commit -m "feat: setup inicial FinMonitor otimizado para vercel"

# Renomear branch principal para main
git branch -M main

# Vincular ao repositório remoto do seu GitHub (Substitua pela URL do seu repositório)
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git

# Enviar os arquivos
git push -u origin main
```

---

## ⚡ Implantação no Vercel (Deployment)

O FinMonitor está totalmente otimizado para o Vercel usando funções serverless com Python (`@vercel/python`) e otimizações de CDN para arquivos estáticos.

### Passo 1: Vincular Projeto ao Vercel
1. Acesse o painel da [Vercel](https://vercel.com).
2. Clique em **Add New...** > **Project**.
3. Importe o repositório que você acabou de subir no **GitHub**.

### Passo 2: Configurar Variáveis de Ambiente
Antes de clicar em *Deploy*, expanda a seção **Environment Variables** e adicione a seguinte variável:
* **Key:** `GEMINI_API_KEY`
* **Value:** *(Sua API Key do Google Gemini)*

### Passo 3: Deploy
1. Clique em **Deploy**. A Vercel detectará automaticamente as configurações definidas em `vercel.json` e executará o build.
2. Em poucos segundos, seu dashboard financeiro estará no ar com HTTPS ativo!

### 🔍 Otimizações de Performance Aplicadas
* **Static Assets CDN Bypass:** O arquivo `vercel.json` está configurado para servir a pasta `/static` (CSS, JS, imagens) diretamente via rede de distribuição de conteúdo (CDN) da Vercel. Isso significa que arquivos estáticos não consomem tempo de CPU das Serverless Functions, resultando em carregamentos instantâneos e menos uso de recursos.
* **Fallback Inteligente de IA:** Caso as requirições atinjam tempos limites (timeouts) serverless, a análise degrada graciosamente para o motor local.
