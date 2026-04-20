using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.DTOs.Veiculos;

public class VeiculoRequestDto : IValidatableObject
{
    [Required(ErrorMessage = "A placa do veículo é obrigatória.")]
    [RegularExpression(@"^([A-Za-z]{3}[0-9]{4}|[A-Za-z]{3}[0-9][A-Za-z0-9][0-9]{2})$", ErrorMessage = "A placa deve estar no formato padrão brasileiro.")]
    public string Placa { get; set; } = string.Empty;

    [Required(ErrorMessage = "O modelo do veículo é obrigatório.")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "O modelo deve ter entre 2 e 100 caracteres.")]
    public string Modelo { get; set; } = string.Empty;

    [Range(1950, 9999, ErrorMessage = "O ano de fabricação deve ser maior ou igual a 1950.")]
    public int AnoFabricacao { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "A quilometragem não pode ser negativa.")]
    public int Quilometragem { get; set; }

    [Range(typeof(decimal), "0", "999999999.99", ConvertValueInInvariantCulture = true, ParseLimitsInInvariantCulture = true, ErrorMessage = "O preço de venda deve ser maior ou igual a zero.")]
    public decimal PrecoVenda { get; set; }

    public bool DisponivelParaLocacao { get; set; }

    public bool DisponivelParaVenda { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "O fabricante informado é inválido.")]
    public int FabricanteId { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        var anoMaximo = DateTime.UtcNow.Year + 1;

        if (AnoFabricacao > anoMaximo)
        {
            yield return new ValidationResult(
                $"O ano de fabricação não pode ser maior que {anoMaximo}.",
                new[] { nameof(AnoFabricacao) });
        }
    }
}
