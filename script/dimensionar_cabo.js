/**
 * dimensionar_cabo.js  --  QElectroTech  (v3)
 *
 * Dimensiona a bitola dos condutores ligados ao ELEMENTO SELECIONADO,
 * pela NBR 5410 (ampacidade + queda de tensao), e grava o resultado no projeto.
 *
 * ---------------------------------------------------------------------------
 * ONDE INFORMAR OS DADOS
 * ---------------------------------------------------------------------------
 * O script NAO abre caixa de texto (a API de script do QElectroTech proibe
 * dialogos de entrada, por design). Por isso ele usa os campos que JA EXISTEM
 * no proprio elemento. Duplo clique no elemento -> "Informacoes do elemento":
 *
 *    Tensao nominal  (voltage_rating)  -> tensao em volts      (ex: 380)
 *    Courant nominal (current_rating)  -> corrente em amperes  (ex: 9.83)
 *    Commentaire     (comment)         -> distancia em metros  (ex: 25)
 *
 * Se algum campo faltar, o script mostra uma mensagem dizendo exatamente
 * QUAL campo preencher e ONDE (ver tambem o LEIA-ME.md nesta pasta).
 *
 * Uso: selecione o elemento na tela -> menu
 *      "Executer un script JavaScript..." -> escolha este arquivo.
 *      Ctrl+Z desfaz tudo o que ele gravou.
 *
 * ---------------------------------------------------------------------------
 * PRIORIDADE DOS DADOS (por elemento)
 * ---------------------------------------------------------------------------
 *   tensao    = campo do elemento (CFG.campo_tensao_info)  >  CFG.tensao_v
 *   corrente  = CFG.corrente_a  >  campo do elemento (CFG.campo_corrente_info)
 *               >  CFG.potencia_w / (kf * tensao * cosfi)
 *   distancia = campo do elemento (CFG.campo_distancia_info) > CFG.distancia_m
 *
 * O relatorio mostra a origem de cada dado: ex. V=380(info) | I=9.83A(info)
 *
 * ATENCAO: ampacidade e fatores abaixo sao REFERENCIA. Valide com a norma
 * vigente e o responsavel tecnico antes de usar em fabricacao.
 */

var CFG = {
    // ---- mapeamento dos campos do ELEMENTO (chave do QETInformation) ----
    // Troque aqui se quiser ler de outro campo do dialogo "Informacoes do elemento".
    campo_tensao_info:    "voltage_rating",  // "Tensao nominal"
    campo_corrente_info:  "current_rating",  // "Courant nominal"
    campo_distancia_info: "comment",         // "Commentaire"

    // ---- entrada eletrica (usada quando o elemento NAO tem o dado) ----
    tensao_v:       380,
    potencia_w:     0,       // se > 0 (e sem corrente), calcula a corrente
    corrente_a:     0,       // maior prioridade que o campo do elemento
    fator_potencia: 0.85,
    fases:          0,       // 0 = automatico pelo nº de condutores; 1, 2 ou 3 forca

    // ---- instalacao ----
    distancia_m:    25,
    material:       "Cu",    // Cu | Al
    isolacao:       "PVC",   // PVC | XLPE
    metodo:         "B1",    // A1 A2 B1 B2 C E F
    temperatura_c:  30,
    agrupamento:    1,       // nº de circuitos agrupados
    queda_max_pct:  4,       // NBR 5410 Tab.46
    bitola_minima:  2.5,

    // ---- comportamento ----
    campo_distancia: "cable", // campo do CONDUTOR onde gravar a distancia:
                              // cable | tension_protocol | section | none
    gravar_cor:      true,
    excluir_terra:   true,
    pe_mesma_bitola: true,
    salvar:          false,   // so faz sentido no modo headless (--run)
    alvoTag:         ""       // SO para teste headless: label do elemento
};

