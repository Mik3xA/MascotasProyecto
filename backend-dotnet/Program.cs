using System.Text;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
string pipedreamUrl = "https://eo10lqiyeenpws5.m.pipedream.net";

app.MapPost("/notificar", async (NotificacionReq req) =>
{
    using var client = new HttpClient();
    var payload = new {
        tipo = req.tipo,       
        email = req.email,
        mensaje = req.mensaje
    };
    
    var json = JsonSerializer.Serialize(payload);
    var content = new StringContent(json, Encoding.UTF8, "application/json");

    try 
    {
        var response = await client.PostAsync(pipedreamUrl, content);
        
        if (response.IsSuccessStatusCode)
        {
            return Results.Ok(new { status = "Enviado a Pipedream correctamente", data = payload });
        }
        else 
        {
            return Results.Problem($"Error en Pipedream: {response.StatusCode}");
        }
    }
    catch (Exception ex)
    {
        return Results.Problem($"Error de conexión: {ex.Message}");
    }
});

app.Run("http://0.0.0.0:80");
record NotificacionReq(string tipo, string email, string mensaje);