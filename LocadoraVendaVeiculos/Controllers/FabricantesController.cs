using LocadoraVendaVeiculos.Api.DTOs.Fabricantes;
using LocadoraVendaVeiculos.Api.Extensions;
using LocadoraVendaVeiculos.Api.Models;
using LocadoraVendaVeiculos.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LocadoraVendaVeiculos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FabricantesController : ControllerBase
{
    private readonly ApplicationContext _context;

    public FabricantesController(ApplicationContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todos os fabricantes cadastrados.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<FabricanteResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<FabricanteResponseDto>>> GetAll()
    {
        var fabricantes = await _context.Fabricantes
            .AsNoTracking()
            .OrderBy(f => f.Nome)
            .ToListAsync();

        return Ok(fabricantes.Select(f => f.ToResponseDto()));
    }

    /// <summary>
    /// Busca um fabricante pelo identificador.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(FabricanteResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<FabricanteResponseDto>> GetById(int id)
    {
        var fabricante = await _context.Fabricantes
            .AsNoTracking()
            .FirstOrDefaultAsync(f => f.FabricanteId == id);

        if (fabricante is null)
        {
            return NotFound(new { message = "Fabricante não encontrado." });
        }

        return Ok(fabricante.ToResponseDto());
    }

    /// <summary>
    /// Cadastra um novo fabricante.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(FabricanteResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<FabricanteResponseDto>> Create(FabricanteRequestDto dto)
    {
        var nomeNormalizado = dto.Nome.Trim();

        var nomeDuplicado = await _context.Fabricantes
            .AnyAsync(f => f.Nome.ToUpper() == nomeNormalizado.ToUpper());

        if (nomeDuplicado)
        {
            return Conflict(new { message = "Já existe um fabricante cadastrado com esse nome." });
        }

        var fabricante = new Fabricante
        {
            Nome = nomeNormalizado,
            PaisOrigem = string.IsNullOrWhiteSpace(dto.PaisOrigem) ? null : dto.PaisOrigem.Trim()
        };

        _context.Fabricantes.Add(fabricante);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = fabricante.FabricanteId }, fabricante.ToResponseDto());
    }

    /// <summary>
    /// Atualiza um fabricante existente.
    /// </summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(FabricanteResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<FabricanteResponseDto>> Update(int id, FabricanteRequestDto dto)
    {
        var fabricante = await _context.Fabricantes.FirstOrDefaultAsync(f => f.FabricanteId == id);

        if (fabricante is null)
        {
            return NotFound(new { message = "Fabricante não encontrado." });
        }

        var nomeNormalizado = dto.Nome.Trim();

        var nomeDuplicado = await _context.Fabricantes
            .AnyAsync(f => f.FabricanteId != id && f.Nome.ToUpper() == nomeNormalizado.ToUpper());

        if (nomeDuplicado)
        {
            return Conflict(new { message = "Já existe outro fabricante cadastrado com esse nome." });
        }

        fabricante.Nome = nomeNormalizado;
        fabricante.PaisOrigem = string.IsNullOrWhiteSpace(dto.PaisOrigem) ? null : dto.PaisOrigem.Trim();

        await _context.SaveChangesAsync();

        return Ok(fabricante.ToResponseDto());
    }

    /// <summary>
    /// Remove um fabricante sem veículos vinculados.
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id)
    {
        var fabricante = await _context.Fabricantes.FirstOrDefaultAsync(f => f.FabricanteId == id);

        if (fabricante is null)
        {
            return NotFound(new { message = "Fabricante não encontrado." });
        }

        var possuiVeiculos = await _context.Veiculos.AnyAsync(v => v.FabricanteId == id);

        if (possuiVeiculos)
        {
            return Conflict(new { message = "O fabricante não pode ser removido porque possui veículos vinculados." });
        }

        _context.Fabricantes.Remove(fabricante);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
