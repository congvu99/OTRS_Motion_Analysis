using DemoProject.Models;
using System.Collections.Generic;
using System.Linq;

namespace DemoProject.Services
{
    public class MotionElementAnalysisResult
    {
        public double TotalDuration { get; set; }
        public string MostFrequentElement { get; set; }
        public int ElementCount { get; set; }
    }

    public class MotionElementAnalysisService
    {
        public MotionElementAnalysisResult Analyze(List<MotionElement> elements)
        {
            if (elements == null || elements.Count == 0)
                return new MotionElementAnalysisResult();

            var totalDuration = elements.Sum(e => e.Duration);
            var mostFrequent = elements
                .GroupBy(e => e.Name)
                .OrderByDescending(g => g.Count())
                .First().Key;

            return new MotionElementAnalysisResult
            {
                TotalDuration = totalDuration,
                MostFrequentElement = mostFrequent,
                ElementCount = elements.Count
            };
        }
    }
}
