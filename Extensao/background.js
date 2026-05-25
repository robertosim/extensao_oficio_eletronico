importScripts('socket.io.min.js');

console.log("📌 Background Service Worker ativo.");

// Armazena temporariamente o estado interno
let estadoGlobal = {
    socket: 'desconectado',
    robo: 'ocioso'
};

// Modifica o estado e notifica a interface se ela estiver aberta
function atualizarEstado(novoEstado) {
    estadoGlobal = { ...estadoGlobal, ...novoEstado };
    chrome.runtime.sendMessage({
        acao: "ATUALIZAR_PAINEL",
        socket: estadoGlobal.socket,
        robo: estadoGlobal.robo
    }).catch(() => { /* Evita exceptions se o painel popup estiver fechado */ });
}

const socket = io('http://localhost:5000', {
    transports: ['websocket']
});

socket.on('connect', () => {
    console.log('✅ Conectado ao WebSocket do Back-end!');
    atualizarEstado({ socket: 'conectado' });
});

socket.on('disconnect', () => {
    console.log('❌ Desconectado do servidor WebSocket.');
    atualizarEstado({ socket: 'desconectado' });
});

socket.on('iniciar_preenchimento', (dados) => {
    console.log('🚀 Disparo recebido do Back-end. Abrindo nova aba...');
    atualizarEstado({ robo: 'executando' });

    const urlFormulario = "https://www.oficioeletronico.com.br/Servicos/Matriculas/IndexMatVM2?blnInstituicao=True";

    chrome.tabs.create({ url: urlFormulario, active: true }, (tab) => {
        const tabId = tab.id;

        const escutadorCarga = (updatedTabId, changeInfo) => {
            if (updatedTabId === tabId && changeInfo.status === 'complete') {
                chrome.tabs.onUpdated.removeListener(escutadorCarga);
                console.log(`📡 Aba carregada (ID: ${tabId}). Enviando dados para o preenchimento...`);
                
                setTimeout(() => {
                    chrome.tabs.sendMessage(tabId, { 
                        acao: "DISPARAR_AUTOMACAO", 
                        dados: dados 
                    });
                }, 2000);
            }
        };

        chrome.tabs.onUpdated.addListener(escutadorCarga);
    });
});

chrome.runtime.onMessage.addListener((mensagem, sender, sendResponse) => {
    // Alimenta o popup assim que ele surge em tela
    if (mensagem.acao === "OBTER_ESTADO_ATUAL") {
        sendResponse(estadoGlobal);
        return true;
    }

    // Gerenciador dinâmico de download enviado pelo content.js
    if (mensagem.acao === "FECHAR_A_ABA" && sender.tab) {
        const tabIdDoRemetente = sender.tab.id;
        console.log(`⏳ Fluxo concluído na aba ${tabIdDoRemetente}. Aguardando o download finalizar para fechar...`);
        
        atualizarEstado({ robo: 'download' });

        const monitorarDownload = (delta) => {
            if (delta.state && delta.state.current === 'complete') {
                console.log(`✅ Download ID ${delta.id} finalizado com sucesso!`);
                chrome.downloads.onChanged.removeListener(monitorarDownload);
                
                console.log(`❌ Fechando a aba automatizada (ID: ${tabIdDoRemetente})`);
                chrome.tabs.remove(tabIdDoRemetente);
                
                atualizarEstado({ robo: 'ocioso' });
            }
        };

        chrome.downloads.onChanged.addListener(monitorarDownload);

        // Fallback de Segurança caso dê erro na rede do site e trave o download
        setTimeout(() => {
            chrome.downloads.onChanged.removeListener(monitorarDownload);
            chrome.tabs.get(tabIdDoRemetente, (tab) => {
                if (!chrome.runtime.lastError && tab) {
                    console.log(`⚠️ Tempo limite de download atingido. Fechando aba por segurança.`);
                    chrome.tabs.remove(tabIdDoRemetente);
                }
                atualizarEstado({ robo: 'ocioso' });
            });
        }, 45000);
    }
});