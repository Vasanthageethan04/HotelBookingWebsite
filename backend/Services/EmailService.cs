using System;
using System.IO;
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;
using backend.Models;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace backend.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task SendBookingConfirmationEmailAsync(Booking booking, string hotelName, string roomTypeName)
        {
            string subject = $"Booking Confirmed: {booking.ReservationNumber} - {hotelName}";
            
            // Build a premium HTML email template
            string body = $@"
<!DOCTYPE html>
<html lang=""en"">
<head>
    <meta charset=""UTF-8"">
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
    <title>Booking Confirmed</title>
    <style>
        body {{
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f3f4f6;
            margin: 0;
            padding: 0;
            color: #1f2937;
        }}
        .container {{
            max-width: 600px;
            margin: 40px auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
            border: 1px solid #e5e7eb;
        }}
        .header {{
            background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
            padding: 30px;
            text-align: center;
            color: #ffffff;
        }}
        .header h1 {{
            margin: 0;
            font-size: 24px;
            font-weight: 700;
            letter-spacing: 0.5px;
        }}
        .content {{
            padding: 30px;
        }}
        .greeting {{
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 20px;
        }}
        .details-box {{
            background-color: #f9fafb;
            border-radius: 8px;
            padding: 20px;
            border: 1px solid #f3f4f6;
            margin-bottom: 25px;
        }}
        .details-row {{
            display: flex;
            justify-content: space-between;
            margin-bottom: 12px;
            border-bottom: 1px dashed #e5e7eb;
            padding-bottom: 8px;
        }}
        .details-row:last-child {{
            border-bottom: none;
            padding-bottom: 0;
            margin-bottom: 0;
        }}
        .label {{
            color: #6b7280;
            font-weight: 500;
        }}
        .value {{
            font-weight: 600;
            color: #111827;
        }}
        .highlight {{
            color: #0d9488;
            font-size: 18px;
            font-weight: 700;
        }}
        .footer {{
            background-color: #f9fafb;
            text-align: center;
            padding: 20px;
            font-size: 12px;
            color: #9ca3af;
            border-top: 1px solid #e5e7eb;
        }}
        .btn {{
            display: inline-block;
            background-color: #0d9488;
            color: #ffffff !important;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 6px;
            font-weight: 600;
            margin-top: 15px;
            text-align: center;
        }}
        .btn:hover {{
            background-color: #0f766e;
        }}
    </style>
</head>
<body>
    <div class=""container"">
        <div class=""header"">
            <h1>BOOKING CONFIRMED</h1>
        </div>
        <div class=""content"">
            <div class=""greeting"">Hello {booking.GuestName},</div>
            <p>Thank you for choosing Trivago Premium. Your reservation has been successfully confirmed and your details are outlined below.</p>
            
            <div class=""details-box"">
                <div class=""details-row"">
                    <span class=""label"">Reservation Number:</span>
                    <span class=""value highlight"">{booking.ReservationNumber}</span>
                </div>
                <div class=""details-row"">
                    <span class=""label"">Hotel:</span>
                    <span class=""value"">{hotelName}</span>
                </div>
                <div class=""details-row"">
                    <span class=""label"">Room Type:</span>
                    <span class=""value"">{roomTypeName}</span>
                </div>
                <div class=""details-row"">
                    <span class=""label"">Check-In Date:</span>
                    <span class=""value"">{booking.CheckInDate:MMMM dd, yyyy}</span>
                </div>
                <div class=""details-row"">
                    <span class=""label"">Check-Out Date:</span>
                    <span class=""value"">{booking.CheckOutDate:MMMM dd, yyyy}</span>
                </div>
                <div class=""details-row"">
                    <span class=""label"">Guest Name:</span>
                    <span class=""value"">{booking.GuestName}</span>
                </div>
                <div class=""details-row"">
                    <span class=""label"">Guest Email:</span>
                    <span class=""value"">{booking.GuestEmail}</span>
                </div>
                <div class=""details-row"">
                    <span class=""label"">Total Price Paid:</span>
                    <span class=""value highlight"">${booking.TotalPrice:F2}</span>
                </div>
            </div>

            <p>Please keep this email for your reference. If you need to make changes or cancel your booking, please log in to your account or contact our support team.</p>
            
            <div style=""text-align: center;"">
                <a href=""#"" class=""btn"">Manage Your Reservation</a>
            </div>
        </div>
        <div class=""footer"">
            &copy; {DateTime.Now.Year} Trivago Premium. All rights reserved. <br>
            This is an automated booking confirmation email.
        </div>
    </div>
</body>
</html>";

            // 1. Save to local folder for developer verification (as requested by implementation plan)
            try
            {
                var dirPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "SentEmails");
                var projectDirPath = Path.Combine("C:\\Users\\lenovo\\.gemini\\antigravity-ide\\scratch\\hotel-booking-app\\backend", "SentEmails");
                
                foreach (var path in new[] { dirPath, projectDirPath })
                {
                    if (!Directory.Exists(path))
                    {
                        Directory.CreateDirectory(path);
                    }
                    string fileName = $"booking_confirmed_{booking.ReservationNumber}.html";
                    await File.WriteAllTextAsync(Path.Combine(path, fileName), body);
                    _logger.LogInformation($"Saved local confirmation email to: {Path.Combine(path, fileName)}");
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to save confirmation email to disk");
            }

            // 2. Send via SMTP if configured
            var smtpHost = _configuration["Smtp:Host"];
            var smtpPortString = _configuration["Smtp:Port"];
            var smtpUsername = _configuration["Smtp:Username"];
            var smtpPassword = _configuration["Smtp:Password"];
            var senderEmail = _configuration["Smtp:SenderEmail"] ?? "no-reply@trivagopremium.com";

            if (!string.IsNullOrEmpty(smtpHost) && int.TryParse(smtpPortString, out int smtpPort))
            {
                try
                {
                    using (var client = new SmtpClient(smtpHost, smtpPort))
                    {
                        client.EnableSsl = true;
                        if (!string.IsNullOrEmpty(smtpUsername))
                        {
                            client.Credentials = new NetworkCredential(smtpUsername, smtpPassword);
                        }

                        using (var mailMessage = new MailMessage())
                        {
                            mailMessage.From = new MailAddress(senderEmail, "Trivago Premium");
                            mailMessage.To.Add(new MailAddress(booking.GuestEmail, booking.GuestName));
                            mailMessage.Subject = subject;
                            mailMessage.Body = body;
                            mailMessage.IsBodyHtml = true;

                            await client.SendMailAsync(mailMessage);
                            _logger.LogInformation($"Sent SMTP confirmation email to: {booking.GuestEmail}");
                        }
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, $"Failed to send SMTP email to {booking.GuestEmail}");
                }
            }
            else
            {
                _logger.LogInformation("SMTP details not fully configured in appsettings.json. Skipping real SMTP email sending.");
            }
        }
    }
}
