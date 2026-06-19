using System.Threading.Tasks;
using backend.Models;

namespace backend.Services
{
    public interface IEmailService
    {
        Task SendBookingConfirmationEmailAsync(Booking booking, string hotelName, string roomTypeName);
    }
}
