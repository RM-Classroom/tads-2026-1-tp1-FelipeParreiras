# LocadoraVendaVeiculos.Api

Projeto acadêmico em ASP.NET Core com Entity Framework Core, SQL Server Express e Swagger.

## Escopo desta entrega

Esta entrega atende à **Etapa 1 - Modelagem do Banco de Dados**, contemplando:

- entidades `Fabricante`, `Veiculo`, `Cliente`, `Aluguel` e `Venda`;
- chaves primárias;
- chaves estrangeiras;
- restrições de integridade;
- classe `ApplicationContext` configurada para SQL Server Express;
- Swagger configurado.

## Atualização aplicada

O projeto foi atualizado para **.NET 10** com os pacotes compatíveis da linha atual:

- `TargetFramework`: `net10.0`
- `Microsoft.EntityFrameworkCore.SqlServer`: `10.0.5`
- `Microsoft.EntityFrameworkCore.Tools`: `10.0.5`
- `Swashbuckle.AspNetCore`: `10.1.7`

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
dotnet ef migrations add InitialCreate --project .\LocadoraVendaVeiculos.Api.csproj
dotnet ef database update --project .\LocadoraVendaVeiculos.Api.csproj
dotnet run --project .\LocadoraVendaVeiculos.Api.csproj
```

3. Se o `dotnet-ef` não estiver alinhado, atualize com:

```bash
dotnet tool update --global dotnet-ef --version 10.0.5
```

4. Abra o Swagger:

- `https://localhost:7169/swagger`
- ou `http://localhost:5191/swagger`

## Entidades

### Fabricante
- FabricanteId (PK)
- Nome
- PaisOrigem

### Veiculo
- VeiculoId (PK)
- Placa
- Modelo
- AnoFabricacao
- Quilometragem
- PrecoVenda
- DisponivelParaLocacao
- DisponivelParaVenda
- FabricanteId (FK)

### Cliente
- ClienteId (PK)
- Nome
- Cpf
- Email
- Telefone

### Aluguel
- AluguelId (PK)
- DataRetirada
- DataPrevistaDevolucao
- DataDevolucao
- QuilometragemInicial
- QuilometragemFinal
- ValorDiaria
- ValorTotal
- ClienteId (FK)
- VeiculoId (FK)

### Venda
- VendaId (PK)
- DataVenda
- ValorVenda
- FormaPagamento
- ClienteId (FK)
- VeiculoId (FK, único)

## Observação

Neste ambiente eu não consegui executar o `dotnet build` porque o SDK do .NET não está instalado no container. A atualização foi feita diretamente nos arquivos do projeto.
