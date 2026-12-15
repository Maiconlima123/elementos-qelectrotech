// ==QETScript==
// @name     Ordenar bornes
// @tooltip  Ordena as barras de bornes do projeto pela sequencia de numeracao
// @context  canvas
// @api      1
// ==/QETScript==
var strips = qet.terminalStrips();
if (!strips || strips.length === 0) {
  qet.showMessage("Ordenar bornes: este projeto nao tem barras de bornes cadastradas.");
} else {
  var ok = 0, fail = 0, linhas = [];
  for (var i = 0; i < strips.length; i++) {
    var r = false;
    try { r = qet.sortTerminalStrip(i); } catch (e) { r = false; }
    if (r) ok++; else fail++;
    linhas.push((r ? "OK " : "FALHA ") + strips[i]);
  }
  var msg = "Ordenar bornes: " + ok + " barra(s) ordenada(s), " + fail + " falha(s).\n" + linhas.slice(0, 20).join("\n");
  qet.log(msg);
  qet.showMessage(msg);
}