using System.Collections.Generic;

namespace backend.Models
{
    public class Hotel
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
        public double Rating { get; set; }

        // Navigation properties
        public List<HotelAmenity> Amenities { get; set; } = new();
        public List<Room> Rooms { get; set; } = new();
    }
}
