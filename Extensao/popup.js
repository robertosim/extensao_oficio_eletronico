document.addEventListener('DOMContentLoaded', () => {
    const socketBadge = document.getElementById('socket-status');
    const roboBadge = document.getElementById('robo-status');

    // Solicita o estado atual guardado no Service Worker assim que abre a caixinha
    chrome.runtime.sendMessage({ acao: "OBTER_ESTADO_ATUAL" }, (resposta) => {
        if (resposta) {
            atualizarInterface(resposta.socket, resposta.robo);
        }
    });

    // Ouve as atualizações que o background enviar em tempo real
    chrome.runtime.onMessage.addListener((mensagem) => {
        if (mensagem.acao === "ATUALIZAR_PAINEL") {
            atualizarInterface(mensagem.socket, mensagem.robo);
        }
    });

    function atualizarInterface(statusSocket, statusRobo) {
        // Atualiza a badge do Socket Python
        socketBadge.innerText = statusSocket === 'conectado' ? 'Conectado' : 'Desconectado';
        socketBadge.className = `badge ${statusSocket}`;

        // Atualiza a badge do comportamento do Robô
        if (statusRobo === 'ocioso') {
            roboBadge.innerText = 'Ocioso';
            roboBadge.className = 'badge ocioso';
        } else if (statusRobo === 'executando') {
            roboBadge.innerText = 'Preenchendo';
            roboBadge.className = 'badge executando';
        } else if (statusRobo === 'download') {
            roboBadge.innerText = 'Baixando PDF';
            roboBadge.className = 'badge download';
        }
    }
});