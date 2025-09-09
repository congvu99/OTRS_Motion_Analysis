using DemoProject.Models;
using DemoProject.Services;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;

namespace DemoProject.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MotionElementController : ControllerBase
    {
        private readonly MotionElementAnalysisService _analysisService;

        public MotionElementController()
        {
            _analysisService = new MotionElementAnalysisService();
        }

        [HttpPost("analyze")]
        public ActionResult<MotionElementAnalysisResult> Analyze([FromBody] List<MotionElement> elements)
        {
            var result = _analysisService.Analyze(elements);
            return Ok(result);
        }
    }
}
