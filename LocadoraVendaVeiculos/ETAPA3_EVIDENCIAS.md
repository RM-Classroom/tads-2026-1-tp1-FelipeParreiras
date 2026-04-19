# Evidencias - Etapa 3

Este documento consolida as evidencias de:

- integracao do Swagger;
- documentacao de APIs;
- realizacao de testes.

## 1) Integracao do Swagger

Implementacao no pipeline e na configuracao de servicos:

- `builder.Services.AddEndpointsApiExplorer();`
- `builder.Services.AddSwaggerGen(...);`
- `app.UseSwagger();`
- `app.UseSwaggerUI();`

Tambem foi habilitada a leitura de comentarios XML para enriquecer a documentacao da OpenAPI.

## 2) Documentacao de APIs

- Todos os endpoints possuem `summary` via comentarios XML.
- Os codigos de resposta esperados foram documentados com `ProducesResponseType`.
- O arquivo `README.md` possui uma secao dedicada com metodos, parametros e respostas por rota.

## 3) Testes com evidencias

### 3.1 Testes automatizados de integracao criados

Projeto:

- `LocadoraVendaVeiculos.Api.Tests`

Cenarios cobertos:

1. Disponibilidade do documento OpenAPI (`GET /swagger/v1/swagger.json`).
2. Listagem de clientes (`GET /api/Clientes`).
3. Validacao de entrada de clientes (`POST /api/Clientes` com payload invalido).
4. Execucao de filtro com join (`GET /api/Filtros/veiculos-por-fabricante`).

### 3.2 Evidencia de execucao

Comando executado:

```powershell
dotnet test .\LocadoraVendaVeiculos.sln
```

Resultado final:

- Total: 4
- Sucesso: 4
- Falhas: 0
- Duracao: ~2.0s

Trecho do output:

```text
Resumo do teste: total: 4; falhou: 0; bem-sucedido: 4; ignorado: 0; duracao: 2,0s
Construir exito em 3,5s
```
