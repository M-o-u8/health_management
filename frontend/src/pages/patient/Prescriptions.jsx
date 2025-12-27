import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { HiDocumentText, HiDownload, HiPrinter } from 'react-icons/hi';

const PatientPrescriptions = () => {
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

  const handlePrint = (prescription) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Prescription - ${prescription._id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; }
            .section { margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin: 10px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>Prescription</h1>
          <div class="section">
            <p><strong>Doctor:</strong> Dr. ${prescription.doctor?.name}</p>
            <p><strong>Date:</strong> ${new Date(prescription.createdAt).toLocaleDateString()}</p>
            ${prescription.diagnosis ? `<p><strong>Diagnosis:</strong> ${prescription.diagnosis}</p>` : ''}
          </div>
          ${prescription.medications?.length > 0 ? `
            <div class="section">
              <h2>Medications</h2>
              <table>
                <tr>
                  <th>Name</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                </tr>
                ${prescription.medications.map(med => `
                  <tr>
                    <td>${med.name}</td>
                    <td>${med.dosage}</td>
                    <td>${med.frequency}</td>
                    <td>${med.duration}</td>
                  </tr>
                `).join('')}
              </table>
            </div>
          ` : ''}
          ${prescription.notes ? `<div class="section"><p><strong>Notes:</strong> ${prescription.notes}</p></div>` : ''}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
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
                      Dr. {prescription.doctor?.name || 'Unknown'}
                    </h3>
                    <p className="text-gray-600">
                      {new Date(prescription.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handlePrint(prescription)}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                      title="Print"
                    >
                      <HiPrinter className="h-5 w-5" />
                    </button>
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
                          {med.instructions && (
                            <p className="text-xs text-gray-500 mt-1">{med.instructions}</p>
                          )}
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
                          {test.instructions && (
                            <span className="text-gray-500"> - {test.instructions}</span>
                          )}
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

                {prescription.followUpDate && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-blue-900">
                      Follow-up Date: {new Date(prescription.followUpDate).toLocaleDateString()}
                    </p>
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

export default PatientPrescriptions;

