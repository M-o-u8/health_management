import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { HiCalendar, HiClock, HiUser, HiX } from 'react-icons/hi';
import { Link, useNavigate } from 'react-router-dom';

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [creatingPaymentFor, setCreatingPaymentFor] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await api.get('/appointments', { params });
      setAppointments(response.data.data.appointments || []);
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const createPaymentForAppointment = async (appointmentId) => {
    try {
      setCreatingPaymentFor(appointmentId);
      await api.post('/payments', { appointment: appointmentId });
      toast.success('Payment created. Complete it from Payments.');
      navigate('/patient/payments');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create payment');
    } finally {
      setCreatingPaymentFor(null);
    }
  };

  const cancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

    try {
      await api.patch(`/appointments/${id}`, { status: 'cancelled' });
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (error) {
      toast.error('Failed to cancel appointment');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      completed: 'bg-blue-100 text-blue-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">My Appointments</h1>
          <Link
            to="/patient/appointments/book"
            className="px-6 py-3 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-lg hover:shadow-lg transition font-medium"
          >
            Book Appointment
          </Link>
        </div>

        {/* Filters */}
        <div className="flex space-x-2">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Appointments List */}
        {appointments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <HiCalendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-4">No appointments found</p>
            <Link
              to="/patient/appointments/book"
              className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
            >
              Book Your First Appointment
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {appointments.map((apt) => (
              <div
                key={apt._id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center flex-shrink-0">
                      <HiUser className="h-8 w-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        Dr. {apt.doctor?.name || 'Unknown Doctor'}
                      </h3>
                      <p className="text-gray-600 mb-2">{apt.doctor?.specialization}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <HiCalendar className="h-4 w-4" />
                          <span>{new Date(apt.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <HiClock className="h-4 w-4" />
                          <span>
                            {apt.startTime} - {apt.endTime}
                          </span>
                        </div>
                      </div>
                      {apt.reason && (
                        <p className="text-sm text-gray-600 mt-2">
                          <span className="font-medium">Reason:</span> {apt.reason}
                        </p>
                      )}
                      <div className="flex items-center space-x-2 mt-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            apt.status
                          )}`}
                        >
                          {apt.status}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            apt.priority === 'urgent'
                              ? 'bg-red-100 text-red-800'
                              : apt.priority === 'follow-up'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {apt.priority}
                        </span>
                      </div>

                      <div className="mt-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            apt.payment?.status === 'paid'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          Payment: {apt.payment?.status || 'pending'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4 flex flex-col items-end space-y-2">
                    {apt.payment?.status !== 'paid' && apt.status !== 'cancelled' && (
                      <button
                        onClick={() => createPaymentForAppointment(apt._id)}
                        disabled={creatingPaymentFor === apt._id}
                        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm font-medium disabled:opacity-60"
                      >
                        {creatingPaymentFor === apt._id ? 'Creating...' : 'Pay'}
                      </button>
                    )}

                    {apt.status === 'pending' || apt.status === 'confirmed' ? (
                      <button
                        onClick={() => cancelAppointment(apt._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Cancel Appointment"
                      >
                        <HiX className="h-5 w-5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PatientAppointments;

