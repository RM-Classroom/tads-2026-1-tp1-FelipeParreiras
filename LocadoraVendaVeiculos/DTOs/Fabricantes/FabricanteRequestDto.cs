using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.DTOs.Fabricantes;

public class FabricanteRequestDto
{
    [Required(ErrorMessage = "O nome do fabricante é obrigatório.")]
    [StringLength(120, MinimumLength = 2, ErrorMessage = "O nome do fabricante deve ter entre 2 e 120 caracteres.")]
    public string Nome { get; set; } = string.Empty;

    [StringLength(60, ErrorMessage = "O país de origem deve ter no máximo 60 caracteres.")]
    public string? PaisOrigem { get; set; }
}
