from flask import Flask, jsonify, request
from flask_socketio import SocketIO
from flask_cors import CORS

app = Flask(__name__)
app.config['SERVER_NAME'] = 'projeto_onr:5000'

# Ativa o CORS clássico para rotas HTTP
CORS(app)

# CONFIGURAÇÃO DO WEBSOCKET: Permite que o background.js da extensão conecte aqui
socketio = SocketIO(app, cors_allowed_origins="*")

# Guardamos os dados padrão que você já usava
DADOS_MATRICULA = {
    "estado": "24",
    "cidade": "1084",
    "cartorio": "1889",
    "matricula": "21504",
    "motivo": "Para fins de investigações criminais, fiscalização tributária e recuperação de ativos pela Administração Pública (Lei 13.465/2017, art. 76, §6º).",
    "outros": ""
}

@app.route("/matricula", methods=['GET', 'POST'])
def matricula():
    print("📡 Rota /matricula acessada! Disparando automação na extensão...")
    
    # EMITE O EVENTO: O background.js vai capturar isso instantaneamente,
    # abrir a nova aba do Ofício Eletrônico, preencher tudo e fechar depois.
    socketio.emit('iniciar_preenchimento', DADOS_MATRICULA)
    
    return jsonify({
        "status": "sucesso",
        "mensagem": "Comando de preenchimento enviado para a extensão!",
        "dados_enviados": DADOS_MATRICULA
    })

@app.route("/")
def index():
    return jsonify({"Status": "Servidor rodando!"})


if __name__ == "__main__":
    # IMPORTANTE: Para o WebSocket funcionar no Flask, precisamos rodar 
    # usando o 'socketio.run' em vez do 'app.run'
    socketio.run(
        app,
        host="0.0.0.0",
        port=5000,
        debug=True
    )