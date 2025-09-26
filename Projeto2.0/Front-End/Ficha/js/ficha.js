/*
    ficha.js - Ponto de entrada da aplicação
*/
import { $, $$ } from "./utils.js";
import { updateMods, updateHalfLevel, updateVida, updateEnergiaAmaldicoada } from "./calculations.js";
import { renderPericias, renderAttacks } from "./render.js";
import { setupEventListeners, fillFichaData } from "./handlers.js";
import { loadFicha } from "./api.js";

document.addEventListener('DOMContentLoaded', async () => {
    const attacks = [];
    setupEventListeners(attacks);

    // Lógica para carregar a ficha pela URL
    const params = new URLSearchParams(window.location.search);
    const fichaId = params.get('id');

    if (fichaId) {
        const ficha = await loadFicha(fichaId);
        if (ficha) {
            fillFichaData(ficha, attacks);
            // Atualiza todos os cálculos e renderiza após carregar os dados
            updateMods();
            updateHalfLevel();
            updateVida();
            updateEnergiaAmaldicoada();
            renderPericias($("#tblPericias"));
            renderAttacks(attacks, $("#attacksList"));
        }
    } else {
        // Inicialização padrão para uma nova ficha
        updateMods();
        updateHalfLevel();
        updateVida();
        updateEnergiaAmaldicoada();
        renderPericias($("#tblPericias"));
        renderAttacks(attacks, $("#attacksList"));
    }
});