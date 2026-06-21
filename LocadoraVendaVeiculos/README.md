# LocadoraVendaVeiculos.Api

Projeto acadêmico em ASP.NET Core com Entity Framework Core, SQL Server Express e Swagger.

## Escopo desta entrega

Esta versão atende a **Etapa 2 - Implementação do Backend** e a **Etapa 3 - Testes e Documentação**, contemplando:

- API RESTful em ASP.NET Core;
- integração com SQL Server Express via Entity Framework Core;
- endpoints CRUD para `Fabricante`, `Veiculo`, `Cliente`, `Aluguel` e `Venda`;
- validação de entrada por DTOs e Data Annotations;
- validação de CPF e placa;
- upload de imagens para veículos, com metadados salvos no SQL Server;
- tratamento global de exceções com `ProblemDetails`;
- respostas de erro padronizadas;
- 5 filtros com joins, utilizando **INNER JOIN** e **LEFT JOIN**;
- Swagger configurado para testes;
- documentação de endpoints com comentários XML e códigos de resposta;
- testes automatizados de integração com evidências registradas.

## Tecnologias utilizadas

- .NET 10
- ASP.NET Core
- Entity Framework Core 10
- SQL Server Express
- Swagger / Swashbuckle

## Requisitos

- .NET 10 SDK
- SQL Server Express
- ferramenta `dotnet-ef` na versão 10.0.5

## Como executar

1. Ajuste a connection string em `appsettings.json` se necessário.
2. No terminal, dentro da pasta do projeto, execute:

```bash
dotnet restore .\LocadoraVendaVeiculos.Api.csproj
dotnet build .\LocadoraVendaVeiculos.Api.csproj
dotnet ef database update --project .\LocadoraVendaVeiculos.Api.csproj
dotnet run --project .\LocadoraVendaVeiculos.Api.csproj
```

3. Abra o Swagger:

- `https://localhost:7169/swagger`
- `http://localhost:5191/swagger`

## Estrutura principal

- `Models/` → entidades do domínio
- `Data/ApplicationContext.cs` → `DbContext` e configuração relacional
- `DTOs/` → contratos de entrada e saída da API
- `Controllers/` → endpoints CRUD e filtros
- `Validators/` → validações customizadas
- `Middlewares/` → tratamento global de exceções

## Entidades atendidas

### Fabricante
- FabricanteId
- Nome
- PaisOrigem

### Veiculo
- VeiculoId
- Placa
- Modelo
- AnoFabricacao
- Quilometragem
- PrecoVenda
- DisponivelParaLocacao
- DisponivelParaVenda
- FabricanteId

### VeiculoImagem
- VeiculoImagemId
- VeiculoId
- NomeArquivo
- Url
- ContentType
- TamanhoBytes
- Principal
- CriadoEm

### Cliente
- ClienteId
- Nome
- Cpf
- Email
- Telefone

### Aluguel
- AluguelId
- DataRetirada
- DataPrevistaDevolucao
- DataDevolucao
- QuilometragemInicial
- QuilometragemFinal
- ValorDiaria
- ValorTotal
- ClienteId
- VeiculoId

### Venda
- VendaId
- DataVenda
- ValorVenda
- FormaPagamento
- ClienteId
- VeiculoId

## CRUDs implementados

Todos os controladores possuem operações:

- `GET /api/[entidade]`
- `GET /api/[entidade]/{id}`
- `POST /api/[entidade]`
- `PUT /api/[entidade]/{id}`
- `DELETE /api/[entidade]/{id}`

Entidades com CRUD completo:

- `Fabricantes`
- `Veiculos`
- `Clientes`
- `Alugueis`
- `Vendas`

## Regras e validações implementadas

- nome de fabricante único;
- placa de veículo única e validada;
- CPF validado com dígitos verificadores;
- e-mail único por cliente;
- ano de fabricação mínimo;
- quilometragem e valores monetários não negativos;
- aluguel com datas coerentes;
- aluguel com cálculo automático do valor total;
- devolução exige quilometragem final;
- veículo vendido não pode ser alugado;
- veículo com aluguel ativo não pode ser vendido;
- exclusões bloqueadas quando houver vínculos relacionais.

## Filtros com joins

### 1. `GET /api/filtros/veiculos-por-fabricante`
**Join utilizado:** INNER JOIN entre `Veiculos` e `Fabricantes`.

Parâmetro opcional:
- `fabricante`

### 2. `GET /api/filtros/alugueis-ativos-por-cliente`
**Join utilizado:** INNER JOIN entre `Alugueis`, `Clientes` e `Veiculos`.

Parâmetro opcional:
- `cliente`

