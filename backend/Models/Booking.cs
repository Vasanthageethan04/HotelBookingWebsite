using System;

namespace backend.Models
{
    public class Booking
    {
        public int Id { get; set; }
        public int? UserId { get; set; } // Nullable for guest bookings
        public int RoomId { get; set; }
        public DateTime CheckInDate { get; set; }
        public DateTime CheckOutDate { get; set; }
        public string GuestName { get; set; } = string.Empty;
        public string GuestEmail { get; set; } = string.Empty;
        public string GuestPhone { get; set; } = string.Empty;
        public decimal TotalPrice { get; set; }
        public string Status { get; set; } = "Confirmed"; // Confirmed, Cancelled
        public string ReservationNumber { get; set; } = string.Empty; // e.g. HB-123456
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public User? User { get; set; }
        public Room? Room { get; set; }
    }
}
