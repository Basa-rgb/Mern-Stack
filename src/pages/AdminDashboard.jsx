import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/axios';
import { useNavigate } from 'react-router-dom';
import { FaCheck, FaImage, FaTimes, FaTrash } from 'react-icons/fa';

const emptyEventForm = {
    title: '',
    description: '',
    date: '',
    location: '',
    category: '',
    totalSeats: '',
    ticketPrice: '',
    image: '',
};

const getEventsFromResponse = (response) => response.data?.data || response.data || [];
const getBookingsFromResponse = (response) => response.data?.bookings || [];
const getTotalSeats = (event) => Number(event.totalSeats ?? event.totalSeat ?? 0);
const getAvailableSeats = (event) => Number(event.availableSeats ?? event.availableSeat ?? 0);
const getEventImage = (event) => event.image || event.imageUrl || '';

const formatPaymentStatus = (status = '') =>
    status.replace('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatAmount = (amount) => (amount === 0 ? 'Free' : `Rs ${amount}`);

const AdminDashboard = () => {
    const { user, loading: authLoading } = useContext(AuthContext);
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [savingEvent, setSavingEvent] = useState(false);
    const [showEventForm, setShowEventForm] = useState(false);
    const [formData, setFormData] = useState(emptyEventForm);
    const [imagePreview, setImagePreview] = useState('');

    useEffect(() => {
        if (authLoading) return;

        if (!user || user.role !== 'admin') {
            navigate('/login');
            return;
        }

        fetchData();
    }, [authLoading, user, navigate]);

    const fetchData = async () => {
        try {
            const [eventsRes, bookingsRes] = await Promise.all([
                api.get('/events'),
                api.get('/bookings/my'),
            ]);

            setEvents(getEventsFromResponse(eventsRes));
            setBookings(getBookingsFromResponse(bookingsRes));
        } catch (error) {
            console.error('Error fetching admin data', error);
            setEvents([]);
            setBookings([]);
        } finally {
            setLoading(false);
        }
    };

    const resetEventForm = () => {
        setFormData(emptyEventForm);
        setImagePreview('');
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) {
            setFormData((current) => ({ ...current, image: '' }));
            setImagePreview('');
            return;
        }

        if (!file.type.startsWith('image/')) {
            alert('Please choose an image file.');
            e.target.value = '';
            return;
        }

        if (file.size > 3 * 1024 * 1024) {
            alert('Please choose an image smaller than 3 MB.');
            e.target.value = '';
            return;
        }

        const reader = new FileReader();

        reader.onloadend = () => {
            const image = reader.result;
            setFormData((current) => ({ ...current, image }));
            setImagePreview(image);
        };

        reader.readAsDataURL(file);
    };

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        setSavingEvent(true);

        try {
            await api.post('/events', formData);
            setShowEventForm(false);
            resetEventForm();
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Error creating event');
        } finally {
            setSavingEvent(false);
        }
    };

    const handleDeleteEvent = async (id) => {
        if (!window.confirm('Are you sure you want to delete this event?')) return;

        try {
            await api.delete(`/events/${id}`);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Error deleting event');
        }
    };

    const handleConfirmBooking = async (id, paymentStatus) => {
        try {
            await api.put(`/bookings/${id}/confirm`, { paymentStatus });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Error confirming booking');
        }
    };

    const handleCancelBooking = async (id) => {
        if (!window.confirm("Cancel this user's booking request?")) return;

        try {
            await api.delete(`/bookings/${id}`);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Error cancelling booking');
        }
    };

    if (authLoading || loading) {
        return <div className="text-center py-20 text-lg sm:text-xl font-semibold px-4">Loading admin panel...</div>;
    }

    const paidBookings = bookings.filter((booking) => booking.paymentStatus === 'paid' && booking.status === 'confirmed');
    const totalRevenue = paidBookings.reduce((sum, booking) => sum + booking.amount, 0);
    const paidClients = new Set(paidBookings.map((booking) => booking.userId?._id || booking.userId?.id)).size;
    const pendingRequests = bookings.filter((booking) => booking.status === 'pending').length;

    return (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
            <div className="bg-black text-white rounded-2xl p-5 sm:p-6 md:p-8 mb-6 sm:mb-8 shadow-lg flex flex-col md:flex-row justify-between items-center gap-4 sm:gap-6 text-center md:text-left">
                <div>
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold mb-2">Admin Dashboard</h1>
                    <p className="text-gray-300 text-sm sm:text-base">Manage events and confirm booking requests.</p>
                </div>
                <button
                    onClick={() => setShowEventForm((current) => !current)}
                    className="w-full md:w-auto bg-white text-black font-bold py-3 px-6 rounded-lg hover:bg-gray-100 transition shadow-md text-sm sm:text-base"
                >
                    {showEventForm ? 'Cancel Creation' : '+ Create New Event'}
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-xs sm:text-sm font-bold uppercase tracking-wider mb-1">Total Revenue</p>
                    <h3 className="text-2xl sm:text-3xl font-black text-green-600">Rs {totalRevenue}</h3>
                </div>
                <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-xs sm:text-sm font-bold uppercase tracking-wider mb-1">Paid Clients</p>
                    <h3 className="text-2xl sm:text-3xl font-black text-blue-600">{paidClients}</h3>
                </div>
                <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-gray-100">
                    <p className="text-gray-500 text-xs sm:text-sm font-bold uppercase tracking-wider mb-1">Pending Requests</p>
                    <h3 className="text-2xl sm:text-3xl font-black text-yellow-600">{pendingRequests}</h3>
                </div>
            </div>

            {showEventForm && (
                <div className="bg-white p-5 sm:p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 mb-6 sm:mb-8">
                    <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-gray-800">Create New Event</h2>
                    <form onSubmit={handleCreateEvent} className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        <input required type="text" placeholder="Event Title" className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-gray-700 outline-none transition" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
                        <input required type="text" placeholder="Category (e.g., Tech, Music)" className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-gray-700 outline-none transition" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} />
                        <input required type="date" className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-gray-700 outline-none transition" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                        <input required type="text" placeholder="Location" className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-gray-700 outline-none transition" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} />
                        <input required min="1" type="number" placeholder="Total Seats" className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-gray-700 outline-none transition" value={formData.totalSeats} onChange={e => setFormData({ ...formData, totalSeats: e.target.value })} />
                        <input required min="0" type="number" placeholder="Ticket Price (0 for free)" className="w-full border px-4 py-3 rounded-lg focus:ring-2 focus:ring-gray-700 outline-none transition" value={formData.ticketPrice} onChange={e => setFormData({ ...formData, ticketPrice: e.target.value })} />

                        <label className="sm:col-span-2 border-2 border-dashed border-gray-200 rounded-xl p-4 cursor-pointer hover:border-gray-400 transition">
                            <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                            {imagePreview ? (
                                <img src={imagePreview} alt="Event preview" className="w-full h-40 sm:h-56 object-cover rounded-lg" />
                            ) : (
                                <div className="h-36 sm:h-44 flex flex-col items-center justify-center text-gray-500 gap-3">
                                    <FaImage className="text-3xl" />
                                    <span className="font-semibold text-sm sm:text-base text-center px-2">Choose Event Image</span>
                                </div>
                            )}
                        </label>

                        <textarea required placeholder="Event Description" className="w-full border px-4 py-3 rounded-lg sm:col-span-2 h-28 sm:h-32 focus:ring-2 focus:ring-gray-700 outline-none transition" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                        <button type="submit" disabled={savingEvent} className="sm:col-span-2 bg-gray-900 text-white font-bold py-3 mt-2 rounded-lg hover:bg-black transition shadow-md disabled:opacity-60">
                            {savingEvent ? 'Publishing...' : 'Publish Event'}
                        </button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                <div className="flex flex-col">
                    <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-gray-800 flex items-center gap-3">
                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600 text-sm shrink-0">{events.length}</span>
                        All Events
                    </h2>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <ul className="divide-y divide-gray-100 max-h-[500px] sm:max-h-[600px] overflow-y-auto">
                            {events.length === 0 ? (
                                <li className="p-6 text-gray-500 text-center">No events created yet.</li>
                            ) : (
                                events.map((event) => {
                                    const availableSeats = getAvailableSeats(event);
                                    const totalSeats = getTotalSeats(event);
                                    const image = getEventImage(event);

                                    return (
                                        <li key={event._id} className="p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 hover:bg-gray-50 transition border-b border-gray-100 last:border-0">
                                            <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full sm:w-auto">
                                                {image ? (
                                                    <img src={image} alt={event.title} className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover bg-gray-100 shrink-0" />
                                                ) : (
                                                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-gray-100 text-gray-400 flex items-center justify-center shrink-0">
                                                        <FaImage />
                                                    </div>
                                                )}
                                                <div className="min-w-0">
                                                    <h4 className="font-bold text-gray-900 mb-1 leading-tight truncate">{event.title}</h4>
                                                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-500">
                                                        <span className="font-medium">{new Date(event.date).toLocaleDateString()}</span>
                                                        <span className="font-medium">{availableSeats}/{totalSeats} seats</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button onClick={() => handleDeleteEvent(event._id)} className="w-full sm:w-auto text-red-500 hover:text-white hover:bg-red-500 border border-red-200 px-4 py-2 rounded-lg text-sm font-bold transition shadow-sm shrink-0 flex items-center justify-center gap-2">
                                                <FaTrash /> Delete
                                            </button>
                                        </li>
                                    );
                                })
                            )}
                        </ul>
                    </div>
                </div>

                <div className="flex flex-col">
                    <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-gray-800 flex items-center gap-3">
                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-yellow-100 text-yellow-700 text-sm font-bold shrink-0">{bookings.length}</span>
                        Booking Requests
                    </h2>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <ul className="divide-y divide-gray-100 max-h-[500px] sm:max-h-[600px] overflow-y-auto">
                            {bookings.length === 0 ? (
                                <li className="p-6 text-gray-500 text-center">No bookings yet.</li>
                            ) : (
                                bookings.map((booking) => (
                                    <li key={booking._id} className={`p-4 sm:p-6 hover:bg-gray-50 transition border-l-4 ${booking.status === 'pending' ? 'border-l-yellow-400' : booking.status === 'confirmed' ? 'border-l-green-400' : 'border-l-red-400'}`}>
                                        <div className="flex flex-col sm:flex-row justify-between items-start mb-3 gap-2 sm:gap-4">
                                            <h4 className="font-bold text-gray-900 text-base sm:text-lg leading-tight">{booking.eventId?.title || 'Deleted Event'}</h4>
                                            <div className="flex flex-row sm:flex-col gap-1 items-start sm:items-end shrink-0">
                                                <span className={`px-2 py-1 text-[10px] font-black rounded uppercase tracking-wider ${booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : booking.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{booking.status}</span>
                                                {booking.status !== 'cancelled' && (
                                                    <span className={`px-2 py-1 text-[10px] font-black rounded uppercase tracking-wider ${booking.paymentStatus === 'paid' ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-200 text-gray-800'}`}>
                                                        {formatPaymentStatus(booking.paymentStatus)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="bg-gray-50 rounded-lg p-3 mb-3 border border-gray-100 text-sm">
                                            <p className="text-gray-700 mb-1 break-words"><span className="font-bold text-gray-500 uppercase text-xs mr-2">User:</span>{booking.userId?.name} ({booking.userId?.email})</p>
                                            <p className="text-gray-700 mb-1"><span className="font-bold text-gray-500 uppercase text-xs mr-2">Amount:</span>{formatAmount(booking.amount)}</p>
                                            <p className="text-gray-700 mb-1"><span className="font-bold text-gray-500 uppercase text-xs mr-2">Date:</span>{new Date(booking.bookedAt || booking.createdAt).toLocaleString()}</p>
                                            {booking.eventId && (
                                                <p className="text-gray-700 mt-2 pt-2 border-t border-gray-200">
                                                    <span className="font-bold text-gray-500 uppercase text-xs mr-2">Seats:</span>
                                                    {getAvailableSeats(booking.eventId)} remaining of {getTotalSeats(booking.eventId)}
                                                </p>
                                            )}
                                        </div>

                                        {booking.status === 'pending' && (
                                            <div className="flex flex-col xs:flex-row flex-wrap gap-2 mt-2">
                                                <button onClick={() => handleConfirmBooking(booking._id, 'paid')} className="flex-1 min-w-[100px] bg-green-50 text-green-700 hover:bg-green-600 hover:text-white border border-green-200 text-xs font-bold py-2.5 px-3 rounded-lg shadow-sm transition flex items-center justify-center gap-2">
                                                    <FaCheck /> Approve Paid
                                                </button>
                                                <button onClick={() => handleConfirmBooking(booking._id, 'not_paid')} className="flex-1 min-w-[100px] bg-gray-50 text-gray-700 hover:bg-gray-800 hover:text-white border border-gray-200 text-xs font-bold py-2.5 px-3 rounded-lg shadow-sm transition flex items-center justify-center gap-2">
                                                    <FaCheck /> Approve Unpaid
                                                </button>
                                                <button onClick={() => handleCancelBooking(booking._id)} className="flex-1 sm:w-[90px] sm:flex-none bg-red-50 text-red-600 hover:bg-red-500 hover:text-white border border-red-200 text-xs font-bold py-2.5 px-3 rounded-lg transition flex items-center justify-center gap-2">
                                                    <FaTimes /> Reject
                                                </button>
                                            </div>
                                        )}
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;