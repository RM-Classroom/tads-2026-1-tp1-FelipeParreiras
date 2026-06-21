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
    private static readonly string[] TiposPermitidos = ["image/jpeg", "image/png", "image/webp"];
    private const long TamanhoMaximoImagemBytes = 5 * 1024 * 1024;

    private readonly ApplicationContext _context;
    private readonly IWebHostEnvironment _environment;

    public VeiculosController(ApplicationContext context, IWebHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }

    /// <summary>
    /// Lista todos os veículos cadastrados.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<VeiculoResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<VeiculoResponseDto>>> GetAll(
        [FromQuery] string? busca,
        [FromQuery] int? fabricanteId,
        [FromQuery] string? fabricante,
        [FromQuery] string? status,
        [FromQuery] bool? disponivelParaLocacao,
        [FromQuery] bool? disponivelParaVenda,
        [FromQuery] int? anoMinimo,
        [FromQuery] int? anoMaximo,
        [FromQuery] int? quilometragemMinima,
        [FromQuery] int? quilometragemMaxima,
        [FromQuery] decimal? precoMinimo,
        [FromQuery] decimal? precoMaximo,
        [FromQuery] bool? semVenda)
    {
        var query = _context.Veiculos
            .AsNoTracking()
            .Include(v => v.Fabricante)
            .Include(v => v.Imagens)
            .Include(v => v.Alugueis)
            .Include(v => v.Venda)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(busca))
        {
            var filtro = busca.Trim().ToUpperInvariant();
            query = query.Where(v =>
                v.Modelo.ToUpper().Contains(filtro) ||
                v.Placa.ToUpper().Contains(filtro) ||
                (v.Fabricante != null && v.Fabricante.Nome.ToUpper().Contains(filtro)));
        }

        if (fabricanteId.HasValue)
        {
            query = query.Where(v => v.FabricanteId == fabricanteId.Value);
        }

        if (!string.IsNullOrWhiteSpace(fabricante))
        {
            var filtroFabricante = fabricante.Trim().ToUpperInvariant();
            query = query.Where(v => v.Fabricante != null && v.Fabricante.Nome.ToUpper().Contains(filtroFabricante));
        }

        if (!string.IsNullOrWhiteSpace(status))
        {
            var statusNormalizado = status.Trim().ToLowerInvariant();

            query = statusNormalizado switch
            {
                "available" or "disponivel" => query.Where(v => v.DisponivelParaLocacao && v.DisponivelParaVenda && v.Venda == null),
                "rented" or "alugado" => query.Where(v => v.Alugueis.Any(a => a.DataDevolucao == null)),
                "sold" or "vendido" => query.Where(v => v.Venda != null || !v.DisponivelParaVenda),
                _ => throw new ArgumentException("Status de veÃ­culo invÃ¡lido. Use available, rented ou sold.")
            };
        }

        if (disponivelParaLocacao.HasValue)
        {
            query = query.Where(v => v.DisponivelParaLocacao == disponivelParaLocacao.Value);
        }

        if (disponivelParaVenda.HasValue)
        {
            query = query.Where(v => v.DisponivelParaVenda == disponivelParaVenda.Value);
        }

        if (anoMinimo.HasValue)
        {
            query = query.Where(v => v.AnoFabricacao >= anoMinimo.Value);
        }

        if (anoMaximo.HasValue)
        {
            query = query.Where(v => v.AnoFabricacao <= anoMaximo.Value);
        }

        if (quilometragemMinima.HasValue)
        {
            query = query.Where(v => v.Quilometragem >= quilometragemMinima.Value);
        }

        if (quilometragemMaxima.HasValue)
        {
            query = query.Where(v => v.Quilometragem <= quilometragemMaxima.Value);
        }

        if (precoMinimo.HasValue)
        {
            query = query.Where(v => v.PrecoVenda >= precoMinimo.Value);
        }

        if (precoMaximo.HasValue)
        {
            query = query.Where(v => v.PrecoVenda <= precoMaximo.Value);
        }

        if (semVenda == true)
        {
            query = query.Where(v => v.Venda == null);
        }

        var veiculos = await query
            .OrderBy(v => v.Fabricante!.Nome)
            .ThenBy(v => v.Modelo)
            .ThenBy(v => v.Placa)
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
            .Include(v => v.Imagens)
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
            .Include(v => v.Imagens)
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

    /// <summary>
    /// Lista as imagens cadastradas para um veÃ­culo.
    /// </summary>
    [HttpGet("{id:int}/imagens")]
    [ProducesResponseType(typeof(IEnumerable<VeiculoImagemResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IEnumerable<VeiculoImagemResponseDto>>> GetImagens(int id)
    {
        var veiculoExiste = await _context.Veiculos.AnyAsync(v => v.VeiculoId == id);
        if (!veiculoExiste)
        {
            return NotFound(new { message = "VeÃ­culo nÃ£o encontrado." });
        }

        var imagens = await _context.VeiculoImagens
            .AsNoTracking()
            .Where(i => i.VeiculoId == id)
            .OrderByDescending(i => i.Principal)
            .ThenBy(i => i.CriadoEm)
            .ToListAsync();

        return Ok(imagens.Select(i => i.ToResponseDto()));
    }

    /// <summary>
    /// Envia uma imagem para um veÃ­culo.
    /// </summary>
    [HttpPost("{id:int}/imagens")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(VeiculoImagemResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<VeiculoImagemResponseDto>> UploadImagem(int id, [FromForm] VeiculoImagemUploadRequestDto dto)
    {
        var veiculo = await _context.Veiculos
            .Include(v => v.Imagens)
            .FirstOrDefaultAsync(v => v.VeiculoId == id);

        if (veiculo is null)
        {
            return NotFound(new { message = "VeÃ­culo nÃ£o encontrado." });
        }

        var arquivo = dto.Arquivo;
        var erroValidacao = ValidarArquivoImagem(arquivo);
        if (erroValidacao is not null)
        {
            return BadRequest(new { message = erroValidacao });
        }

        var extensao = Path.GetExtension(arquivo.FileName).ToLowerInvariant();
        var nomeArquivo = $"{Guid.NewGuid():N}{extensao}";
        var pastaRelativa = Path.Combine("uploads", "veiculos", id.ToString());
        var pastaFisica = Path.Combine(_environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"), pastaRelativa);

        Directory.CreateDirectory(pastaFisica);

        var caminhoFisico = Path.Combine(pastaFisica, nomeArquivo);

        await using (var stream = System.IO.File.Create(caminhoFisico))
        {
            await arquivo.CopyToAsync(stream);
        }

        var deveSerPrincipal = dto.Principal || !veiculo.Imagens.Any();

        if (deveSerPrincipal)
        {
            foreach (var imagemExistente in veiculo.Imagens)
            {
                imagemExistente.Principal = false;
            }
        }

        var imagem = new VeiculoImagem
        {
            VeiculoId = id,
            NomeArquivo = nomeArquivo,
            Url = $"/uploads/veiculos/{id}/{nomeArquivo}",
            ContentType = arquivo.ContentType,
            TamanhoBytes = arquivo.Length,
            Principal = deveSerPrincipal,
            CriadoEm = DateTime.UtcNow
        };

        _context.VeiculoImagens.Add(imagem);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetImagens), new { id }, imagem.ToResponseDto());
    }

    /// <summary>
    /// Remove uma imagem de um veÃ­culo.
    /// </summary>
    [HttpDelete("{id:int}/imagens/{imagemId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteImagem(int id, int imagemId)
    {
        var imagem = await _context.VeiculoImagens
            .FirstOrDefaultAsync(i => i.VeiculoId == id && i.VeiculoImagemId == imagemId);

        if (imagem is null)
        {
            return NotFound(new { message = "Imagem nÃ£o encontrada para o veÃ­culo informado." });
        }

        var caminhoFisico = Path.Combine(
            _environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"),
            imagem.Url.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));

        _context.VeiculoImagens.Remove(imagem);
        await _context.SaveChangesAsync();

        if (System.IO.File.Exists(caminhoFisico))
        {
            System.IO.File.Delete(caminhoFisico);
        }

        return NoContent();
    }

    private static string? ValidarArquivoImagem(IFormFile arquivo)
    {
        if (arquivo is null || arquivo.Length == 0)
        {
            return "Informe um arquivo de imagem.";
        }

        if (arquivo.Length > TamanhoMaximoImagemBytes)
        {
            return "A imagem deve ter no mÃ¡ximo 5 MB.";
        }

        if (!TiposPermitidos.Contains(arquivo.ContentType))
        {
            return "Formato invÃ¡lido. Envie uma imagem JPEG, PNG ou WEBP.";
        }

        var extensao = Path.GetExtension(arquivo.FileName).ToLowerInvariant();
        var extensoesPermitidas = new[] { ".jpg", ".jpeg", ".png", ".webp" };

        if (!extensoesPermitidas.Contains(extensao))
        {
            return "ExtensÃ£o invÃ¡lida. Use .jpg, .jpeg, .png ou .webp.";
        }

        return null;
    }
}
