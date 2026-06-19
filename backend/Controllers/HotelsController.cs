using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using backend.Data;
using backend.DTOs;
using backend.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HotelsController : ControllerBase
    {
        private readonly BookingDbContext _context;

        public HotelsController(BookingDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<HotelDto>>> GetHotels(
            [FromQuery] string? location,
            [FromQuery] DateTime? checkIn,
            [FromQuery] DateTime? checkOut,
            [FromQuery] decimal? priceMin,
            [FromQuery] decimal? priceMax,
            [FromQuery] string? amenities,
            [FromQuery] int? guests)
        {
            var query = _context.Hotels
                .Include(h => h.Amenities)
                .Include(h => h.Rooms)
                .AsQueryable();

            if (!string.IsNullOrEmpty(location))
            {
                query = query.Where(h => h.Location.ToLower().Contains(location.ToLower()));
            }

            var hotels = await query.ToListAsync();
            var result = new List<HotelDto>();

            var filterAmenities = string.IsNullOrEmpty(amenities)
                ? new List<string>()
                : amenities.Split(',').Select(a => a.Trim().ToLower()).ToList();

            foreach (var hotel in hotels)
            {
                if (filterAmenities.Any())
                {
                    var hotelAmenityNames = hotel.Amenities.Select(a => a.Name.ToLower()).ToList();
                    if (!filterAmenities.All(fa => hotelAmenityNames.Any(han => han.Contains(fa))))
                    {
                        continue;
                    }
                }

                var roomDtos = new List<RoomDto>();

                foreach (var room in hotel.Rooms)
                {
                    int availableRooms = room.TotalRooms;

                    if (checkIn.HasValue && checkOut.HasValue)
                    {
                        var overlappingBookings = await _context.Bookings
                            .CountAsync(b => b.RoomId == room.Id && 
                                             b.Status == "Confirmed" && 
                                             !(b.CheckOutDate <= checkIn.Value || b.CheckInDate >= checkOut.Value));

                        availableRooms = room.TotalRooms - overlappingBookings;
                        if (availableRooms < 0) availableRooms = 0;
                    }

                    if (priceMin.HasValue && room.PricePerNight < priceMin.Value) continue;
                    if (priceMax.HasValue && room.PricePerNight > priceMax.Value) continue;
                    if (guests.HasValue && room.Capacity < guests.Value) continue;

                    roomDtos.Add(new RoomDto
                    {
                        Id = room.Id,
                        HotelId = room.HotelId,
                        RoomType = room.RoomType,
                        PricePerNight = room.PricePerNight,
                        Capacity = room.Capacity,
                        TotalRooms = room.TotalRooms,
                        AvailableRooms = availableRooms,
                        Description = room.Description,
                        ImageUrl = room.ImageUrl
                    });
                }

                if (roomDtos.Count == 0)
                {
                    continue;
                }

                if (checkIn.HasValue && checkOut.HasValue && !roomDtos.Any(r => r.AvailableRooms > 0))
                {
                    continue;
                }

                result.Add(new HotelDto
                {
                    Id = hotel.Id,
                    Name = hotel.Name,
                    Description = hotel.Description,
                    Location = hotel.Location,
                    ImageUrl = hotel.ImageUrl,
                    Rating = hotel.Rating,
                    Amenities = hotel.Amenities.Select(a => a.Name).ToList(),
                    Rooms = roomDtos
                });
            }

            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<HotelDto>> GetHotel(int id, [FromQuery] DateTime? checkIn, [FromQuery] DateTime? checkOut, [FromQuery] int? guests)
        {
            var hotel = await _context.Hotels
                .Include(h => h.Amenities)
                .Include(h => h.Rooms)
                .FirstOrDefaultAsync(h => h.Id == id);

            if (hotel == null)
            {
                return NotFound("Hotel not found.");
            }

            var roomDtos = new List<RoomDto>();
            foreach (var room in hotel.Rooms)
            {
                if (guests.HasValue && room.Capacity < guests.Value) continue;

                int availableRooms = room.TotalRooms;
                if (checkIn.HasValue && checkOut.HasValue)
                {
                    var overlappingBookings = await _context.Bookings
                        .CountAsync(b => b.RoomId == room.Id && 
                                         b.Status == "Confirmed" && 
                                         !(b.CheckOutDate <= checkIn.Value || b.CheckInDate >= checkOut.Value));

                    availableRooms = room.TotalRooms - overlappingBookings;
                    if (availableRooms < 0) availableRooms = 0;
                }

                roomDtos.Add(new RoomDto
                {
                    Id = room.Id,
                    HotelId = room.HotelId,
                    RoomType = room.RoomType,
                    PricePerNight = room.PricePerNight,
                    Capacity = room.Capacity,
                    TotalRooms = room.TotalRooms,
                    AvailableRooms = availableRooms,
                    Description = room.Description,
                    ImageUrl = room.ImageUrl
                });
            }

            var hotelDto = new HotelDto
            {
                Id = hotel.Id,
                Name = hotel.Name,
                Description = hotel.Description,
                Location = hotel.Location,
                ImageUrl = hotel.ImageUrl,
                Rating = hotel.Rating,
                Amenities = hotel.Amenities.Select(a => a.Name).ToList(),
                Rooms = roomDtos
            };

            return Ok(hotelDto);
        }
    }
}
