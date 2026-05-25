// ==UserScript==
// @name         Ofício Eletrônico - Automação e Auto-Fechamento
// @namespace    http://tampermonkey.net/
// @version      8.1
// @description  Abre, preenche, gera o PDF e delega o fechamento inteligente pós-download ao background
// @author       Roberto
// @match        https://www.oficioeletronico.com.br/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function trigger(el) {
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.dispatchEvent(new Event('blur', { bubbles: true }));
    }

    async function wait(ms = 1000) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async function selecionar(select, valor) {
        select.focus();
        select.value = valor;
        trigger(select);
        await sleep(2000);
    }

    async function selecionarMotivo() {
        console.log('🔎 Selecionando motivo...');
        const selects = [...document.querySelectorAll('select')];
        for (const select of selects) {
            for (const option of select.options) {
                const texto = option.text.trim();
                if (
                    texto.includes('investigações criminais') &&
                    texto.includes('Lei 13.465/2017')
                ) {
                    select.value = option.value;
                    trigger(select);
                    console.log('✅ Motivo selecionado');
                    await sleep(2000);
                    return;
                }
            }
        }
        throw new Error('Motivo não encontrado');
    }

    async function gerarPDF() {
        console.log('⏳ Aguardando modal carregar...');
        await sleep(6000);

        console.log('🔎 Procurando botão Gerar PDF...');
        const inicio = Date.now();

        while (Date.now() - inicio < 60000) {
            const botoes = [...document.querySelectorAll('.modal-body button.white')];
            let botaoPDF = null;

            for (const btn of botoes) {
                const onclick = btn.getAttribute('onclick') || '';
                const textoLimpo = btn.innerText.replace(/\s+/g, ' ').trim();

                if (
                    onclick.includes('GerarPDFVM') || 
                    textoLimpo.includes('Gerar arquivo PDF')
                ) {
                    botaoPDF = btn;
                    break;
                }
            }

            if (botaoPDF) {
                console.log('✅ Botão PDF encontrado!');
                botaoPDF.scrollIntoView({ behavior: 'smooth', block: 'center' });
                await sleep(2000);

                botaoPDF.focus();
                botaoPDF.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
                botaoPDF.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
                botaoPDF.dispatchEvent(new MouseEvent('click', { bubbles: true }));
                botaoPDF.click();

                console.log('📄 Clique no botão Gerar PDF realizado com sucesso');
                await sleep(1000); 
                return;
            }
            await sleep(1000);
        }
        throw new Error('Botão Gerar arquivo PDF não encontrado');
    }

    async function preencherFormulario(dados) {
        console.log('📝 Processando dados recebidos:', dados);

        const estado = document.querySelector('select[name="Estado"]');
        if (!estado) throw new Error('Campo Estado não encontrado');
        await selecionar(estado, dados.estado);

        const cidade = document.querySelector('select[name="Cidade"]');
        if (!cidade) throw new Error('Campo Cidade não encontrado');
        await selecionar(cidade, dados.cidade);

        const cartorio = document.querySelector('select[name="Cartorio"]');
        if (!cartorio) throw new Error('Campo Cartório não encontrado');
        await selecionar(cartorio, dados.cartorio);

        const matricula =
            document.querySelector('#Matricula') ||
            document.querySelector('input[name="Matricula"]') ||
            document.querySelector('input[type="text"]');

        if (!matricula) throw new Error('Campo matrícula não encontrado');

        matricula.focus();
        matricula.value = '';
        await wait(300);
        matricula.value = dados.matricula;
        trigger(matricula);

        await sleep(2000);
        await selecionarMotivo();

        const btnProsseguir = document.querySelector('#btnProsseguir');
        if (!btnProsseguir) throw new Error('Botão Prosseguir não encontrado');

        btnProsseguir.click();
        await sleep(5000);

        await gerarPDF();

        console.log('🎉 Fluxo concluído. Notificando background...');
        chrome.runtime.sendMessage({ acao: "FECHAR_A_ABA" });
    }

    chrome.runtime.onMessage.addListener((mensagem, sender, sendResponse) => {
        if (mensagem.acao === "DISPARAR_AUTOMACAO") {
            preencherFormulario(mensagem.dados).catch(erro => {
                console.error(erro);
                alert('Erro crítico:\n\n' + erro.message);
            });
        }
    });
})();