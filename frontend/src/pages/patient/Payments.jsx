import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { HiCreditCard, HiCheckCircle, HiClock, HiX } from 'react-icons/hi';
import { Link } from 'react-router-dom';

const PatientPayments = () => {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unpaidAppointments, setUnpaidAppointments] = useState([]);
  const [showPayModal, setShowPayModal] = useState(false);
  const [payingPaymentId, setPayingPaymentId] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('credit_card');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [paymentsRes, statsRes, apptsRes] = await Promise.all([
        api.get('/payments'),
        api.get('/payments/stats'),
        api.get('/appointments'),
      ]);
      setPayments(paymentsRes.data.data.payments || []);
      setStats(statsRes.data.data.overall);

      const appts = apptsRes.data.data.appointments || [];
      const unpaid = appts
        .filter((a) => a.status !== 'cancelled')
        .filter((a) => (a.payment?.status || 'pending') !== 'paid');
      setUnpaidAppointments(unpaid);
    } catch (error) {
      toast.error('Failed to load payment data');
    } finally {
      setLoading(false);
    }
  };

  const createPaymentForAppointment = async (appointmentId) => {
    try {
      const res = await api.post('/payments', { appointment: appointmentId });
      const paymentId = res.data.data.payment?._id;
      if (!paymentId) {
        toast.error('Payment created but could not be loaded');
        return;
      }
      openPayModal(paymentId);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create payment');
    }
  };

  const openPayModal = (paymentId) => {
    setPayingPaymentId(paymentId);
    setSelectedPaymentMethod('credit_card');
    setShowPayModal(true);
  };

  const processPayment = async () => {
    try {
      if (!payingPaymentId) return;

      const paymentGateway =
        selectedPaymentMethod === 'cash'
          ? 'manual'
          : selectedPaymentMethod === 'net_banking'
          ? 'razorpay'
          : 'stripe';

      await api.patch(`/payments/${payingPaymentId}/process`, {
        gatewayResponse: { success: true },
        paymentMethod: selectedPaymentMethod,
        paymentGateway,
      });
      toast.success('Payment processed successfully');
      setShowPayModal(false);
      setPayingPaymentId(null);
      fetchData();
    } catch (error) {
      toast.error('Failed to process payment');
    }
  };

  const closePayModal = () => {
    setShowPayModal(false);
    setPayingPaymentId(null);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <HiCheckCircle className="h-5 w-5 text-green-600" />;
      case 'pending':
        return <HiClock className="h-5 w-5 text-yellow-600" />;
      case 'failed':
        return <HiX className="h-5 w-5 text-red-600" />;
      default:
        return null;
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Payment History</h1>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
              <p className="text-sm opacity-90 mb-1">Total Paid</p>
              <p className="text-3xl font-bold">${stats.totalPaid || 0}</p>
            </div>
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
              <p className="text-sm opacity-90 mb-1">Total Transactions</p>
              <p className="text-3xl font-bold">{stats.count || 0}</p>
            </div>
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
              <p className="text-sm opacity-90 mb-1">Net Amount</p>
              <p className="text-3xl font-bold">${stats.netAmount || 0}</p>
            </div>
          </div>
        )}

        {/* Payments List */}
        {payments.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <HiCreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No payment history</p>
            <Link
              to="/patient/appointments"
              className="inline-block mt-4 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
            >
              Go to Appointments
            </Link>

            {unpaidAppointments.length > 0 && (
              <div className="mt-8 text-left max-w-3xl mx-auto">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">Unpaid appointments</h2>
                <div className="space-y-3">
                  {unpaidAppointments.slice(0, 5).map((a) => (
                    <div
                      key={a._id}
                      className="flex items-center justify-between gap-4 border border-gray-200 rounded-lg px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          Dr. {a.doctor?.name || 'Doctor'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {new Date(a.date).toLocaleDateString()} • {a.startTime}-{a.endTime}
                        </p>
                      </div>
                      <button
                        onClick={() => createPaymentForAppointment(a._id)}
                        className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm font-medium"
                      >
                        Create & Pay
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Transaction ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Method
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {payments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm font-medium text-gray-900">
                          {payment.transactionId}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-900">${payment.amount}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-500 capitalize">
                          {payment.paymentMethod?.replace('_', ' ')}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(payment.status)}
                          <span className="text-sm text-gray-900 capitalize">{payment.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-500">
                          {new Date(payment.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {payment.status === 'pending' && (
                          <button
                            onClick={() => openPayModal(payment._id)}
                            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                          >
                            Pay Now
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {showPayModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Choose Payment Method</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                  <select
                    value={selectedPaymentMethod}
                    onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="credit_card">Card (Online)</option>
                    <option value="net_banking">Online Banking</option>
                    <option value="cash">Cash</option>
                  </select>
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={processPayment}
                    className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition"
                  >
                    Confirm & Pay
                  </button>
                  <button
                    type="button"
                    onClick={closePayModal}
                    className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PatientPayments;

