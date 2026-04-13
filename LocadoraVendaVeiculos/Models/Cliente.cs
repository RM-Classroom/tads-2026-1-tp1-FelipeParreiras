using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.Models;

public class Cliente
{
    public int ClienteId { get; set; }

    [Required]
    [StringLength(150)]
    public string Nome { get; set; } = string.Empty;

    [Required]
    [StringLength(11)]
    public string Cpf { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [StringLength(150)]
    public string Email { get; set; } = string.Empty;

    [StringLength(20)]
    public string? Telefone { get; set; }

    public ICollection<Aluguel> Alugueis { get; set; } = new List<Aluguel>();

    public ICollection<Venda> Vendas { get; set; } = new List<Venda>();
}
