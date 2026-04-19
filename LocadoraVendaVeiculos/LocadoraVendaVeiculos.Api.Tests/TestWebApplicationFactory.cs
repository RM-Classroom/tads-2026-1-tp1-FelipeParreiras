using LocadoraVendaVeiculos.Api.Models;
using LocadoraVendaVeiculos.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace LocadoraVendaVeiculos.Api.Tests;

public sealed class TestWebApplicationFactory : WebApplicationFactory<Program>
{
    private static readonly InMemoryDatabaseRoot DatabaseRoot = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        builder.ConfigureServices(services =>
        {
            services.RemoveAll(typeof(DbContextOptions<ApplicationContext>));
            services.RemoveAll(typeof(ApplicationContext));
            services.RemoveAll(typeof(IDbContextOptionsConfiguration<ApplicationContext>));

            services.AddDbContext<ApplicationContext>(options =>
                options.UseInMemoryDatabase("LocadoraTestDb", DatabaseRoot));

            using var scope = services.BuildServiceProvider().CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<ApplicationContext>();

            context.Database.EnsureDeleted();
            context.Database.EnsureCreated();

            SeedData(context);
        });
    }

    private static void SeedData(ApplicationContext context)
    {
        if (context.Fabricantes.Any())
        {
            return;
        }

        var fabricante = new Fabricante
        {
            Nome = "Ford",
            PaisOrigem = "Estados Unidos"
        };

        var cliente = new Cliente
        {
            Nome = "Cliente Inicial",
            Cpf = "11144477735",
            Email = "cliente.inicial@teste.com",
            Telefone = "31999999999"
        };

        context.Fabricantes.Add(fabricante);
        context.Clientes.Add(cliente);
        context.SaveChanges();

        var veiculo = new Veiculo
        {
            Placa = "ABC1234",
            Modelo = "Ka",
            AnoFabricacao = 2022,
            Quilometragem = 20000,
            PrecoVenda = 45000m,
            DisponivelParaLocacao = true,
            DisponivelParaVenda = true,
            FabricanteId = fabricante.FabricanteId
        };

        context.Veiculos.Add(veiculo);
        context.SaveChanges();
    }
}
