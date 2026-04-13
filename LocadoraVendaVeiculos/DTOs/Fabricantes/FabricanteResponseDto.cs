namespace LocadoraVendaVeiculos.Api.DTOs.Fabricantes;

public class FabricanteResponseDto
{
    public int FabricanteId { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string? PaisOrigem { get; set; }
}
