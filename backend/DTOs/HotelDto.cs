using System.Collections.Generic;

namespace backend.DTOs
{
    public class HotelDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Location { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
        public double Rating { get; set; }
        public List<string> Amenities { get; set; } = new();
        public List<RoomDto> Rooms { get; set; } = new();
    }
}
