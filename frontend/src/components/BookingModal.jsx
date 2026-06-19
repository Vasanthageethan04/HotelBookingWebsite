import React, { useState, useEffect } from 'react';

export default function BookingModal({ hotel, room, searchDates, user, onClose, onConfirm }) {
  const [guestName, setGuestName] = useState(user ? user.username : '');
  const [guestEmail, setGuestEmail] = useState(user ? user.email : '');
  const [guestPhone, setGuestPhone] = useState('');
  const [numberOfGuests, setNumberOfGuests] = useState(1);
  const [promoCode, setPromoCode] = useState('');
  const [discountMsg, setDiscountMsg] = useState('');
  const [discountVal, setDiscountVal] = useState(0);
  const [discountType, setDiscountType] = useState(''); // Percentage, Fixed
  const [loadingPromo, setLoadingPromo] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [successBooking, setSuccessBooking] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Extract dates from search state
  const checkIn = searchDates.checkIn || new Date().toISOString().split('T')[0];
  const checkOut = searchDates.checkOut || new Date(Date.now() + 86400000).toISOString().split('T')[0];
  
  // Calculate nights
  const nights = Math.max(1, (new Date(checkOut) - new Date(checkIn)) / 86400000);
  const basePrice = room.pricePerNight * nights;

  // Recalculate total price
  let total = basePrice;
  if (discountType === 'Percentage') {
    total = basePrice * (1 - discountVal / 100);
  } else if (discountType === 'Fixed') {
    total = Math.max(0, basePrice - discountVal);
  }

  // Pre-populate if user changes
  useEffect(() => {
    if (user) {
      setGuestName(user.username);
      setGuestEmail(user.email);
    }
  }, [user]);

  const handleValidatePromo = async () => {
    if (!promoCode) return;
    setLoadingPromo(true);
    setDiscountMsg('');
    setDiscountVal(0);
    setDiscountType('');

    try {
      const res = await fetch(`http://localhost:5000/api/promotions/validate/${promoCode}`);
      if (res.ok) {
        const data = await res.json();
        setDiscountType(data.discountType);
        setDiscountVal(data.discountValue);
        setDiscountMsg(
          data.discountType === 'Percentage' 
            ? `${data.discountValue}% discount applied! (${data.description})`
            : `$${data.discountValue} flat discount applied! (${data.description})`
        );
      } else {
        const text = await res.text();
        setErrorMsg(text || 'Invalid promo code');
        setTimeout(() => setErrorMsg(''), 3000);
      }
    } catch (err) {
      setErrorMsg('Failed to validate promo code.');
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setLoadingPromo(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!guestName || !guestEmail || !guestPhone) {
      setErrorMsg('Please fill in all traveler details.');
      return;
    }

    setLoadingSubmit(true);
    setErrorMsg('');

    const payload = {
      roomId: room.id,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      guestName,
      guestEmail,
      guestPhone,
      promoCode: promoCode || null
    };

    const headers = {
      'Content-Type': 'application/json'
    };

    // Include JWT if authenticated
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const res = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setSuccessBooking(data);
      } else {
        const errText = await res.text();
        setErrorMsg(errText || 'An error occurred during booking.');
      }
    } catch (err) {
      setErrorMsg('Server connection failed. Please try again.');
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel" style={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
        <button onClick={onClose} className="modal-close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        {successBooking ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.15)',
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px auto',
              fontSize: '2rem'
            }}>
              &#10004;
            </div>
            
            <h3 style={{ fontSize: '1.8rem', fontWeight: '800', marginBottom: '8px', color: '#fff' }}>
              Booking Confirmed!
            </h3>
            
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
              A confirmation message has been sent to <strong style={{ color: 'var(--text-main)' }}>{successBooking.guestEmail}</strong> as booking confirmed.
            </p>

            <div className="glass-panel" style={{
              padding: '20px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              textAlign: 'left',
              marginBottom: '30px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Reservation Number:</span>
                <strong style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>{successBooking.reservationNumber}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Hotel:</span>
                <strong style={{ color: 'var(--text-main)' }}>{hotel.name}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Room Category:</span>
                <span style={{ color: 'var(--text-main)', fontWeight: '500' }}>{room.roomType}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Stay Dates:</span>
                <span style={{ color: 'var(--text-main)', fontWeight: '500' }}>{new Date(checkIn).toLocaleDateString()} - {new Date(checkOut).toLocaleDateString()} ({nights} nights)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '8px', marginTop: '8px' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>Total Price Paid:</span>
                <strong style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>${successBooking.totalPrice.toFixed(2)}</strong>
              </div>
            </div>

            <button onClick={() => onConfirm(successBooking)} className="btn-primary" style={{ padding: '12px 30px' }}>
              Back to Portal
            </button>
          </div>
        ) : (
          <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '6px', color: '#fff' }}>
              Confirm Your Booking
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
              {hotel.name} &bull; {room.roomType}
            </p>

            {errorMsg && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                color: 'var(--danger)',
                padding: '12px 16px',
                borderRadius: '8px',
                marginBottom: '20px',
                fontSize: '0.9rem',
                fontWeight: '500'
              }}>
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleFormSubmit}>
              {/* Traveler Details */}
              <h4 style={{ fontSize: '1rem', color: 'var(--text-main)', marginBottom: '12px', fontWeight: '600' }}>
                Traveler Information
              </h4>
              
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="input-control" 
                  placeholder="e.g. John Doe"
                  required
                />
              </div>

              <div className="form-group">
                <label>Number of Guests (Room Max Capacity: {room.capacity})</label>
                <select 
                  value={numberOfGuests}
                  onChange={(e) => setNumberOfGuests(parseInt(e.target.value))}
                  className="input-control"
                  style={{ background: 'rgba(15, 23, 42, 0.6)' }}
                >
                  {Array.from({ length: room.capacity }, (_, idx) => idx + 1).map((val) => (
                    <option key={val} value={val}>
                      {val} {val === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="input-control" 
                    placeholder="e.g. john@example.com"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input 
                    type="tel" 
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="input-control" 
                    placeholder="e.g. +1 555-0199"
                    required
                  />
                </div>
              </div>

              {/* Promo code */}
              <div className="form-group" style={{ marginTop: '12px' }}>
                <label>Have a Promo Code?</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input 
                    type="text" 
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="input-control" 
                    placeholder="e.g. WELCOME10, SUMMER25"
                    style={{ textTransform: 'uppercase' }}
                  />
                  <button 
                    type="button"
                    onClick={handleValidatePromo}
                    disabled={loadingPromo || !promoCode}
                    className="btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '0.9rem', minWidth: '100px' }}
                  >
                    {loadingPromo ? 'Checking...' : 'Apply'}
                  </button>
                </div>
                {discountMsg && (
                  <span style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '500', marginTop: '4px' }}>
                    {discountMsg}
                  </span>
                )}
              </div>

              {/* Price calculation panel */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '16px',
                margin: '24px 0'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  <span>Price per night:</span>
                  <span>${room.pricePerNight}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  <span>Nights stay:</span>
                  <span>{nights} nights</span>
                </div>
                {discountVal > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--success)' }}>
                    <span>Discounts Applied:</span>
                    <span>
                      {discountType === 'Percentage' ? `-${discountVal}%` : `-$${discountVal}`}
                    </span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '10px', marginTop: '10px' }}>
                  <strong style={{ color: '#fff' }}>Est. Total Price:</strong>
                  <strong style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>${total.toFixed(2)}</strong>
                </div>
              </div>

              {/* Submit Buttons */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={onClose} className="btn-secondary" style={{ padding: '12px 20px' }}>
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loadingSubmit}
                  className="btn-primary" 
                  style={{ padding: '12px 24px' }}
                >
                  {loadingSubmit ? 'Confirming...' : 'Confirm Reservation'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
