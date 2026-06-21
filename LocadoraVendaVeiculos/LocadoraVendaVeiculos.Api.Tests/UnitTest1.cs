using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;

namespace LocadoraVendaVeiculos.Api.Tests;

public class ApiIntegrationTests : IClassFixture<TestWebApplicationFactory>
{
    private readonly HttpClient _client;

    public ApiIntegrationTests(TestWebApplicationFactory factory)
    {
        _client = factory.CreateClient(new Microsoft.AspNetCore.Mvc.Testing.WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost")
        });
    }

    [Fact]
    public async Task SwaggerJson_DeveRetornarDocumentoComEndpoints()
    {
        var response = await _client.GetAsync("/swagger/v1/swagger.json");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var payload = await response.Content.ReadAsStringAsync();
        var json = JsonNode.Parse(payload);

        Assert.NotNull(json?["paths"]);
        Assert.NotNull(json?["paths"]?["/api/Clientes"]);
    }

    [Fact]
    public async Task GetClientes_DeveRetornarListaComSucesso()
    {
        var response = await _client.GetAsync("/api/Clientes");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var clientes = await response.Content.ReadFromJsonAsync<List<ClienteResponseTestDto>>();

        Assert.NotNull(clientes);
        Assert.NotEmpty(clientes!);
    }

    [Fact]
    public async Task PostClientes_ComPayloadInvalido_DeveRetornarBadRequest()
    {
        var payload = new
        {
            nome = "Jo",
            cpf = "123",
            email = "email-invalido"
        };

        var response = await _client.PostAsJsonAsync("/api/Clientes", payload);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task GetFiltroVeiculosPorFabricante_DeveRetornarComSucesso()
    {
        var response = await _client.GetAsync("/api/Filtros/veiculos-por-fabricante?fabricante=Ford");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var payload = await response.Content.ReadAsStringAsync();
        var json = JsonNode.Parse(payload)?.AsArray();

        Assert.NotNull(json);
        Assert.NotEmpty(json!);
    }

    [Fact]
    public async Task GetVeiculos_ComFiltros_DeveRetornarListaFiltradaComSucesso()
    {
        var response = await _client.GetAsync("/api/Veiculos?busca=Ka&fabricante=Ford&status=available&disponivelParaLocacao=true&disponivelParaVenda=true&anoMinimo=2020&precoMaximo=50000");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var payload = await response.Content.ReadAsStringAsync();
        var json = JsonNode.Parse(payload)?.AsArray();

        Assert.NotNull(json);
        Assert.NotEmpty(json!);
    }

    [Fact]
    public async Task GetFiltroClientesResumoTransacoes_DeveRetornarComSucesso()
    {
        var response = await _client.GetAsync("/api/Filtros/clientes-resumo-transacoes");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var payload = await response.Content.ReadAsStringAsync();
        var json = JsonNode.Parse(payload)?.AsArray();

        Assert.NotNull(json);
        Assert.NotEmpty(json!);
    }

    private sealed class ClienteResponseTestDto
    {
        public int ClienteId { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string Cpf { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }
}
