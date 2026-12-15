// ==QETScript==
// @name     Carimbo em lote
// @tooltip  Copia planta, localizacao, autor e revisao da folha atual para todas as folhas e atualiza a data para hoje
// @context  canvas
// @api      1
// ==/QETScript==
var nf = qet.folioCount();
var sf = qet.currentFolio();
var campos = ["plant", "locmach", "author", "indexrev"];
var mudancas = {};
var total = 0;
for (var c = 0; c < campos.length; c++) {
  var campo = campos[c];
  var val = qet.folioProperty(sf, campo);
  mudancas[campo] = 0;
  if (!val || val.length === 0) continue;
  for (var f = 0; f < nf; f++) {
    var atual = qet.folioProperty(f, campo);
    if (atual !== val) {
      if (qet.setFolioProperty(f, campo, val)) { mudancas[campo]++; total++; }
    }
  }
}
var dataMud = 0;
for (var f2 = 0; f2 < nf; f2++) {
  var d = qet.folioProperty(f2, "date");
  if (d !== "today") { if (qet.setFolioProperty(f2, "date", "today")) { dataMud++; total++; } }
}
var partes = [];
for (var k = 0; k < campos.length; k++) partes.push(campos[k] + ": " + mudancas[campos[k]]);
var msg = "Carimbo em lote a partir da folha " + (sf + 1) + ": " + nf + " folha(s) atualizadas (" + partes.join(", ") + ", date: " + dataMud + "). Total de alteracoes: " + total + ".";
qet.log(msg);
qet.showMessage(msg);