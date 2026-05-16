import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import './HelpPage.css';

const FAQS = [
  {
    q: 'How do I register for an event?',
    a: 'Go to the Events page, click on any event, fill in your details in the registration form, and click "Confirm Registration". For paid events, you will be redirected to the payment page.'
  },
  {
    q: 'Can I cancel my ticket after booking?',
    a: 'Yes. Go to "My Tickets", find the ticket you want to cancel, and click the "Cancel" button. You can cancel all or some of your tickets. Note: cancellations cannot be undone.'
  },
  {
    q: 'How many tickets can I book per event?',
    a: 'You can book a maximum of 5 tickets per event per registration. The number of tickets available depends on the remaining seats for that event.'
  },
  {
    q: 'Will I receive a confirmation email?',
    a: 'Yes. A ticket confirmation email with your Ticket ID, event details, and venue information will be sent to your registered email address after successful booking.'
  },
  {
    q: 'What happens if an event is fully booked?',
    a: 'If an event is fully booked, the "Book Now" button will be disabled and the event will show "Fully Booked". You will not be able to register for that event.'
  },
  {
    q: 'How do I update my profile information?',
    a: 'Click on "My Profile" in the navigation bar or the "Edit Profile" button on your dashboard. You can update your name, phone number, department, and year. Email and Roll Number cannot be changed.'
  },
  {
    q: 'I forgot my password. What should I do?',
    a: 'Click "Forgot Password?" on the login page. Enter your registered email address and you will receive a 6-digit OTP. Use the OTP to reset your password.'
  },
  {
    q: 'Why am I not receiving emails?',
    a: 'Check your spam/junk folder. If you still don\'t receive emails, make sure you registered with a valid email address. Contact the department admin if the issue persists.'
  },
  {
    q: 'Can I register for multiple events?',
    a: 'Yes, you can register for as many events as you like, as long as seats are available. Each event registration is independent.'
  },
  {
    q: 'What payment methods are accepted?',
    a: 'We accept UPI (GPay, PhonePe, Paytm, BHIM) and Credit/Debit Cards. Free events do not require any payment.'
  },
];

const HelpPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(null);
  const [form, setForm] = useState({ subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) {
      toast.error('Please fill in all fields');
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(localStorage.getItem('etb_token')
            ? { Authorization: `Bearer ${localStorage.getItem('etb_token')}` }
            : {})
        },
        body: JSON.stringify({
          subject: form.subject,
          message: form.message,
          name:    user?.name  || '',
          email:   user?.email || ''
        })
      });
      if (res.ok) {
        toast.success('Message sent to admin! We will get back to you within 24 hours. 📧');
        setForm({ subject: '', message: '' });
      } else {
        toast.error('Failed to send message. Please try again.');
      }
    } catch (err) {
      toast.error('Failed to send message. Please try again.');
    }
    setSending(false);
  };

  return (
    <div className="student-layout">
      <Navbar role="student" />
      <main className="student-main">
        <div className="help-container">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>
            ← Back to Dashboard
          </button>

          {/* Header */}
          <div className="help-header">
            <div className="help-header-icon">🎟️</div>
            <h1>Help & Support</h1>
            <p>Find answers to common questions or reach out to us directly</p>
          </div>

          {/* Quick contact cards */}
          <div className="contact-cards">
            <div className="contact-card">
              <div className="cc-icon">📧</div>
              <div className="cc-title">Email Support</div>
              <div className="cc-value">eventhub.322@gmail.com</div>
              <div className="cc-note">Response within 24 hours</div>
            </div>
            <div className="contact-card">
              <div className="cc-icon">📍</div>
              <div className="cc-title">Department Office</div>
              <div className="cc-value">CSE Department, Block A</div>
              <div className="cc-note">Mon–Fri, 9 AM – 5 PM</div>
            </div>
            <div className="contact-card">
              <div className="cc-icon">📞</div>
              <div className="cc-title">Phone</div>
              <div className="cc-value">+91 90000 00001</div>
              <div className="cc-note">Working hours only</div>
            </div>
          </div>

          <div className="help-grid">
            {/* FAQ Section */}
            <div className="faq-section">
              <h2>❓ Frequently Asked Questions</h2>
              <div className="faq-list">
                {FAQS.map((faq, i) => (
                  <div
                    key={i}
                    className={`faq-item ${openFaq === i ? 'open' : ''}`}
                  >
                    <button
                      className="faq-question"
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    >
                      <span>{faq.q}</span>
                      <span className="faq-arrow">{openFaq === i ? '▲' : '▼'}</span>
                    </button>
                    {openFaq === i && (
                      <div className="faq-answer">{faq.a}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Contact Form */}
            <div className="contact-form-card">
              <h2>📩 Send Us a Message</h2>
              <p className="contact-form-note">
                Can't find what you're looking for? Send us a message and we'll help you out.
              </p>

              {/* User info (pre-filled) */}
              <div className="contact-user-info">
                <div className="cui-row">
                  <span>👤 Name</span>
                  <span>{user?.name}</span>
                </div>
                <div className="cui-row">
                  <span>✉️ Email</span>
                  <span>{user?.email}</span>
                </div>
                <div className="cui-row">
                  <span>🆔 Roll No</span>
                  <span>{user?.rollNumber}</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="contact-form">
                <div className="cf-group">
                  <label>Subject *</label>
                  <select name="subject" value={form.subject} onChange={handleChange} required>
                    <option value="">Select a topic</option>
                    <option value="Ticket Booking Issue">Ticket Booking Issue</option>
                    <option value="Payment Problem">Payment Problem</option>
                    <option value="Email Not Received">Email Not Received</option>
                    <option value="Account Issue">Account Issue</option>
                    <option value="Event Information">Event Information</option>
                    <option value="Cancellation Request">Cancellation Request</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="cf-group">
                  <label>Message *</label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Describe your issue or question in detail..."
                    rows={5}
                    required
                  />
                </div>

                <button type="submit" className="btn-send-msg" disabled={sending}>
                  {sending ? <span className="btn-spinner" /> : '📤 Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HelpPage;
