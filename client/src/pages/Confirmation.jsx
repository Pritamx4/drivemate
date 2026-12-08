import { useNavigate } from 'react-router-dom';
import { Search, MessageCircle, ArrowLeft } from 'lucide-react';
import './Confirmation.css';

export default function Confirmation() {
  const navigate = useNavigate();

  return (
    <main className="confirmation-page">
      <div className="container conf-container">
        <div className="conf-card card animate-fade-up">
          <div className="check-circle">
            <MessageCircle size={38} strokeWidth={1.9} />
          </div>

          <h1 className="conf-title">Request Sent</h1>

          <p className="conf-sub">
            We have forwarded your booking details to the owner via WhatsApp.
          </p>

          <div className="conf-next-box">
            <h3>What happens next?</h3>
            <ul>
              <li>The owner will review your dates and requested vehicle.</li>
              <li>You will receive a reply directly on WhatsApp.</li>
              <li>Wait for their confirmation on pricing and pickup instructions before making any payments.</li>
            </ul>
          </div>

          <div className="conf-actions">
            <button className="btn-primary conf-browse-btn" onClick={() => navigate('/cars')}>
              <Search size={17} />
              Browse More Cars
            </button>
          </div>

          <button className="back-home-link" onClick={() => navigate('/')}>
            <ArrowLeft size={15} /> Back to Homepage
          </button>
        </div>
      </div>
    </main>
  );
}
