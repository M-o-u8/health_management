import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  HiCalendar,
  HiDocumentText,
  HiTrendingUp,
  HiClock,
  HiUserGroup,
  HiCurrencyDollar,
} from 'react-icons/hi';
import { Link } from 'react-router-dom';

const DoctorDashboard = () => {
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
      link: '/doctor/appointments',
    },
    {
      title: 'Upcoming Today',
      value: stats?.upcomingAppointments || 0,
      icon: HiClock,
      color: 'from-yellow-500 to-yellow-600',
      link: '/doctor/appointments',
    },
    {
      title: 'Total Earnings',
      value: `$${stats?.totalEarnings || 0}`,
      icon: HiCurrencyDollar,
      color: 'from-green-500 to-green-600',
      link: '/doctor/appointments',
    },
    {
      title: 'Prescriptions',
      value: stats?.totalPrescriptions || 0,
      icon: HiDocumentText,
      color: 'from-purple-500 to-purple-600',
      link: '/doctor/prescriptions',
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Doctor Dashboard</h1>
          <p className="text-primary-100">Manage your practice and patient care</p>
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
              to="/doctor/appointments"
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
            >
              View All
            </Link>
          </div>

          {recentAppointments.length === 0 ? (
            <div className="text-center py-12">
              <HiCalendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No upcoming appointments</p>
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
                        <HiUserGroup className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{apt.patient?.name || 'Unknown'}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(apt.date).toLocaleDateString()} at {apt.startTime}
                        </p>
                        {apt.reason && (
                          <p className="text-xs text-gray-400 mt-1">{apt.reason}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          apt.status === 'confirmed'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {apt.status}
                      </span>
                      <Link
                        to={`/doctor/prescriptions/create/${apt._id}`}
                        className="px-3 py-1 bg-primary-600 text-white rounded-lg text-xs font-medium hover:bg-primary-700 transition"
                      >
                        Create Prescription
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorDashboard;