### 3. `GET /api/filtros/veiculos-disponiveis-sem-venda`
**Join utilizado:** LEFT JOIN entre `Veiculos`, `Fabricantes` e `Vendas`.

### 4. `GET /api/filtros/clientes-resumo-transacoes`
**Join utilizado:** LEFT JOIN entre `Clientes`, `Alugueis` e `Vendas`.

### 5. `GET /api/filtros/faturamento-por-fabricante`
**Join utilizado:** LEFT JOIN entre `Fabricantes`, `Veiculos` e `Vendas`.

## Documentação das APIs

### Fabricantes

| Método | Rota | Parâmetros | Respostas |
|---|---|---|---|
| GET | `/api/Fabricantes` | - | 200 |
| GET | `/api/Fabricantes/{id}` | `id` (int) | 200, 404 |
| POST | `/api/Fabricantes` | body `FabricanteRequestDto` | 201, 400, 409 |
| PUT | `/api/Fabricantes/{id}` | `id` (int), body `FabricanteRequestDto` | 200, 404, 409 |
| DELETE | `/api/Fabricantes/{id}` | `id` (int) | 204, 404, 409 |

### Veículos

| Método | Rota | Parâmetros | Respostas |
|---|---|---|---|
| GET | `/api/Veiculos` | - | 200 |
| GET | `/api/Veiculos/{id}` | `id` (int) | 200, 404 |
| POST | `/api/Veiculos` | body `VeiculoRequestDto` | 201, 400, 404, 409 |
| PUT | `/api/Veiculos/{id}` | `id` (int), body `VeiculoRequestDto` | 200, 400, 404, 409 |
| DELETE | `/api/Veiculos/{id}` | `id` (int) | 204, 404, 409 |
| GET | `/api/Veiculos/{id}/imagens` | `id` (int) | 200, 404 |
| POST | `/api/Veiculos/{id}/imagens` | `id` (int), form-data `arquivo`, `principal` | 201, 400, 404 |
| DELETE | `/api/Veiculos/{id}/imagens/{imagemId}` | `id` (int), `imagemId` (int) | 204, 404 |

### Clientes

| Método | Rota | Parâmetros | Respostas |
|---|---|---|---|
| GET | `/api/Clientes` | - | 200 |
| GET | `/api/Clientes/{id}` | `id` (int) | 200, 404 |
| POST | `/api/Clientes` | body `ClienteRequestDto` | 201, 400, 409 |
| PUT | `/api/Clientes/{id}` | `id` (int), body `ClienteRequestDto` | 200, 404, 409 |
| DELETE | `/api/Clientes/{id}` | `id` (int) | 204, 404, 409 |

### Aluguéis

| Método | Rota | Parâmetros | Respostas |
|---|---|---|---|
| GET | `/api/Alugueis` | - | 200 |
| GET | `/api/Alugueis/{id}` | `id` (int) | 200, 404 |
| POST | `/api/Alugueis` | body `AluguelRequestDto` | 201, 400, 404, 409 |
| PUT | `/api/Alugueis/{id}` | `id` (int), body `AluguelRequestDto` | 200, 400, 404, 409 |
| DELETE | `/api/Alugueis/{id}` | `id` (int) | 204, 404 |

### Vendas

| Método | Rota | Parâmetros | Respostas |
|---|---|---|---|
| GET | `/api/Vendas` | - | 200 |
| GET | `/api/Vendas/{id}` | `id` (int) | 200, 404 |
| POST | `/api/Vendas` | body `VendaRequestDto` | 201, 400, 404, 409 |
| PUT | `/api/Vendas/{id}` | `id` (int), body `VendaRequestDto` | 200, 400, 404, 409 |
| DELETE | `/api/Vendas/{id}` | `id` (int) | 204, 404 |

### Filtros

| Método | Rota | Parâmetros | Respostas |
|---|---|---|---|
| GET | `/api/Filtros/veiculos-por-fabricante` | query opcional `fabricante` | 200 |
| GET | `/api/Filtros/alugueis-ativos-por-cliente` | query opcional `cliente` | 200 |
| GET | `/api/Filtros/veiculos-disponiveis-sem-venda` | - | 200 |
| GET | `/api/Filtros/clientes-resumo-transacoes` | - | 200 |
| GET | `/api/Filtros/faturamento-por-fabricante` | - | 200 |

## Testes e evidências

Foi criado o projeto de testes de integração `LocadoraVendaVeiculos.Api.Tests`, com cenários para Swagger, validação e endpoints de API.

Comando:

```bash
dotnet test .\LocadoraVendaVeiculos.sln
```

Resultado final executado:

- total: 4
- sucesso: 4
- falhas: 0

Evidências completas em: `ETAPA3_EVIDENCIAS.md`.
