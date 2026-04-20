using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.DTOs.Alugueis;

public class AluguelRequestDto : IValidatableObject
{
    [Required(ErrorMessage = "A data de retirada é obrigatória.")]
    public DateTime DataRetirada { get; set; }

    [Required(ErrorMessage = "A data prevista de devolução é obrigatória.")]
    public DateTime DataPrevistaDevolucao { get; set; }

    public DateTime? DataDevolucao { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "A quilometragem inicial não pode ser negativa.")]
    public int QuilometragemInicial { get; set; }

    [Range(0, int.MaxValue, ErrorMessage = "A quilometragem final não pode ser negativa.")]
    public int? QuilometragemFinal { get; set; }

    [Range(typeof(decimal), "0.01", "999999999.99", ConvertValueInInvariantCulture = true, ParseLimitsInInvariantCulture = true, ErrorMessage = "O valor da diária deve ser maior que zero.")]
    public decimal ValorDiaria { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "O cliente informado é inválido.")]
    public int ClienteId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "O veículo informado é inválido.")]
    public int VeiculoId { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (DataPrevistaDevolucao < DataRetirada)
        {
            yield return new ValidationResult(
                "A data prevista de devolução deve ser maior ou igual à data de retirada.",
                new[] { nameof(DataPrevistaDevolucao) });
        }

        if (DataDevolucao.HasValue && DataDevolucao.Value < DataRetirada)
        {
            yield return new ValidationResult(
                "A data de devolução deve ser maior ou igual à data de retirada.",
                new[] { nameof(DataDevolucao) });
        }

        if (QuilometragemFinal.HasValue && QuilometragemFinal.Value < QuilometragemInicial)
        {
            yield return new ValidationResult(
                "A quilometragem final deve ser maior ou igual à quilometragem inicial.",
                new[] { nameof(QuilometragemFinal) });
        }

        if (DataDevolucao.HasValue && !QuilometragemFinal.HasValue)
        {
            yield return new ValidationResult(
                "Quando houver devolução, a quilometragem final deve ser informada.",
                new[] { nameof(QuilometragemFinal) });
        }
    }
}
