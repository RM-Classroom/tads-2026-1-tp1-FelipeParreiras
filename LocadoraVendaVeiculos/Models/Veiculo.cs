using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.Models;

public class Veiculo
{
    public int VeiculoId { get; set; }

    [Required]
    [StringLength(10)]
    public string Placa { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string Modelo { get; set; } = string.Empty;

    [Required]
    public int AnoFabricacao { get; set; }

    [Required]
    public int Quilometragem { get; set; }

    [Required]
    public decimal PrecoVenda { get; set; }

    [Required]
    public bool DisponivelParaLocacao { get; set; }

    [Required]
    public bool DisponivelParaVenda { get; set; }

    [Required]
    public int FabricanteId { get; set; }

    public Fabricante? Fabricante { get; set; }

    public ICollection<Aluguel> Alugueis { get; set; } = new List<Aluguel>();

    public ICollection<VeiculoImagem> Imagens { get; set; } = new List<VeiculoImagem>();

    public Venda? Venda { get; set; }
}
