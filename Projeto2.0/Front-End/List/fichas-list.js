// Seletores do DOM
const fichasGrid = document.getElementById("fichas-grid");
const countSpan = document.getElementById("count"); // Pra contar quantas fichas tem
const searchInput = document.getElementById("q"); // Pra fazer o filtro de busca
const novoAgenteBtn = document.getElementById("novoAgente"); // Botão de "Nova Ficha"

// URL da API
const API_URL = 'http://localhost:3000/api/fichas'; // Conectando com o backend, tem que rodar a API localmente

/**
 * Carrega a lista de fichas do backend.
 */
async function loadFichas() {
    try {
        const response = await fetch(API_URL); // Fazendo a requisição pra pegar as fichas
        if (!response.ok) {
            throw new Error('Erro ao carregar fichas');
        }
        const fichas = await response.json();
        
        // Renderiza as fichas e configura o filtro
        renderFichas(fichas); // Chama a função pra desenhar as fichas na tela
        searchInput.addEventListener("input", () => {
            const searchTerm = searchInput.value.toLowerCase();
            const filteredFichas = fichas.filter(f =>
                (f.nome_personagem || "").toLowerCase().includes(searchTerm) ||
                (f.nome_jogador || "").toLowerCase().includes(searchTerm)
            );
            renderFichas(filteredFichas); // Renderiza só as fichas filtradas
        });

    } catch (error) {
        console.error("Erro ao carregar a lista de fichas:", error);
        fichasGrid.innerHTML = `<div class="placeholder">Erro ao carregar fichas. Por favor, tente novamente mais tarde.</div>`;
        countSpan.textContent = '0'; // Se der erro, mostra 0 e uma mensagem
    }
}

/**
 * Renderiza a lista de fichas na grade.
 * @param {Array} fichas - O array de fichas a ser renderizado.
 */
function renderFichas(fichas) {
    countSpan.textContent = fichas.length; // Atualiza o contador
    fichasGrid.innerHTML = fichas.map(f => {
        const nomeClasse = f.classe && f.multiclasse ? `${f.classe} - ${f.multiclasse}` : f.classe || 'Sem Classe';
        const dataSalvo = f.ultima_salvacao ? new Date(f.ultima_salvacao).toLocaleDateString('pt-BR') : 'Não salvo';
        const imageUrl = f.imagem_url || '../assets/sample-avatars.png'; // Se não tiver imagem, usa uma padrão

        return `
            <article class="ficha-card">
                <img src="${imageUrl}" alt="Imagem do Personagem">
                <div class="info">
                    <h3>${f.nome_personagem || 'Novo Fenticeiro'}</h3>
                    <div class="meta">${nomeClasse}</div>
                    <div class="meta">Jogador: ${f.nome_jogador || 'Anônimo'}</div>
                    <div class="meta">Salvo em ${dataSalvo}</div>
                </div>
                <div class="actions">
                    <button class="btn primary acessar-ficha-btn" data-id="${f.id}">Acessar Ficha</button>
                    <button class="btn ghost delete-ficha-btn" data-id="${f.id}">Excluir</button>
                </div>
            </article>
        `;
    }).join('');

    // Adiciona os event listeners após o HTML ser renderizado
    document.querySelectorAll('.acessar-ficha-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const fichaId = e.target.dataset.id;
            window.location.href = `http://localhost:3000/ficha?id=${fichaId}`; // Redireciona pra página da ficha
        });
    });

    document.querySelectorAll('.delete-ficha-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const fichaId = e.target.dataset.id;
            deleteFicha(fichaId); // Chama a função de exclusão
        });
    });
}

/**
 * Cria uma nova ficha e redireciona para a página de edição.
 */
novoAgenteBtn.addEventListener('click', async () => {
    try {
        // Payload padrão pra criar uma ficha nova, com valores iniciais
        const payload = {
            nome_personagem: "Novo Feiticeiro",
            nome_jogador: "Jogador",
            origem: "Inato",
            classe: "Lutador",
            multiclasse: "",
            level: 1,
            attrFOR: 10, attrDES: 10, attrCOST: 10, attrINT: 10, attrPRE: 10,
            vida_atual: 13, vida_max: 13,
            sanidade_atual: 100, sanidade_max: 100,
            energia_atual: 0, energia_max: 0,
            ca_outros: 0,
            move_m: 9,
            protecao: "",
            resistencias: "",
            proficiencias: "",
            descricao: ""
        };

        const response = await fetch(API_URL, {
            method: "POST", // Método POST pra criar algo novo
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error('Falha ao criar nova ficha');
        }

        const { id } = await response.json();
        window.location.href = `http://localhost:3000/ficha?id=${id}`; // Redireciona pra edição da nova ficha
    } catch (error) {
        console.error("Erro ao criar nova ficha:", error);
        alert("Erro ao criar nova ficha. Por favor, tente novamente.");
    }
});

/**
 * Exclui uma ficha específica.
 * @param {string} id - O ID da ficha a ser excluída.
 */
async function deleteFicha(id) {
    if (confirm("Tem certeza que deseja excluir esta ficha?")) { // Pergunta antes de excluir
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE" // Método DELETE pra apagar
            });
            if (!response.ok) {
                throw new Error('Falha ao excluir a ficha');
            }
            // Recarrega a lista de fichas após a exclusão
            loadFichas(); // Recarrega tudo pra atualizar a lista na tela
        } catch (error) {
            console.error("Erro ao excluir ficha:", error);
            alert("Erro ao excluir ficha. Por favor, tente novamente.");
        }
    }
}

// Inicia o carregamento das fichas ao carregar a página
document.addEventListener('DOMContentLoaded', loadFichas); // Quando a página carregar, já chama a função