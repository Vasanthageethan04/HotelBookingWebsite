using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using backend.Data;
using backend.DTOs;
using backend.Models;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BookingsController : ControllerBase
    {
        private readonly BookingDbContext _context;
        private readonly IEmailService _emailService;

        public BookingsController(BookingDbContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        [HttpPost]
        public async Task<ActionResult<BookingResponseDto>> CreateBooking(CreateBookingDto request)
        {
            if (request.CheckInDate.Date < DateTime.UtcNow.Date)
            {
                return BadRequest("Check-in date cannot be in the past.");
            }

            if (request.CheckOutDate.Date <= request.CheckInDate.Date)
            {
                return BadRequest("Check-out date must be after check-in date.");
            }

            var room = await _context.Rooms.FindAsync(request.RoomId);
            if (room == null)
            {
                return NotFound("Selected room type not found.");
            }

            var hotel = await _context.Hotels.FindAsync(room.HotelId);
            if (hotel == null)
            {
                return NotFound("Hotel not found.");
            }

            // 1. Dynamic Check for Availability
            var overlappingBookings = await _context.Bookings
                .CountAsync(b => b.RoomId == room.Id && 
                                 b.Status == "Confirmed" && 
                                 !(b.CheckOutDate <= request.CheckInDate || b.CheckInDate >= request.CheckOutDate));

            int availableRooms = room.TotalRooms - overlappingBookings;
            if (availableRooms <= 0)
            {
                return BadRequest("No rooms of this type are available for the selected dates.");
            }

            // Calculate total nights
            int nights = (request.CheckOutDate.Date - request.CheckInDate.Date).Days;
            decimal basePrice = room.PricePerNight * nights;
            decimal discount = 0;

            // 2. Promotion check
            if (!string.IsNullOrEmpty(request.PromoCode))
            {
                var promotion = await _context.Promotions
                    .FirstOrDefaultAsync(p => p.Code.ToUpper() == request.PromoCode.ToUpper() && 
                                              p.IsActive && 
                                              p.StartDate <= DateTime.UtcNow && 
                                              p.EndDate >= DateTime.UtcNow);

                if (promotion != null)
                {
                    if (promotion.DiscountType == "Percentage")
                    {
                        discount = basePrice * (promotion.DiscountValue / 100);
                    }
                    else if (promotion.DiscountType == "Fixed")
                    {
                        discount = promotion.DiscountValue;
                    }
                }
            }

            decimal totalPrice = basePrice - discount;
            if (totalPrice < 0) totalPrice = 0;

            // 3. Optional JWT user binding
            int? userId = GetUserId();

            // 4. Generate reservation number
            string reservationNumber = GenerateReservationNumber();

            var booking = new Booking
            {
                UserId = userId,
                RoomId = room.Id,
                CheckInDate = request.CheckInDate.Date,
                CheckOutDate = request.CheckOutDate.Date,
                GuestName = request.GuestName,
                GuestEmail = request.GuestEmail,
                GuestPhone = request.GuestPhone,
                TotalPrice = totalPrice,
                Status = "Confirmed",
                ReservationNumber = reservationNumber,
                CreatedAt = DateTime.UtcNow
            };

            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            // 5. Send Email Confirmation
            // Run in background / await to ensure user gets notification
            try
            {
                await _emailService.SendBookingConfirmationEmailAsync(booking, hotel.Name, room.RoomType);
            }
            catch (Exception ex)
            {
                // Log and continue, do not block reservation if email fails
                Console.WriteLine($"Email service failed: {ex.Message}");
            }

            var response = new BookingResponseDto
            {
                Id = booking.Id,
                RoomId = booking.RoomId,
                HotelName = hotel.Name,
                RoomType = room.RoomType,
                CheckInDate = booking.CheckInDate,
                CheckOutDate = booking.CheckOutDate,
                GuestName = booking.GuestName,
                GuestEmail = booking.GuestEmail,
                GuestPhone = booking.GuestPhone,
                TotalPrice = booking.TotalPrice,
                Status = booking.Status,
                ReservationNumber = booking.ReservationNumber,
                CreatedAt = booking.CreatedAt
            };

            return Ok(response);
        }

        [HttpGet("history")]
        [Authorize]
        public async Task<ActionResult<IEnumerable<BookingResponseDto>>> GetBookingHistory()
        {
            int? userId = GetUserId();
            if (userId == null)
            {
                return Unauthorized("User is not authenticated.");
            }

            var bookings = await _context.Bookings
                .Include(b => b.Room)
                .Where(b => b.UserId == userId)
                .OrderByDescending(b => b.CreatedAt)
                .ToListAsync();

            var response = new List<BookingResponseDto>();
            foreach (var b in bookings)
            {
                var hotelName = "Unknown Hotel";
                var roomType = "Unknown Room";
                if (b.Room != null)
                {
                    roomType = b.Room.RoomType;
                    var hotel = await _context.Hotels.FindAsync(b.Room.HotelId);
                    if (hotel != null) hotelName = hotel.Name;
                }

                response.Add(new BookingResponseDto
                {
                    Id = b.Id,
                    RoomId = b.RoomId,
                    HotelName = hotelName,
                    RoomType = roomType,
                    CheckInDate = b.CheckInDate,
                    CheckOutDate = b.CheckOutDate,
                    GuestName = b.GuestName,
                    GuestEmail = b.GuestEmail,
                    GuestPhone = b.GuestPhone,
                    TotalPrice = b.TotalPrice,
                    Status = b.Status,
                    ReservationNumber = b.ReservationNumber,
                    CreatedAt = b.CreatedAt
                });
            }

            return Ok(response);
        }

        [HttpPost("{id}/cancel")]
        public async Task<IActionResult> CancelBooking(int id, [FromQuery] string? email, [FromQuery] string? reservationNumber)
        {
            var booking = await _context.Bookings.FindAsync(id);
            if (booking == null)
            {
                return NotFound("Booking not found.");
            }

            // Authorization check
            int? userId = GetUserId();
            if (userId.HasValue)
            {
                // Authenticated user: must own the booking
                if (booking.UserId != userId.Value)
                {
                    return Forbid("You do not have permission to cancel this booking.");
                }
            }
            else
            {
                // Guest user: must provide correct email and reservation number
                if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(reservationNumber) || 
                    booking.GuestEmail.ToLower() != email.ToLower() || booking.ReservationNumber != reservationNumber)
                {
                    return BadRequest("Invalid details to cancel this booking.");
                }
            }

            if (booking.Status == "Cancelled")
            {
                return BadRequest("Booking is already cancelled.");
            }

            booking.Status = "Cancelled";
            await _context.SaveChangesAsync();

            return Ok(new { message = "Booking cancelled successfully." });
        }

        private int? GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("sub");
            if (userIdClaim != null && int.TryParse(userIdClaim.Value, out int userId))
            {
                return userId;
            }
            return null;
        }

        private static string GenerateReservationNumber()
        {
            var random = new Random();
            const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            var code = new string(Enumerable.Repeat(chars, 6)
                .Select(s => s[random.Next(s.Length)]).ToArray());
            return $"HB-{code}";
        }
    }
}
