import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Users,
  Fuel,
  Settings2,
  Bluetooth,
  Navigation,
  Camera,
  Thermometer,
  Wind,
  BatteryCharging,
  Calendar,
  Gauge,
  RotateCcw,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { useCars, formatINR } from '../context/CarContext';
import { getTodayDate } from '../utils/date';
import './CarDetail.css';

const EXTRA_FEATURES = [
  { icon: <Bluetooth size={17} />, label: 'Bluetooth' },
  { icon: <Navigation size={17} />, label: 'GPS Navigation' },
  { icon: <Camera size={17} />, label: 'Parking Camera' },
  { icon: <Thermometer size={17} />, label: 'Heated Seats' },
  { icon: <Wind size={17} />, label: 'Climate Control' },
  { icon: <BatteryCharging size={17} />, label: 'Fast Charge' },
];

export default function CarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cars } = useCars();
  const car = cars.find(c => (c._id && String(c._id) === id) || (c.id && String(c.id) === id));
  const [pickup, setPickup] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const today = getTodayDate();

  if (!car) return <div style={{ padding: '120px 24px', textAlign: 'center' }}>Car not found.</div>;

  const days = pickup && returnDate
    ? Math.max(1, Math.ceil((new Date(returnDate) - new Date(pickup)) / 86400000))
    : 1;

  const totalAmount = car.pricePerDay * days;

  const handlePickupChange = (e) => {
    const date = e.target.value;
    if (date && date < today) return;
    setPickup(date);
    setReturnDate(current => current && current < date ? date : current);
  };

  const handleReturnChange = (e) => {
    const date = e.target.value;
    if (date && date < (pickup || today)) return;
    setReturnDate(date);
  };

  return (
    <main className="detail-page">
      <div className="container">
        <div className="breadcrumb">
          <button onClick={() => navigate('/')}>Home</button>
          <span>/</span>
          <button onClick={() => navigate('/cars')}>Rent a Car</button>
          <span>/</span>
          <span className="bc-current">{car.name}</span>
        </div>

        {car.isAvailable === false && (
          <div className="unavail-banner">
            <AlertTriangle size={18} />
            <span>This car is currently unavailable for rental. Please check back later or browse other cars.</span>
          </div>
        )}

        <div className="detail-layout">
          {/* Left */}
          <div className="detail-left">
            <div className="detail-car-showcase card">
              <span className="badge detail-cat">{car.category}</span>
              <img src={car.image} alt={`Rent ${car.name}`} className="detail-car-real-img" />
            </div>

            <div className="card detail-desc">
              <h3>About This Rental</h3>
              <p>{car.desc}</p>
              <div className="rental-meta">
                <span><Calendar size={15} /> Min. age: {car.minAge}+</span>
                <span><Gauge size={15} /> {car.mileageLimit}</span>
                <span><RotateCcw size={15} /> Free cancellation 24h before</span>
              </div>
            </div>

            <div className="card detail-features-card">
              <h3>Included Features</h3>
              <div className="features-list">
                {EXTRA_FEATURES.map(f => (
                  <div key={f.label} className="feature-item">
                    <span className="feat-icon">{f.icon}</span>
                    <span>{f.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="detail-right">
            <div className="card detail-info-card">
              <div className="detail-header">
                <div>
                  <h1 className="detail-car-name">{car.name}</h1>
                </div>
                <div className="detail-price-tag">
                  <span className="dp-price">{formatINR(car.pricePerDay)}</span>
                  <span className="dp-per">/day</span>
                </div>
              </div>

              <div className="specs-grid">
                {[
                  { icon: <Users size={19} />, label: 'Seats', val: car.seats },
                  { icon: <Settings2 size={19} />, label: 'Trans.', val: car.transmission },
                  { icon: <Fuel size={19} />, label: 'Fuel', val: car.fuel },
                  { icon: <Gauge size={19} />, label: 'Mileage', val: car.mileageLimit },
                ].map(s => (
                  <div key={s.label} className="spec-box">
                    <div className="spec-icon">{s.icon}</div>
                    <div>
                      <div className="spec-label">{s.label}</div>
                      <div className="spec-val">{s.val}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="date-pickers">
                <div className="date-field">
                  <label><Calendar size={15} /> Pickup Date</label>
                  <input type="date" value={pickup} min={today} onChange={handlePickupChange} />
                </div>
                <div className="date-field">
                  <label><Calendar size={15} /> Return Date</label>
                  <input type="date" value={returnDate} min={pickup || today} onChange={handleReturnChange} />
                </div>
              </div>

              <div className="price-summary">
                <div className="ps-row">
                  <span>{formatINR(car.pricePerDay)}/day × {days} day{days > 1 ? 's' : ''}</span>
                  <span>{formatINR(totalAmount)}</span>
                </div>
                <div className="ps-row total"><span>Total</span><span>{formatINR(totalAmount)}</span></div>
              </div>

              <button
                className="btn-primary book-car-btn"
                disabled={car.isAvailable === false}
                onClick={() => car.isAvailable !== false && navigate(`/booking/${car._id || car.id}`)}
              >
                {car.isAvailable !== false ? (
                  <>Book This Rental <ArrowRight size={17} /></>
                ) : (
                  'Currently Unavailable'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
