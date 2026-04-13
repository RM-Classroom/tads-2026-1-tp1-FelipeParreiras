using LocadoraVendaVeiculos.Api.DTOs.Alugueis;
using LocadoraVendaVeiculos.Api.Extensions;
using LocadoraVendaVeiculos.Api.Models;
using LocadoraVendaVeiculos.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LocadoraVendaVeiculos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AlugueisController : ControllerBase
{
    private readonly ApplicationContext _context;

    public AlugueisController(ApplicationContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todos os aluguéis cadastrados.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<AluguelResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<AluguelResponseDto>>> GetAll()
    {
        var alugueis = await _context.Alugueis
            .AsNoTracking()
            .Include(a => a.Cliente)
            .Include(a => a.Veiculo)
            .OrderByDescending(a => a.DataRetirada)
            .ToListAsync();

        return Ok(alugueis.Select(a => a.ToResponseDto()));
    }

    /// <summary>
    /// Busca um aluguel pelo identificador.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(AluguelResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AluguelResponseDto>> GetById(int id)
    {
        var aluguel = await _context.Alugueis
            .AsNoTracking()
            .Include(a => a.Cliente)
            .Include(a => a.Veiculo)
            .FirstOrDefaultAsync(a => a.AluguelId == id);

        if (aluguel is null)
        {
            return NotFound(new { message = "Aluguel não encontrado." });
        }

        return Ok(aluguel.ToResponseDto());
    }

    /// <summary>
    /// Cadastra um novo aluguel e calcula automaticamente o valor total.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(AluguelResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AluguelResponseDto>> Create(AluguelRequestDto dto)
    {
        var cliente = await _context.Clientes.FirstOrDefaultAsync(c => c.ClienteId == dto.ClienteId);
        if (cliente is null)
        {
            return NotFound(new { message = "Cliente não encontrado." });
        }

        var veiculo = await _context.Veiculos
            .Include(v => v.Venda)
            .FirstOrDefaultAsync(v => v.VeiculoId == dto.VeiculoId);

        if (veiculo is null)
        {
            return NotFound(new { message = "Veículo não encontrado." });
        }

        if (!veiculo.DisponivelParaLocacao)
        {
            return Conflict(new { message = "O veículo informado não está disponível para locação." });
        }

        if (veiculo.Venda is not null)
        {
            return Conflict(new { message = "O veículo informado já foi vendido e não pode ser alugado." });
        }

        var possuiAluguelAtivo = await _context.Alugueis
            .AnyAsync(a => a.VeiculoId == dto.VeiculoId && a.DataDevolucao == null);

        if (possuiAluguelAtivo)
        {
            return Conflict(new { message = "O veículo informado já possui um aluguel ativo." });
        }

        var aluguel = new Aluguel
        {
            DataRetirada = dto.DataRetirada,
            DataPrevistaDevolucao = dto.DataPrevistaDevolucao,
            DataDevolucao = dto.DataDevolucao,
            QuilometragemInicial = dto.QuilometragemInicial,
            QuilometragemFinal = dto.QuilometragemFinal,
            ValorDiaria = dto.ValorDiaria,
            ValorTotal = CalcularValorTotal(dto.DataRetirada, dto.DataDevolucao ?? dto.DataPrevistaDevolucao, dto.ValorDiaria),
            ClienteId = dto.ClienteId,
            Cliente = cliente,
            VeiculoId = dto.VeiculoId,
            Veiculo = veiculo
        };

        _context.Alugueis.Add(aluguel);

        if (dto.DataDevolucao.HasValue && dto.QuilometragemFinal.HasValue)
        {
            veiculo.Quilometragem = dto.QuilometragemFinal.Value;
            veiculo.DisponivelParaLocacao = true;
        }
        else
        {
            veiculo.DisponivelParaLocacao = false;
        }

        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = aluguel.AluguelId }, aluguel.ToResponseDto());
    }

    /// <summary>
    /// Atualiza um aluguel existente, recalculando o valor total e a disponibilidade do veículo.
    /// </summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(AluguelResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AluguelResponseDto>> Update(int id, AluguelRequestDto dto)
    {
        var aluguel = await _context.Alugueis
            .Include(a => a.Cliente)
            .Include(a => a.Veiculo)
            .FirstOrDefaultAsync(a => a.AluguelId == id);

        if (aluguel is null)
        {
            return NotFound(new { message = "Aluguel não encontrado." });
        }

        var cliente = await _context.Clientes.FirstOrDefaultAsync(c => c.ClienteId == dto.ClienteId);
        if (cliente is null)
        {
            return NotFound(new { message = "Cliente não encontrado." });
        }

        var veiculoNovo = await _context.Veiculos
            .Include(v => v.Venda)
            .FirstOrDefaultAsync(v => v.VeiculoId == dto.VeiculoId);

        if (veiculoNovo is null)
        {
            return NotFound(new { message = "Veículo não encontrado." });
        }

        var outroAluguelAtivo = await _context.Alugueis
            .AnyAsync(a => a.AluguelId != id && a.VeiculoId == dto.VeiculoId && a.DataDevolucao == null);

        if (outroAluguelAtivo)
        {
            return Conflict(new { message = "O veículo informado já possui outro aluguel ativo." });
        }

        if (veiculoNovo.Venda is not null)
        {
            return Conflict(new { message = "O veículo informado já foi vendido e não pode ser alugado." });
        }

        if (veiculoNovo.VeiculoId != aluguel.VeiculoId && !veiculoNovo.DisponivelParaLocacao)
        {
            return Conflict(new { message = "O novo veículo informado não está disponível para locação." });
        }

        var veiculoAnterior = aluguel.Veiculo;

        aluguel.DataRetirada = dto.DataRetirada;
        aluguel.DataPrevistaDevolucao = dto.DataPrevistaDevolucao;
        aluguel.DataDevolucao = dto.DataDevolucao;
        aluguel.QuilometragemInicial = dto.QuilometragemInicial;
        aluguel.QuilometragemFinal = dto.QuilometragemFinal;
        aluguel.ValorDiaria = dto.ValorDiaria;
        aluguel.ValorTotal = CalcularValorTotal(dto.DataRetirada, dto.DataDevolucao ?? dto.DataPrevistaDevolucao, dto.ValorDiaria);
        aluguel.ClienteId = dto.ClienteId;
        aluguel.Cliente = cliente;
        aluguel.VeiculoId = dto.VeiculoId;
        aluguel.Veiculo = veiculoNovo;

        if (veiculoAnterior is not null && veiculoAnterior.VeiculoId != veiculoNovo.VeiculoId)
        {
            await AtualizarDisponibilidadeVeiculoAsync(veiculoAnterior, id);
        }

        if (dto.DataDevolucao.HasValue && dto.QuilometragemFinal.HasValue)
        {
            veiculoNovo.Quilometragem = dto.QuilometragemFinal.Value;
            await AtualizarDisponibilidadeVeiculoAsync(veiculoNovo, id);
        }
        else
        {
            veiculoNovo.DisponivelParaLocacao = false;
        }

        await _context.SaveChangesAsync();

        return Ok(aluguel.ToResponseDto());
    }

    /// <summary>
    /// Remove um aluguel e atualiza a disponibilidade do veículo associado.
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id)
    {
        var aluguel = await _context.Alugueis
            .Include(a => a.Veiculo)
            .FirstOrDefaultAsync(a => a.AluguelId == id);

        if (aluguel is null)
        {
            return NotFound(new { message = "Aluguel não encontrado." });
        }

        var veiculo = aluguel.Veiculo;

        _context.Alugueis.Remove(aluguel);

        if (veiculo is not null)
        {
            await AtualizarDisponibilidadeVeiculoAsync(veiculo, id);
        }

        await _context.SaveChangesAsync();

        return NoContent();
    }

    private decimal CalcularValorTotal(DateTime dataRetirada, DateTime dataFinal, decimal valorDiaria)
    {
        var quantidadeDiarias = Math.Max(1, (int)Math.Ceiling((dataFinal.Date - dataRetirada.Date).TotalDays));
        return Math.Round(quantidadeDiarias * valorDiaria, 2);
    }

    private async Task AtualizarDisponibilidadeVeiculoAsync(Veiculo veiculo, int aluguelIgnoradoId)
    {
        var possuiVenda = await _context.Vendas.AnyAsync(v => v.VeiculoId == veiculo.VeiculoId);
        var possuiAluguelAtivo = await _context.Alugueis
            .AnyAsync(a => a.AluguelId != aluguelIgnoradoId && a.VeiculoId == veiculo.VeiculoId && a.DataDevolucao == null);

        veiculo.DisponivelParaLocacao = !possuiVenda && !possuiAluguelAtivo;
    }
}
