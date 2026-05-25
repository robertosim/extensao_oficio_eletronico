## 🚀 Automação Matrícula ONR (v1.4)
Uma solução completa de automação que integra um backend em Python (Flask) com uma extensão para Google Chrome. O sistema foi desenhado para acessar o portal Ofício Eletrônico, preencher automaticamente formulários de solicitação de matrículas, gerar o PDF e gerenciar o download de forma autônoma.

---

## 📖 Sobre o Projeto
Este projeto elimina o trabalho manual e repetitivo na emissão de certidões/matrículas no site do ONR. Através de uma arquitetura baseada em WebSockets, o servidor Python consegue "comandar" o navegador em tempo real. Uma vez disparado o gatilho, a extensão abre uma nova aba, insere os dados necessários, aguarda a geração do PDF, monitora o progresso do arquivo baixado e fecha a aba logo em seguida.

---

## ✨ Funcionalidades

* **Integração via WebSockets**: Comunicação bidirecional e instantânea entre o servidor local e a extensão do Chrome.

* **Preenchimento Autônomo**: Seleciona Estado, Cidade, Cartório, insere o número da Matrícula e define o Motivo jurídico (Lei 13.465/2017) automaticamente.

* **Smart Download**: O Background Service Worker intercepta e monitora a fila de downloads do Chrome, fechando a aba apenas quando o PDF termina de ser baixado com segurança.

* **Dashboard em Tempo Real**: Uma interface em popup (HTML/CSS/JS) para o usuário acompanhar o status da conexão com o servidor e o que o "robô" está executando no momento (Ocioso, Preenchendo ou Baixando).

* **Tratamento de Exceções**: Fallback de segurança configurado para fechar a aba caso a rede trave, evitando abas fantasmas rodando indefinidamente.

---

## 🏗️ Arquitetura do Sistema

O sistema é dividido em duas partes principais:

1. **Back-end (Python/Flask):** Serve como o cérebro da operação. Expõe uma rota HTTP (`/matricula`) que, quando acessada (via API ou navegador), dispara um evento via `Flask-SocketIO` contendo a carga de dados.

2. **Front-end (Google Chrome Extension):**
   * `background.js`: Escuta os eventos do WebSocket em background. Ao receber um disparo, cria a aba do ONR e coordena os fechamentos.
   * `content.js`: Injetado diretamente na página do Ofício Eletrônico. Manipula o DOM (inputs e selects) e clica no botão de gerar PDF.
   * `popup.html` / `popup.js`: Interface gráfica da extensão para telemetria visual.
---

## ⚙️ Pré-requisitos

* Python 3.8+ instalado.

* Google Chrome atualizado.

* Acesso à internet e conta no portal do Ofício Eletrônico previamente logada.

---

## 🚀 Instalação e Execução

🔹 Passo 1: Configurando o Servidor Backend (Python)
Abra o terminal na pasta raiz do projeto.

É recomendável criar um ambiente virtual (opcional, mas boa prática):

```bash
python -m venv venv
source venv/bin/activate  # No Windows use: venv\Scripts\activate
```
Instale as dependências necessárias:

```bash
pip install flask flask-socketio flask-cors eventlet
```
Inicie o servidor:

```bash
python app.py
O servidor estará rodando em http://localhost:5000.
```

🔹 Passo 2: Instalando a Extensão no Google Chrome

1. Abra o navegador Google Chrome.
2. Digite `chrome://extensions/` na barra de endereços e pressione Enter.
3. No canto superior direito, ative a chave "**Modo do desenvolvedor**".
4. Clique no botão "**Carregar sem compactação**" (Load unpacked) no canto superior esquerdo.
5. Selecione a pasta onde estão os arquivos da extensão (`manifest.json`, scripts, etc.).
6. A extensão "Automação Matrícula ONR" aparecerá na sua lista. Fixe-a na barra do navegador para facilitar o acesso ao painel de status.

*(Nota: Certifique-se de que o arquivo `socket.io.min.js` está na mesma pasta raiz da extensão, pois ele é importado pelo `background.js`).*

---

## 🕹️ Como Utilizar

1. Garanta que você está logado no portal oficial do Ofício Eletrônico em qualquer aba do Chrome.
2. Certifique-se de que o painel da extensão mostra o status do servidor Python como "Conectado".
3. Para iniciar a automação, faça uma requisição HTTP ou acesse a rota diretamente no seu navegador:

```text
http://localhost:5000/matricula
```
4. Solte o teclado e o mouse. Uma nova aba será aberta, o robô preencherá os dados, fará o download do arquivo PDF da matrícula e fechará a aba em seguida.
---

## 📞 Suporte e Contato
Desenvolvido por Roberto Simões. Caso precise de suporte personalizado, melhorias no sistema ou queira relatar algum comportamento indesejado, entre em contato pelos canais oficiais dispostos na interface:

✉️ E-mail: robsimoes@gmail.com

💬 WhatsApp: +55 (48) 99679-3828

💼 LinkedIn: linkedin.com/in/robertosim
