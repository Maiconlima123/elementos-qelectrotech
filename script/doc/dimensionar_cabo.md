# `dimensionar_cabo.js` — guia detalhado

Dimensiona a **bitola** dos condutores ligados a um elemento, pela **NBR 5410**
(ampacidade + queda de tensão), e grava o resultado no próprio projeto.

- Arquivo: `script/dimensionar_cabo.js`
- Versão: v3
- Norma: NBR 5410 (tabelas 36, 40, 42 e 46 — **referência**, valide com o responsável técnico)

---

## 1. Quando usar

Use **por circuito**, no trecho de **cabo final** (saída do painel → carga: motor,
bomba, válvula, resistência…), depois de saber a **tensão**, a **corrente** (ou
potência) e a **distância**.

Não use para dimensionar o projeto inteiro de uma vez (exige configurar cada
elemento). O script foi feito para ser rodado **circuito a circuito**.

---

## 2. O que SELECIONAR

| Situação | Ação |
|---|---|
| Uso normal (GUI) | **Selecione na tela 1 elemento** (relé térmico, contator, carga ou motor) e rode o script. |
| Vários elementos | Pode selecionar mais de um **na mesma folha** — o script dimensiona cada um. |
| Nada selecionado | O script avisa: "Nenhum elemento selecionado". |
| Teste headless | Use `CFG.alvoTag = "LABEL"` (não depende de seleção). |

> O script lê os **terminais com exatamente 1 condutor**. Terminais com 0 ou
> mais de 1 condutor são ignorados (limitação da API).

---

## 3. O que EDITAR antes de rodar (dados de entrada)

Você informa os dados **no próprio elemento** — duplo clique → **"Informações do elemento"**:

| Campo no diálogo | Chave | Significado | Exemplo |
|---|---|---|---|
| Tensão nominal (Tension nominale) | `voltage_rating` | tensão em volts | `380` |
| Corrente nominal (Courant nominal) | `current_rating` | corrente em ampères | `9.83` |
| Comentário (Commentaire) | `comment` | distância em metros | `25` |

- Basta **tensão + corrente**, ou **tensão + potência** (no `CFG`).
- O mapeamento campo↔função é ajustável em `CFG.campo_tensao_info`,
  `CFG.campo_corrente_info`, `CFG.campo_distancia_info`.
- Se faltar dado no elemento **e** no `CFG`, o script mostra uma **mensagem
  instrutiva** dizendo exatamente qual campo preencher e onde.

**Prioridade dos dados, por elemento:**

```
tensão    = campo do elemento (voltage_rating)  >  CFG.tensao_v
corrente  = CFG.corrente_a  >  campo do elemento (current_rating)
            >  CFG.potencia_w / (kf × tensão × cos φ)
distância = campo do elemento (comment)  >  CFG.distancia_m
```

O relatório mostra a origem de cada dado: `V=380(info) | I=9.83A(info) | L=25m(info)`.

---

## 4. Parâmetros do bloco `CFG`

### 4.1 Mapeamento dos campos do elemento
| Chave | Padrão | Descrição |
|---|---|---|
| `campo_tensao_info` | `"voltage_rating"` | chave do campo de tensão no elemento |
| `campo_corrente_info` | `"current_rating"` | chave do campo de corrente no elemento |
| `campo_distancia_info` | `"comment"` | chave do campo de distância no elemento |

### 4.2 Entrada elétrica (fallback)
| Chave | Padrão | Descrição |
|---|---|---|
| `tensao_v` | `380` | tensão usada se o elemento não tiver |
| `potencia_w` | `0` | se > 0 e sem corrente, calcula a corrente |
| `corrente_a` | `0` | tem prioridade sobre o campo do elemento |
| `fator_potencia` | `0.85` | cos φ |
| `fases` | `0` | `0` = automático pelo nº de condutores; `1`/`2`/`3` força |

### 4.3 Instalação
| Chave | Padrão | Descrição |
|---|---|---|
| `distancia_m` | `25` | distância usada se o elemento não tiver |
| `material` | `"Cu"` | `Cu` ou `Al` |
| `isolacao` | `"PVC"` | `PVC` (70 °C) ou `XLPE` (90 °C) |
| `metodo` | `"B1"` | NBR 5410: `A1 A2 B1 B2 C E F` |
| `temperatura_c` | `30` | temperatura ambiente (°C) |
| `agrupamento` | `1` | nº de circuitos agrupados |
| `queda_max_pct` | `4` | queda máxima (NBR 5410 Tab.46) |
| `bitola_minima` | `2.5` | bitola mínima adotada (mm²) |

