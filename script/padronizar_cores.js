/**
 * padronizar_cores.js  --  QElectroTech
 *
 * Garante a COR dos condutores (fases, neutro, terra) para que os relatorios
 * possam ser agrupados por cor alem da bitola.
 *
 * Como usar:
 *   - GUI: rode "Executer un script JavaScript".
 *   - CLI: qelectrotech --run "padronizar_cores.js" "projeto.qet"  (QET_ENABLE_SCRIPTING=1)
 *
 * Seguranca:
 *   - Por padrao SO PREENCHE condutor SEM cor (nao sobrescreve o que voce ja definiu).
 *   - CFG.aplicar=false faz uma SIMULACAO (mostra o que faria, sem editar).
 *   - Ctrl+Z desfaz.
 *
 * Como ele identifica (nesta ordem):
 *   1) numero do fio / nome do borne / funcao / cor atual:
 *        L1/R/U, L2/S/V, L3/T/W        -> fase (NBR 5410: Preto/Vermelho/Branco)
 *        N / neutro / azul             -> Azul
 *        PE / terra / verde-amarelo    -> Verde-amarelo
 *   2) Heuristica para cargas (CFG.heuristica_carga): em elementos tipo
 *        motor/bomba/valvula/boia/sensor/carga, codigos 51/52/53 etc. nao sao
 *        reconhecidos; entao:
 *          - 3+ fios sem terra  -> fases (NBR 5410: Preto/Vermelho/Branco)
 *          - 2 fios sem terra   -> [ fase, neutro ]
 *          - 1 fio              -> fase
 *        (o PE e sempre Verde-amarelo)
 *
 * ATENCAO: setConductorProperty aplica ao POTENCIAL inteiro (mesmo no
 * trecho eletrico ligado) — o que e eletricamente correto.
 */

var CFG = {
    aplicar:        true,   // false = simulacao
    sobrescrever:   false,  // false = so pinta cor vazia
    heuristica_carga: true, // colorir cargas (motor/valvula) por ordem
    padrao_carga:   "MOTOR|BOMBA|VALV|BOIA|SENS|CARGA|AQUEC|RESIST|ELETROVALV|SOLENOID",
    cor_terra:      "Verde-amarelo",
    cor_neutro:     "Azul",
    cores_fase:     ["Preto", "Vermelho", "Branco", "Cinza"], // fases (NBR 5410)
    cor_por_funcao: {      // opcional: funcao/tensao do condutor -> cor (ex: {"24V":"Vermelho"})
    },
    salvar:         false,
    alvoTag:        ""      // so para teste: limita a um elemento
};

