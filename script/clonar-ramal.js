// ==QETScript==
// @name     Clonar ramal
// @tooltip  Duplica a folha atual no fim do projeto e incrementa as tags terminadas em numero (K_BOMBA_01 vira K_BOMBA_02)
// @context  canvas
// @api      1
// ==/QETScript==
var cur = qet.currentFolio();
var els = qet.elementUuids(cur);
if (!els || els.length === 0) {
  qet.showMessage("Clonar ramal: a folha atual esta vazia.");
} else {
  var title = qet.folioTitle(cur);
  var novo = qet.addFolio();
  if (novo < 0) {
    qet.showMessage("Clonar ramal: nao foi possivel criar a nova folha.");
  } else {
    qet.setFolioTitle(novo, title && title.length ? title + " (copia)" : "Copia");
    var created = qet.duplicateElements(cur, els, novo, 0, 0);
    if (!created || created.length === 0) {
      var m0 = "Clonar ramal: falhou ao duplicar os elementos da folha " + (cur + 1) + ".";
      qet.log(m0); qet.showMessage(m0);
    } else {
      var uuids = qet.elementUuids(novo);
      var ren = 0, ex = [];
      for (var i = 0; i < uuids.length; i++) {
        var u = uuids[i];
        var lab = qet.elementLabel(novo, u);
        if (!lab || lab.length === 0) continue;
        var m = lab.match(/^(.*?)(\d+)$/);
        if (!m) continue;
        var prefixo = m[1], digs = m[2];
        var n = parseInt(digs, 10) + 1;
        var nd = "" + n;
        if (digs.length > 1 && digs.charAt(0) === "0") { while (nd.length < digs.length) nd = "0" + nd; }
        var novoLab = prefixo + nd;
        if (novoLab !== lab) {
          if (qet.setElementLabel(novo, u, novoLab)) { ren++; if (ex.length < 12) ex.push(lab + " -> " + novoLab); }
        }
      }
      var msg = "Clonar ramal: folha " + (cur + 1) + " (" + title + ") copiada para a folha " + (novo + 1) + " com " + created.length + " elemento(s); " + ren + " tag(s) incrementada(s)." + (ex.length ? " Ex.: " + ex.join(", ") : "") + " Confira a numeracao dos condutores antes de imprimir.";
      qet.log(msg);
      qet.showMessage(msg);
    }
  }
}