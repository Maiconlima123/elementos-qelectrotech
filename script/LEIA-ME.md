# Scripts de automação do QElectroTech — como usar e configurar

Pasta sincronizada junto com a coleção de elementos (repositório git
`elementos-qelectrotech`). Tudo que ficar aqui versiona e sincroniza junto.

- Pasta dos scripts: `elementos-qelectrotech/script/`
- Coleção de elementos: `elementos-qelectrotech/elements/`

---

## Guia detalhado de cada script (pasta `doc/`)

Para cada script há um guia com **todos os parâmetros**, o que deve ser
**analisado/inserido** e quais **elementos editar e selecionar**:

| Script | Guia | O que faz | Seleciona? |
|---|---|---|---|
| `dimensionar_cabo.js` | [doc/dimensionar_cabo.md](doc/dimensionar_cabo.md) | bitola NBR 5410 por circuito | **1 elemento** na tela |
| `padronizar_cores.js` | [doc/padronizar_cores.md](doc/padronizar_cores.md) | cor dos condutores (NBR 5410) | **nada** (projeto todo) |
| `lista_cabos.js` | [doc/lista_cabos.md](doc/lista_cabos.md) | lista/totais de cabos + QC | **nada** (projeto todo) |

### Botoes de script (stored scripts)

Arquivos `.js` com cabecalho `// ==QETScript==`. Aparecem no QElectroTech em
**Projeto > Scripts** (tambem na barra de Scripts e na busca `Ctrl+Shift+M`).
Sincronizados automaticamente entre PCs por `sincronizar.ps1` (veja a secao 7).

| Arquivo | Botao | O que faz |
|---|---|---|
| `fix-null-cabos.js` | Fix null dos cabos | Troca a formula por texto literal nos condutores (corrige o "null" na impressao), mantendo o numero. |
| `checklist-impressao.js` | Checklist de impressao | Por folha: formulas ativas, condutores sem numero, numeros repetidos, textos vazios e terminais sem condutor. |
| `numeracao-consistente.js` | Numeracao consistente | Relata tags de elemento repetidas (com numeros livres) e numeros de condutor duplicados. |
| `auditoria-bom.js` | Auditoria de BOM | Lista elementos sem fabricante/referencia/modelo/categoria/quantidade e os marcados fora do BOM. |
| `limpeza-sobras.js` | Limpeza de sobras | Afasta textos sobre fios e apaga textos vazios. |
| `carimbo-lote.js` | Carimbo em lote | Copia planta, localizacao, autor e revisao da folha atual para as demais e atualiza a data. |
| `ordenar-bornes.js` | Ordenar bornes | Ordena as barras de bornes cadastradas. |
| `pacote-fabricacao.js` | Pacote de fabricacao | Exporta PDF, BOM, fios, cabos, bornes, ligacoes e nets com prefixo `<projeto>_FAB_<data-hora>`. |
| `clonar-ramal.js` | Clonar ramal | Duplica a folha atual no fim do projeto e incrementa tags terminadas em numero (`K_BOMBA_01` vira `K_BOMBA_02`). |

### Elementos da colecao

- `elements/` — colecao completa usada pelo QElectroTech (colecao `custom`).
- `elements/Componentes/` — biblioteca de componentes com dados de BOM preenchidos
  (01_Comando, 02_Inversores, 03_Automacao).

---

## 1. Como rodar um script

### Dentro do QElectroTech (GUI)
1. Abra o projeto.
2. **Selecione na tela** o elemento que o script vai usar (ex.: relé térmico / carga).
3. Menu **Exécuter un script JavaScript...** e escolha o arquivo `.js`.
4. Ajustes são aplicados como comandos normais: **Ctrl+Z desfaz**.

> Os scripts que editam trabalham no projeto **aberto** (em memória).

### Pela linha de comando (headless / automação / testes)
```
qelectrotech --run "script.js" "projeto.qet"
```
Requer a variável de ambiente `QET_ENABLE_SCRIPTING=1`.
No headless o projeto é reaberto do disco; use `CFG.salvar = true` para gravar.

---

## 2. Onde informar os dados (a API não abre campo de digitação)

A API de script do QElectroTech **não permite diálogos de entrada**. Por isso os
scripts leem os dados dos **campos nativos do próprio elemento**:

**Duplo clique no elemento → "Informações do elemento"**

| Campo no diálogo | Chave (`QETInformation`) | Uso |
|---|---|---|
| Tensão nominal (Tension nominale) | `voltage_rating` | tensão em V |
| Corrente nominal (Courant nominal) | `current_rating` | corrente em A |
| Comentário (Commentaire) | `comment` | distância em m |
| Notas (Notes) | `notes` | texto livre |

Se o dado não estiver no elemento, o script usa o **fallback do bloco `CFG`**
(no topo do arquivo). Se faltar em ambos, ele mostra uma **mensagem instrutiva**
dizendo exatamente qual campo preencher e onde.

O mapeamento campo↔função é configurável:

```js
campo_tensao_info:    "voltage_rating",
campo_corrente_info:  "current_rating",
campo_distancia_info: "comment",
```

---

## 3. Parâmetros do `dimensionar_cabo.js` (NBR 5410)

### Entrada elétrica
| Chave | Padrão | Descrição |
|---|---|---|
| `tensao_v` | 380 | tensão (V) usada se o elemento não tiver |
| `potencia_w` | 0 | se > 0 e sem corrente, calcula a corrente |
| `corrente_a` | 0 | tem prioridade sobre o campo do elemento |
| `fator_potencia` | 0.85 | cos φ |
| `fases` | 0 | 0 = automático pelo nº de condutores; 1/2/3 força |

