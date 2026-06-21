using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.Models;

public class VeiculoImagem
{
    public int VeiculoImagemId { get; set; }

    [Required]
    public int VeiculoId { get; set; }

    public Veiculo? Veiculo { get; set; }

    [Required]
    [StringLength(260)]
    public string NomeArquivo { get; set; } = string.Empty;

    [Required]
    [StringLength(500)]
    public string Url { get; set; } = string.Empty;

    [Required]
    [StringLength(100)]
    public string ContentType { get; set; } = string.Empty;

    [Required]
    public long TamanhoBytes { get; set; }

    [Required]
    public bool Principal { get; set; }

    [Required]
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
