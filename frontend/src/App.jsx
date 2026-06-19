import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import SearchFilters from './components/SearchFilters';
import HotelCard from './components/HotelCard';
import BookingModal from './components/BookingModal';
import AuthModal from './components/AuthModal';
import HistoryPanel from './components/HistoryPanel';

export default function App() {
  const [user, setUser] = useState(null);
  const [hotels, setHotels] = useState([]);
  const [searchDates, setSearchDates] = useState({
    checkIn: new Date().toISOString().split('T')[0],
    checkOut: new Date(Date.now() + 86400000).toISOString().split('T')[0]
  });
  const [loading, setLoading] = useState(true);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  
  const [showAuth, setShowAuth] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Load auth state from local storage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    // Fetch default list of hotels
    fetchHotels({});
  }, []);

  const fetchHotels = async (filters) => {
    setLoading(true);
    
    // Save search dates so booking calculation matches
    if (filters.checkIn && filters.checkOut) {
      setSearchDates({
        checkIn: filters.checkIn,
        checkOut: filters.checkOut
      });
    }

    try {
      const params = new URLSearchParams();
      if (filters.location) params.append('location', filters.location);
      if (filters.checkIn) params.append('checkIn', filters.checkIn);
      if (filters.checkOut) params.append('checkOut', filters.checkOut);
      if (filters.priceMin) params.append('priceMin', filters.priceMin);
      if (filters.priceMax) params.append('priceMax', filters.priceMax);
      if (filters.amenities) params.append('amenities', filters.amenities);
      if (filters.guests) params.append('guests', filters.guests);

      const url = `http://localhost:5000/api/hotels?${params.toString()}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setHotels(data);
      }
    } catch (err) {
      console.error('Error fetching hotels:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setShowHistory(false);
  };

  const handleRebook = async (pastBooking) => {
    try {
      // Fetch details of the hotel
      const checkInTomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      const checkOutNextDay = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
      
      const res = await fetch(`http://localhost:5000/api/hotels`);
      if (res.ok) {
        const allHotels = await res.json();
        
        // Find matching hotel name and room ID
        const matchedHotel = allHotels.find(h => h.name === pastBooking.hotelName);
        if (matchedHotel) {
          const matchedRoom = matchedHotel.rooms.find(r => r.id === pastBooking.roomId);
          if (matchedRoom) {
            setSearchDates({
              checkIn: checkInTomorrow,
              checkOut: checkOutNextDay
            });
            setSelectedHotel(matchedHotel);
            setSelectedRoom(matchedRoom);
            setShowHistory(false);
            return;
          }
        }
      }
      alert('This room configuration is currently unavailable for rebooking.');
    } catch (err) {
      console.error(err);
      alert('Failed to initialize quick rebooking.');
    }
  };

  const handleBookingConfirm = () => {
    setSelectedRoom(null);
    setSelectedHotel(null);
    // Refresh hotels lists to update available inventory
    fetchHotels(searchDates);
  };

  return (
    <div className="app-container">
      <Navbar 
        user={user} 
        onAuthClick={() => setShowAuth(true)}
        onHistoryClick={() => setShowHistory(true)}
        onLogout={handleLogout}
      />

      <header className="page-header">
        <h1 className="page-title">Find Your Perfect Stay</h1>
        <p className="page-subtitle">Compare deals from hundreds of options in just a click.</p>
      </header>

      <main className="main-layout">
        <aside>
          <SearchFilters onSearch={fetchHotels} />
        </aside>

        <section style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {loading ? (
            // Shimmer skeleton layout
            [1, 2].map((i) => (
              <div key={i} className="shimmer glass-panel" style={{ height: '380px', width: '100%', borderRadius: '20px' }}></div>
            ))
          ) : hotels.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 40px', color: 'var(--text-muted)' }}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: '16px', color: 'var(--text-muted)' }}>
                <circle cx="12" cy="12" r="10" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              <h3 style={{ color: '#fff', fontSize: '1.4rem', marginBottom: '8px' }}>No properties found</h3>
              <p>Try modifying your dates, destination filters, or expanding amenities.</p>
            </div>
          ) : (
            hotels.map((hotel) => (
              <HotelCard 
                key={hotel.id} 
                hotel={hotel} 
                onBookRoom={(h, r) => {
                  setSelectedHotel(h);
                  setSelectedRoom(r);
                }}
              />
            ))
          )}
        </section>
      </main>

      {/* Modals */}
      {showAuth && (
        <AuthModal 
          onClose={() => setShowAuth(false)} 
          onAuthSuccess={(data) => setUser(data)}
        />
      )}

      {showHistory && (
        <HistoryPanel 
          onClose={() => setShowHistory(false)}
          onRebook={handleRebook}
          onBookingCancelled={() => fetchHotels(searchDates)}
        />
      )}

      {selectedHotel && selectedRoom && (
        <BookingModal 
          hotel={selectedHotel}
          room={selectedRoom}
          searchDates={searchDates}
          user={user}
          onClose={() => {
            setSelectedHotel(null);
            setSelectedRoom(null);
          }}
          onConfirm={handleBookingConfirm}
        />
      )}
    </div>
  );
}
