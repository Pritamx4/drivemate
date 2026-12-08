import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Car,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  LogOut,
  LayoutDashboard,
  ClipboardList,
  Clock3,
  ShieldCheck,
  CheckCircle,
  XCircle,
  Camera,
  Pencil,
  Check,
  X,
  AlertTriangle,
} from 'lucide-react';
import { useCars, formatINR } from '../context/CarContext';
import { adminLogout } from '../components/PrivateRoute';
import ThemeToggle from '../components/ThemeToggle';
import './AdminPanel.css';

const CATEGORIES = ['Sedan', 'SUV', 'Hatchback', 'Sports', 'Electric', 'Luxury'];
const TRANSMISSIONS = ['Auto', 'Manual'];
const FUELS = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];

const EMPTY_FORM = {
  name: '', category: 'SUV', pricePerDay: '', seats: '', fuel: 'Petrol',
  transmission: 'Auto', image: '/cars/scorpio_n.png',
  desc: '', tags: '', mileageLimit: '300 km/day', minAge: 21,
};

const getImageUrl = (image) => {
  if (!image) return '';
  if (image.startsWith('http')) return image;
  const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  return `${baseUrl}${image}`;
};

export default function AdminPanel() {
  const { cars, loading, addCar, removeCar, updateCar, toggleAvailability, refreshCars } = useCars();
  const navigate = useNavigate();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [activeTab, setActiveTab] = useState('all'); // all, available, unavailable, bookings
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [priceDraft, setPriceDraft] = useState('');
  const [priceSaving, setPriceSaving] = useState(false);

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const fetchBookings = async () => {
    setBookingsLoading(true);
    setAdminError('');
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/bookings`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('dm_admin_token')}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setBookings(data);
      } else {
        setBookings([]);
        setAdminError(data.message || 'Failed to load bookings');
      }
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
      setBookings([]);
      setAdminError('Failed to load bookings');
    } finally {
      setBookingsLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('dm_admin_token')}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setForm({ ...form, image: data.url });
        setUploading(false);
      } else {
        alert(data.message || 'Upload failed');
        setUploading(false);
      }
    } catch (err) {
      console.error(err);
      setUploading(false);
      alert('Upload failed');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/bookings/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('dm_admin_token')}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setBookings(bookings.map(b => b._id === id ? { ...b, status: newStatus } : b));
        refreshCars();
        showSuccess(`Booking marked as ${newStatus}`);
        setAdminError('');
      } else {
        const data = await res.json();
        setAdminError(data.message || 'Failed to update booking status');
      }
    } catch (err) {
      console.error('Failed to update status', err);
      setAdminError('Failed to update booking status');
    }
  };

  const handleAddCar = async (e) => {
    e.preventDefault();
    const newCar = {
      ...form,
      pricePerDay: parseInt(form.pricePerDay),
      seats: parseInt(form.seats),
      minAge: parseInt(form.minAge),
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
    };
    await addCar(newCar);
    setForm(EMPTY_FORM);
    setShowAdd(false);
    showSuccess('Car added successfully!');
  };

  const handleRemove = async (id) => {
    await removeCar(id);
    setDeleteConfirm(null);
    showSuccess('Car removed from fleet.');
  };

  const handleUpdatePrice = async (car) => {
    const pricePerDay = Number(priceDraft);
    if (!Number.isFinite(pricePerDay) || pricePerDay < 1) {
      setAdminError('Enter a valid price greater than zero.');
      return;
    }

    setPriceSaving(true);
    setAdminError('');
    const updated = await updateCar(car.id, { pricePerDay });
    setPriceSaving(false);
    if (updated) {
      setEditingPriceId(null);
      showSuccess(`${car.name} price updated.`);
    } else {
      setAdminError(`Failed to update ${car.name}'s price.`);
    }
  };

  const filteredCars = cars.filter(c => {
    if (activeTab === 'available') return c.isAvailable;
    if (activeTab === 'unavailable') return !c.isAvailable;
    return true;
  });

  const stats = {
    total: cars.length,
    available: cars.filter(c => c.isAvailable).length,
    unavailable: cars.filter(c => !c.isAvailable).length,
  };

  const bookingStats = {
    pending: bookings.filter(b => b.status === 'Pending' || !b.status).length,
    confirmed: bookings.filter(b => b.status === 'Confirmed').length,
    completed: bookings.filter(b => b.status === 'Completed').length,
    cancelled: bookings.filter(b => b.status === 'Cancelled').length,
  };

  return (
    <div className="admin-panel">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="as-logo">
          <Car size={22} />
          <span>Drive<span className="accent">Mate</span></span>
        </div>
        <nav className="as-nav">
          <button className={`as-nav-item ${activeTab !== 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('all')}><LayoutDashboard size={18} /> Dashboard</button>
          <button className={`as-nav-item ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => { setActiveTab('bookings'); fetchBookings(); }}><ClipboardList size={18} /> Bookings</button>
          <button className="as-nav-item" onClick={() => navigate('/')}><Car size={18} /> View Site</button>
        </nav>
        <div className="as-footer-actions">
          <ThemeToggle showLabel className="as-theme-toggle" />
          <button className="as-logout" onClick={() => { adminLogout(); navigate('/admin-login'); }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Nav */}
      <div className="admin-mobile-nav">
        <button className={`am-nav-item ${activeTab !== 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('all')} aria-label="Dashboard"><LayoutDashboard size={20} /></button>
        <button className={`am-nav-item ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => { setActiveTab('bookings'); fetchBookings(); }} aria-label="Bookings"><ClipboardList size={20} /></button>
        <button className="am-nav-item" onClick={() => navigate('/')} aria-label="View Site"><Car size={20} /></button>
        <ThemeToggle className="am-nav-item" />
        <button className="am-nav-item am-logout-btn" onClick={() => { adminLogout(); navigate('/admin-login'); }} aria-label="Logout">
          <LogOut size={20} />
        </button>
      </div>

      {/* Main */}
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1>{activeTab === 'bookings' ? 'Booking Logs' : 'Fleet Dashboard'}</h1>
            <p>{activeTab === 'bookings' ? 'Track all customer rental requests' : 'Manage your rental car fleet'}</p>
          </div>
          {activeTab !== 'bookings' && (
            <button className="btn-primary" onClick={() => setShowAdd(true)}>
              <Plus size={18} /> Add New Car
            </button>
          )}
        </div>

        {successMsg && (
          <div className="admin-success">
            <CheckCircle size={16} />
            <span>{successMsg}</span>
          </div>
        )}
        {adminError && (
          <div className="admin-error">
            <AlertTriangle size={16} />
            <span>{adminError}</span>
          </div>
        )}

        {/* Stats */}
        <div className="admin-stats" style={{ gridTemplateColumns: activeTab === 'bookings' ? 'repeat(4, 1fr)' : 'repeat(3, 1fr)' }}>
          {activeTab === 'bookings' ? [
            { label: 'Pending', value: bookingStats.pending, icon: <Clock3 size={22} />, color: 'amber' },
            { label: 'Confirmed', value: bookingStats.confirmed, icon: <ShieldCheck size={22} />, color: 'blue' },
            { label: 'Completed', value: bookingStats.completed, icon: <CheckCircle size={22} />, color: 'green' },
            { label: 'Cancelled', value: bookingStats.cancelled, icon: <XCircle size={22} />, color: 'red' },
          ].map(s => (
            <div key={s.label} className={`stat-card card stat-${s.color}`}>
              <div className="sc-icon">{s.icon}</div>
              <div className="sc-info">
                <div className="sc-value">{s.value}</div>
                <div className="sc-label">{s.label}</div>
              </div>
            </div>
          ))
            : [
              { label: 'Total Cars', value: stats.total, icon: <Car size={22} />, color: 'blue' },
              { label: 'Pending Bookings', value: bookingStats.pending, icon: <Clock3 size={22} />, color: 'amber' },
              { label: 'Unavailable', value: stats.unavailable, icon: <EyeOff size={22} />, color: 'red' },
            ].map(s => (
              <div key={s.label} className={`stat-card card stat-${s.color}`}>
                <div className="sc-icon">{s.icon}</div>
                <div className="sc-info">
                  <div className="sc-value">{s.value}</div>
                  <div className="sc-label">{s.label}</div>
                </div>
              </div>
            ))}
        </div>

        <div className="admin-tabs">
          {activeTab !== 'bookings' ? (
            [['all', 'All Cars'], ['available', 'Available'], ['unavailable', 'Unavailable']].map(([key, label]) => (
              <button key={key} className={`tab-btn ${activeTab === key ? 'active' : ''}`}
                onClick={() => setActiveTab(key)}>{label} ({key === 'all' ? stats.total : key === 'available' ? stats.available : stats.unavailable})</button>
            ))
          ) : (
            <button className="tab-btn active">All Booking Requests ({bookings.length})</button>
          )}
        </div>


        {/* Conditional Content: Table or Booking Log */}
        {activeTab === 'bookings' ? (
          <div className="admin-table-wrap card" tabIndex={0} role="region" aria-label="Booking requests table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Booking ID</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Car</th>
                  <th scope="col">Rental Dates</th>
                  <th scope="col">Total</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b._id}>
                    <td data-label="ID"><div className="car-cell-name">#{b._id.slice(-6).toUpperCase()}</div></td>
                    <td data-label="Customer">
                      <div>
                        <div className="car-cell-name">{b.fullName}</div>
                        <div className="car-cell-sub">{b.phone}</div>
                      </div>
                    </td>
                    <td data-label="Car"><div className="car-cell-name">{b.carName}</div></td>
                    <td data-label="Dates">
                      <div>
                        <div className="car-cell-name">{b.pickupDate}</div>
                        <div className="car-cell-sub">{b.days} days</div>
                      </div>
                    </td>
                    <td data-label="Total" className="price-cell">{formatINR(b.totalCost)}</td>
                    <td data-label="Status">
                      <select
                        className={`status-select ${b.status?.toLowerCase() || 'pending'}`}
                        value={b.status || 'Pending'}
                        onChange={(e) => handleUpdateStatus(b._id, e.target.value)}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {bookings.length === 0 && !bookingsLoading && !adminError && <div className="table-empty">No booking requests found.</div>}
            {bookingsLoading && <div className="table-empty">Loading bookings...</div>}
          </div>
        ) : (
          <div className="admin-table-wrap card" tabIndex={0} role="region" aria-label="Fleet management table">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Car</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price/Day</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCars.map(car => (
                  <tr key={car.id} className={!car.isAvailable ? 'row-unavail' : ''}>
                    <td data-label="Car">
                      <div className="car-cell">
                        <img src={car.image} alt={car.name} className="table-car-img" />
                        <div>
                          <div className="car-cell-name">{car.name}</div>
                          <div className="car-cell-sub">
                            {[car.seats + ' seats', car.fuel, car.transmission].filter(Boolean).join(' · ')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td data-label="Category"><span className="badge">{car.category}</span></td>
                    <td data-label="Price/Day" className="price-cell">
                      {editingPriceId === car.id ? (
                        <div className="price-editor">
                          <input
                            type="number"
                            aria-label={`Price per day for ${car.name}`}
                            min="1"
                            step="1"
                            value={priceDraft}
                            onChange={e => setPriceDraft(e.target.value)}
                          />
                          <button className="icon-btn show-btn" type="button" title="Save price"
                            disabled={priceSaving} onClick={() => handleUpdatePrice(car)}>
                            <Check size={16} />
                          </button>
                          <button className="icon-btn delete-btn" type="button" title="Cancel price edit"
                            disabled={priceSaving} onClick={() => setEditingPriceId(null)}>
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="price-display">
                          <span>{formatINR(car.pricePerDay)}</span>
                          <button className="icon-btn edit-price-btn" type="button" title={`Edit ${car.name} price`}
                            onClick={() => {
                              setEditingPriceId(car.id);
                              setPriceDraft(String(car.pricePerDay));
                              setAdminError('');
                            }}>
                            <Pencil size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                    <td data-label="Status">
                      <span className={`status-badge ${car.isAvailable ? 'avail' : 'unavail'}`}>
                        {car.isAvailable ? '● Available' : '● Unavailable'}
                      </span>
                    </td>
                    <td data-label="Actions">
                      <div className="actions-cell">
                        <button
                          className={`icon-btn ${car.isAvailable ? 'hide-btn' : 'show-btn'}`}
                          title={car.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                          onClick={async () => {
                            const updated = await toggleAvailability(car.id);
                            if (updated) {
                              showSuccess(`${car.name} marked as ${car.isAvailable ? 'unavailable' : 'available'}.`);
                              setAdminError('');
                            } else {
                              setAdminError('Failed to update car availability');
                            }
                          }}
                        >
                          {car.isAvailable ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                        <button className="icon-btn delete-btn" title="Remove Car"
                          onClick={() => setDeleteConfirm(car.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredCars.length === 0 && !loading && (
              <div className="table-empty">No cars in this category.</div>
            )}
            {loading && <div className="table-empty">Loading fleet...</div>}
          </div>
        )}

      </main>

      {/* Add Car Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal-box card">
            <h2>Add New Rental Car</h2>
            <form onSubmit={handleAddCar} className="add-car-form">
              <div className="modal-grid">
                <div className="modal-field">
                  <label>Car Name *</label>
                  <input placeholder="e.g. Toyota Fortuner" value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="modal-field">
                  <label>Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="modal-field">
                  <label>Price per Day (₹) *</label>
                  <input type="number" placeholder="e.g. 5000" value={form.pricePerDay}
                    onChange={e => setForm({ ...form, pricePerDay: e.target.value })} required min={500} />
                </div>
                <div className="modal-field">
                  <label>Seats *</label>
                  <input type="number" placeholder="5" value={form.seats}
                    onChange={e => setForm({ ...form, seats: e.target.value })} required min={2} max={9} />
                </div>
                <div className="modal-field">
                  <label>Fuel Type</label>
                  <select value={form.fuel} onChange={e => setForm({ ...form, fuel: e.target.value })}>
                    {FUELS.map(f => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div className="modal-field">
                  <label>Transmission</label>
                  <select value={form.transmission} onChange={e => setForm({ ...form, transmission: e.target.value })}>
                    {TRANSMISSIONS.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="modal-field">
                  <label>Min. Driver Age</label>
                  <input type="number" value={form.minAge}
                    onChange={e => setForm({ ...form, minAge: e.target.value })} min={18} max={30} />
                </div>
                <div className="modal-field">
                  <label>Mileage Limit</label>
                  <input placeholder="300 km/day" value={form.mileageLimit}
                    onChange={e => setForm({ ...form, mileageLimit: e.target.value })} />
                </div>
                <div className="modal-field modal-full">
                  <label>Car Image {uploading && '(Uploading...)'}</label>
                  <label htmlFor="car-image-upload" className="upload-dropbox">
                    <input
                      id="car-image-upload"
                      type="file"
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="upload-dropbox-input"
                    />
                    <Camera size={22} />
                    <span>{uploading ? 'Uploading image...' : 'Choose image'}</span>
                    <small>PNG, JPG or WebP</small>
                  </label>
                  {form.image && (
                    <div className="image-preview-thumb">
                      <img
                        src={getImageUrl(form.image)}
                        alt="Car preview"
                        className="image-preview-img"
                      />
                      <div className="image-preview-badge">Preview</div>
                    </div>
                  )}
                </div>
                <div className="modal-field modal-full">
                  <label>Description</label>
                  <textarea placeholder="Brief description of this rental car..." value={form.desc}
                    onChange={e => setForm({ ...form, desc: e.target.value })} rows={3} />
                </div>
                <div className="modal-field modal-full">
                  <label>Features (comma-separated)</label>
                  <input placeholder="GPS, Bluetooth, Sunroof" value={form.tags}
                    onChange={e => setForm({ ...form, tags: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
                <button type="submit" className="btn-primary"><Plus size={16} /> Add Car</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-box card confirm-box">
            <div className="confirm-icon"><Trash2 size={32} /></div>
            <h2>Remove This Car?</h2>
            <p>This car will be permanently removed from the rental fleet. This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn-outline" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => handleRemove(deleteConfirm)}>Remove Car</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
