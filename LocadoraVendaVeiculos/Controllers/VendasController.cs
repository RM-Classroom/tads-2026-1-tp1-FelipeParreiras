using LocadoraVendaVeiculos.Api.DTOs.Vendas;
using LocadoraVendaVeiculos.Api.Extensions;
using LocadoraVendaVeiculos.Api.Models;
using LocadoraVendaVeiculos.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LocadoraVendaVeiculos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VendasController : ControllerBase
{
    private readonly ApplicationContext _context;

    public VendasController(ApplicationContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todas as vendas cadastradas.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<VendaResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<VendaResponseDto>>> GetAll()
    {
        var vendas = await _context.Vendas
            .AsNoTracking()
            .Include(v => v.Cliente)
            .Include(v => v.Veiculo)
            .OrderByDescending(v => v.DataVenda)
            .ToListAsync();

        return Ok(vendas.Select(v => v.ToResponseDto()));
    }

    /// <summary>
    /// Busca uma venda pelo identificador.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(VendaResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<VendaResponseDto>> GetById(int id)
    {
        var venda = await _context.Vendas
            .AsNoTracking()
            .Include(v => v.Cliente)
            .Include(v => v.Veiculo)
            .FirstOrDefaultAsync(v => v.VendaId == id);

        if (venda is null)
        {
            return NotFound(new { message = "Venda não encontrada." });
        }

        return Ok(venda.ToResponseDto());
    }

    /// <summary>
    /// Cadastra uma nova venda e atualiza a disponibilidade do veículo.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(VendaResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<VendaResponseDto>> Create(VendaRequestDto dto)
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

        if (!veiculo.DisponivelParaVenda)
        {
            return Conflict(new { message = "O veículo informado não está disponível para venda." });
        }

        if (veiculo.Venda is not null)
        {
            return Conflict(new { message = "O veículo informado já possui uma venda registrada." });
        }

        var possuiAluguelAtivo = await _context.Alugueis
            .AnyAsync(a => a.VeiculoId == dto.VeiculoId && a.DataDevolucao == null);

        if (possuiAluguelAtivo)
        {
            return Conflict(new { message = "O veículo informado possui aluguel ativo e não pode ser vendido." });
        }

        var venda = new Venda
        {
            DataVenda = dto.DataVenda,
            ValorVenda = dto.ValorVenda,
            FormaPagamento = dto.FormaPagamento.Trim(),
            ClienteId = dto.ClienteId,
            Cliente = cliente,
            VeiculoId = dto.VeiculoId,
            Veiculo = veiculo
        };

        _context.Vendas.Add(venda);

        veiculo.DisponivelParaVenda = false;
        veiculo.DisponivelParaLocacao = false;

        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = venda.VendaId }, venda.ToResponseDto());
    }

    /// <summary>
    /// Atualiza uma venda existente.
    /// </summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(VendaResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<VendaResponseDto>> Update(int id, VendaRequestDto dto)
    {
        var venda = await _context.Vendas
            .Include(v => v.Cliente)
            .Include(v => v.Veiculo)
            .FirstOrDefaultAsync(v => v.VendaId == id);

        if (venda is null)
        {
            return NotFound(new { message = "Venda não encontrada." });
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

        var vendaEmOutroRegistro = await _context.Vendas
            .AnyAsync(v => v.VendaId != id && v.VeiculoId == dto.VeiculoId);

        if (vendaEmOutroRegistro)
        {
            return Conflict(new { message = "O veículo informado já possui outra venda registrada." });
        }

        if (veiculoNovo.VeiculoId != venda.VeiculoId && !veiculoNovo.DisponivelParaVenda)
        {
            return Conflict(new { message = "O novo veículo informado não está disponível para venda." });
        }

        var possuiAluguelAtivo = await _context.Alugueis
            .AnyAsync(a => a.VeiculoId == dto.VeiculoId && a.DataDevolucao == null);

        if (possuiAluguelAtivo)
        {
            return Conflict(new { message = "O veículo informado possui aluguel ativo e não pode ser vendido." });
        }

        var veiculoAnterior = venda.Veiculo;

        venda.DataVenda = dto.DataVenda;
        venda.ValorVenda = dto.ValorVenda;
        venda.FormaPagamento = dto.FormaPagamento.Trim();
        venda.ClienteId = dto.ClienteId;
        venda.Cliente = cliente;
        venda.VeiculoId = dto.VeiculoId;
        venda.Veiculo = veiculoNovo;

        if (veiculoAnterior is not null && veiculoAnterior.VeiculoId != veiculoNovo.VeiculoId)
        {
            await RestaurarDisponibilidadeVeiculoAnteriorAsync(veiculoAnterior);
        }

        veiculoNovo.DisponivelParaVenda = false;
        veiculoNovo.DisponivelParaLocacao = false;

        await _context.SaveChangesAsync();

        return Ok(venda.ToResponseDto());
    }

    /// <summary>
    /// Remove uma venda e restaura a disponibilidade do veículo quando aplicável.
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id)
    {
        var venda = await _context.Vendas
            .Include(v => v.Veiculo)
            .FirstOrDefaultAsync(v => v.VendaId == id);

        if (venda is null)
        {
            return NotFound(new { message = "Venda não encontrada." });
        }

        var veiculo = venda.Veiculo;

        _context.Vendas.Remove(venda);

        if (veiculo is not null)
        {
            await RestaurarDisponibilidadeVeiculoAnteriorAsync(veiculo, id);
        }

        await _context.SaveChangesAsync();

        return NoContent();
    }

    private async Task RestaurarDisponibilidadeVeiculoAnteriorAsync(Veiculo veiculo, int vendaIgnoradaId = 0)
    {
        var possuiOutraVenda = await _context.Vendas
            .AnyAsync(v => v.VendaId != vendaIgnoradaId && v.VeiculoId == veiculo.VeiculoId);

        var possuiAluguelAtivo = await _context.Alugueis
            .AnyAsync(a => a.VeiculoId == veiculo.VeiculoId && a.DataDevolucao == null);

        veiculo.DisponivelParaVenda = !possuiOutraVenda;
        veiculo.DisponivelParaLocacao = !possuiOutraVenda && !possuiAluguelAtivo;
    }
}
