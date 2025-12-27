import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { HiDocumentText } from 'react-icons/hi';

const DoctorPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      const response = await api.get('/prescriptions');
      setPrescriptions(response.data.data.prescriptions || []);
    } catch (error) {
      toast.error('Failed to load prescriptions');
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">My Prescriptions</h1>

        {prescriptions.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <HiDocumentText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No prescriptions found</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {prescriptions.map((prescription) => (
              <div
                key={prescription._id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      {prescription.patient?.name || 'Unknown Patient'}
                    </h3>
                    <p className="text-gray-600">
                      {new Date(prescription.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {prescription.diagnosis && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">Diagnosis</p>
                    <p className="text-gray-900">{prescription.diagnosis}</p>
                  </div>
                )}

                {prescription.medications?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Medications</p>
                    <div className="space-y-2">
                      {prescription.medications.map((med, index) => (
                        <div
                          key={index}
                          className="bg-gray-50 rounded-lg p-3 border-l-4 border-primary-500"
                        >
                          <p className="font-semibold text-gray-900">{med.name}</p>
                          <p className="text-sm text-gray-600">
                            {med.dosage} - {med.frequency} - {med.duration}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {prescription.tests?.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Tests Recommended</p>
                    <ul className="list-disc list-inside space-y-1">
                      {prescription.tests.map((test, index) => (
                        <li key={index} className="text-gray-600">
                          {test.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {prescription.notes && (
                  <div className="mb-4">
                    <p className="text-sm font-medium text-gray-700 mb-1">Notes</p>
                    <p className="text-gray-600">{prescription.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DoctorPrescriptions;

