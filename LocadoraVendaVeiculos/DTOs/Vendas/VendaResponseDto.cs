namespace LocadoraVendaVeiculos.Api.DTOs.Vendas;

public class VendaResponseDto
{
    public int VendaId { get; set; }
    public DateTime DataVenda { get; set; }
    public decimal ValorVenda { get; set; }
    public string FormaPagamento { get; set; } = string.Empty;
    public int ClienteId { get; set; }
    public string ClienteNome { get; set; } = string.Empty;
    public int VeiculoId { get; set; }
    public string VeiculoDescricao { get; set; } = string.Empty;
}
