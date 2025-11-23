using Microsoft.AspNetCore.Mvc;

namespace SportShop.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SimpleReplicationController : ControllerBase
    {
        private readonly IWebHostEnvironment _environment;
        private readonly ILogger<SimpleReplicationController> _logger;

        public SimpleReplicationController(IWebHostEnvironment environment, ILogger<SimpleReplicationController> logger)
        {
            _environment = environment;
            _logger = logger;
        }

        // Скачать файл БД
        [HttpGet("download-db")]
        public IActionResult DownloadDatabase()
        {
            try
            {
                var dbPath = Path.Combine(_environment.ContentRootPath, "sportshop.db");
                
                if (!System.IO.File.Exists(dbPath))
                {
                    return NotFound("Database file not found");
                }

                var fileBytes = System.IO.File.ReadAllBytes(dbPath);
                _logger.LogInformation($"Database downloaded, size: {fileBytes.Length} bytes");
                
                return File(fileBytes, "application/octet-stream", "sportshop.db");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error downloading database");
                return StatusCode(500, $"Error downloading database: {ex.Message}");
            }
        }

        // Загрузить файл БД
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

                // Создаем backup текущей БД
                if (System.IO.File.Exists(dbPath))
                {
                    System.IO.File.Copy(dbPath, backupPath, true);
                    _logger.LogInformation($"Backup created: {backupPath}");
                }

                // Сохраняем новую БД
                using (var stream = new FileStream(dbPath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                _logger.LogInformation($"Database uploaded successfully, size: {file.Length} bytes");
                
                return Ok(new { 
                    message = "Database uploaded successfully",
                    backupCreated = System.IO.File.Exists(backupPath),
                    fileSize = file.Length
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading database");
                return StatusCode(500, $"Error uploading database: {ex.Message}");
            }
        }

        // Отправить БД на другой компьютер
        [HttpPost("send-to-computer")]
        public async Task<IActionResult> SendToComputer([FromBody] SendRequest request)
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
                    // Читаем файл БД
                    var fileBytes = await System.IO.File.ReadAllBytesAsync(dbPath);
                    
                    using (var form = new MultipartFormDataContent())
                    using (var fileContent = new ByteArrayContent(fileBytes))
                    {
                        fileContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/octet-stream");
                        form.Add(fileContent, "file", "sportshop.db");

                        var response = await client.PostAsync($"{request.ComputerUrl}/api/simplereplication/upload-db", form);
                        
                        if (response.IsSuccessStatusCode)
                        {
                            _logger.LogInformation($"Database sent to {request.ComputerUrl} successfully");
                            return Ok(new { 
                                message = $"Database copied to {request.ComputerUrl} successfully",
                                status = "Success"
                            });
                        }
                        else
                        {
                            var errorContent = await response.Content.ReadAsStringAsync();
                            _logger.LogError($"Failed to send to {request.ComputerUrl}: {response.StatusCode} - {errorContent}");
                            return BadRequest(new { 
                                error = $"Failed to copy to {request.ComputerUrl}",
                                statusCode = response.StatusCode.ToString()
                            });
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Error sending database to computer");
                return StatusCode(500, new { 
                    error = $"Error copying to computer: {ex.Message}",
                    solution = "Check if target computer is running and URL is correct"
                });
            }
        }

        // Проверить статус БД
        [HttpGet("check-status")]
        public IActionResult CheckStatus()
        {
            var dbPath = Path.Combine(_environment.ContentRootPath, "sportshop.db");
            var fileExists = System.IO.File.Exists(dbPath);
            
            var status = new
            {
                DatabaseExists = fileExists,
                DatabaseSize = fileExists ? new FileInfo(dbPath).Length : 0,
                LastModified = fileExists ? System.IO.File.GetLastWriteTime(dbPath) : DateTime.MinValue,
                CurrentTime = DateTime.Now,
                MachineName = Environment.MachineName
            };

            return Ok(status);
        }

        // Создать backup файл
        [HttpPost("create-backup")]
        public IActionResult CreateBackup()
        {
            try
            {
                var dbPath = Path.Combine(_environment.ContentRootPath, "sportshop.db");
                
                if (!System.IO.File.Exists(dbPath))
                {
                    return NotFound("Database file not found");
                }

                var timestamp = DateTime.Now.ToString("yyyyMMdd_HHmmss");
                var backupPath = Path.Combine(_environment.ContentRootPath, $"sportshop_backup_{timestamp}.db");
                
                System.IO.File.Copy(dbPath, backupPath, true);
                
                _logger.LogInformation($"Backup created: {backupPath}");
                
                return Ok(new { 
                    message = "Backup created successfully",
                    backupFile = Path.GetFileName(backupPath),
                    backupSize = new FileInfo(backupPath).Length
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating backup");
                return StatusCode(500, new { error = $"Backup creation failed: {ex.Message}" });
            }
        }

        // Простая проверка - работает ли контроллер
        [HttpGet("test")]
        public IActionResult Test()
        {
            return Ok(new { 
                message = "Simple Replication Controller is working!",
                timestamp = DateTime.Now
            });
        }
    }

    public class SendRequest
    {
        public string ComputerUrl { get; set; } = string.Empty;
    }
}