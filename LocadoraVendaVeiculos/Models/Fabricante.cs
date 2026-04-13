using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.Models;

public class Fabricante
{
    public int FabricanteId { get; set; }

    [Required]
    [StringLength(120)]
    public string Nome { get; set; } = string.Empty;

    [StringLength(60)]
    public string? PaisOrigem { get; set; }

    public ICollection<Veiculo> Veiculos { get; set; } = new List<Veiculo>();
}
