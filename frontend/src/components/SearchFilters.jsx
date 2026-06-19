import React, { useState } from 'react';

const AMENITY_OPTIONS = [
  "Free WiFi",
  "Swimming Pool",
  "Spa & Wellness",
  "Beachfront Access",
  "Mountain Views",
  "Fitness Center",
  "Free Parking",
  "Fine Dining Restaurant"
];

export default function SearchFilters({ onSearch }) {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState(today);
  const [checkOut, setCheckOut] = useState(tomorrow);
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [guests, setGuests] = useState(1);
  const [selectedAmenities, setSelectedAmenities] = useState([]);

  const handleAmenityChange = (amenity) => {
    if (selectedAmenities.includes(amenity)) {
      setSelectedAmenities(selectedAmenities.filter(a => a !== amenity));
    } else {
      setSelectedAmenities([...selectedAmenities, amenity]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({
      location,
      checkIn,
      checkOut,
      priceMin: priceMin ? parseFloat(priceMin) : null,
      priceMax: priceMax ? parseFloat(priceMax) : null,
      amenities: selectedAmenities.join(','),
      guests: parseInt(guests)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
      <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
        Search & Filter
      </h3>

      <div className="form-group">
        <label>Destination</label>
        <div style={{ position: 'relative' }}>
          <input 
            type="text" 
            placeholder="e.g. Goa, Puducherry..." 
            value={location} 
            onChange={(e) => setLocation(e.target.value)} 
            className="input-control"
            style={{ paddingLeft: '36px' }}
          />
          <svg style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div className="form-group">
          <label>Check-In</label>
          <input 
            type="date" 
            min={today}
            value={checkIn} 
            onChange={(e) => setCheckIn(e.target.value)} 
            className="input-control"
          />
        </div>
        <div className="form-group">
          <label>Check-Out</label>
          <input 
            type="date" 
            min={checkIn || today}
            value={checkOut} 
            onChange={(e) => setCheckOut(e.target.value)} 
            className="input-control"
          />
        </div>
      </div>

      <div className="form-group" style={{ marginTop: '8px' }}>
        <label>Number of Guests</label>
        <select 
          value={guests} 
          onChange={(e) => setGuests(e.target.value)} 
          className="input-control"
          style={{ background: 'rgba(15, 23, 42, 0.6)' }}
        >
          <option value="1">1 Guest</option>
          <option value="2">2 Guests</option>
          <option value="3">3 Guests</option>
          <option value="4">4 Guests</option>
          <option value="5">5 Guests</option>
          <option value="6">6+ Guests</option>
        </select>
      </div>

      <div className="form-group" style={{ marginTop: '8px' }}>
        <label>Price Range per Night ($)</label>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input 
            type="number" 
            placeholder="Min" 
            value={priceMin} 
            onChange={(e) => setPriceMin(e.target.value)} 
            className="input-control"
          />
          <span style={{ color: 'var(--text-muted)' }}>to</span>
          <input 
            type="number" 
            placeholder="Max" 
            value={priceMax} 
            onChange={(e) => setPriceMax(e.target.value)} 
            className="input-control"
          />
        </div>
      </div>

      <div className="form-group" style={{ marginTop: '12px' }}>
        <label style={{ marginBottom: '8px', display: 'block' }}>Amenities</label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {AMENITY_OPTIONS.map((amenity) => (
            <label key={amenity} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', cursor: 'pointer', color: 'var(--text-main)' }}>
              <input 
                type="checkbox" 
                checked={selectedAmenities.includes(amenity)}
                onChange={() => handleAmenityChange(amenity)}
                style={{
                  accentColor: 'var(--primary)',
                  width: '16px',
                  height: '16px',
                  borderRadius: '4px',
                  border: '1px solid var(--border-color)'
                }}
              />
              {amenity}
            </label>
          ))}
        </div>
      </div>

      <button 
        type="submit" 
        className="btn-primary" 
        style={{ width: '100%', justifyContent: 'center', marginTop: '24px', padding: '14px' }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        Search Deals
      </button>
    </form>
  );
}
