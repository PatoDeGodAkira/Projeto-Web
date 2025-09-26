/*
    handlers.js - Funções que lidam com os eventos e a interação do usuário
*/
import { $, $$, rollDie, parseDice, showRollToast, triggerKokusenIfNeeded, toast } from "./utils.js";
import { updateVida, updateEnergiaAmaldicoada, updateMods, updateHalfLevel } from "./calculations.js";
import { renderAttacks, renderPericias, periciasBase, refreshPericias } from "./render.js";
import { saveFicha, loadFicha } from "./api.js";

const dadosVidaPorClasse = {
    'Lutador': 'd10',
    'Especialista em Combate': 'd10',
    'Especialista em Tecnica': 'd8',
    'Controlador': 'd8',
    'Suporte': 'd8',
    'Restringido': 'd12',
    'Nenhum': 'd6'
};

export function setupEventListeners(attacks) {
    // Setup para Origem
    $("#origem").addEventListener('change', () => {
        const origem = $("#origem").value;
        $("#origemOutroWrap").classList.toggle("hidden", origem !== "Outro…");
        $("#herdadoWrap").classList.toggle("hidden", origem !== "Herdado");
        if (origem !== "Herdado" && $("#herdadoOutroWrap")) {
            $("#herdadoOutroWrap").classList.add("hidden");
        }
    });

    $("#origemHerdado").addEventListener("change", () => {
        $("#herdadoOutroWrap").classList.toggle("hidden", $("#origemHerdado").value !== "Outro…");
    });
    
    // Setup para Classe e Multiclasse
    $("#classe").addEventListener('change', () => {
        const classe = $("#classe").value;
        const multiclasseSelect = $("#multiclasse");
        multiclasseSelect.value = '';
        multiclasseSelect.disabled = (classe === 'Restringido' || classe === '');
        multiclasseSelect.querySelectorAll('option').forEach(option => {
            option.disabled = (option.value === classe && classe !== '');
        });
        updateVida();
        updateEnergiaAmaldicoada();
    });

    // Setup para atualização de stats
    $$(".attr-wheel input").forEach(input => input.addEventListener("input", updateMods));
    $("#level").addEventListener("input", () => {
        updateVida();
        updateEnergiaAmaldicoada();
        updateHalfLevel();
        refreshPericias();
    });
    $("#caOutros").addEventListener("input", updateMods);
    $$('input[name="energia_attr"]').forEach(radio => radio.addEventListener("change", updateEnergiaAmaldicoada));

    // Setup para rolagem de Vida
    $("#roll-hp-btn").addEventListener("click", () => {
        const classe = $("#classe").value;
        const nivelAtual = Number($("#level").value) || 1;
        const vigorMod = modFromAttr($("#attrCOST").value);
        const dadoVida = dadosVidaPorClasse[classe];
        if (nivelAtual === 1) return toast("A rolagem de vida é para níveis acima do 1.");
        if (!dadoVida) return toast("Selecione uma classe válida para rolar vida.");
        const rolagem = rollDie(Number(dadoVida.substring(1)));
        const vidaGanho = rolagem + vigorMod;
        const vidaAntiga = Number($("#vidaMax").value) || 0;
        const vidaNova = vidaAntiga + Math.max(1, vidaGanho);
        $("#vidaMax").value = vidaNova;
        $("#vidaAtual").value = vidaNova;
        toast(`Vida ganha: ${rolagem} + ${vigorMod} = <b>${Math.max(1, vidaGanho)}</b>`);
    });
    
    // Setup para abas
    $$(".side-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            $$(".side-tab").forEach(t => t.classList.remove("active"));
            $$(".side-pane").forEach(p => p.classList.remove("active"));
            tab.classList.add("active");
            $(`#pane-${tab.dataset.pane}`).classList.add("active");
        });
    });

    // Setup para Ataques
    $("#btnNovoAtk").addEventListener("click", () => {
        const nome = prompt("Nome do ataque:");
        if (!nome) return;
        const dice = prompt("Dado (xDy):", "1d20");
        if (!parseDice(dice)) return toast("Dado inválido.");
        const mode = confirm("OK = pegar o melhor • Cancelar = somar") ? "best" : "sum";
        attacks.push({ nome, dice, mode, img: null });
        renderAttacks(attacks, $("#attacksList"));
    });

    // Delegação de eventos para botões de ataque (melhor para elementos dinâmicos)
    $("#attacksList").addEventListener("click", (e) => {
        if (e.target.closest(".roll-attack")) {
            const index = e.target.closest(".roll-attack").dataset.index;
            const attack = attacks[index];
            const p = parseDice(attack.dice);
            if (!p) return toast("Dado inválido no ataque.");
            const results = rollXdY(p.count, p.sides);
            triggerKokusenIfNeeded(results, attack.mode);
            showRollToast(results, attack.mode, 0, `Ataque: ${attack.nome}`);
        } else if (e.target.closest(".delete-attack")) {
            const index = e.target.closest(".delete-attack").dataset.index;
            if (confirm("Tem certeza que deseja remover este ataque?")) {
                attacks.splice(index, 1);
                renderAttacks(attacks, $("#attacksList"));
            }
        }
    });

    // Setup para rolagem de dados geral
    $("#btnRoll").addEventListener("click", () => {
        const mode = document.querySelector('input[name="rollMode"]:checked')?.value || "best";
        const parsed = parseDice($("#diceExpr").value);
        if (!parsed) return toast("<b>Formato inválido.</b> Use xDy, ex: 2d6.");
        const results = rollXdY(parsed.count, parsed.sides);
        triggerKokusenIfNeeded(results, mode);
        showRollToast(results, mode, 0, `Rolagem ${parsed.count}d${parsed.sides}`);
    });

    // Setup para Perícias (delegação de eventos)
    const periciasTable = $("#tblPericias");
    if (periciasTable) {
        periciasTable.addEventListener("input", (e) => {
            if (e.target.classList.contains("pericia-checkbox") || e.target.classList.contains("pericia-input")) {
                refreshPericias();
            }
        });
        periciasTable.addEventListener("click", (e) => {
            if (e.target.closest(".roll-pericia")) {
                const btn = e.target.closest(".roll-pericia");
                const nome = btn.dataset.nome;
                const atr = btn.dataset.atr;
                const mod = getPericiaTotal(nome, atr);
                const results = rollXdY(1, 20);
                showRollToast(results, "best", mod, `Teste de ${nome}`);
            }
        });
    }

    // Setup para salvar a ficha
    $("#btnSalvar").addEventListener("click", () => saveFicha(attacks));
}