// Nomes amigaveis das chaves de informacao do QET (para as mensagens)
var INFO_LABELS = {
    voltage_rating: "Tensao nominal (Tension nominale)",
    current_rating: "Corrente nominal (Courant nominal)",
    comment:        "Comentario (Commentaire)",
    notes:          "Notas (Notes)",
    function:       "Funcao (Fonction)",
    location:       "Local (Localisation)",
    plant:          "Instalacao (Installation)",
    designation:    "Designacao (Designation)",
    description:    "Descricao (Description)",
    categories:     "Categoria (Categorie)"
};
function rotuloInfo(k) { return INFO_LABELS[k] || k; }

// ---------------- tabelas NBR 5410 (Cu, PVC 70C, 30C ambiente) ----------------
var SECOES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];

// ampacidade em A; [metodo] = { 3: [...], 2: [...] }  (3 ou 2 condutores carregados)
var AMP_PVC = {
    A1: { 3: [13.5,18,24,31,42,56,73,89,108,136,164,188,216,245,286],
          2: [14.5,19.5,26,34,46,61,80,99,119,151,182,210,240,273,321] },
    A2: { 3: [13,17.5,23,29,39,52,68,83,99,125,150,172,196,223,261],
          2: [14,18.5,25,32,43,57,75,92,110,139,167,192,219,248,291] },
    B1: { 3: [15.5,21,28,36,50,68,89,110,134,171,207,239,275,314,365],
          2: [17.5,24,32,41,57,76,101,125,151,192,232,269,309,353,415] },
    B2: { 3: [15,20,27,34,46,62,80,99,118,149,179,206,236,268,310],
          2: [16.5,23,30,38,52,69,90,111,133,168,201,232,265,300,351] },
    C:  { 3: [17.5,24,32,41,57,76,96,119,144,184,223,259,299,341,403],
          2: [19.5,27,36,46,63,85,112,138,168,213,258,299,344,392,461] },
    E:  { 3: [22,30,40,51,70,94,119,148,180,232,282,328,379,434,514],
          2: [23,32,42,54,75,100,127,158,192,246,298,346,399,456,538] },
    F:  { 3: [26,36,49,63,86,115,149,185,225,289,352,410,473,542,641],
          2: [30,41,57,70,98,132,176,218,266,343,418,484,560,641,754] }
};

var FATOR_TEMP_PVC  = { 10:1.22, 15:1.17, 20:1.12, 25:1.06, 30:1.00, 35:0.94, 40:0.87, 45:0.79, 50:0.71, 55:0.61, 60:0.50 };
var FATOR_TEMP_XLPE = { 10:1.15, 15:1.12, 20:1.08, 25:1.04, 30:1.00, 35:0.96, 40:0.91, 45:0.87, 50:0.82, 55:0.76, 60:0.71, 65:0.65, 70:0.58, 75:0.50, 80:0.41 };
var FATOR_AGRUP = { 1:1.00, 2:0.80, 3:0.70, 4:0.65, 5:0.60, 6:0.57, 7:0.54, 8:0.52, 9:0.50, 10:0.48, 12:0.45, 16:0.41, 20:0.38 };

var CORES_FASE = ["Preto", "Vermelho", "Branco", "Cinza"]; // fases (NBR 5410); 3F usa Preto/Vermelho/Branco
var COR_NEUTRO = "Azul";
var COR_TERRA  = "Verde-amarelo";

