import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { HiUserGroup, HiMail, HiPhone } from 'react-icons/hi';

const DoctorPatients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      // Get patients from appointments
      const appointmentsRes = await api.get('/appointments');
      const appointments = appointmentsRes.data.data.appointments || [];
      
      // Extract unique patients
      const uniquePatients = {};
      appointments.forEach((apt) => {
        if (apt.patient && !uniquePatients[apt.patient._id]) {
          uniquePatients[apt.patient._id] = apt.patient;
        }
      });
      
      setPatients(Object.values(uniquePatients));
    } catch (error) {
      toast.error('Failed to load patients');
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
        <h1 className="text-3xl font-bold text-gray-900">My Patients</h1>

        {patients.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <HiUserGroup className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No patients found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {patients.map((patient) => (
              <div
                key={patient._id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center">
                    <span className="text-white font-semibold text-xl">
                      {patient.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{patient.name}</h3>
                    <p className="text-sm text-gray-500 capitalize">{patient.role}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {patient.email && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <HiMail className="h-4 w-4" />
                      <span>{patient.email}</span>
                    </div>
                  )}
                  {patient.phone && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <HiPhone className="h-4 w-4" />
                      <span>{patient.phone}</span>
                    </div>
                  )}
                  {patient.bloodGroup && (
                    <div className="mt-3">
                      <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                        Blood Group: {patient.bloodGroup}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DoctorPatients;

