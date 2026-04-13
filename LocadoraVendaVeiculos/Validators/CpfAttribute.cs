using System.ComponentModel.DataAnnotations;

namespace LocadoraVendaVeiculos.Api.Validators;

public sealed class CpfAttribute : ValidationAttribute
{
    public override bool IsValid(object? value)
    {
        if (value is null)
        {
            return true;
        }

        var cpf = new string(value.ToString()!.Where(char.IsDigit).ToArray());

        if (cpf.Length != 11)
        {
            return false;
        }

        if (cpf.Distinct().Count() == 1)
        {
            return false;
        }

        var primeiroDigito = CalcularDigito(cpf[..9], 10);
        var segundoDigito = CalcularDigito(cpf[..10], 11);

        return cpf[9] - '0' == primeiroDigito && cpf[10] - '0' == segundoDigito;
    }

    public override string FormatErrorMessage(string name)
    {
        return $"O campo {name} deve conter um CPF válido.";
    }

    private static int CalcularDigito(string cpfParcial, int pesoInicial)
    {
        var soma = 0;
        var peso = pesoInicial;

        foreach (var caractere in cpfParcial)
        {
            soma += (caractere - '0') * peso;
            peso--;
        }

        var resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}
