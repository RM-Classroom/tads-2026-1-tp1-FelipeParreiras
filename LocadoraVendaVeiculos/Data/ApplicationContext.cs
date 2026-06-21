using Microsoft.EntityFrameworkCore;
using LocadoraVendaVeiculos.Api.Models;

namespace LocadoraVendaVeiculos.Data;

public class ApplicationContext : DbContext
{
    public ApplicationContext(DbContextOptions<ApplicationContext> options)
        : base(options)
    {
    }

    public DbSet<Fabricante> Fabricantes => Set<Fabricante>();
    public DbSet<Veiculo> Veiculos => Set<Veiculo>();
    public DbSet<Cliente> Clientes => Set<Cliente>();
    public DbSet<Aluguel> Alugueis => Set<Aluguel>();
    public DbSet<Venda> Vendas => Set<Venda>();
    public DbSet<VeiculoImagem> VeiculoImagens => Set<VeiculoImagem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Fabricante>(entity =>
        {
            entity.ToTable("Fabricantes");

            entity.HasKey(e => e.FabricanteId);

            entity.Property(e => e.Nome)
                .IsRequired()
                .HasMaxLength(120);

            entity.Property(e => e.PaisOrigem)
                .HasMaxLength(60);

            entity.HasIndex(e => e.Nome)
                .IsUnique();
        });

        modelBuilder.Entity<Veiculo>(entity =>
        {
            entity.ToTable("Veiculos", table =>
            {
                table.HasCheckConstraint("CK_Veiculos_AnoFabricacao", "[AnoFabricacao] >= 1950");
                table.HasCheckConstraint("CK_Veiculos_Quilometragem", "[Quilometragem] >= 0");
                table.HasCheckConstraint("CK_Veiculos_PrecoVenda", "[PrecoVenda] >= 0");
            });

            entity.HasKey(e => e.VeiculoId);

            entity.Property(e => e.Placa)
                .IsRequired()
                .HasMaxLength(10);

            entity.Property(e => e.Modelo)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(e => e.PrecoVenda)
                .HasColumnType("decimal(10,2)");

            entity.HasIndex(e => e.Placa)
                .IsUnique();

            entity.HasOne(e => e.Fabricante)
                .WithMany(f => f.Veiculos)
                .HasForeignKey(e => e.FabricanteId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<VeiculoImagem>(entity =>
        {
            entity.ToTable("VeiculoImagens", table =>
            {
                table.HasCheckConstraint("CK_VeiculoImagens_TamanhoBytes", "[TamanhoBytes] > 0");
            });

            entity.HasKey(e => e.VeiculoImagemId);

            entity.Property(e => e.NomeArquivo)
                .IsRequired()
                .HasMaxLength(260);

            entity.Property(e => e.Url)
                .IsRequired()
                .HasMaxLength(500);

            entity.Property(e => e.ContentType)
                .IsRequired()
                .HasMaxLength(100);

            entity.HasIndex(e => e.VeiculoId);

            entity.HasOne(e => e.Veiculo)
                .WithMany(v => v.Imagens)
                .HasForeignKey(e => e.VeiculoId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Cliente>(entity =>
        {
            entity.ToTable("Clientes");

            entity.HasKey(e => e.ClienteId);

            entity.Property(e => e.Nome)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(e => e.Cpf)
                .IsRequired()
                .HasMaxLength(11);

            entity.Property(e => e.Email)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(e => e.Telefone)
                .HasMaxLength(20);

            entity.HasIndex(e => e.Cpf)
                .IsUnique();

            entity.HasIndex(e => e.Email)
                .IsUnique();
        });

        modelBuilder.Entity<Aluguel>(entity =>
        {
            entity.ToTable("Alugueis", table =>
            {
                table.HasCheckConstraint("CK_Alugueis_ValorDiaria", "[ValorDiaria] >= 0");
                table.HasCheckConstraint("CK_Alugueis_ValorTotal", "[ValorTotal] >= 0");
                table.HasCheckConstraint("CK_Alugueis_QuilometragemInicial", "[QuilometragemInicial] >= 0");
                table.HasCheckConstraint("CK_Alugueis_QuilometragemFinal", "[QuilometragemFinal] IS NULL OR [QuilometragemFinal] >= [QuilometragemInicial]");
                table.HasCheckConstraint("CK_Alugueis_Datas", "[DataPrevistaDevolucao] >= [DataRetirada] AND ([DataDevolucao] IS NULL OR [DataDevolucao] >= [DataRetirada])");
            });

            entity.HasKey(e => e.AluguelId);

            entity.Property(e => e.ValorDiaria)
                .HasColumnType("decimal(10,2)");

            entity.Property(e => e.ValorTotal)
                .HasColumnType("decimal(10,2)");

            entity.HasOne(e => e.Cliente)
                .WithMany(c => c.Alugueis)
                .HasForeignKey(e => e.ClienteId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Veiculo)
                .WithMany(v => v.Alugueis)
                .HasForeignKey(e => e.VeiculoId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Venda>(entity =>
        {
            entity.ToTable("Vendas", table =>
            {
                table.HasCheckConstraint("CK_Vendas_ValorVenda", "[ValorVenda] >= 0");
            });

            entity.HasKey(e => e.VendaId);

            entity.Property(e => e.ValorVenda)
                .HasColumnType("decimal(10,2)");

            entity.Property(e => e.FormaPagamento)
                .IsRequired()
                .HasMaxLength(50);

            entity.HasIndex(e => e.VeiculoId)
                .IsUnique();

            entity.HasOne(e => e.Cliente)
                .WithMany(c => c.Vendas)
                .HasForeignKey(e => e.ClienteId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Veiculo)
                .WithOne(v => v.Venda)
                .HasForeignKey<Venda>(e => e.VeiculoId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
