using backend.Data;
using backend.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Text;
using backend.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// Configure Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Trivago Premium API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Authorization: Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] {}
        }
    });
});

// Configure EF Core with MySQL
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<BookingDbContext>(options =>
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));

// Configure DI Services
builder.Services.AddScoped<IEmailService, EmailService>();

// Configure JWT Authentication
var secretKey = builder.Configuration["JwtSettings:Secret"] ?? "SUPER_SECRET_KEY_THAT_HAS_AT_LEAST_32_BYTES_FOR_SECURITY_REASONS_12345";
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["JwtSettings:Issuer"] ?? "TrivagoPremium",
        ValidAudience = builder.Configuration["JwtSettings:Audience"] ?? "TrivagoPremiumClient",
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
    };
});

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowViteClient", policy =>
    {
        policy.WithOrigins("http://localhost:5174", "http://localhost:5000", "http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment() || true)
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Trivago Premium API v1");
    });
}

app.UseCors("AllowViteClient");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Database Seeding and Initialization Logic
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        var context = services.GetRequiredService<BookingDbContext>();
        
        // Ensure Database is Created
        context.Database.EnsureCreated();

        // Seed data if empty
        if (!context.Hotels.Any())
        {
            var hotels = new List<Hotel>
            {
                new Hotel
                {
                    Name = "Skon Baga Bliss Hotel",
                    Description = "A luxurious coastal retreat situated right on the golden sands of Calangute, Goa. Offering sweeping ocean views, nightlife access, and world-class service.",
                    Location = "Calangute, Goa, India",
                    ImageUrl = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
                    Rating = 4.4,
                    Amenities = new List<HotelAmenity>
                    {
                        new HotelAmenity { Name = "Free WiFi" },
                        new HotelAmenity { Name = "Swimming Pool" },
                        new HotelAmenity { Name = "Spa & Wellness" },
                        new HotelAmenity { Name = "Beachfront Access" },
                        new HotelAmenity { Name = "Free Parking" }
                    },
                    Rooms = new List<Room>
                    {
                        new Room
                        {
                            RoomType = "Standard Room",
                            PricePerNight = 80,
                            Capacity = 2,
                            TotalRooms = 15,
                            Description = "Cozy and contemporary design, comfortable queen size bed, garden view balcony, and private bathroom.",
                            ImageUrl = "https://images.unsplash.com/photo-1611891404964-057b049d290a?auto=format&fit=crop&w=600&q=80"
                        },
                        new Room
                        {
                            RoomType = "Deluxe Ocean Suite",
                            PricePerNight = 150,
                            Capacity = 3,
                            TotalRooms = 8,
                            Description = "Premium ocean view, king size bed, spacious lounge area, high-end toiletries, and mini bar.",
                            ImageUrl = "https://images.unsplash.com/photo-1582719478250-c89cae4db85b?auto=format&fit=crop&w=600&q=80"
                        }
                    }
                },
                new Hotel
                {
                    Name = "Villa Du Ocean",
                    Description = "Experience European elegance combined with tropical serenity. Features stunning French architecture, private infinity pool, and customized dining services.",
                    Location = "Puducherry, Tamil Nadu, India",
                    ImageUrl = "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
                    Rating = 4.2,
                    Amenities = new List<HotelAmenity>
                    {
                        new HotelAmenity { Name = "Free WiFi" },
                        new HotelAmenity { Name = "Infinity Pool" },
                        new HotelAmenity { Name = "Fine Dining Restaurant" },
                        new HotelAmenity { Name = "Airport Shuttle" }
                    },
                    Rooms = new List<Room>
                    {
                        new Room
                        {
                            RoomType = "Deluxe Room",
                            PricePerNight = 120,
                            Capacity = 2,
                            TotalRooms = 10,
                            Description = "Classic French interiors, king size bed, pool view, writing desk, and marble bath.",
                            ImageUrl = "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80"
                        },
                        new Room
                        {
                            RoomType = "Royal Villa Suite",
                            PricePerNight = 250,
                            Capacity = 4,
                            TotalRooms = 4,
                            Description = "Two-bedroom private villa, personal butler, direct pool access, and massive outdoor deck.",
                            ImageUrl = "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=600&q=80"
                        }
                    }
                },
                new Hotel
                {
                    Name = "Resort The Karishma Grand",
                    Description = "Surrounded by lush forest and scenic hills. Perfect destination for family picnics, wellness therapies, and adventurous trekking.",
                    Location = "Lonavala, Maharashtra, India",
                    ImageUrl = "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
                    Rating = 4.5,
                    Amenities = new List<HotelAmenity>
                    {
                        new HotelAmenity { Name = "Free WiFi" },
                        new HotelAmenity { Name = "Swimming Pool" },
                        new HotelAmenity { Name = "Kids Play Area" },
                        new HotelAmenity { Name = "Mountain Views" },
                        new HotelAmenity { Name = "Fitness Center" }
                    },
                    Rooms = new List<Room>
                    {
                        new Room
                        {
                            RoomType = "Mountain View Cabin",
                            PricePerNight = 100,
                            Capacity = 2,
                            TotalRooms = 12,
                            Description = "Rustic log cabin feel, private balcony overlooking the valley, heated blankets, and fireplace.",
                            ImageUrl = "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=600&q=80"
                        },
                        new Room
                        {
                            RoomType = "Family Penthouse",
                            PricePerNight = 220,
                            Capacity = 6,
                            TotalRooms = 5,
                            Description = "Large 3-bedroom suite, full kitchen, private terrace, board games selection, and panoramic views.",
                            ImageUrl = "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80"
                        }
                    }
                },
                new Hotel
                {
                    Name = "Blue Marine",
                    Description = "Located in the heart of Calangute, Blue Marine offers cozy, modern lodging options, multi-cuisine dining, and instant access to sandy beaches.",
                    Location = "Calangute, Goa, India",
                    ImageUrl = "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80",
                    Rating = 4.1,
                    Amenities = new List<HotelAmenity>
                    {
                        new HotelAmenity { Name = "Free WiFi" },
                        new HotelAmenity { Name = "Bar & Lounge" },
                        new HotelAmenity { Name = "Free Parking" },
                        new HotelAmenity { Name = "Laundry Service" }
                    },
                    Rooms = new List<Room>
                    {
                        new Room
                        {
                            RoomType = "Standard Room",
                            PricePerNight = 70,
                            Capacity = 2,
                            TotalRooms = 20,
                            Description = "Modern furnishings, twin or double beds, workspaces, and standard amenities.",
                            ImageUrl = "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80"
                        },
                        new Room
                        {
                            RoomType = "Executive Suite",
                            PricePerNight = 130,
                            Capacity = 3,
                            TotalRooms = 8,
                            Description = "Elevated design, comfortable seating group, private bathtub, and coffee maker.",
                            ImageUrl = "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=600&q=80"
                        }
                    }
                }
            };

            context.Hotels.AddRange(hotels);
            context.SaveChanges();
        }

        if (!context.Promotions.Any())
        {
            var promotions = new List<Promotion>
            {
                new Promotion
                {
                    Code = "WELCOME10",
                    Description = "10% off for first-time bookers",
                    DiscountType = "Percentage",
                    DiscountValue = 10,
                    StartDate = DateTime.UtcNow.AddDays(-10),
                    EndDate = DateTime.UtcNow.AddDays(90),
                    IsActive = true
                },
                new Promotion
                {
                    Code = "SUMMER25",
                    Description = "$25 flat discount for summer getaways",
                    DiscountType = "Fixed",
                    DiscountValue = 25,
                    StartDate = DateTime.UtcNow.AddDays(-5),
                    EndDate = DateTime.UtcNow.AddDays(60),
                    IsActive = true
                }
            };

            context.Promotions.AddRange(promotions);
            context.SaveChanges();
        }

        // Create a default seed user
        if (!context.Users.Any())
        {
            var seedUser = new User
            {
                Username = "guest",
                Email = "guest@example.com",
                // SHA256 Hash of 'guest123'
                PasswordHash = Convert.ToBase64String(System.Security.Cryptography.SHA256.Create().ComputeHash(Encoding.UTF8.GetBytes("guest123"))),
                Role = "Guest"
            };
            context.Users.Add(seedUser);
            context.SaveChanges();
        }
    }
    catch (Exception ex)
    {
        Console.WriteLine($"An error occurred during database seeding/migration: {ex.Message}");
    }
}

app.Run();
