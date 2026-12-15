// ==QETScript==
// @name     Pacote de fabricacao
// @tooltip  Exporta PDF, BOM, lista de fios, cabos, bornes, ligacoes e nets para a pasta do projeto com carimbo de data/hora
// @context  canvas
// @api      1
// ==/QETScript==
var fp = qet.filePath();
if (!fp || fp.length === 0) {
  qet.showMessage("Pacote de fabricacao: salve o projeto em arquivo .qet antes de exportar.");
} else {
  var ls = Math.max(fp.lastIndexOf("/"), fp.lastIndexOf("\\"));
  var dir = ls >= 0 ? fp.substring(0, ls) : ".";
  var file = ls >= 0 ? fp.substring(ls + 1) : fp;
  var dot = file.lastIndexOf(".");
  var base = dot > 0 ? file.substring(0, dot) : file;
  var d = new Date();
  function p2(n) { return n < 10 ? "0" + n : "" + n; }
  var stamp = d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + "-" + p2(d.getHours()) + p2(d.getMinutes());
  var prefix = dir + "/" + base + "_FAB_" + stamp;
  var jobs = [
    ["diagrama.pdf", function(p) { return qet.exportPdf(p, false); }],
    ["bom.csv", function(p) { return qet.exportBom(p, false, false); }],
    ["fios.csv", function(p) { return qet.exportWires(p); }],
    ["cabos.csv", function(p) { return qet.exportCables(p); }],
    ["bornes.csv", function(p) { return qet.exportTerminalList(p); }],
    ["ligacoes.csv", function(p) { return qet.exportWiring(p); }],
    ["nets.csv", function(p) { return qet.exportNets(p); }]
  ];
  var ok = [], fail = [];
  for (var i = 0; i < jobs.length; i++) {
    var dest = prefix + "_" + jobs[i][0];
    var r = false;
    try { r = jobs[i][1](dest); } catch (e) { r = false; }
    if (r) ok.push(jobs[i][0]); else fail.push(jobs[i][0]);
  }
  var msg = "Pacote de fabricacao: " + ok.length + " de " + jobs.length + " arquivo(s) exportado(s) com prefixo " + base + "_FAB_" + stamp + "." + (fail.length ? (" Falharam: " + fail.join(", ") + ".") : " Tudo OK.");
  qet.log(msg);
  qet.showMessage(msg);
}