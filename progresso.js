document.addEventListener('DOMContentLoaded', function() {
    
    // --- 1. CONFIGURAÇÃO DO GRÁFICO ---
    const ctx = document.getElementById('meuGraficoPeso').getContext('2d');
    
    // Garantir que sempre existam arrays, mesmo que vazios
    const pesosSalvos = JSON.parse(localStorage.getItem('historicoPesos')) || [];
    const labelsSalvas = JSON.parse(localStorage.getItem('historicoLabels')) || [];

    window.meuGrafico = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labelsSalvas, 
            datasets: [{
                label: 'Peso (kg)',
                data: pesosSalvos, 
                borderColor: '#007bff',
                backgroundColor: 'rgba(0, 123, 255, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { 
                y: { 
                    beginAtZero: false,
                    grid: { color: 'rgba(0,0,0,0.05)' } 
                },
                x: { grid: { display: false } }
            }
        }
    });

    const displayPeso = document.getElementById('ultimo-peso-display');
    if (pesosSalvos.length > 0 && displayPeso) {
        displayPeso.innerText = pesosSalvos[pesosSalvos.length - 1] + " kg";
    }

    const areaMensagens = document.getElementById('chat-messages');
    const chatSalvo = localStorage.getItem('historicoChat');
    
    // Só restaura se houver algo salvo, caso contrário mantém a mensagem padrão do HTML
    if (chatSalvo) {
        areaMensagens.innerHTML = chatSalvo;
        areaMensagens.scrollTop = areaMensagens.scrollHeight;
    }

    const campoInput = document.getElementById('chat-input');
    const botaoEnviar = document.getElementById('btn-enviar');

    // --- 2. SALVAR DADOS ---
    function salvarDadosLocal() {
        localStorage.setItem('historicoPesos', JSON.stringify(window.meuGrafico.data.datasets[0].data));
        localStorage.setItem('historicoLabels', JSON.stringify(window.meuGrafico.data.labels));
        localStorage.setItem('historicoChat', areaMensagens.innerHTML);
    }

    // --- 3. FUNÇÃO DE CHAT ---
    function enviarMensagem() {
        const entrada = campoInput.value.trim();
        if (entrada === "") return;

        // Normalização para busca de palavras-chave
        const textoMinusculo = entrada
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

        // Tenta extrair o peso (aceita "85", "85.5", "85,5" ou "Peso 85")
        const pesoNumerico = parseFloat(entrada.replace(',', '.').replace(/[^0-9.]/g, ''));

        // Mensagem do usuário (Usando classes CSS em vez de style inline)
        const msgUsuario = `
        <div class="msg user">
            ${entrada}
        </div>`;
        areaMensagens.insertAdjacentHTML('beforeend', msgUsuario);

        let respostaBot = "";

        // LÓGICA DE RESPOSTAS
        if (textoMinusculo.includes("cafe da manha")) {
            respostaBot = "🌅 <b>Café da Manhã:</b><br>1 Fruta + 3 colheres de aveia + 1 iogurte natural.";
        } 
        else if (textoMinusculo.includes("almoco")) {
            respostaBot = "🥗 <b>Almoço:</b><br>Salada à vontade + 1 concha de feijão + Grelhado (Frango ou Peixe).";
        }
        else if (textoMinusculo.includes("lanche da tarde")) {
            respostaBot = "🥪 <b>Lanche da tarde:</b><br>Fruta, café sem açúcar ou bisnaguinha com patê.";
        } 
        else if (textoMinusculo.includes("jantar")) {
            respostaBot = "🍽️ <b>Jantar:</b><br>Arroz, feijão, bife grelhado e salada à vontade.";
        }
        else if (textoMinusculo.includes("ceia")) {
            respostaBot = "🌙 <b>Ceia:</b><br>Fruta ou iogurte leve.";
        }
        else if (textoMinusculo.includes("lanche")) {
            respostaBot = "🍞 <b>Lanche:</b><br>Fruta, pão integral ou iogurte.";
        }
        else if (textoMinusculo.includes("peso") && isNaN(pesoNumerico)) {
            respostaBot = "⚖️ <b>Vamos lá!</b> Digite apenas o número do seu peso (ex: 85.5)";
        }
        else if (!isNaN(pesoNumerico) && pesoNumerico > 20 && pesoNumerico < 300) {
            // Se for um número válido de peso
            respostaBot = `<strong>Boa!</strong> Peso <b>${pesoNumerico}kg</b> registrado!`;

            const agora = new Date().toLocaleDateString([], { day: '2-digit', month: '2-digit' });

            window.meuGrafico.data.labels.push(agora);
            window.meuGrafico.data.datasets[0].data.push(pesoNumerico);
            window.meuGrafico.update();

            if (displayPeso) displayPeso.innerText = pesoNumerico + " kg";
        } 
        else {
            respostaBot = "❓ Não entendi. Tente perguntar sobre uma refeição (ex: 'Almoço') ou digite seu peso.";
        }

        // Mensagem do bot
        const msgBot = `
        <div class="msg bot">
            ${respostaBot}
        </div>`;
        
        // Simular um pequeno delay para parecer mais natural
        setTimeout(() => {
            areaMensagens.insertAdjacentHTML('beforeend', msgBot);
            areaMensagens.scrollTop = areaMensagens.scrollHeight;
            salvarDadosLocal();
        }, 300);

        campoInput.value = "";
        campoInput.focus();
        areaMensagens.scrollTop = areaMensagens.scrollHeight;
    }

    // --- 4. EVENTOS ---
    if (botaoEnviar) {
        botaoEnviar.addEventListener('click', enviarMensagem);
    }

    campoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') enviarMensagem();
    });
});