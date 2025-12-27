import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  HiHome,
  HiCalendar,
  HiDocumentText,
  HiFolder,
  HiCreditCard,
  HiUser,
  HiLogout,
  HiMenu,
  HiX,
  HiBell,
  HiUserGroup,
  HiPlusCircle,
  HiTruck,
  HiSearch,
} from 'react-icons/hi';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isPatient = user?.role === 'patient';

  const patientMenuItems = [
    { path: '/patient/dashboard', icon: HiHome, label: 'Dashboard' },
    { path: '/patient/appointments', icon: HiCalendar, label: 'Appointments' },
    { path: '/patient/appointments/book', icon: HiPlusCircle, label: 'Book Appointment' },
    { path: '/patient/prescriptions', icon: HiDocumentText, label: 'Prescriptions' },
    { path: '/patient/reports', icon: HiFolder, label: 'Reports' },
    { path: '/patient/payments', icon: HiCreditCard, label: 'Payments' },
    { path: '/patient/ambulance', icon: HiTruck, label: 'Ambulance' },
    { path: '/patient/profile', icon: HiUser, label: 'Profile' },
  ];

  const doctorMenuItems = [
    { path: '/doctor/dashboard', icon: HiHome, label: 'Dashboard' },
    { path: '/doctor/appointments', icon: HiCalendar, label: 'Appointments' },
    { path: '/doctor/prescriptions', icon: HiDocumentText, label: 'Prescriptions' },
    { path: '/doctor/reports', icon: HiFolder, label: 'Reports' },
    { path: '/doctor/payments', icon: HiCreditCard, label: 'Earnings' },
    { path: '/doctor/patients', icon: HiUserGroup, label: 'Patients' },
    { path: '/doctor/profile', icon: HiUser, label: 'Profile' },
  ];

  const menuItems = isPatient ? patientMenuItems : doctorMenuItems;

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (e) {
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchNotifications();
  }, [user]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (!notifOpen) return;
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [notifOpen]);

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/mark-all-read');
      fetchNotifications();
    } catch (e) {
      // ignore
    }
  };

  const openNotification = async (n) => {
    try {
      if (!n.isRead) {
        await api.patch('/notifications/mark-read', { notificationIds: [n._id] });
      }
    } catch (e) {
      // ignore
    } finally {
      setNotifOpen(false);
      fetchNotifications();
      if (n.actionUrl) {
        navigate(n.actionUrl);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-gradient-to-b from-primary-600 to-secondary-700 transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform duration-300 ease-in-out lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-6 border-b border-primary-500">
            <h1 className="text-2xl font-bold text-white">HealthSphere</h1>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white hover:text-gray-200"
            >
              <HiX className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
                    isActive
                      ? 'bg-white text-primary-600 shadow-lg'
                      : 'text-white hover:bg-primary-500'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User Info & Logout */}
          <div className="p-4 border-t border-primary-500">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                <HiUser className="h-6 w-6 text-primary-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                <p className="text-xs text-primary-200 truncate capitalize">{user?.role}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-2 text-white hover:bg-primary-500 rounded-lg transition"
            >
              <HiLogout className="h-5 w-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Bar */}
        <header className="bg-white shadow-sm sticky top-0 z-10">
          <div className="flex items-center justify-between px-4 py-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-600 hover:text-gray-900"
            >
              <HiMenu className="h-6 w-6" />
            </button>
            <form onSubmit={handleSearch} className="flex-1 max-w-md mx-4">
              <div className="relative">
                <HiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder={isPatient ? 'Search doctors...' : 'Search patients...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </form>
            <div className="flex items-center space-x-4">
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => {
                    const next = !notifOpen;
                    setNotifOpen(next);
                    if (next) fetchNotifications();
                  }}
                  className="relative p-2 text-gray-600 hover:text-gray-900"
                  aria-label="Notifications"
                >
                  <HiBell className="h-6 w-6" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-xs rounded-full flex items-center justify-center">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-96 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                      <p className="font-semibold text-gray-900">Notifications</p>
                      <button
                        onClick={markAllRead}
                        className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                      >
                        Mark all read
                      </button>
                    </div>

                    <div className="max-h-[420px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-gray-500">No notifications</div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n._id}
                            onClick={() => openNotification(n)}
                            className={`w-full text-left px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition ${
                              n.isRead ? '' : 'bg-primary-50'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-900 truncate">{n.title}</p>
                                <p className="text-sm text-gray-600 mt-1 line-clamp-2">{n.message}</p>
                                <p className="text-xs text-gray-400 mt-2">
                                  {new Date(n.createdAt).toLocaleString()}
                                </p>
                              </div>
                              {!n.isRead && <span className="mt-1 w-2 h-2 bg-primary-600 rounded-full" />}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center">
                  <span className="text-white font-semibold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;

