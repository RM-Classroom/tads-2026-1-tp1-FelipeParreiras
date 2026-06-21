namespace LocadoraVendaVeiculos.Api.DTOs.Veiculos;

public class VeiculoImagemResponseDto
{
    public int VeiculoImagemId { get; set; }
    public int VeiculoId { get; set; }
    public string NomeArquivo { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long TamanhoBytes { get; set; }
    public bool Principal { get; set; }
    public DateTime CriadoEm { get; set; }
}
