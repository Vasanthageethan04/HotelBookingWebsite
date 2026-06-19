using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using backend.Data;
using backend.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PromotionsController : ControllerBase
    {
        private readonly BookingDbContext _context;

        public PromotionsController(BookingDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<PromotionDto>>> GetPromotions()
        {
            var promotions = await _context.Promotions
                .Where(p => p.IsActive && p.StartDate <= DateTime.UtcNow && p.EndDate >= DateTime.UtcNow)
                .Select(p => new PromotionDto
                {
                    Code = p.Code,
                    Description = p.Description,
                    DiscountType = p.DiscountType,
                    DiscountValue = p.DiscountValue
                })
                .ToListAsync();

            return Ok(promotions);
        }

        [HttpGet("validate/{code}")]
        public async Task<ActionResult<PromotionDto>> ValidatePromotion(string code)
        {
            var promotion = await _context.Promotions
                .FirstOrDefaultAsync(p => p.Code.ToUpper() == code.ToUpper() && 
                                          p.IsActive && 
                                          p.StartDate <= DateTime.UtcNow && 
                                          p.EndDate >= DateTime.UtcNow);

            if (promotion == null)
            {
                return NotFound("Invalid or expired promotion code.");
            }

            return Ok(new PromotionDto
            {
                Code = promotion.Code,
                Description = promotion.Description,
                DiscountType = promotion.DiscountType,
                DiscountValue = promotion.DiscountValue
            });
        }
    }
}
