import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HiHeart,
  HiShieldCheck,
  HiClock,
  HiUserGroup,
  HiDocumentText,
  HiCreditCard,
  HiTruck,
  HiSearch,
} from 'react-icons/hi';

const Home = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const features = [
    {
      title: 'Smart Scheduling',
      description: 'Book appointments with ease and get instant confirmations',
      icon: HiClock,
    },
    {
      title: 'Secure & Private',
      description: 'Your medical data is encrypted and protected',
      icon: HiShieldCheck,
    },
    {
      title: 'Real-Time Updates',
      description: 'Get notifications for appointments and prescriptions',
      icon: HiClock,
    },
    {
      title: 'Expert Doctors',
      description: 'Connect with qualified healthcare professionals',
      icon: HiUserGroup,
    },
    {
      title: 'Digital Records',
      description: 'Access your medical history anytime, anywhere',
      icon: HiDocumentText,
    },
    {
      title: 'Easy Payments',
      description: 'Secure online payment system for consultations',
      icon: HiCreditCard,
    },
    {
      title: 'Emergency Services',
      description: 'Quick ambulance request system',
      icon: HiTruck,
    },
    {
      title: 'Patient Care',
      description: 'Comprehensive healthcare management',
      icon: HiHeart,
    },
  ];

  const stats = [
    { value: '500+', label: 'Qualified Doctors' },
    { value: '10,000+', label: 'Happy Patients' },
    { value: '50,000+', label: 'Appointments Completed' },
  ];

  const steps = [
    {
      number: '1',
      title: 'Register & Create Profile',
      description: 'Sign up as a patient or doctor and complete your profile',
    },
    {
      number: '2',
      title: 'Book Appointment',
      description: 'Browse available doctors and schedule your consultation',
    },
    {
      number: '3',
      title: 'Get Care',
      description: 'Attend your appointment and receive prescriptions and reports',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-blue-50 to-white">
      {/* Top Navigation */}
      <header className="bg-white/80 backdrop-blur border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-secondary-600 flex items-center justify-center shadow-sm">
              <HiHeart className="h-6 w-6 text-white" />
            </div>
            <span className="text-lg font-bold text-gray-900">HealthSphere</span>
          </Link>
          <div className="flex items-center space-x-4">
            <form onSubmit={handleSearch} className="flex items-center bg-gray-100 rounded-lg px-3 py-2 w-64 md:w-80">
              <HiSearch className="h-5 w-5 text-gray-400 mr-2" />
              <input
                type="text"
                placeholder="Search doctors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none flex-1"
              />
            </form>
            <div className="flex items-center space-x-3">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-gray-900"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 shadow-sm"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-14 pb-10">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 leading-tight">
            Your Health, Our Priority
          </h1>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto">
            Seamless healthcare management system connecting patients with doctors.
            Book appointments, manage prescriptions, and access your medical records
            all in one place.
          </p>
          <div className="mt-8 flex items-center justify-center space-x-3">
            <Link
              to="/register"
              className="px-6 py-3 rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700 shadow-sm"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 rounded-lg border border-primary-600 text-primary-700 font-semibold hover:bg-primary-50"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Feature grid */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition"
              >
                <div className="w-11 h-11 rounded-lg bg-primary-50 flex items-center justify-center mb-4">
                  <Icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="text-base font-bold text-gray-900 mb-1">{f.title}</h3>
                <p className="text-sm text-gray-600">{f.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Stats */}
      <section className="max-w-6xl mx-auto px-4 pb-10">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-bold text-primary-600">{s.value}</div>
                <div className="text-sm text-gray-600 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-blue-50/60 border-t border-blue-100">
        <div className="max-w-6xl mx-auto px-4 py-14">
          <h2 className="text-3xl font-semibold text-gray-900 text-center">How It Works</h2>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <div key={step.number} className="text-center">
                <div className="mx-auto w-14 h-14 rounded-full bg-primary-600 text-white flex items-center justify-center font-bold">
                  {step.number}
                </div>
                <h3 className="mt-4 text-lg font-bold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-sm text-gray-600">© {new Date().getFullYear()} HealthSphere. All rights reserved.</div>
          <div className="text-sm text-gray-600">Built for modern healthcare management</div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