// ---------------- utilidades ----------------
function num(s) {
    if (s === null || s === undefined) return 0;
    var m = String(s).replace(",", ".").match(/-?\d+(\.\d+)?/);
    return m ? Number(m[0]) : 0;
}
function arredondaSeccao(s) {
    for (var i = 0; i < SECOES.length; i++) { if (SECOES[i] >= s) return SECOES[i]; }
    return SECOES[SECOES.length - 1];
}
function ampacidade(metodo, nCarregados, seccao) {
    var t = AMP_PVC[metodo] ? AMP_PVC[metodo] : AMP_PVC.B1;
    var idx = SECOES.indexOf(seccao);
    if (idx < 0) return 0;
    return t[nCarregados === 3 ? 3 : 2][idx];
}
function fatorTemperatura(t) {
    var tb = (CFG.isolacao === "XLPE") ? FATOR_TEMP_XLPE : FATOR_TEMP_PVC;
    var chave = null;
    for (var k in tb) { if (Math.abs(Number(k) - t) < 0.01) { chave = k; break; } }
    if (chave === null) {
        var menor = -Infinity;
        for (var k2 in tb) { if (Number(k2) <= t && Number(k2) > menor) menor = Number(k2); }
        return menor === -Infinity ? 1.0 : tb[menor];
    }
    return tb[chave];
}
function fatorAgrupamento(n) {
    if (FATOR_AGRUP[n] !== undefined) return FATOR_AGRUP[n];
    var menor = 1;
    for (var k in FATOR_AGRUP) { if (Number(k) <= n && Number(k) > menor) menor = Number(k); }
    return FATOR_AGRUP[menor];
}
function eTerra(num_, cor, func) {
    var s = (String(num_) + "|" + String(cor) + "|" + String(func)).toLowerCase();
    return /(^|[^a-z])pe([^a-z]|$)|terra|earth|ground|verde|amarelo|green|yellow/.test(s);
}

// ---------------- alvos ----------------
function alvosSelecionados() {
    var res = [];
    for (var f = 0; f < qet.folioCount(); f++) {
        var sel = qet.selectedElements(f);
        for (var k = 0; k < sel.length; k++) { res.push({ folio: f, uuid: sel[k] }); }
    }
    return res;
}
function alvoPorTag(tag) {
    for (var f = 0; f < qet.folioCount(); f++) {
        var uuids = qet.elementUuids(f);
        for (var i = 0; i < uuids.length; i++) {
            if (qet.elementLabel(f, uuids[i]) === tag) { return [{ folio: f, uuid: uuids[i] }]; }
        }
    }
    return [];
}

// ---------------- leitura dos dados do elemento ----------------
function dadosElemento(f, uuid) {
    return {
        tensao:    num(qet.elementInfo(f, uuid, CFG.campo_tensao_info)),
        corrente:  num(qet.elementInfo(f, uuid, CFG.campo_corrente_info)),
        distancia: num(qet.elementInfo(f, uuid, CFG.campo_distancia_info))
    };
}

// ---------------- mensagem instrutiva ----------------
function mensagemInstrucoes(f, uuid, faltando) {
    var L = [];
    L.push("FALTAM DADOS para dimensionar: " + qet.elementLabel(f, uuid));
    L.push("");
    L.push("Como informar (o script nao abre campo de digitacao):");
    L.push("");
    L.push("[A] No PROPRIO ELEMENTO - selecione e edite:");
    L.push("    Duplo clique no elemento > \"Informacoes do elemento\"");
    L.push("      - " + rotuloInfo(CFG.campo_tensao_info) + "  [" + CFG.campo_tensao_info + "]  = tensao (V)");
    L.push("      - " + rotuloInfo(CFG.campo_corrente_info) + "  [" + CFG.campo_corrente_info + "]  = corrente (A)");
    L.push("      - " + rotuloInfo(CFG.campo_distancia_info) + "  [" + CFG.campo_distancia_info + "]  = distancia (m)");
    L.push("");
    L.push("[B] No topo do SCRIPT (bloco CFG):");
    L.push("      tensao_v / corrente_a (ou potencia_w) / distancia_m");
    L.push("");
    L.push("Faltando agora: " + faltando.join(" ; "));
    L.push("");
    L.push("(Os campos podem ser trocados em CFG.campo_*_info. Ver LEIA-ME.md.)");
    return L.join("\n");
}

