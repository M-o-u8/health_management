import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  HiCalendar,
  HiDocumentText,
  HiCreditCard,
  HiTrendingUp,
  HiClock,
  HiCheckCircle,
  HiPlusCircle,
} from 'react-icons/hi';
import { Link } from 'react-router-dom';

const PatientDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, appointmentsRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/appointments?status=confirmed&limit=5'),
      ]);

      setStats(statsRes.data.data.stats);
      setRecentAppointments(appointmentsRes.data.data.appointments || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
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

  const statCards = [
    {
      title: 'Total Appointments',
      value: stats?.totalAppointments || 0,
      icon: HiCalendar,
      color: 'from-blue-500 to-blue-600',
      link: '/patient/appointments',
    },
    {
      title: 'Upcoming',
      value: stats?.upcomingAppointments || 0,
      icon: HiClock,
      color: 'from-yellow-500 to-yellow-600',
      link: '/patient/appointments',
    },
    {
      title: 'Prescriptions',
      value: stats?.totalPrescriptions || 0,
      icon: HiDocumentText,
      color: 'from-green-500 to-green-600',
      link: '/patient/prescriptions',
    },
    {
      title: 'Total Spent',
      value: `$${stats?.totalSpent || 0}`,
      icon: HiCreditCard,
      color: 'from-purple-500 to-purple-600',
      link: '/patient/payments',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Welcome back!</h1>
          <p className="text-primary-100">Here's what's happening with your health today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Link
                key={index}
                to={stat.link}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm font-medium mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div
                    className={`w-14 h-14 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center group-hover:scale-110 transition`}
                  >
                    <Icon className="h-7 w-7 text-white" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Recent Appointments */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Upcoming Appointments</h2>
            <Link
              to="/patient/appointments/book"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
            >
              Book New
            </Link>
          </div>

          {recentAppointments.length === 0 ? (
            <div className="text-center py-12">
              <HiCalendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No upcoming appointments</p>
              <Link
                to="/patient/appointments/book"
                className="inline-block px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
              >
                Book Your First Appointment
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentAppointments.map((apt) => (
                <div
                  key={apt._id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center">
                        <HiCalendar className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          Dr. {apt.doctor?.name || 'Unknown'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(apt.date).toLocaleDateString()} at {apt.startTime}
                        </p>
                        <p className="text-xs text-gray-400 capitalize">{apt.priority}</p>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        apt.status === 'confirmed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            to="/patient/appointments/book"
            className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl p-6 text-white hover:from-primary-600 hover:to-secondary-600 transition"
          >
            <HiPlusCircle className="h-8 w-8 mb-3" />
            <h3 className="text-xl font-bold mb-2">Book Appointment</h3>
            <p className="text-primary-100">Schedule a consultation with a doctor</p>
          </Link>

          <Link
            to="/patient/ambulance"
            className="bg-gradient-to-r from-red-500 to-pink-500 rounded-xl p-6 text-white hover:from-red-600 hover:to-pink-600 transition"
          >
            <HiTrendingUp className="h-8 w-8 mb-3" />
            <h3 className="text-xl font-bold mb-2">Request Ambulance</h3>
            <p className="text-red-100">Emergency medical transport service</p>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PatientDashboard;

