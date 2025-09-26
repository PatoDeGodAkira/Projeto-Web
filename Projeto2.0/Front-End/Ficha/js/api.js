/*
    api.js - Funções de interação com o backend
*/
import { $, toast } from "./utils.js";
import { getPericiaTotal, periciasBase } from "./render.js";

const API_URL = 'http://localhost:3000/api/fichas';

export async function saveFicha(attacks) {
    const fichaData = {
        id: $("#fichaId").value || null,
        nome_personagem: $("#nomePersonagem").value,
        nome_jogador: $("#nomeJogador").value,
        origem: $("#origem").value,
        classe: $("#classe").value,
        multiclasse: $("#multiclasse").value,
        nivel: $("#level").value,
        atributos: {
            forca: $("#attrFOR").value,
            destreza: $("#attrDES").value,
            constituicao: $("#attrCOST").value,
            inteligencia: $("#attrINT").value,
            presenca: $("#attrPRE").value
        },
        vida: { max: $("#vidaMax").value, atual: $("#vidaAtual").value },
        sanidade: { max: $("#sanidadeMax").value, atual: $("#sanidadeAtual").value },
        energia: { max: $("#eneMax").value, atual: $("#eneAtual").value },
        pericias: periciasBase.map(([nome, atr]) => ({
            nome,
            total: getPericiaTotal(nome, atr),
            treinado: $(`#perTreino-${nome}`).checked,
            outros: Number($(`#perOutros-${nome}`).value)
        })),
        ataques: attacks,
        notas: $("#descricaoTxt").value,
        imagem_url: $(".portrait-image").src
    };

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(fichaData)
        });
        const data = await response.json();
        if (data.id) {
            $("#fichaId").value = data.id;
            toast("Ficha salva com sucesso!");
            console.log("Ficha salva/atualizada com ID:", data.id);
        }
        return data;
    } catch (error) {
        console.error('Erro ao salvar ficha:', error);
        toast("Erro ao salvar a ficha.");
        return null;
    }
}

export async function loadFicha(fichaId) {
    try {
        const response = await fetch(`${API_URL}/${fichaId}`);
        const ficha = await response.json();
        return ficha;
    } catch (error) {
        console.error("Erro ao carregar a ficha:", error);
        toast("Erro ao carregar a ficha.");
        return null;
    }
}