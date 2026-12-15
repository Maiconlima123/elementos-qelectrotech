# Elementos e Scripts para QElectroTech / QElectroTech Elements & Scripts

> **Português** · [English](#english)

Coleção aberta de elementos (`.elmt`), símbolos de diagramas, elementos de layout de
painel elétrico e scripts de automação para o [QElectroTech](https://qelectrotech.org/).

> **Aviso independente:** este projeto é mantido pela comunidade de usuários do
> QElectroTech e **não tem vínculo oficial** com o projeto QElectroTech nem com seus
> desenvolvedores.

---

## Português

### O que vem no repositório

- **`elements/`** — coleção de elementos pronta para uso:
  - `Componentes/` — componentes com dados de nomenclatura/BOM preenchidos
    (`01_Comando`, `02_Inversores`, `03_Automacao`);
  - `Diagramas/` — símbolos de comandos elétricos, proteção, automação, predial e
    outros;
  - `Layouts/` — elementos de layout de painel e infraestrutura.
- **`script/`** — scripts JavaScript para o motor de scripting do QElectroTech,
  com guias em `script/doc/`, além dos utilitários `configurar-qet.ps1`,
  `sincronizar.ps1` e `executar-oculto.vbs`.

### Instalação dos elementos

**Windows**

Copie a pasta `elements` deste repositório para:

```text
%APPDATA%\qet\elements
```

**Linux**

Copie a pasta `elements` deste repositório para:

```text
~/.qet/elements
```

Depois de copiar, reinicie o QElectroTech. Se preferir, aponte a **coleção `custom`**
do QElectroTech (Configurações → Configurar QElectroTech → Coleções) diretamente para a
pasta `elements/` clonada do repositório — assim o `git pull` mantém a coleção atualizada.

### Scripts

Os scripts foram **usados e testados na versão 0.200 do QElectroTech**, que suporta o
scripting JavaScript.

#### Scripts clássicos

Executados pelo menu **Executar um script JavaScript...** ou pela linha de comando:

```powershell
$env:QET_ENABLE_SCRIPTING = "1"
qelectrotech --run "script\dimensionar_cabo.js" "copia_do_projeto.qet"
```

| Script | Guia | O que faz | Seleciona? |
|---|---|---|---|
| `dimensionar_cabo.js` | [`script/doc/dimensionar_cabo.md`](script/doc/dimensionar_cabo.md) | Dimensiona a bitola de condutores conforme a NBR 5410. | **1 elemento** na tela |
| `padronizar_cores.js` | [`script/doc/padronizar_cores.md`](script/doc/padronizar_cores.md) | Padroniza as cores dos condutores conforme a NBR 5410. | **nada** (projeto todo) |
| `lista_cabos.js` | [`script/doc/lista_cabos.md`](script/doc/lista_cabos.md) | Gera lista e totais de cabos com conferência de qualidade. | **nada** (projeto todo) |

#### Botões de script (stored scripts)

Arquivos `.js` com cabeçalho `// ==QETScript==` aparecem automaticamente em
**Projeto → Scripts**, na barra de Scripts e na busca de comandos `Ctrl+Shift+M`.
Um clique executa a rotina no projeto aberto; `Ctrl+Z` desfaz.

| Botão | Arquivo | O que faz |
|---|---|---|
| Auditoria de BOM | `auditoria-bom.js` | Lista elementos sem fabricante/referência/modelo/categoria/quantidade e os marcados como fora do BOM. |
| Carimbo em lote | `carimbo-lote.js` | Copia planta, localização, autor e revisão da folha atual para as demais folhas e atualiza a data. |
| Checklist de impressão | `checklist-impressao.js` | Por folha: fórmulas ativas, condutores sem número, números repetidos, textos vazios e terminais sem condutor. |
| Clonar ramal | `clonar-ramal.js` | Duplica a folha atual no fim do projeto e incrementa tags terminadas em número (ex.: `K_BOMBA_01` vira `K_BOMBA_02`). |
| Fix null dos cabos | `fix-null-cabos.js` | Troca a fórmula por texto literal nos condutores (corrige o "null" na impressão), mantendo o número. |
| Limpeza de sobras | `limpeza-sobras.js` | Afasta textos sobre fios e apaga textos vazios. |
| Numeração consistente | `numeracao-consistente.js` | Relata tags de elemento repetidas (com números livres) e números de condutor duplicados. |
| Ordenar bornes | `ordenar-bornes.js` | Ordena as barras de bornes cadastradas. |
| Pacote de fabricação | `pacote-fabricacao.js` | Exporta PDF, BOM, lista de fios, cabos, bornes, ligações e nets com prefixo `<projeto>_FAB_<data-hora>`. |

#### Utilitários de configuração e sincronização

| Arquivo | Função |
|---|---|
| `configurar-qet.ps1` | Aponta a coleção `custom`, habilita scripting, roda a sincronização inicial e registra a tarefa agendada diária `QET Sincronizar Scripts`. |
| `sincronizar.ps1` | Sincroniza os `.js` em dois sentidos entre `script/` do repositório e a pasta local de scripts do QElectroTech. |
| `executar-oculto.vbs` | Executa o `sincronizar.ps1` sem abrir janela de terminal quando chamado pela tarefa agendada. |

Mais detalhes em [`script/LEIA-ME.md`](script/LEIA-ME.md).

### Boas práticas

- Teste scripts em uma **cópia** do arquivo `.qet` antes de aplicar no projeto de produção.
- Salve o projeto antes de exportar; algumas exportações leem o projeto do disco.
- Os cálculos de dimensionamento seguem tabelas da NBR 5410 como referência; confira com a
  norma vigente e com o responsável técnico.
- Valide a lista de materiais (BOM) gerada antes de usar em compras ou fabricação.

### Licença

- Elementos (`.elmt`) e documentação: **CC BY 4.0**.
- Scripts (`.js`, `.ps1`, `.vbs`): **MIT**.

Veja [`LICENSE`](LICENSE) e [`CONTRIBUTING.md`](CONTRIBUTING.md).

---

<a id="english"></a>
## English

Open collection of QElectroTech elements (`.elmt`), electrical diagram symbols, panel
layout items and automation scripts.

> **Independent notice:** this project is maintained by the QElectroTech user community
> and is **not officially affiliated** with the QElectroTech project or its developers.

### Repository contents

- **`elements/`** — ready-to-use element collection:
  - `Componentes/` — components with BOM metadata filled in (`01_Comando`,
    `02_Inversores`, `03_Automacao`);
  - `Diagramas/` — electrical control, protection, automation and building symbols;
  - `Layouts/` — panel layout and infrastructure items.
- **`script/`** — JavaScript scripts for the QElectroTech scripting engine, with guides in
  `script/doc/`, plus `configurar-qet.ps1`, `sincronizar.ps1` and `executar-oculto.vbs`.

### Installing the elements

**Windows**

Copy the `elements` folder from this repository to:

```text
%APPDATA%\qet\elements
```

**Linux**

Copy the `elements` folder from this repository to:

```text
~/.qet/elements
```

Restart QElectroTech afterwards. Alternatively, point QElectroTech's **`custom`
collection** (Settings → Configure QElectroTech → Collections) directly to the cloned
`elements/` folder so `git pull` keeps it up to date.

### Scripts

The scripts were **used and tested on QElectroTech version 0.200**, which supports
JavaScript scripting.

#### Classic scripts

Run them from **Run a JavaScript script...** or the command line:

```powershell
$env:QET_ENABLE_SCRIPTING = "1"
qelectrotech --run "script\dimensionar_cabo.js" "project_copy.qet"
```

| Script | Guide | What it does | Selection |
|---|---|---|---|
| `dimensionar_cabo.js` | [`script/doc/dimensionar_cabo.md`](script/doc/dimensionar_cabo.md) | Sizes conductor cross-section according to NBR 5410. | **1 element** on screen |
| `padronizar_cores.js` | [`script/doc/padronizar_cores.md`](script/doc/padronizar_cores.md) | Standardizes conductor colors according to NBR 5410. | **none** (whole project) |
| `lista_cabos.js` | [`script/doc/lista_cabos.md`](script/doc/lista_cabos.md) | Generates cable list and totals with quality checks. | **none** (whole project) |

#### Script buttons (stored scripts)

`.js` files with a `// ==QETScript==` header appear automatically under **Project →
Scripts**, in the Scripts toolbar and in the `Ctrl+Shift+M` command search. One click
runs the routine on the open project; `Ctrl+Z` undoes it.

| Button | File | What it does |
|---|---|---|
| BOM audit | `auditoria-bom.js` | Lists elements missing manufacturer/reference/model/category/quantity and those marked as excluded from BOM. |
| Batch title block | `carimbo-lote.js` | Copies plant, location, author and revision from the current sheet to all sheets and updates the date. |
| Print checklist | `checklist-impressao.js` | Per sheet: active formulas, conductors without number, duplicate numbers, empty texts and unconnected terminals. |
| Clone motor branch | `clonar-ramal.js` | Duplicates the current sheet at the end of the project and increments numeric tag suffixes (e.g. `K_BOMBA_01` → `K_BOMBA_02`). |
| Fix null cable labels | `fix-null-cabos.js` | Replaces the formula with literal text on conductors (fixes "null" when printing), keeping the number. |
| Clean leftovers | `limpeza-sobras.js` | Moves texts off wires and deletes empty texts. |
| Consistent numbering | `numeracao-consistente.js` | Reports duplicate element tags (with free numbers) and duplicate conductor numbers. |
| Sort terminal strips | `ordenar-bornes.js` | Sorts the registered terminal strips. |
| Manufacturing package | `pacote-fabricacao.js` | Exports PDF, BOM, wire list, cables, terminals, wiring and nets with prefix `<project>_FAB_<date-time>`. |

#### Setup and sync utilities

| File | Purpose |
|---|---|
| `configurar-qet.ps1` | Points the `custom` collection, enables scripting, runs the initial sync and registers the daily `QET Sincronizar Scripts` scheduled task. |
| `sincronizar.ps1` | Two-way sync of `.js` files between `script/` and the local QElectroTech scripts folder. |
| `executar-oculto.vbs` | Runs `sincronizar.ps1` with no console window when invoked by the scheduled task. |

See [`script/LEIA-ME.md`](script/LEIA-ME.md) for details (Portuguese).

### Best practices

- Test scripts on a **copy** of the `.qet` file before applying to production projects.
- Save the project before exporting; some exports read the project from disk.
- Sizing calculations follow NBR 5410 tables as reference; always check against the current
  standard and the responsible engineer.
- Validate any generated bill of materials (BOM) before purchasing or manufacturing.

### License

- Elements (`.elmt`) and documentation: **CC BY 4.0**.
- Scripts (`.js`, `.ps1`, `.vbs`): **MIT**.

See [`LICENSE`](LICENSE) and [`CONTRIBUTING.md`](CONTRIBUTING.md).
