using LocadoraVendaVeiculos.Api.DTOs.Alugueis;
using LocadoraVendaVeiculos.Api.DTOs.Clientes;
using LocadoraVendaVeiculos.Api.DTOs.Fabricantes;
using LocadoraVendaVeiculos.Api.DTOs.Veiculos;
using LocadoraVendaVeiculos.Api.DTOs.Vendas;
using LocadoraVendaVeiculos.Api.Models;

namespace LocadoraVendaVeiculos.Api.Extensions;

public static class MappingExtensions
{
    public static FabricanteResponseDto ToResponseDto(this Fabricante fabricante)
    {
        return new FabricanteResponseDto
        {
            FabricanteId = fabricante.FabricanteId,
            Nome = fabricante.Nome,
            PaisOrigem = fabricante.PaisOrigem
        };
    }

    public static ClienteResponseDto ToResponseDto(this Cliente cliente)
    {
        return new ClienteResponseDto
        {
            ClienteId = cliente.ClienteId,
            Nome = cliente.Nome,
            Cpf = cliente.Cpf,
            Email = cliente.Email,
            Telefone = cliente.Telefone
        };
    }

    public static VeiculoResponseDto ToResponseDto(this Veiculo veiculo)
    {
        return new VeiculoResponseDto
        {
            VeiculoId = veiculo.VeiculoId,
            Placa = veiculo.Placa,
            Modelo = veiculo.Modelo,
            AnoFabricacao = veiculo.AnoFabricacao,
            Quilometragem = veiculo.Quilometragem,
            PrecoVenda = veiculo.PrecoVenda,
            DisponivelParaLocacao = veiculo.DisponivelParaLocacao,
            DisponivelParaVenda = veiculo.DisponivelParaVenda,
            FabricanteId = veiculo.FabricanteId,
            FabricanteNome = veiculo.Fabricante?.Nome ?? string.Empty,
            ImagemPrincipalUrl = veiculo.Imagens
                .OrderByDescending(i => i.Principal)
                .ThenBy(i => i.CriadoEm)
                .Select(i => i.Url)
                .FirstOrDefault(),
            Imagens = veiculo.Imagens
                .OrderByDescending(i => i.Principal)
                .ThenBy(i => i.CriadoEm)
                .Select(i => i.ToResponseDto())
                .ToList()
        };
    }

    public static VeiculoImagemResponseDto ToResponseDto(this VeiculoImagem imagem)
    {
        return new VeiculoImagemResponseDto
        {
            VeiculoImagemId = imagem.VeiculoImagemId,
            VeiculoId = imagem.VeiculoId,
            NomeArquivo = imagem.NomeArquivo,
            Url = imagem.Url,
            ContentType = imagem.ContentType,
            TamanhoBytes = imagem.TamanhoBytes,
            Principal = imagem.Principal,
            CriadoEm = imagem.CriadoEm
        };
    }

    public static AluguelResponseDto ToResponseDto(this Aluguel aluguel)
    {
        return new AluguelResponseDto
        {
            AluguelId = aluguel.AluguelId,
            DataRetirada = aluguel.DataRetirada,
            DataPrevistaDevolucao = aluguel.DataPrevistaDevolucao,
            DataDevolucao = aluguel.DataDevolucao,
            QuilometragemInicial = aluguel.QuilometragemInicial,
            QuilometragemFinal = aluguel.QuilometragemFinal,
            ValorDiaria = aluguel.ValorDiaria,
            ValorTotal = aluguel.ValorTotal,
            ClienteId = aluguel.ClienteId,
            ClienteNome = aluguel.Cliente?.Nome ?? string.Empty,
            VeiculoId = aluguel.VeiculoId,
            VeiculoDescricao = aluguel.Veiculo is null
                ? string.Empty
                : $"{aluguel.Veiculo.Modelo} - {aluguel.Veiculo.Placa}"
        };
    }

    public static VendaResponseDto ToResponseDto(this Venda venda)
    {
        return new VendaResponseDto
        {
            VendaId = venda.VendaId,
            DataVenda = venda.DataVenda,
            ValorVenda = venda.ValorVenda,
            FormaPagamento = venda.FormaPagamento,
            ClienteId = venda.ClienteId,
            ClienteNome = venda.Cliente?.Nome ?? string.Empty,
            VeiculoId = venda.VeiculoId,
            VeiculoDescricao = venda.Veiculo is null
                ? string.Empty
                : $"{venda.Veiculo.Modelo} - {venda.Veiculo.Placa}"
        };
    }
}
