# LocadoraVendaVeiculos.Api

Projeto acadêmico em ASP.NET Core com Entity Framework Core, SQL Server Express e Swagger.

## Escopo desta entrega

Esta versão atende à **Etapa 2 - Implementação do Backend**, contemplando:

- API RESTful em ASP.NET Core;
- integração com SQL Server Express via Entity Framework Core;
- endpoints CRUD para `Fabricante`, `Veiculo`, `Cliente`, `Aluguel` e `Venda`;
- validação de entrada por DTOs e Data Annotations;
- validação de CPF e placa;
- tratamento global de exceções com `ProblemDetails`;
- respostas de erro padronizadas;
- 5 filtros com joins, utilizando **INNER JOIN** e **LEFT JOIN**;
- Swagger configurado para testes.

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

## Observação importante

Neste ambiente eu **não consegui executar `dotnet build` ou `dotnet run`**, porque o SDK do .NET não está instalado no container. A entrega foi atualizada integralmente nos arquivos-fonte, mas a validação final precisa ser feita na sua máquina com o SDK instalado.
