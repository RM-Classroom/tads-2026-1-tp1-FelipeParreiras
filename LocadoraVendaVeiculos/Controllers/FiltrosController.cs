using LocadoraVendaVeiculos.Api.DTOs.Filtros;
using LocadoraVendaVeiculos.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LocadoraVendaVeiculos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FiltrosController : ControllerBase
{
    private readonly ApplicationContext _context;

    public FiltrosController(ApplicationContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Filtro 1 - INNER JOIN entre Veículos e Fabricantes.
    /// Retorna veículos por fabricante.
    /// </summary>
    [HttpGet("veiculos-por-fabricante")]
    [ProducesResponseType(typeof(IEnumerable<VeiculoPorFabricanteDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<VeiculoPorFabricanteDto>>> GetVeiculosPorFabricante([FromQuery] string? fabricante)
    {
        var query =
            from veiculo in _context.Veiculos.AsNoTracking()
            join fabricanteEntity in _context.Fabricantes.AsNoTracking()
                on veiculo.FabricanteId equals fabricanteEntity.FabricanteId
            select new VeiculoPorFabricanteDto
            {
                VeiculoId = veiculo.VeiculoId,
                Placa = veiculo.Placa,
                Modelo = veiculo.Modelo,
                AnoFabricacao = veiculo.AnoFabricacao,
                PrecoVenda = veiculo.PrecoVenda,
                FabricanteId = fabricanteEntity.FabricanteId,
                FabricanteNome = fabricanteEntity.Nome
            };

        if (!string.IsNullOrWhiteSpace(fabricante))
        {
            var filtro = fabricante.Trim().ToUpper();
            query = query.Where(x => x.FabricanteNome.ToUpper().Contains(filtro));
        }

        var resultado = await query
            .OrderBy(x => x.FabricanteNome)
            .ThenBy(x => x.Modelo)
            .ToListAsync();

        return Ok(resultado);
    }

    /// <summary>
    /// Filtro 2 - INNER JOIN entre Aluguéis, Clientes e Veículos.
    /// Retorna aluguéis ativos por cliente.
    /// </summary>
    [HttpGet("alugueis-ativos-por-cliente")]
    [ProducesResponseType(typeof(IEnumerable<AluguelAtivoPorClienteDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<AluguelAtivoPorClienteDto>>> GetAlugueisAtivosPorCliente([FromQuery] string? cliente)
    {
        var query =
            from aluguel in _context.Alugueis.AsNoTracking()
            join clienteEntity in _context.Clientes.AsNoTracking()
                on aluguel.ClienteId equals clienteEntity.ClienteId
            join veiculo in _context.Veiculos.AsNoTracking()
                on aluguel.VeiculoId equals veiculo.VeiculoId
            where aluguel.DataDevolucao == null
            select new AluguelAtivoPorClienteDto
            {
                AluguelId = aluguel.AluguelId,
                ClienteId = clienteEntity.ClienteId,
                ClienteNome = clienteEntity.Nome,
                VeiculoId = veiculo.VeiculoId,
                Modelo = veiculo.Modelo,
                Placa = veiculo.Placa,
                DataRetirada = aluguel.DataRetirada,
                DataPrevistaDevolucao = aluguel.DataPrevistaDevolucao,
                ValorDiaria = aluguel.ValorDiaria,
                ValorTotal = aluguel.ValorTotal
            };

        if (!string.IsNullOrWhiteSpace(cliente))
        {
            var filtro = cliente.Trim().ToUpper();
            query = query.Where(x => x.ClienteNome.ToUpper().Contains(filtro));
        }

        var resultado = await query
            .OrderBy(x => x.ClienteNome)
            .ThenBy(x => x.DataRetirada)
            .ToListAsync();

        return Ok(resultado);
    }

    /// <summary>
    /// Filtro 3 - LEFT JOIN entre Veículos, Fabricantes e Vendas.
    /// Retorna veículos disponíveis para venda e sem registro de venda.
    /// </summary>
    [HttpGet("veiculos-disponiveis-sem-venda")]
    [ProducesResponseType(typeof(IEnumerable<VeiculoDisponivelSemVendaDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<VeiculoDisponivelSemVendaDto>>> GetVeiculosDisponiveisSemVenda()
    {
        var query =
            from veiculo in _context.Veiculos.AsNoTracking()
            join fabricante in _context.Fabricantes.AsNoTracking()
                on veiculo.FabricanteId equals fabricante.FabricanteId
            join venda in _context.Vendas.AsNoTracking()
                on veiculo.VeiculoId equals venda.VeiculoId into vendasAgrupadas
            from venda in vendasAgrupadas.DefaultIfEmpty()
            where venda == null && veiculo.DisponivelParaVenda
            select new VeiculoDisponivelSemVendaDto
            {
                VeiculoId = veiculo.VeiculoId,
                Placa = veiculo.Placa,
                Modelo = veiculo.Modelo,
                FabricanteNome = fabricante.Nome,
                PrecoVenda = veiculo.PrecoVenda,
                DisponivelParaLocacao = veiculo.DisponivelParaLocacao,
                DisponivelParaVenda = veiculo.DisponivelParaVenda
            };

        var resultado = await query
            .OrderBy(x => x.FabricanteNome)
            .ThenBy(x => x.Modelo)
            .ToListAsync();

        return Ok(resultado);
    }

    /// <summary>
    /// Filtro 4 - LEFT JOIN entre Clientes, Aluguéis e Vendas.
    /// Retorna resumo de transações por cliente, incluindo clientes sem movimentação.
    /// </summary>
    [HttpGet("clientes-resumo-transacoes")]
    [ProducesResponseType(typeof(IEnumerable<ClienteResumoTransacoesDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ClienteResumoTransacoesDto>>> GetClientesResumoTransacoes()
    {
        var clientes = await _context.Clientes
            .AsNoTracking()
            .OrderBy(c => c.Nome)
            .ToListAsync();

        var alugueis = await _context.Alugueis
            .AsNoTracking()
            .ToListAsync();

        var vendas = await _context.Vendas
            .AsNoTracking()
            .ToListAsync();

        var alugueisPorCliente = alugueis
            .GroupBy(a => a.ClienteId)
            .ToDictionary(
                agrupado => agrupado.Key,
                agrupado => new
                {
                    Quantidade = agrupado.Count(),
                    Total = agrupado.Sum(a => a.ValorTotal)
                });

        var vendasPorCliente = vendas
            .GroupBy(v => v.ClienteId)
            .ToDictionary(
                agrupado => agrupado.Key,
                agrupado => new
                {
                    Quantidade = agrupado.Count(),
                    Total = agrupado.Sum(v => v.ValorVenda)
                });

        var resultado = clientes
            .Select(cliente =>
            {
                alugueisPorCliente.TryGetValue(cliente.ClienteId, out var resumoAlugueis);
                vendasPorCliente.TryGetValue(cliente.ClienteId, out var resumoVendas);

                return new ClienteResumoTransacoesDto
                {
                    ClienteId = cliente.ClienteId,
                    Nome = cliente.Nome,
                    Email = cliente.Email,
                    QuantidadeAlugueis = resumoAlugueis?.Quantidade ?? 0,
                    QuantidadeVendas = resumoVendas?.Quantidade ?? 0,
                    TotalGastoAlugueis = resumoAlugueis?.Total ?? 0,
                    TotalGastoVendas = resumoVendas?.Total ?? 0
                };
            })
            .ToList();

        return Ok(resultado);
    }

    /// <summary>
    /// Filtro 5 - LEFT JOIN entre Fabricantes, Veículos e Vendas.
    /// Retorna o faturamento total por fabricante, inclusive quando não houver vendas.
    /// </summary>
    [HttpGet("faturamento-por-fabricante")]
    [ProducesResponseType(typeof(IEnumerable<FaturamentoPorFabricanteDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<FaturamentoPorFabricanteDto>>> GetFaturamentoPorFabricante()
    {
        var query =
            from fabricante in _context.Fabricantes.AsNoTracking()
            join veiculo in _context.Veiculos.AsNoTracking()
                on fabricante.FabricanteId equals veiculo.FabricanteId into veiculosAgrupados
            from veiculo in veiculosAgrupados.DefaultIfEmpty()
            join venda in _context.Vendas.AsNoTracking()
                on veiculo != null ? veiculo.VeiculoId : 0 equals venda.VeiculoId into vendasAgrupadas
            from venda in vendasAgrupadas.DefaultIfEmpty()
            group new { veiculo, venda } by new { fabricante.FabricanteId, fabricante.Nome } into agrupado
            select new FaturamentoPorFabricanteDto
            {
                FabricanteId = agrupado.Key.FabricanteId,
                FabricanteNome = agrupado.Key.Nome,
                QuantidadeVeiculos = agrupado
                    .Where(x => x.veiculo != null)
                    .Select(x => x.veiculo!.VeiculoId)
                    .Distinct()
                    .Count(),
                QuantidadeVendas = agrupado.Count(x => x.venda != null),
                FaturamentoTotal = agrupado.Sum(x => x.venda != null ? x.venda.ValorVenda : 0)
            };

        var resultado = await query
            .OrderByDescending(x => x.FaturamentoTotal)
            .ThenBy(x => x.FabricanteNome)
            .ToListAsync();

        return Ok(resultado);
    }
}
