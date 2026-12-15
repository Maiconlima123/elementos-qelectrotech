// ==QETScript==
// @name     Auditoria de BOM
// @tooltip  Lista elementos sem fabricante/referencia/modelo/categoria/quantidade e marcados como fora do BOM
// @context  canvas
// @api      1
// ==/QETScript==
var nf = qet.folioCount();
var totalEl = 0, faltando = 0, excluidos = 0, completos = 0;
var porNome = {};
var chaves = ["manufacturer", "manufacturer_reference", "model", "category", "quantity"];
for (var f = 0; f < nf; f++) {
  var els = qet.elementUuids(f);
  for (var i = 0; i < els.length; i++) {
    var u = els[i];
    totalEl++;
    var nome = qet.elementName(f, u) || "(sem nome)";
    var falta = [];
    for (var k = 0; k < chaves.length; k++) {
      var v = qet.elementInfo(f, u, chaves[k]);
      if (!v || v.length === 0) falta.push(chaves[k]);
    }
    var ex = qet.elementInfo(f, u, "exclude_from_bom");
    var excluido = (ex && ex.length > 0 && ex !== "0" && ex !== "false");
    if (excluido) excluidos++;
    if (falta.length === 0) { completos++; continue; }
    if (!excluido) {
      faltando++;
      if (!porNome[nome]) porNome[nome] = { n: 0, campos: {} };
      porNome[nome].n++;
      for (var q = 0; q < falta.length; q++) porNome[nome].campos[falta[q]] = true;
    }
  }
}
var arr = [];
for (var nm in porNome) if (porNome.hasOwnProperty(nm)) arr.push({ nome: nm, n: porNome[nm].n, campos: porNome[nm].campos });
arr.sort(function(a, b) { return b.n - a.n; });
var linhas = [];
for (var z = 0; z < Math.min(arr.length, 20); z++) {
  var cs = [];
  for (var kk in arr[z].campos) if (arr[z].campos.hasOwnProperty(kk)) cs.push(kk);
  linhas.push(arr[z].n + "x " + arr[z].nome + " (falta: " + cs.join(",") + ")");
}
var cab = "Auditoria de BOM: " + totalEl + " elemento(s) em " + nf + " folha(s); " + completos + " completo(s); " + faltando + " sem dados de BOM; " + excluidos + " marcado(s) como fora do BOM.";
var corpo = linhas.length ? ("\nPrincipais sem dados:\n" + linhas.join("\n") + (arr.length > 20 ? "\n... e mais " + (arr.length - 20) + " tipo(s)" : "")) : "\nTodos os elementos ativos estao com BOM completo.";
qet.log(cab + corpo);
qet.showMessage(cab + corpo);