using LocadoraVendaVeiculos.Api.DTOs.Clientes;
using LocadoraVendaVeiculos.Api.Extensions;
using LocadoraVendaVeiculos.Api.Models;
using LocadoraVendaVeiculos.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LocadoraVendaVeiculos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ClientesController : ControllerBase
{
    private readonly ApplicationContext _context;

    public ClientesController(ApplicationContext context)
    {
        _context = context;
    }

    /// <summary>
    /// Lista todos os clientes cadastrados.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<ClienteResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<ClienteResponseDto>>> GetAll()
    {
        var clientes = await _context.Clientes
            .AsNoTracking()
            .OrderBy(c => c.Nome)
            .ToListAsync();

        return Ok(clientes.Select(c => c.ToResponseDto()));
    }

    /// <summary>
    /// Busca um cliente pelo identificador.
    /// </summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ClienteResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ClienteResponseDto>> GetById(int id)
    {
        var cliente = await _context.Clientes
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.ClienteId == id);

        if (cliente is null)
        {
            return NotFound(new { message = "Cliente não encontrado." });
        }

        return Ok(cliente.ToResponseDto());
    }

    /// <summary>
    /// Cadastra um novo cliente.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ClienteResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ClienteResponseDto>> Create(ClienteRequestDto dto)
    {
        var cpfNormalizado = NormalizarCpf(dto.Cpf);
        var emailNormalizado = dto.Email.Trim().ToLowerInvariant();

        var cpfDuplicado = await _context.Clientes.AnyAsync(c => c.Cpf == cpfNormalizado);
        if (cpfDuplicado)
        {
            return Conflict(new { message = "Já existe um cliente cadastrado com esse CPF." });
        }

        var emailDuplicado = await _context.Clientes.AnyAsync(c => c.Email.ToLower() == emailNormalizado);
        if (emailDuplicado)
        {
            return Conflict(new { message = "Já existe um cliente cadastrado com esse e-mail." });
        }

        var cliente = new Cliente
        {
            Nome = dto.Nome.Trim(),
            Cpf = cpfNormalizado,
            Email = emailNormalizado,
            Telefone = string.IsNullOrWhiteSpace(dto.Telefone) ? null : dto.Telefone.Trim()
        };

        _context.Clientes.Add(cliente);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = cliente.ClienteId }, cliente.ToResponseDto());
    }

    /// <summary>
    /// Atualiza um cliente existente.
    /// </summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ClienteResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ClienteResponseDto>> Update(int id, ClienteRequestDto dto)
    {
        var cliente = await _context.Clientes.FirstOrDefaultAsync(c => c.ClienteId == id);

        if (cliente is null)
        {
            return NotFound(new { message = "Cliente não encontrado." });
        }

        var cpfNormalizado = NormalizarCpf(dto.Cpf);
        var emailNormalizado = dto.Email.Trim().ToLowerInvariant();

        var cpfDuplicado = await _context.Clientes.AnyAsync(c => c.ClienteId != id && c.Cpf == cpfNormalizado);
        if (cpfDuplicado)
        {
            return Conflict(new { message = "Já existe outro cliente cadastrado com esse CPF." });
        }

        var emailDuplicado = await _context.Clientes.AnyAsync(c => c.ClienteId != id && c.Email.ToLower() == emailNormalizado);
        if (emailDuplicado)
        {
            return Conflict(new { message = "Já existe outro cliente cadastrado com esse e-mail." });
        }

        cliente.Nome = dto.Nome.Trim();
        cliente.Cpf = cpfNormalizado;
        cliente.Email = emailNormalizado;
        cliente.Telefone = string.IsNullOrWhiteSpace(dto.Telefone) ? null : dto.Telefone.Trim();

        await _context.SaveChangesAsync();

        return Ok(cliente.ToResponseDto());
    }

    /// <summary>
    /// Remove um cliente sem vínculos com aluguéis ou vendas.
    /// </summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id)
    {
        var cliente = await _context.Clientes.FirstOrDefaultAsync(c => c.ClienteId == id);

        if (cliente is null)
        {
            return NotFound(new { message = "Cliente não encontrado." });
        }

        var possuiAlugueis = await _context.Alugueis.AnyAsync(a => a.ClienteId == id);
        var possuiVendas = await _context.Vendas.AnyAsync(v => v.ClienteId == id);

        if (possuiAlugueis || possuiVendas)
        {
            return Conflict(new { message = "O cliente não pode ser removido porque possui vínculos com aluguéis ou vendas." });
        }

        _context.Clientes.Remove(cliente);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private static string NormalizarCpf(string cpf)
    {
        return new string(cpf.Where(char.IsDigit).ToArray());
    }
}
