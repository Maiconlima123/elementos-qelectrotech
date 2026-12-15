# Contributing / Contribuindo

Obrigado pelo interesse em contribuir com esta coleção de elementos e scripts para o
QElectroTech. / Thank you for your interest in contributing to this QElectroTech
elements and scripts collection.

## Estrutura / Structure

- `elements/` — elementos `.elmt` e arquivos `qet_directory` de categoria;
- `script/` — scripts JavaScript (`.js`) e utilitários (`.ps1`, `.vbs`);
- `script/doc/` — guias dos scripts clássicos.

Cada pasta de categoria em `elements/` deve ter um arquivo `qet_directory` com o nome de
exibição da categoria nas línguas suportadas.

## Nomes de arquivos e pastas / Naming

- Use nomes descritivos e estáveis, em minúsculas, sem acentos e sem espaços; prefira
  `snake_case` ou o padrão já usado na pasta de destino.
- Não renomeie arquivos existentes sem manter um alias/entrada compatível quando possível.
- Não inclua nomes de pessoas, empresas, clientes, caminhos locais ou marcas d'água de
  origem no nome do arquivo, no conteúdo do `.elmt` ou nos textos internos.
- Remova caminhos absolutos, nomes de usuário e URLs internas dos campos `<informations>`
  e `<name lang="...">` antes de enviar.

## Categorias / Categories

As categorias seguem as pastas de `elements/`:

- `Componentes/` — componentes com dados de BOM preenchidos, organizados em
  `01_Comando`, `02_Inversores`, `03_Automacao`;
- `Diagramas/` — símbolos elétricos (acessórios, bornes, botões, cabos, chaves, CLP,
  disjuntores, dispositivos de segurança, drivers, fontes, IHM, inversores, medidores,
  motores, predial, relés e contatores, sensores, sinaleiras, soft starters, tomadas e
  demais categorias existentes);
- `Layouts/` — elementos de layout de painel e infraestrutura.

Novos elementos devem ir para a categoria mais específica já existente; se criar uma
categoria nova, inclua o `qet_directory` correspondente e descreva no Pull Request.

## Idiomas / Languages

- Nos arquivos `.elmt`, o bloco `<names>` usa `<name lang="...">` com os códigos de idioma
  do QElectroTech (ex.: `pt`, `en`, `es`). Sempre que possível forneça ao menos `pt` e
  `en`; traduções adicionais são bem-vindas.
- Nos `qet_directory`, use `<name lang="pt">` e `<name lang="en">` para o nome da
  categoria.
- Documentação e Pull Requests podem ser escritos em português ou inglês.

## Dados de BOM / BOM metadata

Elementos em `Componentes/` devem vir com metadados de nomenclatura preenchidos no bloco
`<elementInformations>`:

- `manufacturer` — fabricante;
- `manufacturer_reference` — referência de fabricante;
- `model` — modelo;
- `description` — descrição técnica;
- `category` — categoria;
- `quantity` — quantidade (normalmente `1`).

Deixe o campo `label` vazio para o usuário numerar o elemento no projeto. Use
`exclude_from_bom=1` apenas em elementos auxiliares (por exemplo, a parte de potência de
um componente cujo controle já representa o item no BOM).

## Checklist antes de enviar / Pre-submit checklist

- [ ] Testei em cópia do projeto / I tested on a project copy;
- [ ] O `.elmt` abre no QElectroTech 0.200 sem erros;
- [ ] Não há dados pessoais, senhas, tokens, e-mails, telefones, CPF/CNPJ, nomes de
      clientes/empresas, usuários de rede ou caminhos locais/internos;
- [ ] Não incluí PDFs, arquivos `.qet`, backups, exportações ou arquivos temporários;
- [ ] O Pull Request descreve o que mudou e, se aplicável, lista as categorias afetadas.

## Licenciamento / Licensing

Ao contribuir, você concorda que suas contribuições sejam licenciadas nos mesmos termos do
projeto: elementos e documentação sob **CC BY 4.0** e scripts sob **MIT** (veja
[`LICENSE`](LICENSE)).
