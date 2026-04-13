namespace LocadoraVendaVeiculos.Api.DTOs.Filtros;

public class VeiculoPorFabricanteDto
{
    public int VeiculoId { get; set; }
    public string Placa { get; set; } = string.Empty;
    public string Modelo { get; set; } = string.Empty;
    public int AnoFabricacao { get; set; }
    public decimal PrecoVenda { get; set; }
    public int FabricanteId { get; set; }
    public string FabricanteNome { get; set; } = string.Empty;
}

public class AluguelAtivoPorClienteDto
{
    public int AluguelId { get; set; }
    public int ClienteId { get; set; }
    public string ClienteNome { get; set; } = string.Empty;
    public int VeiculoId { get; set; }
    public string Modelo { get; set; } = string.Empty;
    public string Placa { get; set; } = string.Empty;
    public DateTime DataRetirada { get; set; }
    public DateTime DataPrevistaDevolucao { get; set; }
    public decimal ValorDiaria { get; set; }
    public decimal ValorTotal { get; set; }
}

public class VeiculoDisponivelSemVendaDto
{
    public int VeiculoId { get; set; }
    public string Placa { get; set; } = string.Empty;
    public string Modelo { get; set; } = string.Empty;
    public string FabricanteNome { get; set; } = string.Empty;
    public decimal PrecoVenda { get; set; }
    public bool DisponivelParaLocacao { get; set; }
    public bool DisponivelParaVenda { get; set; }
}

public class ClienteResumoTransacoesDto
{
    public int ClienteId { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public int QuantidadeAlugueis { get; set; }
    public int QuantidadeVendas { get; set; }
    public decimal TotalGastoAlugueis { get; set; }
    public decimal TotalGastoVendas { get; set; }
}

public class FaturamentoPorFabricanteDto
{
    public int FabricanteId { get; set; }
    public string FabricanteNome { get; set; } = string.Empty;
    public int QuantidadeVeiculos { get; set; }
    public int QuantidadeVendas { get; set; }
    public decimal FaturamentoTotal { get; set; }
}
