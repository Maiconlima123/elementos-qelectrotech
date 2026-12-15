// ==QETScript==
// @name     Checklist de impressao
// @tooltip  Confere todas as folhas: formulas ativas, condutores sem numero, numeros repetidos, textos vazios e continuidade
// @context  canvas
// @api      1
// ==/QETScript==
var nf = qet.folioCount();
var totalF = 0, totalSemNum = 0, totalDup = 0, totalVazios = 0, totalCont = 0;
var linhas = [];
for (var f = 0; f < nf; f++) {
  var probs = [];
  var cs = qet.conductorUuids(f);
  var vistos = {}, dups = {}, semNum = 0, formulas = 0;
  for (var i = 0; i < cs.length; i++) {
    var u = cs[i];
    var formula = qet.conductorPropertyByUuid(f, u, "formula");
    var num = qet.conductorPropertyByUuid(f, u, "num");
    if (formula && formula.length > 0) { formulas++; totalF++; }
    if (!num || num.length === 0) { semNum++; totalSemNum++; }
    else {
      if (vistos[num]) { if (!dups[num]) { dups[num] = true; totalDup++; } }
      else vistos[num] = true;
    }
  }
  var dupTxt = [];
  for (var k in dups) if (dups.hasOwnProperty(k)) dupTxt.push(k);
  if (formulas > 0) probs.push(formulas + " formula(s) ativa(s)");
  if (semNum > 0) probs.push(semNum + " condutor(es) sem numero");
  if (dupTxt.length > 0) probs.push("numero repetido: " + dupTxt.join(", "));
  var ts = qet.texts(f);
  var vazios = 0;
  for (var t = 0; t < ts.length; t++) {
    var idx = qet.textIndex(f, ts[t]);
    if (idx >= 0) {
      var txt = qet.textContent(f, idx);
      if (!txt || txt.trim().length === 0) vazios++;
    }
  }
  if (vazios > 0) { probs.push(vazios + " texto(s) vazio(s)"); totalVazios += vazios; }
  var cont = qet.checkContinuity(f);
  var unconn = 0;
  if (cont) for (var c = 0; c < cont.length; c++) if (cont[c] && cont[c].kind === "unconnected_terminal") unconn++;
  if (unconn > 0) { probs.push(unconn + " terminal(is) sem condutor"); totalCont += unconn; }
  if (probs.length > 0) linhas.push("Folha " + (f + 1) + " (" + qet.folioTitle(f) + "): " + probs.join("; "));
}
var cab = "Checklist de impressao: " + nf + " folha(s), " + totalF + " formula(s) ativa(s), " + totalSemNum + " condutor(es) sem numero, " + totalDup + " numero(s) repetido(s), " + totalVazios + " texto(s) vazio(s), " + totalCont + " terminal(is) sem condutor.";
var corpo = linhas.length ? ("\n" + linhas.slice(0, 35).join("\n") + (linhas.length > 35 ? "\n... e mais " + (linhas.length - 35) + " folha(s)" : "")) : "\nNenhum problema encontrado.";
qet.log(cab + corpo);
qet.showMessage(cab + corpo);