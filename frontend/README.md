# Frontend - Parreiras Auto

Aplicacao React + TypeScript para o painel administrativo da Parreiras Auto.

Design no Figma:

[ParreirasAuto](https://www.figma.com/design/neWpjKRHHXibZ0Xf4qjEls/ParreirasAuto?node-id=3-15&t=n7OIruTCetOg2uPZ-0)

## Tecnologias

- React
- TypeScript
- Vite
- React Router
- Lucide React
- Chart.js
- jsPDF
- html2canvas

## Telas

- Dashboard
- Clientes
- Veiculos
- Fabricantes
- Alugueis
- Vendas
- Relatorios

As telas de `Alugueis` e `Vendas` possuem botao `Relatorio`, que abre um modal com estatisticas e graficos. Dentro do modal e possivel exportar:

- PDF com captura visual do relatorio
- CSV para uso em Excel, Google Sheets ou ferramentas semelhantes

## Arquitetura

Cada tela possui sua propria estrutura:

```text
src/pages/[page]/
├── components/
├── hooks/
├── models/
├── services/
└── index.ts
```

Estruturas compartilhadas:

```text
src/shared/
├── components/
├── layouts/
├── models/
└── utils/
```

Arquivos de marca e assets:

```text
src/assets/
├── brand/
├── fonts/
└── index.ts
```

## Marca

A configuracao principal da marca fica em:

```text
src/assets/brand/brand.config.ts
```

O componente reutilizavel da logo fica em:

```text
src/assets/brand/BrandLogo.tsx
```

Para trocar a logo, altere o import e os valores em `brand.config.ts`. As telas devem usar `BrandLogo`, evitando imports diretos do arquivo SVG.

As imagens de marca foram mantidas como SVGs com fundo transparente e sao consumidas pelo componente `BrandLogo`.

## Fontes

As fontes do pacote `sound_wave_2.zip` foram adicionadas em:

```text
src/assets/fonts/sound-wave/
```

Elas sao registradas em `src/styles/index.css` como:

- `Sound Wave`
- `Sound Wave Racing`

A fonte `RushDriver-Italic.otf`, vinda de `rush_driver.zip`, foi adicionada em:

```text
src/assets/fonts/rush-driver/
```

Ela e usada para numeros e simbolos numericos por meio da fonte:

- `Rush Driver`

O uso principal fica centralizado nas variaveis CSS:

```css
--font-brand
--font-numeric
--font-ui
```

## Scripts

Instalar dependencias:

```bash
npm install
```

Rodar em desenvolvimento:

```bash
npm run dev
```

Build de producao:

```bash
npm run build
```

Lint:

```bash
npm run lint
```

## Imagens dos veiculos

O backend armazena as imagens fisicamente em:

```text
LocadoraVendaVeiculos/wwwroot/uploads/veiculos/
```

No SQL Server ficam apenas os metadados da imagem, como URL, nome do arquivo, tamanho, tipo MIME e indicador de imagem principal. O frontend consome `imageUrl`/`images` no model de veiculo e exibe a foto no card quando existir.
