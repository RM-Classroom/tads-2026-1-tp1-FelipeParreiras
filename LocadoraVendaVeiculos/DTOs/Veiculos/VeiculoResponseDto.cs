namespace LocadoraVendaVeiculos.Api.DTOs.Veiculos;

public class VeiculoResponseDto
{
    public int VeiculoId { get; set; }
    public string Placa { get; set; } = string.Empty;
    public string Modelo { get; set; } = string.Empty;
    public int AnoFabricacao { get; set; }
    public int Quilometragem { get; set; }
    public decimal PrecoVenda { get; set; }
    public bool DisponivelParaLocacao { get; set; }
    public bool DisponivelParaVenda { get; set; }
    public int FabricanteId { get; set; }
    public string FabricanteNome { get; set; } = string.Empty;
    public string? ImagemPrincipalUrl { get; set; }
    public List<VeiculoImagemResponseDto> Imagens { get; set; } = new();
}
