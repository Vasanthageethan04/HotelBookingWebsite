import React, { useState, useEffect } from 'react';

export default function HistoryPanel({ onClose, onRebook, onBookingCancelled }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchHistory = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    if (!token) {
      setErrorMsg('Not authenticated');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/bookings/history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      } else {
        setErrorMsg('Failed to load reservation history.');
      }
    } catch (err) {
      setErrorMsg('Connection error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    
    setCancellingId(bookingId);
    const token = localStorage.getItem('token');
    
    try {
      const res = await fetch(`http://localhost:5000/api/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        // Refresh local items
        setBookings(bookings.map(b => b.Id === bookingId || b.id === bookingId ? { ...b, status: 'Cancelled' } : b));
        if (onBookingCancelled) onBookingCancelled();
        fetchHistory();
      } else {
        alert('Could not cancel booking.');
      }
    } catch (err) {
      alert('Error connecting to server.');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel" style={{ maxWidth: '680px', background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
        <button onClick={onClose} className="modal-close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <h3 style={{ fontSize: '1.6rem', fontWeight: '800', marginBottom: '20px', color: '#fff', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          Booking History
        </h3>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[1, 2].map(n => (
              <div key={n} className="shimmer" style={{ height: '120px', borderRadius: '12px' }}></div>
            ))}
          </div>
        ) : errorMsg ? (
          <div style={{ color: 'var(--danger)', textAlign: 'center', padding: '20px' }}>{errorMsg}</div>
        ) : bookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '16px' }}>
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <p>You have no active or past bookings.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '60vh', overflowY: 'auto', paddingRight: '8px' }}>
            {bookings.map((booking) => {
              const checkInDate = new Date(booking.checkInDate || booking.CheckInDate);
              const checkOutDate = new Date(booking.checkOutDate || booking.CheckOutDate);
              const status = booking.status || booking.Status;
              const isConfirmed = status === 'Confirmed';

              return (
                <div 
                  key={booking.id}
                  className="glass-panel"
                  style={{
                    padding: '20px',
                    background: 'rgba(255, 255, 255, 0.01)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <h4 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-main)' }}>
                        {booking.hotelName}
                      </h4>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {booking.roomType} &bull; {booking.reservationNumber}
                      </span>
                    </div>
                    <div>
                      <span className={`badge ${isConfirmed ? 'badge-success' : 'badge-danger'}`}>
                        {status}
                      </span>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid var(--border-color)',
                    paddingTop: '12px',
                    marginTop: '4px',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      <div>Stay: <strong>{checkInDate.toLocaleDateString()} - {checkOutDate.toLocaleDateString()}</strong></div>
                      <div>Guest: <strong>{booking.guestName}</strong></div>
                    </div>
                    
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--primary)' }}>
                        ${booking.totalPrice.toFixed(2)}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Paid Total
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
                    {isConfirmed && (
                      <button 
                        onClick={() => handleCancel(booking.id)}
                        disabled={cancellingId === booking.id}
                        className="btn-secondary"
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.8rem',
                          color: 'var(--danger)',
                          borderColor: 'rgba(239, 68, 68, 0.2)',
                          background: 'rgba(239, 68, 68, 0.02)'
                        }}
                      >
                        {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Stay'}
                      </button>
                    )}
                    
                    <button 
                      onClick={() => onRebook(booking)}
                      className="btn-primary"
                      style={{
                        padding: '6px 14px',
                        fontSize: '0.8rem',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #0d9488 0%, #0d9488 100%)'
                      }}
                    >
                      Quick Rebook
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
