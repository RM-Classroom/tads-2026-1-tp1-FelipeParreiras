using Microsoft.EntityFrameworkCore;
using LocadoraVendaVeiculos.Api.Data;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<ApplicationContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.MapGet("/", () => Results.Ok(new
{
    projeto = "Locadora/Venda de Veículos",
    etapa = "Etapa 1 - Modelagem do Banco de Dados",
    status = "API configurada com Entity Framework, SQL Server Express e Swagger"
}))
.WithName("StatusProjeto")
.WithOpenApi();

app.Run();
