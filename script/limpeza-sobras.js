// ==QETScript==
// @name     Limpeza de sobras
// @tooltip  Afasta textos que estao em cima de fios e apaga itens de texto vazios
// @context  canvas
// @api      1
// ==/QETScript==
var nf = qet.folioCount();
var movidos = 0, apagados = 0, falhas = 0;
for (var f = 0; f < nf; f++) {
  try { var m = qet.clearTextsFromWires(f, 4, 30); if (m > 0) movidos += m; } catch (e) { falhas++; }
  var ts = qet.texts(f);
  for (var t = 0; t < ts.length; t++) {
    var idx = qet.textIndex(f, ts[t]);
    if (idx < 0) continue;
    var txt = qet.textContent(f, idx);
    if (!txt || txt.trim().length === 0) {
      if (qet.deleteText(f, idx)) apagados++;
    }
  }
}
var msg = "Limpeza de sobras: " + movidos + " texto(s) afastado(s) de fios, " + apagados + " texto(s) vazio(s) removido(s) em " + nf + " folha(s)." + (falhas ? " " + falhas + " falha(s)." : "");
qet.log(msg);
qet.showMessage(msg);