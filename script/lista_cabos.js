/**
 * lista_cabos.js  --  QElectroTech
 *
 * Lista TODOS os condutores do projeto com bitola, cor, comprimento (distancia)
 * e funcao; agrupa e SOMA os comprimentos por (secao, cor); e aponta o que esta
 * faltando (QC), para voce garantir cor/bitola/distancia de todos antes de fechar.
 *
 * Como usar:
 *   - GUI: rode "Executer un script JavaScript" (nao precisa selecionar nada).
 *   - CLI: qelectrotech --run "lista_cabos.js" "projeto.qet"  (QET_ENABLE_SCRIPTING=1)
 *
 * Onde ele le o comprimento: procura um numero em CFG.campos_distancia, na ordem
 * (padrao: cable -> tension_protocol -> formula). Ajuste conforme seu padrao.
 *
 * Observacao: o QET tem export nativo de cabos (com COR e SECAO por fio, sem
 * comprimento). Defina CFG.exportar com um caminho .csv para gerar esse arquivo
 * tambem. Este script complementa com o COMPRIMENTO e os TOTAIS.
 */

var CFG = {
    // Onde ler o comprimento. "cable" e o campo onde o dimensionar_cabo.js grava.
    // Se voce guarda a distancia em outro campo, adicione aqui (ex.: "tension_protocol"),
    // mas cuidado: so valores que sejam um numero puro (com "m" opcional) sao aceitos.
    campos_distancia: ["cable"],
    exportar:         "",     // ex: "\\\\srv\\...\\relatorios\\cabos.csv" (nativo, opcional)
    salvar:           false
};

function num(s) {
    if (s === null || s === undefined) return 0;
    var m = String(s).replace(",", ".").match(/-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : 0;
}

function parseTermos(f, uuid) {
    var linhas = qet.elementTerminals(f, uuid);
    var res = [];
    for (var i = 0; i < linhas.length; i++) {
        var m = /^(\d+):\s*(.*?)\s*\((\d+)\s+conductor/.exec(linhas[i]);
        if (!m) continue;
        if (parseInt(m[3], 10) !== 1) continue;
        res.push({ idx: parseInt(m[1], 10), nome: m[2] });
    }
    return res;
}

function distanciaDe(f, uuid, idx) {
    // so aceita valor que seja essencialmente um numero (com unidade opcional),
    // para nao confundir com textos tipo "BT DOWN MIX 37" ou "BOMBA_EXTERNA_05"
    for (var i = 0; i < CFG.campos_distancia.length; i++) {
        var v = qet.conductorProperty(f, uuid, idx, CFG.campos_distancia[i]);
        if (v === null || v === undefined) continue;
        var t = String(v).trim().replace(",", ".");
        if (/^\d+(\.\d+)?\s*(m|mts?|metros?)?$/i.test(t)) {
            var m = /(\d+(\.\d+)?)/.exec(t);
            if (m) return Number(m[1]);
        }
    }
    return 0;
}

function principal() {
    var folioDe = {};
    for (var f = 0; f < qet.folioCount(); f++) {
        var uu = qet.elementUuids(f);
        for (var e = 0; e < uu.length; e++) folioDe[uu[e]] = f;
    }

    var rows = qet.query("SELECT conductor_uuid, diagram_position, from_element_uuid, from_element_label, " +
                         "to_element_uuid, to_element_label, wire_number FROM wiring_list_view");

    var linhas = [], tot = {}, totalM = 0, semSecao = 0, semCor = 0, semDist = 0;
    for (var r = 0; r < rows.length; r++) {
        var row = rows[r];
        var side = row.from_element_label ? row.from_element_uuid : row.to_element_uuid;
        var lab  = row.from_element_label ? row.from_element_label : row.to_element_label;
        var folio = folioDe[side];
        var idx = -1, termNome = "", sec = "", cor = "", dist = 0;
        if (folio !== undefined) {
            var termos = parseTermos(folio, side);
            for (var t = 0; t < termos.length; t++) {
                if (qet.conductorProperty(folio, side, termos[t].idx, "num") === row.wire_number) {
                    idx = termos[t].idx; termNome = termos[t].nome; break;
                }
            }
            if (idx < 0 && termos.length > 0) { idx = termos[0].idx; termNome = termos[0].nome; }
            if (idx >= 0) {
                sec  = qet.conductorProperty(folio, side, idx, "conductor_section");
                cor  = qet.conductorProperty(folio, side, idx, "conductor_color");
                dist = distanciaDe(folio, side, idx);
            }
        }
        if (!lab) lab = "(" + String(side).substr(1, 8) + ")";
        var key = (sec ? sec : "sem-secao") + " | " + (cor ? cor : "sem-cor");
        if (!tot[key]) tot[key] = { qtd: 0, m: 0 };
        tot[key].qtd++; tot[key].m += dist; totalM += dist;
        if (!sec) semSecao++;
        if (!cor) semCor++;
        if (!dist) semDist++;
        linhas.push(row.diagram_position + " | " + lab + " [" + (termNome || "-") + "] | fio " +
                    (row.wire_number || "-") + " | sec " + (sec || "?") + " | cor " + (cor || "?") +
                    " | " + dist + " m");
    }

    if (CFG.exportar) { var ok = qet.exportCables(CFG.exportar); qet.log("exportCables(" + CFG.exportar + ")=" + ok); }
    if (CFG.salvar) qet.save(qet.filePath());

    for (var j = 0; j < linhas.length; j++) qet.log(linhas[j]);
    qet.log("==== TOTAIS por (secao | cor) ====");
    for (var k in tot) qet.log("  " + k + " -> " + tot[k].qtd + " cond. | " + tot[k].m.toFixed(1) + " m");
    qet.log("RESUMO cabos: condutores=" + rows.length + " | comprimento total=" + totalM.toFixed(1) +
            " m | sem secao=" + semSecao + " | sem cor=" + semCor + " | sem distancia=" + semDist);

    var resumo = "Lista de cabos:\n" +
        "condutores: " + rows.length + "\n" +
        "comprimento total: " + totalM.toFixed(1) + " m\n\n" +
        "SEM secao: " + semSecao + " | SEM cor: " + semCor + " | SEM distancia: " + semDist + "\n\n" +
        "Totais por secao/cor:\n";
    for (var k2 in tot) resumo += "  " + k2 + ": " + tot[k2].qtd + " cond / " + tot[k2].m.toFixed(1) + " m\n";
    resumo += "\nVeja o log para a lista completa.";
    qet.showMessage(resumo);
}

principal();
