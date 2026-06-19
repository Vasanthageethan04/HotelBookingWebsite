import React from 'react';

export default function HotelCard({ hotel, onBookRoom }) {
  // Helper to render star rating
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(
          <span key={i} style={{ color: 'var(--rating-color)', fontSize: '1.1rem' }}>&#9733;</span>
        );
      } else if (i === fullStars + 1 && hasHalf) {
        stars.push(
          <span key={i} style={{ color: 'var(--rating-color)', fontSize: '1.1rem' }}>&#11240;</span> // Unicode half star approximation or custom
        );
      } else {
        stars.push(
          <span key={i} style={{ color: 'rgba(255, 255, 255, 0.2)', fontSize: '1.1rem' }}>&#9733;</span>
        );
      }
    }
    return stars;
  };

  return (
    <div className="glass-panel" style={{
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      borderRadius: '20px',
      transition: 'var(--transition-smooth)',
      marginBottom: '24px'
    }}>
      {/* Hotel Image & Details layout */}
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        <div style={{
          flex: '1 1 300px',
          height: '240px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <img 
            src={hotel.imageUrl} 
            alt={hotel.name} 
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'var(--transition-smooth)'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
          />
          <div style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            background: 'rgba(11, 15, 25, 0.8)',
            backdropFilter: 'blur(4px)',
            padding: '6px 12px',
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: '600',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span style={{ color: 'var(--rating-color)' }}>&#9733;</span>
            <span>{hotel.rating} / 5.0</span>
          </div>
        </div>

        <div style={{
          flex: '2 1 400px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--text-main)' }}>{hotel.name}</h3>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{hotel.location}</span>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.5', marginBottom: '20px' }}>
              {hotel.description}
            </p>
          </div>

          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              {hotel.amenities.map((amenity, idx) => (
                <span key={idx} style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                  padding: '4px 10px',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: '500'
                }}>
                  {amenity}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Rooms list container */}
      <div style={{
        background: 'rgba(0, 0, 0, 0.15)',
        borderTop: '1px solid var(--border-color)',
        padding: '20px'
      }}>
        <h4 style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: '600', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Available Room Configurations
        </h4>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {hotel.rooms.map((room) => {
            const isSoldOut = room.availableRooms <= 0;
            const isLowAvailability = room.availableRooms > 0 && room.availableRooms <= 3;

            return (
              <div 
                key={room.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.04)',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}
              >
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flex: '1 1 300px' }}>
                  <img 
                    src={room.imageUrl} 
                    alt={room.roomType} 
                    style={{
                      width: '80px',
                      height: '60px',
                      borderRadius: '8px',
                      objectFit: 'cover'
                    }}
                  />
                  <div>
                    <h5 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>
                      {room.roomType}
                    </h5>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 00-3-3.87" />
                          <path d="M16 3.13a4 4 0 010 7.75" />
                        </svg>
                        Up to {room.capacity} guests
                      </span>

                      {/* Inventory Badge */}
                      {isSoldOut ? (
                        <span className="badge badge-danger">Sold Out</span>
                      ) : isLowAvailability ? (
                        <span className="badge badge-danger" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
                          Only {room.availableRooms} rooms left!
                        </span>
                      ) : (
                        <span className="badge badge-success">
                          {room.availableRooms} rooms available
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--primary)' }}>
                      ${room.pricePerNight}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      per night
                    </div>
                  </div>

                  <button 
                    disabled={isSoldOut}
                    onClick={() => onBookRoom(hotel, room)}
                    className="btn-primary" 
                    style={{
                      padding: '10px 18px',
                      fontSize: '0.9rem',
                      borderRadius: '8px',
                      background: isSoldOut ? 'var(--secondary)' : undefined
                    }}
                  >
                    {isSoldOut ? 'Sold Out' : 'Book Room'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
