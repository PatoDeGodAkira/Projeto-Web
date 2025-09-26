/*
    render.js - Funções para renderizar partes da ficha
*/
import { $, showRollToast, rollXdY, parseDice, formatSigned, getPericiaTotal, toast } from "./utils.js";

// A lista de perícias base (imutável)
export const periciasBase = [
    ["Acrobacia", "DES"], ["Adestramento", "PRE"], ["Artes", "PRE"], ["Atletismo", "FOR"], ["Atualidades", "INT"],
    ["Ciências", "INT"], ["Crime", "DES"], ["Diplomacia", "PRE"], ["Enganação", "PRE"], ["Fortitude", "COST"],
    ["Furtividade", "DES"], ["Iniciativa", "DES"], ["Intimidação", "PRE"], ["Intuição", "PRE"], ["Investigação", "INT"],
    ["Luta", "FOR"], ["Medicina", "INT"], ["Ocultismo", "INT"], ["Percepção", "PRE"], ["Pilotagem", "DES"],
    ["Pontaria", "DES"], ["Profissão", "INT"], ["Reflexos", "DES"], ["Religião", "PRE"], ["Sobrevivência", "INT"],
    ["Tática", "INT"], ["Tecnologia", "INT"], ["Vontade", "PRE"]
];

// Mostra o overlay do Kokusen
export function triggerKokusenIfNeeded(results, mode) {
    if (mode !== "best") return;
    const best = Math.max(...results);
    if (best === 20) {
        const ov = $("#kokusenOverlay");
        if (ov) {
            ov.classList.remove("hidden");
            setTimeout(() => ov.classList.add("hidden"), 7000);
        }
    }
}

// Renderiza a lista de ataques
export function renderAttacks(attacks, attacksList) {
    if (!attacksList) return;
    attacksList.innerHTML = "";
    if (!attacks.length) {
        attacksList.innerHTML = `<div class="placeholder">Você ainda não possui ataques</div>`;
        return;
    }
    attacks.forEach((a, idx) => {
        const card = document.createElement("div");
        card.className = "attack-card";
        // ... (criação dos elementos da carta de ataque, a lógica é a mesma)
        card.innerHTML = `
            <img src="${a.img || `https://picsum.photos/seed/atk${idx}/96/96`}" alt="Ataque">
            <div class="attack-meta">
                <b>${a.nome}</b>
                <small>${a.dice} • ${a.mode === "best" ? "melhor" : "somar"}</small>
            </div>
            <div class="attack-actions">
                <button class="btn small roll-attack" data-index="${idx}"><i class='bx bx-dice-5'></i> Rolar</button>
                <button class="btn small ghost delete-attack" data-index="${idx}"><i class='bx bx-trash'></i></button>
            </div>
        `;
        attacksList.appendChild(card);
    });
}

// Cria uma linha da tabela de perícias
function buildPericiaRow(nome, atr, refreshPericiasFn) {
    const tr = document.createElement("tr");
    // ... (criação dos elementos da linha da tabela)
    tr.innerHTML = `
        <td>${nome}</td>
        <td>${atr}</td>
        <td><span id="perTotal-${nome}"></span></td>
        <td><input type="checkbox" id="perTreino-${nome}" class="pericia-checkbox"></td>
        <td><input type="number" id="perOutros-${nome}" value="0" style="width:50px" class="pericia-input"></td>
        <td><button class="btn small roll-pericia" data-nome="${nome}" data-atr="${atr}"><i class='bx bx-dice-5'></i></button></td>
    `;
    return tr;
}

// Atualiza todos os valores de perícias
export function refreshPericias() {
    periciasBase.forEach(([nome, atr]) => {
        const spanTotal = $(`#perTotal-${nome}`);
        if (spanTotal) spanTotal.textContent = formatSigned(getPericiaTotal(nome, atr));
    });
}

// Cria a tabela de perícias do zero
export function renderPericias(perTBody) {
    if (!perTBody) return;
    perTBody.innerHTML = "";
    periciasBase.forEach(([nome, atr]) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${nome}</td>
            <td>${atr}</td>
            <td><span id="perTotal-${nome}"></span></td>
            <td><input type="checkbox" id="perTreino-${nome}" class="pericia-checkbox"></td>
            <td><input type="number" id="perOutros-${nome}" value="0" style="width:50px" class="pericia-input"></td>
            <td><button class="btn small roll-pericia" data-nome="${nome}" data-atr="${atr}"><i class='bx bx-dice-5'></i></button></td>
        `;
        perTBody.appendChild(tr);
    });
    refreshPericias();
}