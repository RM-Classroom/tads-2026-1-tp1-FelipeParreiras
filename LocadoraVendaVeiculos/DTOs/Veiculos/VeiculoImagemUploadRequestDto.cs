using Microsoft.AspNetCore.Mvc;

namespace LocadoraVendaVeiculos.Api.DTOs.Veiculos;

public class VeiculoImagemUploadRequestDto
{
    [FromForm(Name = "arquivo")]
    public IFormFile Arquivo { get; set; } = default!;

    [FromForm(Name = "principal")]
    public bool Principal { get; set; }
}