### Instalação
| Chave | Padrão | Descrição |
|---|---|---|
| `distancia_m` | 25 | distância (m) se o elemento não tiver |
| `material` | `Cu` | `Cu` ou `Al` |
| `isolacao` | `PVC` | `PVC` (70 °C) ou `XLPE` (90 °C) |
| `metodo` | `B1` | NBR 5410: `A1 A2 B1 B2 C E F` |
| `temperatura_c` | 30 | temperatura ambiente (°C) |
| `agrupamento` | 1 | nº de circuitos agrupados |
| `queda_max_pct` | 4 | queda máxima (NBR 5410 Tab.46) |
| `bitola_minima` | 2.5 | bitola mínima adotada |

### Comportamento
| Chave | Padrão | Descrição |
|---|---|---|
| `campo_distancia` | `cable` | campo do condutor onde gravar a distância: `cable`, `tension_protocol`, `section`, `none` |
| `gravar_cor` | true | grava cor por fase/neutro/terra |
| `excluir_terra` | true | não conta o PE no nº de condutores ativos |
| `pe_mesma_bitola` | true | PE recebe a mesma bitola |
| `salvar` | false | grava em disco (só faz sentido no headless) |
| `alvoTag` | "" | só para teste headless: label do elemento |

### Regra de fases
- 3 condutores ativos → trifásico (fator √3)
- 2 condutores → bifásico/monofásico (fator 2)
- 1 condutor → tratado como 2 (fase + retorno, fator 2)

### O que é gravado no condutor
- `conductor_section` → bitola adotada (mm²)
- `conductor_color` → cor (fases NBR 5410: Preto/Vermelho/Branco/Cinza; neutro: Azul; PE: Verde-amarelo)
- distância → no campo escolhido em `campo_distancia`

### Padrão de cores NBR 5410 (ajustável no topo do script)
```js
CORES_FASE = ["Preto", "Vermelho", "Branco", "Cinza"]; // fase: qualquer cor, exceto azul/verde/amarelo
COR_NEUTRO = "Azul";          // NBR: azul-claro
COR_TERRA  = "Verde-amarelo"; // NBR: verde ou verde-amarelo
```

---

## 4. Tabelas normativas embutidas

- `SECOES`: 1,5 → 240 mm²
- `AMP_PVC[metodo][3|2]`: ampacidade por método e nº de condutores carregados
- `FATOR_TEMP_PVC` / `FATOR_TEMP_XLPE`: correção de temperatura
- `FATOR_AGRUP`: correção de agrupamento

> São **referência**. Confira com a norma vigente e o responsável técnico.

---

## 5. Limitações conhecidas

- `setConductorProperty` aplica ao **potencial inteiro** e só funciona em
  terminal com **exatamente 1 condutor**.
- Não há campo nativo de **comprimento** no condutor — por isso gravamos a
  distância em `cable`/`tension_protocol`/`section` (configurável).
- Scripts rodam em uma única execução (sem interação e sem rede); timeout de 30 s.

---

## 6. Criando novos scripts

1. Copie um script existente como modelo.
2. Defina um bloco `CFG` no topo com os parâmetros ajustáveis.
3. Leia/escreva dados via objeto global `qet` (o mesmo do editor).
4. Ao faltar dado, mostre mensagem instrutiva (veja `mensagemInstrucoes`).
5. Valide headless antes: `QElectroTech.exe --run "script.js" "copia.qet"`
   (use uma **cópia** do projeto, nunca o original).

Para contribuir com novos elementos ou scripts, consulte `CONTRIBUTING.md` e `README.md` na raiz do repositório.

---

## 7. Sincronizacao entre PCs (repositorio git)

O repositorio guarda tudo o que e compartilhado:

- `elements/` — colecao de elementos (o QElectroTech usa como colecao `custom`).
- `script/` — scripts de automacao e botoes (`.js`) + estes utilitarios.

Para configurar um PC novo (ou o de casa):

```powershell
# clone o repositorio (ou aponte para a pasta que ja tem o repo)
git clone <url-do-repositorio> elementos-qelectrotech
cd elementos-qelectrotech\script
powershell -ExecutionPolicy Bypass -File .\configurar-qet.ps1
```

O `configurar-qet.ps1` aponta a colecao custom do QElectroTech para `<repo>\elements`,
habilita scripts, copia os `.js` mais recentes nos dois sentidos e registra a tarefa
agendada `QET Sincronizar Scripts` (a cada 24 horas, uma vez ao dia), que roda `sincronizar.ps1`
atraves de `executar-oculto.vbs` (janela oculta, sem terminal piscando).

Depois disso:
- `sincronizar.ps1` copia nos dois sentidos os `.js` mais recentes entre `<repo>\script`
  e a pasta local de scripts do QElectroTech; ao criar/editar um script em qualquer lado,
  o outro recebe a versao mais nova.
- Elementos criados dentro de `<repo>\elements` aparecem automaticamente nos dois PCs
  apos o `git pull`/`git push` (ou sincronizacao da pasta de rede).
- Para rodar sem tarefa agendada: `powershell -ExecutionPolicy Bypass -File .\sincronizar.ps1`.

Parametros opcionais: `-RepoPath` (caminho do repositorio), `-LocalScripts` (pasta local
de scripts do QET) no `sincronizar.ps1`; `-TaskName`, `-IntervalMinutes` e `-SkipTask`
no `configurar-qet.ps1`.