// Preenche a ficha com os dados do objeto
export function fillFichaData(ficha, attacks) {
    $("#fichaId").value = ficha.id;
    $("#nomePersonagem").value = ficha.nome_personagem;
    $("#nomeJogador").value = ficha.nome_jogador;
    $("#origem").value = ficha.origem;
    $("#classe").value = ficha.classe;
    $("#multiclasse").value = ficha.multiclasse;
    $("#level").value = ficha.nivel;
    
    const atributos = JSON.parse(ficha.atributos);
    $("#attrFOR").value = atributos.forca;
    $("#attrDES").value = atributos.destreza;
    $("#attrCOST").value = atributos.constituicao;
    $("#attrINT").value = atributos.inteligencia;
    $("#attrPRE").value = atributos.presenca;
    
    const vida = JSON.parse(ficha.vida);
    $("#vidaMax").value = vida.max;
    $("#vidaAtual").value = vida.atual;
    
    const sanidade = JSON.parse(ficha.sanidade);
    $("#sanidadeMax").value = sanidade.max;
    $("#sanidadeAtual").value = sanidade.atual;
    
    const energia = JSON.parse(ficha.energia);
    $("#eneMax").value = energia.max;
    $("#eneAtual").value = energia.atual;
    
    // ... (lógica para carregar outros campos)
    // Se os dados de ataques e perícias vêm da API, preencha as arrays aqui
    attacks.length = 0;
    if (ficha.ataques) attacks.push(...JSON.parse(ficha.ataques));

    const pericias = JSON.parse(ficha.pericias);
    pericias.forEach(p => {
        $(`#perTreino-${p.nome}`).checked = p.treinado;
        $(`#perOutros-${p.nome}`).value = p.outros;
    });
}