# Parreiras Auto

Sistema academico para gestao de uma locadora e vendedora de veiculos.

O projeto possui uma API em ASP.NET Core e um frontend em React com TypeScript, pensado como painel administrativo para controlar clientes, fabricantes, veiculos, alugueis, vendas e relatorios.

## Design

O prototipo visual esta no Figma:

[ParreirasAuto](https://www.figma.com/design/neWpjKRHHXibZ0Xf4qjEls/ParreirasAuto?node-id=3-15&t=n7OIruTCetOg2uPZ-0)

## Estrutura

```text
.
├── LocadoraVendaVeiculos/   # API ASP.NET Core
├── frontend/                # Aplicacao React + TypeScript
└── docs/wireframes/         # Wireframes em SVG
```

## Backend

A API possui endpoints CRUD para:

- Fabricantes
- Veiculos
- Clientes
- Alugueis
- Vendas

Tambem possui filtros e relatorios para consultas com joins:

- Veiculos por fabricante
- Alugueis ativos por cliente
- Veiculos disponiveis sem venda
- Resumo de transacoes por cliente
- Faturamento por fabricante

### Imagens dos veiculos

As imagens dos carros sao salvas no sistema de arquivos em:

```text
LocadoraVendaVeiculos/wwwroot/uploads/veiculos/
```

O SQL Server armazena apenas os metadados na tabela `VeiculoImagens`:

- veiculo relacionado
- nome do arquivo
- URL publica
- tipo MIME
- tamanho em bytes
- indicador de imagem principal
- data de criacao

Esse modelo evita gravar arquivos pesados diretamente no banco e deixa a API entregar URLs estaticas para o frontend.

Endpoints adicionados:

```text
GET    /api/Veiculos/{id}/imagens
POST   /api/Veiculos/{id}/imagens
DELETE /api/Veiculos/{id}/imagens/{imagemId}
```

Para mais detalhes, veja [LocadoraVendaVeiculos/README.md](LocadoraVendaVeiculos/README.md).

## Frontend

O frontend foi criado com React, TypeScript e Vite.

Principais telas:

- Inicio / dashboard
- Clientes
- Veiculos
- Fabricantes
- Alugueis
- Vendas
- Relatorios

Arquitetura por tela:

```text
src/pages/nome-da-tela/
├── components/
├── hooks/
├── models/
├── services/
└── index.ts
```

Componentes compartilhados ficam em `src/shared`.

## Como rodar o frontend

```bash
cd frontend
npm install
npm run dev
```

URL padrao:

```text
http://127.0.0.1:5173
```

## Como rodar o backend

```bash
cd LocadoraVendaVeiculos
dotnet restore .\LocadoraVendaVeiculos.Api.csproj
dotnet build .\LocadoraVendaVeiculos.Api.csproj
dotnet run --project .\LocadoraVendaVeiculos.Api.csproj
```

Swagger:

```text
https://localhost:7169/swagger
http://localhost:5191/swagger
```
