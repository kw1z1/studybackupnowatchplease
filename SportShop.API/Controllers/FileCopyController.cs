using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace SportShop.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FileCopyController : ControllerBase
    {
        private readonly IWebHostEnvironment _environment;

        public FileCopyController(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        [HttpGet("download-db")]
        public IActionResult DownloadDatabase()
        {
            var dbPath = Path.Combine(_environment.ContentRootPath, "sportshop.db");
            
            if (!System.IO.File.Exists(dbPath))
            {
                return NotFound("Database file not found");
            }

            var fileBytes = System.IO.File.ReadAllBytes(dbPath);
            return File(fileBytes, "application/octet-stream", "sportshop.db");
        }

        [HttpPost("upload-db")]
        public async Task<IActionResult> UploadDatabase(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest("No file uploaded");
            }

            try
            {
                var dbPath = Path.Combine(_environment.ContentRootPath, "sportshop.db");
                var backupPath = Path.Combine(_environment.ContentRootPath, $"sportshop_backup_{DateTime.Now:yyyyMMdd_HHmmss}.db");

                // Создаем backup
                if (System.IO.File.Exists(dbPath))
                {
                    System.IO.File.Copy(dbPath, backupPath, true);
                }

                // Сохраняем новую БД
                using (var stream = new FileStream(dbPath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                return Ok(new { 
                    message = "Database uploaded successfully",
                    backupCreated = System.IO.File.Exists(backupPath)
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Error uploading database: {ex.Message}");
            }
        }

        [HttpPost("copy-to-remote")]
        public async Task<IActionResult> CopyToRemote([FromBody] RemoteCopyRequest request)
        {
            try
            {
                var dbPath = Path.Combine(_environment.ContentRootPath, "sportshop.db");
                
                if (!System.IO.File.Exists(dbPath))
                {
                    return NotFound("Database file not found");
                }

                using (var client = new HttpClient())
                {
                    using (var form = new MultipartFormDataContent())
                    using (var fileStream = System.IO.File.OpenRead(dbPath))
                    using (var fileContent = new StreamContent(fileStream))
                    {
                        fileContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/octet-stream");
                        form.Add(fileContent, "file", "sportshop.db");

                        var response = await client.PostAsync($"{request.RemoteUrl}/api/filecopy/upload-db", form);
                        
                        if (response.IsSuccessStatusCode)
                        {
                            return Ok(new { message = $"Database copied to {request.RemoteUrl} successfully" });
                        }
                        else
                        {
                            return BadRequest(new { error = $"Failed to copy to {request.RemoteUrl}: {response.StatusCode}" });
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = $"Error copying to remote: {ex.Message}" });
            }
        }

        [HttpGet("network-shares")]
        public IActionResult GetNetworkShares()
        {
            try
            {
                // Простой способ - ручное копирование по сети
                var shares = new[]
                {
                    new { Name = "Manual Copy", Description = "Copy sportshop.db to network share manually" },
                    new { Name = "HTTP Download", Description = "Use /api/filecopy/download-db to download DB file" },
                    new { Name = "Remote Upload", Description = "Use /api/filecopy/copy-to-remote to send to another server" }
                };

                return Ok(shares);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = $"Error getting network info: {ex.Message}" });
            }
        }
    }

    public class RemoteCopyRequest
    {
        public string RemoteUrl { get; set; } = string.Empty;
    }
}