function parseTermos(f, uuid) {
    var linhas = qet.elementTerminals(f, uuid);
    var res = [];
    for (var i = 0; i < linhas.length; i++) {
        var m = /^(\d+):\s*(.*?)\s*\((\d+)\s+conductor/.exec(linhas[i]);
        if (!m) continue;
        if (parseInt(m[3], 10) !== 1) continue;   // so terminal de fio unico
        res.push({ idx: parseInt(m[1], 10), nome: m[2] });
    }
    return res;
}

function pad(s) { return " " + String(s).toLowerCase().trim() + " "; }

function classifica(s) {
    s = pad(s);
    if (/[^a-z](pe|terra|earth|ground)[^a-z]/.test(s) || /verde|amarel|green|yellow/.test(s)) return "terra";
    if (/[^a-z](n|neutro|neutral|mp)[^a-z]/.test(s) || /azul|blue/.test(s)) return "neutro";
    if (/[^a-z](l1|l2|l3|r1|s1|t1|u1|v1|w1|r|s|t|u|v|w|fase|phase)[^a-z]/.test(s) ||
        /preto|black|marrom|brown|cinza|grey|gray|vermelh|red/.test(s)) return "fase";
    return "?";
}

function faseIdx(s) {
    s = String(s).toLowerCase().trim();
    if (/^(l1|r1|r|u1|u)$/.test(s)) return 0;
    if (/^(l2|s1|s|v1|v)$/.test(s)) return 1;
    if (/^(l3|t1|t|w1|w)$/.test(s)) return 2;
    return -1;
}

function principal() {
    var stats = { total: 0, aplicados: 0, simulados: 0, pulados: 0, ignorados: 0 };
    var linhas = [];
    for (var f = 0; f < qet.folioCount(); f++) {
        var uuids = qet.elementUuids(f);
        for (var e = 0; e < uuids.length; e++) {
            var uuid = uuids[e];
            var label = qet.elementLabel(f, uuid);
            if (CFG.alvoTag && label !== CFG.alvoTag) continue;
            var termos = parseTermos(f, uuid);
            if (termos.length === 0) continue;

            // 1a passada: ler dados e classificar o que for possivel
            var itens = [];
            for (var t = 0; t < termos.length; t++) {
                var term = termos[t];
                var num  = qet.conductorProperty(f, uuid, term.idx, "num");
                var cor  = qet.conductorProperty(f, uuid, term.idx, "conductor_color");
                var func = qet.conductorProperty(f, uuid, term.idx, "function");
                var alvo = null;
                for (var k in CFG.cor_por_funcao) {
                    if (func && String(func).indexOf(k) >= 0) { alvo = CFG.cor_por_funcao[k]; break; }
                }
                var papel = classifica(num + "|" + term.nome + "|" + cor + "|" + func);
                itens.push({ idx: term.idx, nome: term.nome, num: num, cor: cor, papel: papel, alvo: alvo });
            }

            // 2a passada: heuristica de carga para os desconhecidos
            var isCarga = new RegExp(CFG.padrao_carga, "i").test(label) ||
                          new RegExp(CFG.padrao_carga, "i").test(qet.elementInfo ? (qet.elementInfo(f, uuid, "designation") || "") : "");
            var desc = [];
            for (var a = 0; a < itens.length; a++) if (!itens[a].alvo && itens[a].papel === "?") desc.push(a);

            if (CFG.heuristica_carga && isCarga && desc.length > 0) {
                if (desc.length >= 3) {
                    for (var d = 0; d < desc.length; d++) itens[desc[d]].papel = "fase";
                } else if (desc.length === 2) {
                    itens[desc[0]].papel = "fase";
                    itens[desc[1]].papel = "neutro";
                } else {
                    itens[desc[0]].papel = "fase";
                }
            }

            // 3a passada: definir cor e gravar
            var faseCount = 0;
            for (var b = 0; b < itens.length; b++) {
                var it = itens[b];
                stats.total++;
                var corFinal = it.alvo;
                if (!corFinal) {
                    if (it.papel === "terra")       corFinal = CFG.cor_terra;
                    else if (it.papel === "neutro") corFinal = CFG.cor_neutro;
                    else if (it.papel === "fase") {
                        var ix = faseIdx(it.num);
                        if (ix < 0) ix = faseIdx(it.nome);
                        if (ix < 0) ix = faseCount % 3;
                        faseCount++;
                        corFinal = CFG.cores_fase[ix % CFG.cores_fase.length];
                    }
                }
                if (!corFinal) {
                    stats.ignorados++;
                    linhas.push(label + " term" + it.idx + " '" + it.nome + "' num=" + it.num + " cor='" + it.cor + "' -> NAO IDENTIFICADO");
                    continue;
                }
                if (String(it.cor) === String(corFinal)) continue;
                if (it.cor && !CFG.sobrescrever) { stats.pulados++; continue; }
                if (CFG.aplicar) { qet.setConductorProperty(f, uuid, it.idx, "conductor_color", corFinal); stats.aplicados++; }
                else { stats.simulados++; }
                linhas.push(label + " term" + it.idx + " '" + it.nome + "' num=" + it.num + " ('" + it.cor + "' -> " + corFinal + ")");
            }
        }
    }
    if (CFG.salvar) qet.save(qet.filePath());
    for (var j = 0; j < linhas.length; j++) qet.log(linhas[j]);
    qet.log("RESUMO cores: total=" + stats.total + " aplicados=" + stats.aplicados +
            " simulados=" + stats.simulados + " pulados(ja tinha cor)=" + stats.pulados +
            " nao-id=" + stats.ignorados);
    qet.showMessage("Padronizar cores (" + (CFG.aplicar ? "APLICADO" : "SIMULACAO") + "):\n" +
        "condutores vistos: " + stats.total + "\n" +
        "alterados: " + (CFG.aplicar ? stats.aplicados : stats.simulados) + "\n" +
        "pulados (ja tinham cor): " + stats.pulados + "\n" +
        "nao identificados: " + stats.ignorados + "\n\nVeja o log para a lista.");
}

principal();
