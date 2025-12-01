import React, { useState, useEffect } from 'react';
import { 
  Plane, Car, MapPin, Bus, Search, Phone, Mail, Facebook, Twitter, Instagram, Linkedin, 
  Menu, X, ChevronDown, Star, User, Lock, Eye, EyeOff, Calendar, Users, CreditCard,
  CheckCircle, AlertCircle, Clock, Ticket, LogOut, ArrowRight, Send, MapPinned,
  Briefcase, Shield, Award, Heart, ChevronRight
} from 'lucide-react';
import './App.css';
import axios from 'axios';

// API Base URL
const API_URL = 'http://localhost:5000/api';

function App() {
  // ==================== STATE MANAGEMENT ====================
  const [activeTab, setActiveTab] = useState('flights');
  const [currentPage, setCurrentPage] = useState('home');
  const [flights, setFlights] = useState([]);
  const [cars, setCars] = useState([]);
  const [tours, setTours] = useState([]);
  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Auth State
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  
  // Booking State
  const [selectedItem, setSelectedItem] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingType, setBookingType] = useState('');
  const [myBookings, setMyBookings] = useState([]);
  
  // Form States - Using individual states to prevent re-renders
  const [authFirstName, setAuthFirstName] = useState('');
  const [authLastName, setAuthLastName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const [searchDate, setSearchDate] = useState('');

  const [bookingFirstName, setBookingFirstName] = useState('');
  const [bookingLastName, setBookingLastName] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingPassengers, setBookingPassengers] = useState(1);
  const [bookingSpecialRequests, setBookingSpecialRequests] = useState('');

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');

  // Notifications
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  // ==================== EFFECTS ====================
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    
    fetchAllFlights();
    fetchAllCars();
    fetchAllTours();
    fetchTransports();
  }, []);

  // ==================== NOTIFICATION HELPER ====================
  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 4000);
  };

  // ==================== API CALLS ====================
  const fetchAllFlights = async () => {
    try {
      const response = await axios.get(`${API_URL}/flights`);
      setFlights(response.data.flights || []);
    } catch (error) {
      console.error('Error fetching flights:', error);
    }
  };

  const fetchAllCars = async () => {
    try {
      const response = await axios.get(`${API_URL}/cars`);
      setCars(response.data.cars || []);
    } catch (error) {
      console.error('Error fetching cars:', error);
    }
  };

  const fetchAllTours = async () => {
    try {
      const response = await axios.get(`${API_URL}/tours`);
      setTours(response.data.tours || []);
    } catch (error) {
      console.error('Error fetching tours:', error);
    }
  };

  const fetchTransports = async () => {
    try {
      const response = await axios.get(`${API_URL}/transportation`);
      setTransports(response.data.transportation || []);
    } catch (error) {
      console.error('Error fetching transports:', error);
    }
  };

  const fetchMyBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/bookings/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMyBookings(response.data.bookings || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  // ==================== SEARCH HANDLER ====================
  const handleSearch = async () => {
    if (activeTab === 'flights') {
      if (!searchFrom || !searchTo) {
        showNotification('Please enter From and To cities!', 'error');
        return;
      }
      setLoading(true);
      try {
        const response = await axios.get(`${API_URL}/flights/search`, {
          params: {
            from: searchFrom,
            to: searchTo,
            date: searchDate || undefined
          }
        });
        setFlights(response.data.flights || []);
        if (response.data.flights?.length === 0) {
          showNotification('No flights found. Try different cities!', 'error');
        } else {
          showNotification(`Found ${response.data.flights.length} flights!`, 'success');
        }
      } catch (error) {
        console.error('Error searching flights:', error);
        showNotification('Error searching flights!', 'error');
      } finally {
        setLoading(false);
      }
    } else if (activeTab === 'cars') {
      setLoading(true);
      try {
        const response = await axios.get(`${API_URL}/cars`, {
          params: { location: searchFrom }
        });
        setCars(response.data.cars || []);
        showNotification(`Found ${response.data.cars?.length || 0} cars!`, 'success');
      } catch (error) {
        showNotification('Error searching cars!', 'error');
      } finally {
        setLoading(false);
      }
    } else if (activeTab === 'tours') {
      setLoading(true);
      try {
        const response = await axios.get(`${API_URL}/tours`, {
          params: { destination: searchTo }
        });
        setTours(response.data.tours || []);
        showNotification(`Found ${response.data.tours?.length || 0} tours!`, 'success');
      } catch (error) {
        showNotification('Error searching tours!', 'error');
      } finally {
        setLoading(false);
      }
    } else if (activeTab === 'transport') {
      setLoading(true);
      try {
        const response = await axios.get(`${API_URL}/transportation`, {
          params: { from: searchFrom, to: searchTo }
        });
        setTransports(response.data.transportation || []);
        showNotification(`Found ${response.data.transportation?.length || 0} transports!`, 'success');
      } catch (error) {
        showNotification('Error searching transports!', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  // ==================== AUTH HANDLERS ====================
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email: authEmail,
        password: authPassword
      });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      setUser(response.data.user);
      setShowAuthModal(false);
      clearAuthForm();
      showNotification('Login successful! Welcome back!', 'success');
    } catch (error) {
      showNotification(error.response?.data?.error || 'Login failed!', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/auth/register`, {
        firstName: authFirstName,
        lastName: authLastName,
        email: authEmail,
        password: authPassword,
        phone: authPhone
      });
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      setUser(response.data.user);
      setShowAuthModal(false);
      clearAuthForm();
      showNotification('Registration successful! Welcome to Bright Stair!', 'success');
    } catch (error) {
      showNotification(error.response?.data?.error || 'Registration failed!', 'error');
    } finally {
      setLoading(false);
    }
  };

  const clearAuthForm = () => {
    setAuthFirstName('');
    setAuthLastName('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthPhone('');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCurrentPage('home');
    showNotification('Logged out successfully!', 'success');
  };

  // ==================== BOOKING HANDLERS ====================
  const openBookingModal = (item, type) => {
    if (!user) {
      showNotification('Please login to book!', 'error');
      setShowAuthModal(true);
      return;
    }
    setSelectedItem(item);
    setBookingType(type);
    setBookingFirstName(user.firstName || '');
    setBookingLastName(user.lastName || '');
    setBookingEmail(user.email || '');
    setShowBookingModal(true);
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const bookingData = {
        bookingType: bookingType,
        serviceId: selectedItem._id,
        customerInfo: {
          firstName: bookingFirstName,
          lastName: bookingLastName,
          email: bookingEmail,
          phone: bookingPhone
        },
        bookingDetails: {
          item: selectedItem,
          passengers: bookingPassengers,
          specialRequests: bookingSpecialRequests,
          date: searchDate
        },
        totalAmount: (selectedItem.price || selectedItem.pricePerDay) * bookingPassengers
      };

      await axios.post(`${API_URL}/bookings`, bookingData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setShowBookingModal(false);
      showNotification('Booking confirmed! Check your email for details.', 'success');
      clearBookingForm();
    } catch (error) {
      showNotification(error.response?.data?.error || 'Booking failed!', 'error');
    } finally {
      setLoading(false);
    }
  };

  const clearBookingForm = () => {
    setBookingFirstName('');
    setBookingLastName('');
    setBookingEmail('');
    setBookingPhone('');
    setBookingPassengers(1);
    setBookingSpecialRequests('');
  };

  // ==================== CONTACT HANDLER ====================
  const handleContact = async (e) => {
    e.preventDefault();
    showNotification('Message sent! We will contact you soon.', 'success');
    setContactName('');
    setContactEmail('');
    setContactSubject('');
    setContactMessage('');
  };

  // ==================== MAIN RENDER ====================
  return (
    <div className="app">
      {/* Notification */}
      {notification.show && (
        <div className={`notification ${notification.type}`}>
          {notification.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{notification.message}</span>
        </div>
      )}
      
      {/* Auth Modal - Inline JSX */}
      {showAuthModal && (
        <div className="modal-overlay" onClick={() => setShowAuthModal(false)}>
          <div className="modal-content auth-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowAuthModal(false)}>
              <X size={24} />
            </button>
            
            <div className="auth-header">
              <h2>{authMode === 'login' ? 'Welcome Back!' : 'Create Account'}</h2>
              <p>{authMode === 'login' ? 'Sign in to continue' : 'Join Bright Stair today'}</p>
            </div>

            <form onSubmit={authMode === 'login' ? handleLogin : handleRegister}>
              {authMode === 'register' && (
                <div className="form-row">
                  <div className="form-group">
                    <label>First Name</label>
                    <div className="input-icon">
                      <User size={18} />
                      <input 
                        type="text" 
                        placeholder="John"
                        value={authFirstName}
                        onChange={e => setAuthFirstName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Last Name</label>
                    <div className="input-icon">
                      <User size={18} />
                      <input 
                        type="text" 
                        placeholder="Doe"
                        value={authLastName}
                        onChange={e => setAuthLastName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>Email</label>
                <div className="input-icon">
                  <Mail size={18} />
                  <input 
                    type="email" 
                    placeholder="your@email.com"
                    value={authEmail}
                    onChange={e => setAuthEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="input-icon">
                  <Lock size={18} />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={authPassword}
                    onChange={e => setAuthPassword(e.target.value)}
                    required
                  />
                  <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {authMode === 'register' && (
                <div className="form-group">
                  <label>Phone</label>
                  <div className="input-icon">
                    <Phone size={18} />
                    <input 
                      type="tel" 
                      placeholder="+44 123 456 7890"
                      value={authPhone}
                      onChange={e => setAuthPhone(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <button type="submit" className="btn-auth-submit" disabled={loading}>
                {loading ? 'Please wait...' : (authMode === 'login' ? 'Sign In' : 'Create Account')}
              </button>
            </form>

            <div className="auth-footer">
              {authMode === 'login' ? (
                <p>Don't have an account? <button type="button" onClick={() => setAuthMode('register')}>Sign Up</button></p>
              ) : (
                <p>Already have an account? <button type="button" onClick={() => setAuthMode('login')}>Sign In</button></p>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Booking Modal - Inline JSX */}
      {showBookingModal && selectedItem && (
        <div className="modal-overlay" onClick={() => setShowBookingModal(false)}>
          <div className="modal-content booking-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowBookingModal(false)}>
              <X size={24} />
            </button>

            <div className="booking-header">
              <h2>Complete Your Booking</h2>
              <div className="booking-summary-card">
                {bookingType === 'flight' && (
                  <>
                    <div className="summary-icon"><Plane size={24} /></div>
                    <div className="summary-details">
                      <h3>{selectedItem.airline}</h3>
                      <p>{selectedItem.from} → {selectedItem.to}</p>
                      <p className="summary-time">{selectedItem.departureTime} - {selectedItem.arrivalTime}</p>
                    </div>
                    <div className="summary-price">
                      <p className="price">Rs {selectedItem.price?.toLocaleString()}</p>
                      <p className="per">per person</p>
                    </div>
                  </>
                )}
                {bookingType === 'car' && (
                  <>
                    <div className="summary-icon"><Car size={24} /></div>
                    <div className="summary-details">
                      <h3>{selectedItem.carName}</h3>
                      <p>{selectedItem.type} • {selectedItem.seats} seats</p>
                      <p className="summary-time">{selectedItem.location}</p>
                    </div>
                    <div className="summary-price">
                      <p className="price">Rs {selectedItem.pricePerDay?.toLocaleString()}</p>
                      <p className="per">per day</p>
                    </div>
                  </>
                )}
                {bookingType === 'tour' && (
                  <>
                    <div className="summary-icon"><MapPin size={24} /></div>
                    <div className="summary-details">
                      <h3>{selectedItem.title}</h3>
                      <p>{selectedItem.destination}</p>
                      <p className="summary-time">{selectedItem.duration}</p>
                    </div>
                    <div className="summary-price">
                      <p className="price">Rs {selectedItem.price?.toLocaleString()}</p>
                      <p className="per">per person</p>
                    </div>
                  </>
                )}
                {bookingType === 'transport' && (
                  <>
                    <div className="summary-icon"><Bus size={24} /></div>
                    <div className="summary-details">
                      <h3>{selectedItem.type}</h3>
                      <p>{selectedItem.from} → {selectedItem.to}</p>
                      <p className="summary-time">{selectedItem.departureTime}</p>
                    </div>
                    <div className="summary-price">
                      <p className="price">Rs {selectedItem.price?.toLocaleString()}</p>
                      <p className="per">per seat</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <form onSubmit={handleBooking} className="booking-form">
              <div className="form-row">
                <div className="form-group">
                  <label>First Name</label>
                  <input 
                    type="text" 
                    value={bookingFirstName}
                    onChange={e => setBookingFirstName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input 
                    type="text" 
                    value={bookingLastName}
                    onChange={e => setBookingLastName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Email</label>
                  <input 
                    type="email" 
                    value={bookingEmail}
                    onChange={e => setBookingEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input 
                    type="tel" 
                    value={bookingPhone}
                    onChange={e => setBookingPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>{bookingType === 'car' ? 'Rental Days' : 'Passengers'}</label>
                  <input 
                    type="number" 
                    min="1"
                    value={bookingPassengers}
                    onChange={e => setBookingPassengers(parseInt(e.target.value) || 1)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Total Amount</label>
                  <input 
                    type="text" 
                    value={`Rs ${((selectedItem.price || selectedItem.pricePerDay) * bookingPassengers).toLocaleString()}`}
                    disabled
                    className="total-amount"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Special Requests (Optional)</label>
                <textarea 
                  placeholder="Any special requirements..."
                  value={bookingSpecialRequests}
                  onChange={e => setBookingSpecialRequests(e.target.value)}
                />
              </div>

              <div className="booking-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowBookingModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-confirm" disabled={loading}>
                  <CreditCard size={18} />
                  {loading ? 'Processing...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="top-bar">
        <div className="top-bar-container">
          <div className="top-bar-left">
            <a href="tel:+447733306013">
              <Phone size={16} />
              <span>+44 773 330 6013</span>
            </a>
            <a href="mailto:info@brightstair.com">
              <Mail size={16} />
              <span>info@brightstair.com</span>
            </a>
          </div>
          <div className="top-bar-right">
            {user ? (
              <>
                <span className="user-greeting">Hello, {user.firstName}!</span>
                <button onClick={() => { setCurrentPage('bookings'); fetchMyBookings(); }}>My Bookings</button>
                <button onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <a href="#newsletter">Newsletter</a>
                <a href="#brochures">Brochures</a>
                <a href="#wishlist">Wishlist</a>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Premium Navbar */}
      <nav className="navbar-premium">
        <div className="nav-container">
          <div className="nav-brand" onClick={() => setCurrentPage('home')} style={{cursor: 'pointer'}}>
            <Plane size={36} className="brand-icon" />
            <div className="brand-text">
              <span className="brand-name">BRIGHT STAIR</span>
              <span className="brand-tagline">Travel & Tours</span>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="nav-menu">
            <div className="nav-item">
              <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); }}>Home</a>
            </div>
            <div className="nav-item dropdown">
              <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setActiveTab('flights'); }}>
                Flights
              </a>
            </div>
            <div className="nav-item dropdown">
              <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setActiveTab('tours'); }}>
                Tours
              </a>
            </div>
            <div className="nav-item">
              <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('about'); }}>About Us</a>
            </div>
            <div className="nav-item">
              <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('contact'); }}>Contact</a>
            </div>
          </div>

          <div className="nav-actions">
            {user ? (
              <>
                <button className="btn-secondary" onClick={() => { setCurrentPage('bookings'); fetchMyBookings(); }}>
                  <Ticket size={18} />
                  My Bookings
                </button>
                <button className="btn-primary-nav" onClick={handleLogout}>
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <button className="btn-secondary" onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}>
                  Sign In
                </button>
                <button className="btn-primary-nav" onClick={() => { setAuthMode('register'); setShowAuthModal(true); }}>
                  Register
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="mobile-menu">
            <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setMobileMenuOpen(false); }}>Home</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setActiveTab('flights'); setMobileMenuOpen(false); }}>Flights</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setActiveTab('tours'); setMobileMenuOpen(false); }}>Tours</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('about'); setMobileMenuOpen(false); }}>About Us</a>
            <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('contact'); setMobileMenuOpen(false); }}>Contact</a>
            {user ? (
              <>
                <button className="btn-secondary mobile-btn" onClick={() => { setCurrentPage('bookings'); setMobileMenuOpen(false); }}>My Bookings</button>
                <button className="btn-primary-nav mobile-btn" onClick={() => { handleLogout(); setMobileMenuOpen(false); }}>Logout</button>
              </>
            ) : (
              <>
                <button className="btn-secondary mobile-btn" onClick={() => { setAuthMode('login'); setShowAuthModal(true); setMobileMenuOpen(false); }}>Sign In</button>
                <button className="btn-primary-nav mobile-btn" onClick={() => { setAuthMode('register'); setShowAuthModal(true); setMobileMenuOpen(false); }}>Register</button>
              </>
            )}
          </div>
        )}
      </nav>

      {/* Page Content */}
      {currentPage === 'home' && (
        <>
          {/* Hero Section */}
          <div className="hero-premium">
            <div className="hero-overlay"></div>
            <div className="hero-content">
              <h1>Explore Europe & Beyond</h1>
              <p>Expertly designed holidays to create unforgettable memories</p>
              <div className="hero-badges">
                <div className="badge">
                  <Star size={20} fill="currentColor" />
                  <span>Trusted by 10,000+ travelers</span>
                </div>
                <div className="badge">
                  <Star size={20} fill="currentColor" />
                  <span>Award-winning service</span>
                </div>
              </div>
            </div>
          </div>

          {/* Search Section */}
          <div className="search-container-premium">
            <div className="search-card-premium">
              <div className="tabs-premium">
                <button 
                  className={activeTab === 'flights' ? 'tab-premium active' : 'tab-premium'}
                  onClick={() => setActiveTab('flights')}
                >
                  <Plane size={20} />
                  <span>Flights</span>
                </button>
                <button 
                  className={activeTab === 'cars' ? 'tab-premium active' : 'tab-premium'}
                  onClick={() => setActiveTab('cars')}
                >
                  <Car size={20} />
                  <span>Cars</span>
                </button>
                <button 
                  className={activeTab === 'tours' ? 'tab-premium active' : 'tab-premium'}
                  onClick={() => setActiveTab('tours')}
                >
                  <MapPin size={20} />
                  <span>Tours</span>
                </button>
                <button 
                  className={activeTab === 'transport' ? 'tab-premium active' : 'tab-premium'}
                  onClick={() => setActiveTab('transport')}
                >
                  <Bus size={20} />
                  <span>Transport</span>
                </button>
              </div>

              <div className="search-form-premium">
                <input 
                  type="text" 
                  placeholder={activeTab === 'cars' ? "Location" : "From City"}
                  value={searchFrom}
                  onChange={(e) => setSearchFrom(e.target.value)}
                />
                {activeTab !== 'cars' && (
                  <input 
                    type="text" 
                    placeholder="To City" 
                    value={searchTo}
                    onChange={(e) => setSearchTo(e.target.value)}
                  />
                )}
                <input 
                  type="date" 
                  value={searchDate}
                  onChange={(e) => setSearchDate(e.target.value)}
                />
                <button className="btn-search-premium" onClick={handleSearch} disabled={loading}>
                  <Search size={20} />
                  <span>{loading ? 'Searching...' : 'Search'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="results-premium">
            {activeTab === 'flights' && (
              <div>
                <div className="section-header">
                  <h2>Available Flights</h2>
                  <p>{flights.length} flights found</p>
                </div>
                {loading && <p className="message">Searching flights...</p>}
                {!loading && flights.length === 0 && (
                  <p className="message">No flights found. Try different cities!</p>
                )}
                <div className="flights-grid">
                  {flights.slice(0, 20).map(flight => (
                    <div key={flight._id} className="flight-card-premium">
                      <div className="flight-header">
                        <h3>{flight.airline}</h3>
                        <span className="badge-stops">{flight.stops}</span>
                      </div>
                      <div className="flight-route">
                        <div className="route-point">
                          <p className="time">{flight.departureTime}</p>
                          <p className="city">{flight.from}</p>
                        </div>
                        <div className="route-line">
                          <Plane size={16} />
                          <p>{flight.duration}</p>
                        </div>
                        <div className="route-point">
                          <p className="time">{flight.arrivalTime}</p>
                          <p className="city">{flight.to}</p>
                        </div>
                      </div>
                      <div className="flight-footer">
                        <div className="price-section">
                          <p className="price">Rs {flight.price?.toLocaleString()}</p>
                          <p className="per-person">per person</p>
                        </div>
                        <button className="btn-book" onClick={() => openBookingModal(flight, 'flight')}>
                          Book Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'cars' && (
              <div>
                <div className="section-header">
                  <h2>Premium Car Rental</h2>
                  <p>{cars.length} vehicles available</p>
                </div>
                <div className="cars-grid-premium">
                  {cars.slice(0, 12).map(car => (
                    <div key={car._id} className="car-card-premium">
                      <div className="car-image-placeholder">
                        <Car size={48} />
                      </div>
                      <h3>{car.carName}</h3>
                      <div className="car-specs">
                        <span>{car.type}</span>
                        <span>•</span>
                        <span>{car.seats} seats</span>
                        <span>•</span>
                        <span>{car.transmission}</span>
                      </div>
                      <p className="car-location">{car.location}</p>
                      <div className="car-footer">
                        <div className="price-section">
                          <p className="price">Rs {car.pricePerDay?.toLocaleString()}</p>
                          <p className="per-person">per day</p>
                        </div>
                        <button className="btn-book" onClick={() => openBookingModal(car, 'car')}>
                          Rent Now
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'tours' && (
              <div>
                <div className="section-header">
                  <h2>Curated Tour Packages</h2>
                  <p>{tours.length} experiences available</p>
                </div>
                <div className="tours-grid-premium">
                  {tours.slice(0, 12).map(tour => (
                    <div key={tour._id} className="tour-card-premium">
                      <div className="tour-image">
                        <MapPin size={48} />
                      </div>
                      <div className="tour-content">
                        <h3>{tour.title}</h3>
                        <p className="destination">{tour.destination}</p>
                        <p className="duration">{tour.duration}</p>
                        <div className="tour-footer">
                          <div className="price-section">
                            <p className="price">Rs {tour.price?.toLocaleString()}</p>
                            <p className="per-person">per person</p>
                          </div>
                          <button className="btn-book" onClick={() => openBookingModal(tour, 'tour')}>
                            Book Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'transport' && (
              <div>
                <div className="section-header">
                  <h2>Transportation Services</h2>
                  <p>{transports.length} routes available</p>
                </div>
                {transports.length === 0 ? (
                  <div className="transport-placeholder">
                    <Bus size={64} />
                    <h3>Transportation Services</h3>
                    <p>Search for available routes</p>
                  </div>
                ) : (
                  <div className="flights-grid">
                    {transports.slice(0, 12).map(transport => (
                      <div key={transport._id} className="flight-card-premium">
                        <div className="flight-header">
                          <h3>{transport.type}</h3>
                          <span className="badge-stops">{transport.availableSeats} seats left</span>
                        </div>
                        <div className="flight-route">
                          <div className="route-point">
                            <p className="time">{transport.departureTime}</p>
                            <p className="city">{transport.from}</p>
                          </div>
                          <div className="route-line">
                            <Bus size={16} />
                            <p>{transport.route}</p>
                          </div>
                          <div className="route-point">
                            <p className="time">{transport.arrivalTime}</p>
                            <p className="city">{transport.to}</p>
                          </div>
                        </div>
                        <div className="flight-footer">
                          <div className="price-section">
                            <p className="price">Rs {transport.price?.toLocaleString()}</p>
                            <p className="per-person">per seat</p>
                          </div>
                          <button className="btn-book" onClick={() => openBookingModal(transport, 'transport')}>
                            Book Now
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* My Bookings Page */}
      {currentPage === 'bookings' && (
        <div className="page-container">
          <div className="page-header">
            <h1><Ticket size={32} /> My Bookings</h1>
            <p>View and manage your travel bookings</p>
          </div>

          {myBookings.length === 0 ? (
            <div className="empty-state">
              <Ticket size={64} />
              <h3>No bookings yet</h3>
              <p>Start exploring and book your next adventure!</p>
              <button className="btn-primary" onClick={() => setCurrentPage('home')}>
                Explore Now
              </button>
            </div>
          ) : (
            <div className="bookings-list">
              {myBookings.map(booking => (
                <div key={booking._id} className="booking-card">
                  <div className="booking-icon">
                    {booking.bookingType === 'flight' && <Plane size={24} />}
                    {booking.bookingType === 'car' && <Car size={24} />}
                    {booking.bookingType === 'tour' && <MapPin size={24} />}
                    {booking.bookingType === 'transport' && <Bus size={24} />}
                  </div>
                  <div className="booking-details">
                    <h3>{booking.bookingType.charAt(0).toUpperCase() + booking.bookingType.slice(1)} Booking</h3>
                    <p className="booking-ref">Ref: {booking.bookingReference}</p>
                    <p className="booking-date">
                      <Clock size={14} />
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="booking-status">
                    <span className={`status-badge ${booking.bookingStatus}`}>
                      {booking.bookingStatus}
                    </span>
                    <p className="booking-amount">Rs {booking.totalAmount?.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Contact Page */}
      {currentPage === 'contact' && (
        <div className="page-container">
          <div className="page-header">
            <h1><Mail size={32} /> Contact Us</h1>
            <p>Get in touch with our travel experts</p>
          </div>

          <div className="contact-wrapper">
            <div className="contact-info-section">
              <div className="contact-card">
                <Phone size={24} />
                <h3>Call Us</h3>
                <p>+44 773 330 6013</p>
                <p>Mon - Sat: 9AM - 8PM</p>
              </div>
              <div className="contact-card">
                <Mail size={24} />
                <h3>Email Us</h3>
                <p>info@brightstair.com</p>
                <p>We reply within 24 hours</p>
              </div>
              <div className="contact-card">
                <MapPinned size={24} />
                <h3>Visit Us</h3>
                <p>London, United Kingdom</p>
                <p>Main Office</p>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleContact}>
              <h2>Send us a Message</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>Your Name</label>
                  <input 
                    type="text" 
                    placeholder="John Doe"
                    value={contactName}
                    onChange={e => setContactName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    placeholder="john@example.com"
                    value={contactEmail}
                    onChange={e => setContactEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Subject</label>
                <input 
                  type="text" 
                  placeholder="How can we help?"
                  value={contactSubject}
                  onChange={e => setContactSubject(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea 
                  rows={5}
                  placeholder="Tell us more about your inquiry..."
                  value={contactMessage}
                  onChange={e => setContactMessage(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-submit">
                <Send size={18} />
                Send Message
              </button>
            </form>
          </div>
        </div>
      )}

      {/* About Page */}
      {currentPage === 'about' && (
        <div className="page-container">
          <div className="page-header">
            <h1>About Bright Stair</h1>
            <p>Your trusted travel partner since 2020</p>
          </div>

          <div className="about-content">
            <div className="about-intro">
              <p>Bright Stair Travel & Transport is a leading travel agency dedicated to creating unforgettable travel experiences. With our expert team and extensive network, we provide seamless travel solutions across Europe and beyond.</p>
            </div>

            <div className="about-features">
              <div className="feature-card">
                <Award size={40} />
                <h3>Award Winning</h3>
                <p>Recognized for excellence in travel services</p>
              </div>
              <div className="feature-card">
                <Users size={40} />
                <h3>10,000+ Customers</h3>
                <p>Trusted by travelers worldwide</p>
              </div>
              <div className="feature-card">
                <Shield size={40} />
                <h3>Secure Booking</h3>
                <p>100% secure payment processing</p>
              </div>
              <div className="feature-card">
                <Heart size={40} />
                <h3>24/7 Support</h3>
                <p>Always here to help you</p>
              </div>
            </div>

            <div className="about-mission">
              <h2>Our Mission</h2>
              <p>To make travel accessible, enjoyable, and memorable for everyone. We believe that travel has the power to transform lives, broaden perspectives, and create lasting memories.</p>
            </div>
          </div>
        </div>
      )}

      {/* Premium Footer */}
      <footer className="footer-premium">
        <div className="footer-container">
          <div className="footer-col">
            <div className="footer-brand">
              <Plane size={32} />
              <h3>BRIGHT STAIR</h3>
            </div>
            <p>Your trusted travel partner for unforgettable journeys across Europe and beyond.</p>
            <div className="social-links">
              <a href="#facebook"><Facebook size={20} /></a>
              <a href="#twitter"><Twitter size={20} /></a>
              <a href="#instagram"><Instagram size={20} /></a>
              <a href="#linkedin"><Linkedin size={20} /></a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('about'); }}>About Us</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setActiveTab('flights'); }}>Flights</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setActiveTab('tours'); }}>Tour Packages</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('contact'); }}>Contact Us</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Services</h4>
            <ul>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setActiveTab('flights'); }}>Flight Booking</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setActiveTab('cars'); }}>Car Rental</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setActiveTab('tours'); }}>Tour Packages</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage('home'); setActiveTab('transport'); }}>Transportation</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact Info</h4>
            <ul className="contact-info">
              <li>
                <Phone size={16} />
                <span>+44 773 330 6013</span>
              </li>
              <li>
                <Mail size={16} />
                <span>info@brightstair.com</span>
              </li>
              <li>
                <MapPin size={16} />
                <span>London, UK</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2024 Bright Stair. All rights reserved.</p>
          <div className="footer-links">
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;