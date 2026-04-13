namespace LocadoraVendaVeiculos.Api.DTOs.Alugueis;

public class AluguelResponseDto
{
    public int AluguelId { get; set; }
    public DateTime DataRetirada { get; set; }
    public DateTime DataPrevistaDevolucao { get; set; }
    public DateTime? DataDevolucao { get; set; }
    public int QuilometragemInicial { get; set; }
    public int? QuilometragemFinal { get; set; }
    public decimal ValorDiaria { get; set; }
    public decimal ValorTotal { get; set; }
    public int ClienteId { get; set; }
    public string ClienteNome { get; set; } = string.Empty;
    public int VeiculoId { get; set; }
    public string VeiculoDescricao { get; set; } = string.Empty;
}
