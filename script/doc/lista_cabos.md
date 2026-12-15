# `lista_cabos.js` — guia detalhado

Lista **todos os condutores** do projeto com bitola, cor, comprimento e função;
agrupa e **soma os comprimentos** por (seção | cor); e aponta o que está **faltando**
(QC) antes de fechar o projeto.

- Arquivo: `script/lista_cabos.js`
- Alvo: **todo o projeto** (não depende de seleção).
- Não é memorial de cálculo: é a **lista consolidada de cabos** para compras/orçamento.

---

## 1. Quando usar

No **fim** do desenvolvimento, depois de rodar `padronizar_cores.js`
(para ter cor) e `dimensionar_cabo.js` (para ter bitola + distância).

---

## 2. O que SELECIONAR

**Nada.** Rode o script direto (GUI: menu **Exécuter un script JavaScript...**).
Ele varre o projeto inteiro.

---

## 3. O que EDITAR antes de rodar (opcional)

Ajuste no bloco `CFG`:

| Chave | Padrão | Descrição |
|---|---|---|
| `campos_distancia` | `["cable"]` | campos do condutor onde procurar o comprimento, em ordem. `cable` é onde o `dimensionar_cabo.js` grava |
| `exportar` | `""` | caminho de um `.csv` para gerar o **export nativo** de cabos (com cor e seção por fio, sem comprimento) |
| `salvar` | `false` | grava em disco (só headless) |

> **Importante:** só são aceitos como distância valores que sejam **número puro**
> (com `m`/`mts`/`metros` opcional) — ex.: `25`, `25 m`. Textos como `220`, `24`,
> `BT DOWN MIX 37` **não** entram (evita inflar o total). Por isso o padrão é só `cable`.

---

## 4. Como o script lê (fonte dos dados)

1. Consulta a view `wiring_list_view` (1 linha por condutor):
   `conductor_uuid, diagram_position, from_element_*, to_element_*, wire_number`.
2. Descobre a **folha** de cada término (mapa `uuid → folha`).
3. Acha o **terminal** cujo `num` == `wire_number` e lê no condutor:
   - `conductor_section` → bitola
   - `conductor_color` → cor
   - comprimento → primeiro valor numérico em `CFG.campos_distancia`
4. Agrupa por `seção | cor`, somando os comprimentos.

---

## 5. O que o script GRAVA

**Nada no diagrama** (script de leitura). Só gera **saída**:

- Lista detalhada no **log** (uma linha por condutor).
- **Totais por seção | cor** e **QC** na caixa de mensagem.
- (Opcional) arquivo CSV via `exportar` (export nativo do QET).

---

## 6. Saída / relatório

Resumo exibido:

```
Lista de cabos:
condutores: 579
comprimento total: 261.0 m

SEM secao: 0 | SEM cor: 330 | SEM distancia: 570

Totais por secao/cor:
  2.5 | Preto: 1 cond / 25.0 m
  2.5 | Vermelho: 1 cond / 25.0 m
  2.5 | Branco: 1 cond / 25.0 m
  2.5 | Verde-amarelo: 4 cond / 0.0 m
  sem-secao | Azul: 32 cond / 0.0 m
  ...
```

- **SEM cor / SEM secao / SEM distancia** = pendências de QC a resolver
  (`padronizar_cores.js` e `dimensionar_cabo.js`).
- O **PE** costuma aparecer sem comprimento (`0.0 m`) por padrão — some à parte.

---

## 7. Exemplo prático

1. Rode `padronizar_cores.js` (aplicando).
2. Rode `dimensionar_cabo.js` nos circuitos (grava bitola/cor/distância).
3. Rode `lista_cabos.js`.
4. Resolva as pendências de QC e, se quiser, rode com `exportar` preenchido.

---

## 8. Limitações

- Sem campo nativo de comprimento: depende da distância gravada pelo `dimensionar_cabo.js`.
- Só terminais com **exatamente 1 condutor**.
- `from_terminal`/`to_terminal` da view vêm vazios neste projeto; o script contorna
  casando `wire_number` com o `num` do terminal.
- Termos elétricos que são **barras sem rótulo** aparecem como `({uuid})`.
- Execução única; **timeout de 30 s**.

---

## 9. Checklist de uso

- [ ] Rodou `padronizar_cores.js` antes (cores).
- [ ] Rodou `dimensionar_cabo.js` nos circuitos (bitola + distância).
- [ ] `CFG.campos_distancia` aponta para o campo correto (padrão `cable`).
- [ ] Rodou `lista_cabos.js` e revisou **SEM cor / SEM secao / SEM distancia**.
- [ ] (Opcional) preencheu `CFG.exportar` e conferiu o CSV.