// ---------------- dimensionamento ----------------
function calcular(alvo) {
    var f = alvo.folio, uuid = alvo.uuid;
    var label = qet.elementLabel(f, uuid);
    var info = dadosElemento(f, uuid);
    var faltando = [];

    var tensao = 0, fonteV = "";
    if (info.tensao > 0)        { tensao = info.tensao;   fonteV = "info"; }
    else if (CFG.tensao_v > 0)  { tensao = CFG.tensao_v;  fonteV = "CFG"; }
    else                        { faltando.push(CFG.campo_tensao_info + " ou CFG.tensao_v"); }

    var termos = qet.elementTerminals(f, uuid);
    var cond = [];
    for (var t = 0; t < termos.length; t++) {
        var m = /^(\d+):\s*.*\((\d+)\s+conductor/.exec(termos[t]);
        if (!m) continue;
        var idx = parseInt(m[1], 10), n = parseInt(m[2], 10);
        if (n !== 1) continue; // so terminais com exatamente 1 condutor
        cond.push({
            terminal: idx,
            num:    qet.conductorProperty(f, uuid, idx, "num"),
            secao:  qet.conductorProperty(f, uuid, idx, "conductor_section"),
            cor:    qet.conductorProperty(f, uuid, idx, "conductor_color"),
            func:   qet.conductorProperty(f, uuid, idx, "function")
        });
    }

    var I = 0, fonteI = "";
    if (CFG.corrente_a > 0)     { I = CFG.corrente_a; fonteI = "CFG"; }
    else if (info.corrente > 0) { I = info.corrente;  fonteI = "info"; }
    else if (CFG.potencia_w > 0 && tensao > 0) {
        var nC = (CFG.fases > 0 ? CFG.fases : (cond.length >= 3 ? 3 : 2));
        var kf = nC === 3 ? 1.7320508 : 1;
        I = CFG.potencia_w / (kf * tensao * CFG.fator_potencia); fonteI = "potencia";
    } else {
        faltando.push(CFG.campo_corrente_info + ", CFG.corrente_a ou CFG.potencia_w");
    }

    if (faltando.length > 0) return { label: label, folio: f, faltando: faltando, info: info };

    if (cond.length === 0) {
        return { label: label, folio: f, erro: "nenhum condutor em terminal de fio unico" };
    }
    var ativos = [], terras = [];
    for (var c = 0; c < cond.length; c++) {
        if (eTerra(cond[c].num, cond[c].cor, cond[c].func)) terras.push(cond[c]); else ativos.push(cond[c]);
    }
    var nAtivos = CFG.excluir_terra ? ativos.length : cond.length;
    if (nAtivos === 0) nAtivos = cond.length;

    var fases = CFG.fases > 0 ? CFG.fases : (nAtivos >= 3 ? 3 : 2);
    var nCarregados = fases === 3 ? 3 : 2;

    var L = (info.distancia > 0) ? info.distancia : CFG.distancia_m;
    var fonteL = (info.distancia > 0) ? "info" : "CFG";

    var kTemp = fatorTemperatura(CFG.temperatura_c);
    var kAgr = fatorAgrupamento(CFG.agrupamento);
    var kCorr = kTemp * kAgr;
    var Ibase = I / kCorr;

    var sAmp = SECOES[SECOES.length - 1];
    for (var s = 0; s < SECOES.length; s++) {
        if (ampacidade(CFG.metodo, nCarregados, SECOES[s]) >= Ibase) { sAmp = SECOES[s]; break; }
    }

    var rhoCu = 0.01724, rhoAl = 0.028;
    var tCond = CFG.isolacao === "XLPE" ? 90 : 70;
    var rho0 = CFG.material === "Al" ? rhoAl : rhoCu;
    var alpha = CFG.material === "Al" ? 0.00403 : 0.00393;
    var rho = rho0 * (1 + alpha * (tCond - 20));
    var kQueda = fases === 3 ? 1.7320508 : 2;
    var dvMax = tensao * CFG.queda_max_pct / 100;
    var sQueda = (kQueda * rho * L * I * CFG.fator_potencia) / dvMax;

    var sFinal = Math.max(sAmp, arredondaSeccao(sQueda), CFG.bitola_minima);
    sFinal = arredondaSeccao(sFinal);

    var dv = (kQueda * rho * L * I * CFG.fator_potencia) / sFinal;
    var dvPct = dv / tensao * 100;

    return {
        label: label, folio: f, nAtivos: nAtivos, fases: fases,
        tensao: tensao, corrente: I, L: L,
        fonteV: fonteV, fonteI: fonteI, fonteL: fonteL,
        kCorr: kCorr, sAmp: sAmp, sQueda: arredondaSeccao(sQueda),
        sFinal: sFinal, dv: dv, dvPct: dvPct, ativos: ativos, terras: terras
    };
}

function aplicar(alvo, r) {
    var f = alvo.folio, uuid = alvo.uuid;
    var aplicados = [];
    for (var i = 0; i < r.ativos.length; i++) {
        var t = r.ativos[i].terminal;
        qet.setConductorProperty(f, uuid, t, "conductor_section", String(r.sFinal));
        if (CFG.gravar_cor) {
            var cor = CORES_FASE[i % CORES_FASE.length];
            if (r.fases !== 3 && r.ativos.length <= 2 && i === r.ativos.length - 1) cor = COR_NEUTRO;
            qet.setConductorProperty(f, uuid, t, "conductor_color", cor);
        }
        if (CFG.campo_distancia === "cable")
            qet.setConductorProperty(f, uuid, t, "cable", r.L + " m");
        else if (CFG.campo_distancia === "tension_protocol")
            qet.setConductorProperty(f, uuid, t, "tension_protocol", r.L + " m");
        else if (CFG.campo_distancia === "section")
            qet.setConductorProperty(f, uuid, t, "conductor_section", r.sFinal + "|" + r.L + "m");
        aplicados.push(t);
    }
    if (r.terras.length && CFG.pe_mesma_bitola) {
        for (var p = 0; p < r.terras.length; p++) {
            qet.setConductorProperty(f, uuid, r.terras[p].terminal, "conductor_section", String(r.sFinal));
            if (CFG.gravar_cor) qet.setConductorProperty(f, uuid, r.terras[p].terminal, "conductor_color", COR_TERRA);
        }
    }
    return aplicados;
}

// ---------------- execucao ----------------
function principal() {
    var alvos = CFG.alvoTag ? alvoPorTag(CFG.alvoTag) : alvosSelecionados();
    if (alvos.length === 0) {
        var msg = "Nenhum elemento selecionado. Selecione o elemento (rele termico/carga) e rode de novo." +
                  (CFG.alvoTag ? " (tag '" + CFG.alvoTag + "' nao encontrada)" : "");
        qet.showMessage(msg); qet.log(msg); return;
    }
    var relatorio = [];
    for (var a = 0; a < alvos.length; a++) {
        var alvo = alvos[a];
        var r = calcular(alvo);
        if (r.faltando) {
            var mi = mensagemInstrucoes(alvo.folio, alvo.uuid, r.faltando);
            qet.log(mi); relatorio.push("(!) " + r.label + ": " + r.faltando.join(" ; "));
            qet.showMessage(mi);
            continue;
        }
        if (r.erro) { var e = r.label + ": " + r.erro; qet.log(e); relatorio.push(e); continue; }
        var aplicados = aplicar(alvo, r);
        var linha = r.label + " | folha " + r.folio + " | " + r.fases + "F (" + r.nAtivos + " cond.)" +
            " | V=" + r.tensao + "(" + r.fonteV + ") | I=" + r.corrente.toFixed(2) + "A(" + r.fonteI + ")" +
            " | L=" + r.L + "m(" + r.fonteL + ") | amp=" + r.sAmp + " | queda=" + r.sQueda +
            " | ADOTADA=" + r.sFinal + " mm2 | dv=" + r.dvPct.toFixed(2) + "% | terminais " + aplicados.join(",");
        qet.log(linha); relatorio.push(linha);
    }
    if (CFG.salvar) qet.save(qet.filePath());
    qet.showMessage("Dimensionamento NBR 5410:\n\n" + relatorio.join("\n"));
}

principal();
