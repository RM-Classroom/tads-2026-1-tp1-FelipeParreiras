using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.DTOs.Vendas;

public class VendaRequestDto
{
    [Required(ErrorMessage = "A data da venda é obrigatória.")]
    public DateTime DataVenda { get; set; }

    [Range(typeof(decimal), "0.01", "999999999.99", ConvertValueInInvariantCulture = true, ParseLimitsInInvariantCulture = true, ErrorMessage = "O valor da venda deve ser maior que zero.")]
    public decimal ValorVenda { get; set; }

    [Required(ErrorMessage = "A forma de pagamento é obrigatória.")]
    [StringLength(50, MinimumLength = 3, ErrorMessage = "A forma de pagamento deve ter entre 3 e 50 caracteres.")]
    public string FormaPagamento { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "O cliente informado é inválido.")]
    public int ClienteId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "O veículo informado é inválido.")]
    public int VeiculoId { get; set; }
}
