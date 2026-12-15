// ==QETScript==
// @name     Fix null dos cabos
// @tooltip  Remove a formula dos condutores de todas as folhas e mantem o numero literal ja definido (evita "null" na impressao)
// @context  canvas
// @api      1
// ==/QETScript==
(function () {
  var totalFolios = qet.folioCount();
  var formulados = 0, changed = 0, skipped = 0, failed = 0;
  var semNumero = [];
  for (var f = 0; f < totalFolios; f++) {
    var uuids = qet.conductorUuids(f);
    for (var i = 0; i < uuids.length; i++) {
      var u = uuids[i];
      var formula = qet.conductorPropertyByUuid(f, u, "formula");
      if (!formula) { continue; }
      formulados++;
      var num = qet.conductorPropertyByUuid(f, u, "num");
      if (num === "" || num === "null") {
        skipped++;
        if (semNumero.length < 20) { semNumero.push("f" + (f + 1) + "(" + formula + ")"); }
        continue;
      }
      if (qet.setConductorPropertyByUuid(f, u, "formula", "")) { changed++; } else { failed++; }
    }
  }
  var restantes = 0;
  for (var f2 = 0; f2 < totalFolios; f2++) {
    var us = qet.conductorUuids(f2);
    for (var j = 0; j < us.length; j++) {
      if (qet.conductorPropertyByUuid(f2, us[j], "formula")) { restantes++; }
    }
  }
  var msg = "Fix null dos cabos: " + changed + " de " + formulados + " condutor(es) com formula corrigido(s) em " + totalFolios + " folha(s). " + skipped + " sem numero literal (mantidos), " + failed + " falha(s). Formulas restantes: " + restantes + ".";
  if (semNumero.length) { msg += " Sem numero: " + semNumero.join(", "); }
  qet.log(msg);
})();
