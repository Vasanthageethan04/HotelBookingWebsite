using System.Collections.Generic;

namespace backend.Models
{
    public class Room
    {
        public int Id { get; set; }
        public int HotelId { get; set; }
        public string RoomType { get; set; } = string.Empty; // Standard, Deluxe, Suite
        public decimal PricePerNight { get; set; }
        public int Capacity { get; set; } // Max guests
        public int TotalRooms { get; set; } // Total capacity of this room type
        public string Description { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;

        // Navigation properties
        public List<Booking> Bookings { get; set; } = new();
    }
}
