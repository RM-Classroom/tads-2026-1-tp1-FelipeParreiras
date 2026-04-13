using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.Models;

public class Aluguel
{
    public int AluguelId { get; set; }

    [Required]
    public DateTime DataRetirada { get; set; }

    [Required]
    public DateTime DataPrevistaDevolucao { get; set; }

    public DateTime? DataDevolucao { get; set; }

    [Required]
    public int QuilometragemInicial { get; set; }

    public int? QuilometragemFinal { get; set; }

    [Required]
    public decimal ValorDiaria { get; set; }

    [Required]
    public decimal ValorTotal { get; set; }

    [Required]
    public int ClienteId { get; set; }

    public Cliente? Cliente { get; set; }

    [Required]
    public int VeiculoId { get; set; }

    public Veiculo? Veiculo { get; set; }
}
