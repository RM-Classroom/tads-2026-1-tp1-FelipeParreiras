using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.Models;

public class Venda
{
    public int VendaId { get; set; }

    [Required]
    public DateTime DataVenda { get; set; }

    [Required]
    public decimal ValorVenda { get; set; }

    [Required]
    [StringLength(50)]
    public string FormaPagamento { get; set; } = string.Empty;

    [Required]
    public int ClienteId { get; set; }

    public Cliente? Cliente { get; set; }

    [Required]
    public int VeiculoId { get; set; }

    public Veiculo? Veiculo { get; set; }
}
