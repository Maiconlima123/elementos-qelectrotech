# `padronizar_cores.js` — guia detalhado

Preenche a **cor dos condutores** (fases, neutro, terra) segundo a **NBR 5410**,
para que os relatórios possam ser agrupados por cor além da bitola.

- Arquivo: `script/padronizar_cores.js`
- Alvo: **todos os condutores do projeto** (não depende de seleção) ou **um elemento** via `CFG.alvoTag`.

---

## 1. Quando usar

Rode **antes** de fechar o projeto / gerar a lista de cabos, para garantir que
todo condutor tenha cor. Sem cor, o `lista_cabos.js` agrupa tudo em `sem-cor`.

---

## 2. O que SELECIONAR

| Situação | Ação |
|---|---|
| Uso normal | **Não precisa selecionar nada** — o script percorre todas as folhas. |
| Teste em 1 elemento | Defina `CFG.alvoTag = "LABEL"` (ex.: `"BOMBA_EXTERNA_05"`). |
| Simulação (sem editar) | `CFG.aplicar = false` — mostra o que faria. |

> **Aviso:** ele ignora a seleção da tela; sempre varre o projeto inteiro (salvo `alvoTag`).

---

## 3. O que EDITAR antes de rodar (opcional)

Você ajusta no bloco `CFG` (no topo do arquivo) e/ou nos dados do elemento:

| Onde | O que | Para quê |
|---|---|---|
| `CFG.cor_por_funcao` | mapa `função → cor` (ex.: `{"24V":"Vermelho"}`) | pintar por função/tensão do condutor |
| `CFG.padrao_carga` | regex de cargas (motor/bomba/válvula…) | ativar a heurística de carga |
| `CFG.cores_fase` | lista de cores de fase | ajustar o padrão NBR |
| `CFG.sobrescrever` | `true` | repintar condutores que já têm cor |
| Campo `designation` do elemento | texto | ajuda a heurística de carga (regex) |

---

## 4. Parâmetros do bloco `CFG`

| Chave | Padrão | Descrição |
|---|---|---|
| `aplicar` | `true` | `false` = **simulação** (mostra, não edita) |
| `sobrescrever` | `false` | `false` = só pinta condutor **sem** cor |
| `heuristica_carga` | `true` | colorir cargas (motor/válvula) por ordem dos terminais |
| `padrao_carga` | `"MOTOR\|BOMBA\|VALV\|BOIA\|SENS\|CARGA\|AQUEC\|RESIST\|ELETROVALV\|SOLENOID"` | regex de nomes de carga |
| `cor_terra` | `"Verde-amarelo"` | cor do PE (NBR: verde ou verde-amarelo) |
| `cor_neutro` | `"Azul"` | cor do neutro (NBR: azul-claro) |
| `cores_fase` | `["Preto","Vermelho","Branco","Cinza"]` | cores de fase (NBR 5410) |
| `cor_por_funcao` | `{}` | mapa `texto-da-função → cor` (prioritário) |
| `salvar` | `false` | grava em disco (só headless) |
| `alvoTag` | `""` | limita a 1 elemento (teste) |

---

## 5. Como o script identifica a cor (nesta ordem)

1. **`cor_por_funcao`** — se a função/tensão do condutor casar com uma chave do mapa.
2. **Classificação por nº do fio / nome do borne / função / cor atual**:
   - `L1/R/U`, `L2/S/V`, `L3/T/W` → **fase**
   - `N` / neutro / azul → **neutro**
   - `PE` / terra / verde / amarelo → **terra**
   - nomes de cor (preto, vermelho, branco, cinza…) também classificam fase
3. **Heurística de carga** (se `heuristica_carga` e o elemento casar `padrao_carga`),
   para códigos não reconhecidos (ex.: `51/52/53` de relé térmico):
   - **3+** fios sem terra → fases
   - **2** fios sem terra → `[fase, neutro]`
   - **1** fio → fase
   - o **PE** é sempre Verde-amarelo

Na fase, a cor é escolhida por `faseIdx` (L1→Preto, L2→Vermelho, L3→Branco) ou,
na falta, pela **ordem** do terminal (`faseCount % 3`).

---

## 6. O que o script GRAVA (o que é editado)

Edita apenas o **condutor** (propriedade `conductor_color`). **Não altera** o
elemento, a bitola nem a distância.

- Só grava se o condutor **não tem cor** (padrão) ou se `sobrescrever = true`.
- `Ctrl+Z` desfaz.

---

## 7. Relatório / resumo

No fim mostra (e grava no log a lista detalhada):

```
Padronizar cores (APLICADO):
condutores vistos: 702
alterados: 96
pulados (já tinham cor): ...
não identificados: 458
```

**Não identificados** = normalmente circuitos de **comando** (24 V, botões,
sinal) que não têm semântica de fase/neutro/terra. Por padrão são deixados em
branco (não invente cor para eles). Use `cor_por_funcao` se quiser tratá-los.

---

## 8. Exemplo prático

1. (Opcional) Ajuste `cores_fase`, `cor_por_funcao`, `padrao_carga`.
2. Rode primeiro com `CFG.aplicar = false` para **simular** e ver o resultado.
3. Confira o resumo e o log.
4. Mude para `CFG.aplicar = true` e rode de novo.
5. Rode `lista_cabos.js` para ver os totais por cor.

---

## 9. Limitações

- Circuitos de comando sem semântica de fase ficam **não identificados** (por projeto).
- Só terminais com **exatamente 1 condutor**.
- `setConductorProperty` aplica ao **potencial inteiro**.
- Execução única; **timeout de 30 s** (projetos muito grandes: rode por folha com `alvoTag`).

---

## 10. Checklist de uso

- [ ] Projeto salvo / em cópia.
- [ ] `cores_fase`, `cor_neutro`, `cor_terra` conferidos com o padrão da empresa.
- [ ] Rodou em **simulação** e revisou.
- [ ] Rodou aplicando.
- [ ] Conferiu quantos ficaram **não identificados** (comando).
- [ ] Rodou `lista_cabos.js` em seguida.
