/*
    calculations.js - Funções para calcular valores da ficha
*/
import { $, modFromAttr, formatSigned, trainBonusByLevel } from "./utils.js";

// Calcula a vida máxima
export function updateVida() {
    const classe = $("#classe").value;
    const nivel = Number($("#level").value) || 1;
    const vigorMod = modFromAttr($("#attrCOST").value);

    let vidaBase = 0;
    if (nivel === 1) {
        switch (classe) {
            case 'Lutador':
            case 'Especialista em Combate':
                vidaBase = 12; // d12
                break;
            case 'Especialista em Tecnica':
            case 'Controlador':
            case 'Suporte':
                vidaBase = 10; // d10
                break;
            case 'Restringido':
                vidaBase = 16; // d16
                break;
            default:
                vidaBase = 10;
        }
        $("#vidaMax").value = vidaBase + vigorMod;
        $("#vidaAtual").value = $("#vidaMax").value;
    }
}

// Calcula a energia amaldiçoada
export function updateEnergiaAmaldicoada() {
    const classe = $("#classe").value;
    const nivel = Number($("#level").value) || 1;
    const intMod = modFromAttr($("#attrINT").value);
    const preMod = modFromAttr($("#attrPRE").value);

    let energiaBase = 0;
    const intPreRadioGroup = $(".int-pre-radio-group");
    
    intPreRadioGroup.classList.toggle("hidden", classe !== "Especialista em Tecnica");

    switch (classe) {
        case 'Lutador':
        case 'Especialista em Combate':
            energiaBase = 4 * nivel;
            break;
        case 'Especialista em Tecnica':
            const attrSelecionado = document.querySelector('input[name="energia_attr"]:checked')?.value || 'int';
            const mod = attrSelecionado === 'pre' ? preMod : intMod;
            energiaBase = (6 + mod) * nivel;
            break;
        case 'Controlador':
        case 'Suporte':
            energiaBase = (5 + preMod) * nivel;
            break;
        case 'Restringido':
            energiaBase = 0;
            break;
        default:
            energiaBase = 0;
    }
    $("#eneMax").value = energiaBase;
    $("#eneAtual").value = energiaBase;
}

// Atualiza todos os modificadores e a CA
export function updateMods(attrIds = ["FOR", "DES", "COST", "INT", "PRE"]) {
    attrIds.forEach(id => {
        const val = $(`#attr${id}`).value;
        $(`#mod${id}`).textContent = formatSigned(modFromAttr(val));
    });
    updateCA();
}

// Calcula e atualiza a CA (Classe de Armadura)
export function updateCA() {
    const des = modFromAttr($("#attrDES").value);
    const outros = Number($("#caOutros").value || 0);
    $("#caDes").textContent = formatSigned(des);
    $("#caTotal").textContent = 10 + des + outros;
}

// Atualiza o nível de perícia, metade do nível e bônus de treino
export function updateHalfLevel() {
    const levelInput = $("#level");
    const nivel = Number(levelInput.value || 0);
    $("#nivelPericia").value = nivel;
    $("#halfLevel").value = Math.floor(nivel / 2);
    $("#trainBonus").value = trainBonusByLevel(nivel);
}

// Calcula o valor total de uma perícia
export function getPericiaTotal(nome, atr) {
    const baseMod = modFromAttr($(`#attr${atr}`).value);
    const outros = Number($(`#perOutros-${nome}`).value || 0);
    const treinado = $(`#perTreino-${nome}`).checked;
    const lvl = Number($("#level").value || 1);

    let total = baseMod + outros;
    if (treinado) total += trainBonusByLevel(lvl);

    return total;
}