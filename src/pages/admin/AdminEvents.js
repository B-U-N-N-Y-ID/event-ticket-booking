import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../../components/Navbar';
import { useData } from '../../context/DataContext';
import { registrationsAPI } from '../../services/api';
import './AdminEvents.css';

// ── Event Bookings Modal ──────────────────────────────────
const EventBookingsModal = ({ event, onClose }) => {
  const [regs, setRegs]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await registrationsAPI.getAll({ eventId: event._id || event.id });
        setRegs(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, [event._id, event.id]);

  const confirmed = regs.filter(r => r.status === 'confirmed');
  const totalTickets = confirmed.reduce((s, r) => s + (r.ticketCount || 1), 0);
  const totalRevenue = confirmed.reduce((s, r) => s + (r.amount || 0), 0);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="ev-modal-box" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="ev-modal-header">
          <div>
            <div className="ev-modal-cat">{event.category}</div>
            <h2 className="ev-modal-title">{event.title}</h2>
            <p className="ev-modal-sub">📅 {event.date} · 📍 {event.venue?.split(',')[0]}</p>
          </div>
          <button className="ev-modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Stats */}
        <div className="ev-modal-stats">
          <div className="ev-ms-card">
            <div className="ev-ms-val">{confirmed.length}</div>
            <div className="ev-ms-lbl">Bookings</div>
          </div>
          <div className="ev-ms-card">
            <div className="ev-ms-val">{totalTickets}</div>
            <div className="ev-ms-lbl">Tickets Sold</div>
          </div>
          <div className="ev-ms-card">
            <div className="ev-ms-val">{event.totalSeats - totalTickets}</div>
            <div className="ev-ms-lbl">Seats Left</div>
          </div>
          <div className="ev-ms-card">
            <div className="ev-ms-val">₹{totalRevenue}</div>
            <div className="ev-ms-lbl">Revenue</div>
          </div>
        </div>

        {/* Bookings list */}
        <div className="ev-modal-list-title">👥 Registered Students</div>

        {loading ? (
          <div className="ev-modal-loading">Loading...</div>
        ) : regs.length === 0 ? (
          <div className="ev-modal-empty">No registrations yet for this event.</div>
        ) : (
          <div className="ev-modal-table-wrap">
            <table className="ev-modal-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th>Roll No</th>
                  <th>Department</th>
                  <th>Tickets</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {regs.map((reg, i) => (
                  <React.Fragment key={reg._id}>
                    {/* Main registrant — Ticket 1 */}
                    <tr className={reg.status === 'cancelled' ? 'row-cancelled' : ''}>
                      <td rowSpan={(reg.attendees?.length || 0) + 1}
                        style={{ verticalAlign: 'top', paddingTop: 14, color: 'var(--gray)', fontWeight: 600 }}>
                        {i + 1}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="ticket-num-badge">Ticket 1</span>
                          <div>
                            <div style={{ fontWeight: 700 }}>{reg.studentName}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--gray)' }}>{reg.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{reg.rollNumber}</td>
                      <td>{reg.department}</td>
                      <td rowSpan={(reg.attendees?.length || 0) + 1}
                        style={{ fontWeight: 800, color: 'var(--primary)', textAlign: 'center', verticalAlign: 'middle' }}>
                        {reg.ticketCount || 1}
                      </td>
                      <td rowSpan={(reg.attendees?.length || 0) + 1} style={{ verticalAlign: 'middle' }}>
                        {reg.amount === 0
                          ? <span className="amount-free">Free</span>
                          : <span className="amount-paid">₹{reg.amount}</span>}
                      </td>
                      <td rowSpan={(reg.attendees?.length || 0) + 1} style={{ verticalAlign: 'middle' }}>
                        <span className={`status-badge ${reg.status}`}>
                          {reg.status === 'confirmed' ? '✓ Confirmed' : '✗ Cancelled'}
                        </span>
                      </td>
                      <td rowSpan={(reg.attendees?.length || 0) + 1}
                        style={{ fontSize: '0.78rem', color: 'var(--gray)', verticalAlign: 'middle' }}>
                        {formatDate(reg.createdAt)}
                      </td>
                    </tr>

                    {/* Additional attendees — Ticket 2, 3... */}
                    {reg.attendees && reg.attendees.map((att, j) => (
                      <tr key={`${reg._id}-att-${j}`}
                        className={reg.status === 'cancelled' ? 'row-cancelled' : ''}
                        style={{ background: '#fafbff' }}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="ticket-num-badge">Ticket {j + 2}</span>
                            <div>
                              <div style={{ fontWeight: 700 }}>{att.name || '—'}</div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--gray)' }}>Additional Attendee</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{att.rollNumber || '—'}</td>
                        <td>{att.department || '—'}</td>
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const AdminEvents = () => {
  const navigate = useNavigate();
  const { events, fetchEvents, deleteEvent } = useData();
  const [search,        setSearch]        = useState('');
  const [category,      setCategory]      = useState('All');
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    fetchEvents({ showAll: 'true' });
  }, []);

  const isExpired = (event) => {
    const endTimeStr = event.endTime || '23:59';
    return new Date(`${event.date}T${endTimeStr}:00`) < new Date();
  };

  const filtered = events.filter(e => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase());
    const matchCat    = category === 'All' || e.category === category;
    return matchSearch && matchCat;
  });

  const categories = ['All', ...new Set(events.map(e => e.category))];

  const handleDelete = async (id, title) => {
    if (window.confirm(`Delete event "${title}"? This will also remove all registrations.`)) {
      try {
        await deleteEvent(id);
        toast.success('Event deleted successfully');
      } catch (err) {
        toast.error(err.message);
      }
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

  const EVENT_ICONS = {
    'Technical Fest': '🚀', 'Seminar': '🎤', 'Hackathon': '💻',
    'Workshop': '🛠️', 'Cultural': '🎭'
  };

  const activeCount  = events.filter(e => !isExpired(e)).length;
  const endedCount   = events.filter(e => isExpired(e)).length;

  return (
    <div className="admin-layout">
      <Navbar role="admin" />
      <main className="admin-main">
        <div className="admin-container">
          <div className="admin-page-header">
            <div>
              <h1>Manage Events</h1>
              <p>
                {events.length} total events ·{' '}
                <span style={{ color: 'var(--success)', fontWeight: 700 }}>{activeCount} active</span>
                {' · '}
                <span style={{ color: 'var(--gray)', fontWeight: 700 }}>{endedCount} ended</span>
              </p>
            </div>
            <button className="btn-add-event" onClick={() => navigate('/admin/events/new')}>
              + Create New Event
            </button>
          </div>

          {/* Filters */}
          <div className="admin-filters">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="Search events..." value={search}
                onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="cat-filter">
              {categories.map(cat => (
                <button key={cat} className={`cat-tab ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="admin-card">
            {filtered.length === 0 ? (
              <div className="empty-state"><div>🎪</div><p>No events found</p></div>
            ) : (
              <div className="events-table-wrapper">
                <table className="events-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th>Venue</th>
                      <th>Seats</th>
                      <th>Price</th>
                      <th>Registrations</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(event => {
                      const regCount   = event.registeredCount || 0;
                      const seatsLeft  = event.seatsLeft ?? (event.totalSeats - regCount);
                      const eventEnded = isExpired(event);

                      return (
                        <tr key={event._id}
                          style={eventEnded ? { opacity: 0.55, background: '#f8fafc' } : {}}
                          className="event-row-clickable"
                          onClick={() => setSelectedEvent(event)}
                          title="Click to view bookings"
                        >

                          {/* Event name */}
                          <td>
                            <div className="event-cell">
                              <span className="event-cell-icon">{EVENT_ICONS[event.category] || '📅'}</span>
                              <div>
                                <div className="event-cell-title">{event.title}</div>
                                <div className="event-cell-org">{event.organizer}</div>
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td><span className="cat-pill">{event.category}</span></td>

                          {/* Date */}
                          <td className="date-cell">{formatDate(event.date)}</td>

                          {/* Venue */}
                          <td className="venue-cell">{event.venue.split(',')[0]}</td>

                          {/* Seats */}
                          <td>
                            <div className="seats-cell">
                              <span className={seatsLeft === 0 ? 'seats-full' : seatsLeft < 20 ? 'seats-low' : ''}>
                                {seatsLeft} left
                              </span>
                              <div className="mini-bar">
                                <div className="mini-fill" style={{
                                  width: `${(regCount / event.totalSeats) * 100}%`,
                                  background: seatsLeft === 0 ? '#ef4444' : seatsLeft < 20 ? '#f59e0b' : '#10b981'
                                }} />
                              </div>
                            </div>
                          </td>

                          {/* Price */}
                          <td>
                            {event.price === 0
                              ? <span className="price-free-badge">FREE</span>
                              : <span className="price-paid-badge">₹{event.price}</span>
                            }
                          </td>

                          {/* Registrations */}
                          <td><span className="reg-count">{regCount}</span></td>

                          {/* Status badge */}
                          <td>
                            {eventEnded ? (
                              <span style={{
                                background: '#e2e8f0', color: '#64748b',
                                fontSize: '0.7rem', fontWeight: 800,
                                padding: '4px 12px', borderRadius: 20,
                                textTransform: 'uppercase', letterSpacing: '0.3px'
                              }}>Ended</span>
                            ) : (
                              <span style={{
                                background: '#d1fae5', color: '#065f46',
                                fontSize: '0.7rem', fontWeight: 800,
                                padding: '4px 12px', borderRadius: 20,
                                textTransform: 'uppercase', letterSpacing: '0.3px'
                              }}>Active</span>
                            )}
                          </td>

                          {/* Actions */}
                          <td>
                            <div className="table-actions" onClick={e => e.stopPropagation()}>
                              <button className="tbl-btn-edit"
                                onClick={() => navigate(`/admin/events/edit/${event._id || event.id}`)}>
                                ✏️ Edit
                              </button>
                              <button className="tbl-btn-delete"
                                onClick={() => handleDelete(event._id || event.id, event.title)}>
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Event Bookings Modal */}
      {selectedEvent && (
        <EventBookingsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </div>
  );
};

export default AdminEvents;
