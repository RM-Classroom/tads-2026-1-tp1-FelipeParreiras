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

## Requisitos

- .NET SDK 8.0 ou superior
- SQL Server Express
- ferramenta do EF Core

## Pacotes já referenciados no projeto

- Microsoft.EntityFrameworkCore.SqlServer
- Microsoft.EntityFrameworkCore.Tools
- Swashbuckle.AspNetCore

## Como executar

1. Ajuste a connection string em `appsettings.json` se necessário.
2. No terminal, dentro da pasta do projeto, execute:

```bash
dotnet restore
dotnet ef migrations add InitialCreate
dotnet ef database update
dotnet run
```

3. Abra o Swagger:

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

Neste ambiente eu não consegui executar o `dotnet build` porque o SDK do .NET não está instalado no container. O projeto foi montado para uso direto no Visual Studio ou VS Code com .NET SDK instalado.
