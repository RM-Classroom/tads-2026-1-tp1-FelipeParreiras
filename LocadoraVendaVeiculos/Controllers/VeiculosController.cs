using LocadoraVendaVeiculos.Api.DTOs.Veiculos;
using LocadoraVendaVeiculos.Api.Extensions;
using LocadoraVendaVeiculos.Api.Models;
using LocadoraVendaVeiculos.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LocadoraVendaVeiculos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class VeiculosController : ControllerBase
{
    private readonly ApplicationContext _context;

    public VeiculosController(ApplicationContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todos os veículos cadastrados.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<VeiculoResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<VeiculoResponseDto>>> GetAll()
    {
        var veiculos = await _context.Veiculos
            .AsNoTracking()
            .Include(v => v.Fabricante)
            .OrderBy(v => v.Modelo)
            .ToListAsync();

        return Ok(veiculos.Select(v => v.ToResponseDto()));
    }

    /// <summary>
    /// Busca um veículo pelo identificador.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(VeiculoResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<VeiculoResponseDto>> GetById(int id)
    {
        var veiculo = await _context.Veiculos
            .AsNoTracking()
            .Include(v => v.Fabricante)
            .FirstOrDefaultAsync(v => v.VeiculoId == id);

        if (veiculo is null)
        {
            return NotFound(new { message = "Veículo não encontrado." });
        }

        return Ok(veiculo.ToResponseDto());
    }

    /// <summary>
    /// Cadastra um novo veículo.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(VeiculoResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<VeiculoResponseDto>> Create(VeiculoRequestDto dto)
    {
        var placaNormalizada = dto.Placa.Trim().ToUpperInvariant();

        var fabricante = await _context.Fabricantes.FirstOrDefaultAsync(f => f.FabricanteId == dto.FabricanteId);
        if (fabricante is null)
        {
            return NotFound(new { message = "Fabricante não encontrado." });
        }

        var placaDuplicada = await _context.Veiculos.AnyAsync(v => v.Placa == placaNormalizada);
        if (placaDuplicada)
        {
            return Conflict(new { message = "Já existe um veículo cadastrado com essa placa." });
        }

        var veiculo = new Veiculo
        {
            Placa = placaNormalizada,
            Modelo = dto.Modelo.Trim(),
            AnoFabricacao = dto.AnoFabricacao,
            Quilometragem = dto.Quilometragem,
            PrecoVenda = dto.PrecoVenda,
            DisponivelParaLocacao = dto.DisponivelParaLocacao,
            DisponivelParaVenda = dto.DisponivelParaVenda,
            FabricanteId = dto.FabricanteId,
            Fabricante = fabricante
        };

        _context.Veiculos.Add(veiculo);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = veiculo.VeiculoId }, veiculo.ToResponseDto());
    }

    /// <summary>
    /// Atualiza um veículo existente.
    /// </summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(VeiculoResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<VeiculoResponseDto>> Update(int id, VeiculoRequestDto dto)
    {
        var veiculo = await _context.Veiculos
            .Include(v => v.Fabricante)
            .Include(v => v.Venda)
            .Include(v => v.Alugueis)
            .FirstOrDefaultAsync(v => v.VeiculoId == id);

        if (veiculo is null)
        {
            return NotFound(new { message = "Veículo não encontrado." });
        }

        var placaNormalizada = dto.Placa.Trim().ToUpperInvariant();

        var fabricante = await _context.Fabricantes.FirstOrDefaultAsync(f => f.FabricanteId == dto.FabricanteId);
        if (fabricante is null)
        {
            return NotFound(new { message = "Fabricante não encontrado." });
        }

        var placaDuplicada = await _context.Veiculos.AnyAsync(v => v.VeiculoId != id && v.Placa == placaNormalizada);
        if (placaDuplicada)
        {
            return Conflict(new { message = "Já existe outro veículo cadastrado com essa placa." });
        }

        var possuiVenda = veiculo.Venda is not null;
        var possuiAluguelAtivo = veiculo.Alugueis.Any(a => a.DataDevolucao is null);

        if (possuiVenda && dto.DisponivelParaVenda)
        {
            return Conflict(new { message = "O veículo não pode ficar disponível para venda porque já possui venda registrada." });
        }

        if (possuiAluguelAtivo && dto.DisponivelParaLocacao)
        {
            return Conflict(new { message = "O veículo não pode ficar disponível para locação porque possui aluguel ativo." });
        }

        veiculo.Placa = placaNormalizada;
        veiculo.Modelo = dto.Modelo.Trim();
        veiculo.AnoFabricacao = dto.AnoFabricacao;
        veiculo.Quilometragem = dto.Quilometragem;
        veiculo.PrecoVenda = dto.PrecoVenda;
        veiculo.DisponivelParaLocacao = possuiAluguelAtivo ? false : dto.DisponivelParaLocacao;
        veiculo.DisponivelParaVenda = possuiVenda ? false : dto.DisponivelParaVenda;
        veiculo.FabricanteId = dto.FabricanteId;
        veiculo.Fabricante = fabricante;

        await _context.SaveChangesAsync();

        return Ok(veiculo.ToResponseDto());
    }

    /// <summary>
    /// Remove um veículo sem vínculos com aluguéis ou vendas.
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id)
    {
        var veiculo = await _context.Veiculos.FirstOrDefaultAsync(v => v.VeiculoId == id);

        if (veiculo is null)
        {
            return NotFound(new { message = "Veículo não encontrado." });
        }

        var possuiAlugueis = await _context.Alugueis.AnyAsync(a => a.VeiculoId == id);
        var possuiVenda = await _context.Vendas.AnyAsync(v => v.VeiculoId == id);

        if (possuiAlugueis || possuiVenda)
        {
            return Conflict(new { message = "O veículo não pode ser removido porque possui vínculos com aluguéis ou vendas." });
        }

        _context.Veiculos.Remove(veiculo);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
