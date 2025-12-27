import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { HiUser, HiCalendar, HiClock, HiCheckCircle } from 'react-icons/hi';

const BookAppointment = () => {
  const [doctors, setDoctors] = useState([]);
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [formData, setFormData] = useState({
    reason: '',
    priority: 'routine',
    type: 'video',
  });
  const [loading, setLoading] = useState(false);
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDoctor, selectedDate]);

  useEffect(() => {
    if (selectedDate && selectedTime) {
      fetchAvailableDoctors();
    }
  }, [selectedDate, selectedTime]);

  const fetchAvailableDoctors = async () => {
    try {
      const response = await api.get('/availability/available', {
        params: { date: selectedDate, time: selectedTime },
      });
      setAvailableDoctors(response.data.data || []);
    } catch (error) {
      toast.error('Failed to load available doctors');
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/users/doctors');
      setDoctors(response.data.data.doctors || []);
    } catch (error) {
      toast.error('Failed to load doctors');
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const response = await api.get('/appointments/available-slots', {
        params: {
          doctorId: selectedDoctor,
          date: selectedDate,
        },
      });
      setAvailableSlots(response.data.data.slots || []);
    } catch (error) {
      toast.error('Failed to load available slots');
      setAvailableSlots([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDoctor || !selectedDate || !selectedTime) {
      toast.error('Please select doctor, date, and time');
      return;
    }

    setLoading(true);
    try {
      await api.post('/appointments', {
        doctor: selectedDoctor,
        date: selectedDate,
        startTime: selectedTime,
        endTime: addMinutesToTime(selectedTime, 30),
        reason: formData.reason,
        priority: formData.priority,
        type: formData.type,
      });
      toast.success('Appointment booked successfully!');
      navigate('/patient/appointments');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  };

  const addMinutesToTime = (time, minutes) => {
    const [h, m] = time.split(':').map(Number);
    const total = h * 60 + m + minutes;
    const nh = Math.floor(total / 60);
    const nm = total % 60;
    return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
  };

  const selectedDoctorData = doctors.find((d) => d._id === selectedDoctor);
  const displayDoctors = showAvailableOnly && selectedDate && selectedTime ? availableDoctors : doctors;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Book Appointment</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Select Date & Time */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <HiCalendar className="h-6 w-6 text-primary-600" />
              <span>Select Date & Time</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                <input
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
            </div>
            {selectedDate && selectedTime && (
              <div className="mt-4 flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="showAvailableOnly"
                  checked={showAvailableOnly}
                  onChange={(e) => setShowAvailableOnly(e.target.checked)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="showAvailableOnly" className="text-sm text-gray-700">
                  Show only available doctors for this slot
                </label>
              </div>
            )}
          </div>

          {/* Step 2: Select Doctor */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <HiUser className="h-6 w-6 text-primary-600" />
              <span>Select Doctor</span>
            </h2>
            {showAvailableOnly && selectedDate && selectedTime && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  Showing {availableDoctors.length} doctor{availableDoctors.length !== 1 ? 's' : ''} available on {selectedDate} at {selectedTime}
                </p>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayDoctors.map((doctor) => {
                const isAvailable = availableDoctors.some(d => d._id === doctor._id);
                return (
                  <button
                    key={doctor._id}
                    type="button"
                    onClick={() => setSelectedDoctor(doctor._id)}
                    disabled={showAvailableOnly && !isAvailable}
                    className={`p-4 border-2 rounded-lg text-left transition ${
                      selectedDoctor === doctor._id
                        ? 'border-primary-600 bg-primary-50'
                        : showAvailableOnly && !isAvailable
                        ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center">
                        <span className="text-white font-semibold">
                          {doctor.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{doctor.name}</p>
                        <p className="text-sm text-gray-600">{doctor.specialization}</p>
                        <p className="text-sm text-primary-600 font-medium">
                          ${doctor.consultationFee || 0}
                        </p>
                      </div>
                      {showAvailableOnly && (
                        <div className={`w-3 h-3 rounded-full ${isAvailable ? 'bg-green-500' : 'bg-red-500'}`} />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Appointment Details */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Appointment Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Visit</label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  placeholder="Describe your symptoms or reason for appointment..."
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="routine">Routine</option>
                    <option value="urgent">Urgent</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Consultation Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="video">Video Consultation</option>
                    <option value="in-person">In-Person Visit</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || !selectedDoctor || !selectedDate || !selectedTime}
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Booking...' : 'Book Appointment'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default BookAppointment;
