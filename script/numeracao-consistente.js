// ==QETScript==
// @name     Numeracao consistente
// @tooltip  Procura tags de elementos e numeros de condutores repetidos folha a folha e mostra numeros livres
// @context  canvas
// @api      1
// ==/QETScript==
var nf = qet.folioCount();
var totalDupEl = 0, totalDupCond = 0;
var linhas = [];
for (var f = 0; f < nf; f++) {
  var probs = [];
  var els = qet.elementUuids(f);
  var mapE = {};
  for (var i = 0; i < els.length; i++) {
    var u = els[i];
    var rot = qet.elementLabel(f, u);
    if (!rot || rot.length === 0) continue;
    if (!mapE[rot]) mapE[rot] = [];
    mapE[rot].push(u);
  }
  for (var rot2 in mapE) {
    if (!mapE.hasOwnProperty(rot2)) continue;
    if (mapE[rot2].length > 1) {
      totalDupEl++;
      var livre = "";
      try { var fr = qet.freeElementNumbers(f, mapE[rot2][0]); if (fr && fr.length) livre = " (livres: " + fr.join(",") + ")"; } catch (e) {}
      probs.push("tag repetida '" + rot2 + "' x" + mapE[rot2].length + livre);
    }
  }
  var cs = qet.conductorUuids(f);
  var mapC = {};
  for (var j = 0; j < cs.length; j++) {
    var num = qet.conductorPropertyByUuid(f, cs[j], "num");
    if (!num || num.length === 0) continue;
    mapC[num] = (mapC[num] || 0) + 1;
  }
  for (var num2 in mapC) {
    if (!mapC.hasOwnProperty(num2)) continue;
    if (mapC[num2] > 1) { totalDupCond++; probs.push("numero de condutor repetido '" + num2 + "' x" + mapC[num2]); }
  }
  if (probs.length > 0) linhas.push("Folha " + (f + 1) + " (" + qet.folioTitle(f) + "): " + probs.slice(0, 12).join("; ") + (probs.length > 12 ? "; ..." : ""));
}
var cab = "Numeracao consistente: " + totalDupEl + " tag(s) de elemento repetida(s) e " + totalDupCond + " numero(s) de condutor repetido(s) em " + nf + " folha(s).";
var corpo = linhas.length ? ("\n" + linhas.slice(0, 35).join("\n") + (linhas.length > 35 ? "\n... e mais " + (linhas.length - 35) + " folha(s)" : "")) : "\nNenhuma duplicidade encontrada.";
qet.log(cab + corpo);
qet.showMessage(cab + corpo);