### 4.4 Comportamento / gravação
| Chave | Padrão | Descrição |
|---|---|---|
| `campo_distancia` | `"cable"` | campo do **condutor** onde gravar a distância: `cable`, `tension_protocol`, `section`, `none` |
| `gravar_cor` | `true` | grava a cor (fase/neutro/terra) |
| `excluir_terra` | `true` | não conta o PE no nº de condutores ativos |
| `pe_mesma_bitola` | `true` | o PE recebe a mesma bitola |
| `salvar` | `false` | grava em disco (só faz sentido no headless) |
| `alvoTag` | `""` | só para teste headless: label do elemento |

---

## 5. O que o script GRAVA (o que é editado)

Edita os **condutores ligados aos terminais do elemento** (não edita o elemento):

| No condutor | Propriedade | Valor |
|---|---|---|
| bitola | `conductor_section` | seção adotada (mm²) |
| cor | `conductor_color` | fase (Preto/Vermelho/Branco/Cinza), neutro (Azul) ou PE (Verde-amarelo) |
| distância | campo de `CFG.campo_distancia` | `"<L> m"` |
| PE | `conductor_section` + `conductor_color` | mesma bitola + Verde-amarelo |

> `setConductorProperty` aplica ao **potencial inteiro** (todo o trecho elétrico
> ligado) — eletricamente correto. `Ctrl+Z` desfaz.

---

## 6. Como a bitola é escolhida

1. **Corrente** `I` (do campo, do `CFG.corrente_a` ou de `potencia_w`).
2. **Fatores**: `kCorr = kTemperatura × kAgrupamento`; `Ibase = I / kCorr`.
3. **Seção por ampacidade** (`sAmp`): menor seção cuja ampacidade ≥ `Ibase`.
4. **Seção por queda** (`sQueda`): `kQueda × ρ × L × I × cosφ / dvMax`, com
   `dvMax = tensão × queda_max_pct/100` e `ρ` corrigido pela temperatura de operação.
5. **Adotada** `sFinal = máx(sAmp, arredonda(sQueda), bitola_minima)`, padronizada
   para seção comercial.

**Regra de fases:** 3 condutores ativos → trifásico (√3); 2 → bifásico/monofásico
(fator 2); 1 → tratado como 2 (fase + retorno, fator 2).

---

## 7. Relatório

Cada elemento gera uma linha (no log e na caixa de mensagem):

```
BOMBA_EXTERNA_05 | folha 0 | 3F (3 cond.) | V=380(info) | I=9.83A(info) | L=25m(info)
  | amp=1.5 | queda=1.5 | ADOTADA=2.5 mm2 | dv=0.79% | terminais 0,1,2
```

---

## 8. Exemplo prático

1. Duplo clique no motor → **Informações do elemento**:
   Tensão `380`, Corrente `9.83`, Comentário `25`.
2. Selecione o motor na tela.
3. Menu **Exécuter un script JavaScript...** → `dimensionar_cabo.js`.
4. Resultado: tomada de força `2.5 mm²`, cores Preto/Vermelho/Branco + PE
   verde-amarelo, distância `25 m` gravada no campo `cable`.
5. **Ctrl+Z** desfaz, se precisar.

---

## 9. Limitações

- Não abre campo de digitação (a API não permite diálogos) — use os campos do elemento.
- Só terminais com **exatamente 1 condutor**.
- Não há campo nativo de comprimento; a distância é gravada em `cable`/`tension_protocol`/`section`.
- Execução única, sem interação e sem rede; **timeout de 30 s**.
- Tabelas de ampacidade são **referência** — não substituem o projeto do responsável técnico.

---

## 10. Checklist de uso

- [ ] Projeto **salvo** (ou trabalhe em uma cópia).
- [ ] Elemento com tensão (e corrente ou potência) e distância preenchidas.
- [ ] `CFG.metodo`, `isolacao`, `temperatura_c`, `agrupamento` conferidos.
- [ ] Elemento selecionado na tela.
- [ ] Rodou e conferiu o relatório (bitola × queda).
- [ ] Rodou depois o `lista_cabos.js` para os totais.
