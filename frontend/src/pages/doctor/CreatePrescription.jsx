import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { useParams, useNavigate } from 'react-router-dom';
import { HiPlus, HiX } from 'react-icons/hi';

const CreatePrescription = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [formData, setFormData] = useState({
    diagnosis: '',
    medications: [],
    tests: [],
    notes: '',
    followUpDate: '',
  });
  const [medicationForm, setMedicationForm] = useState({
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
  });
  const [testForm, setTestForm] = useState({
    name: '',
    instructions: '',
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    fetchAppointment();
  }, []);

  const fetchAppointment = async () => {
    try {
      const response = await api.get(`/appointments/${appointmentId}`);
      setAppointment(response.data.data.appointment);
    } catch (error) {
      toast.error('Failed to load appointment');
      navigate('/doctor/appointments');
    } finally {
      setFetching(false);
    }
  };

  const addMedication = () => {
    if (!medicationForm.name || !medicationForm.dosage || !medicationForm.frequency || !medicationForm.duration) {
      toast.error('Please fill all required medication fields');
      return;
    }
    setFormData({
      ...formData,
      medications: [...formData.medications, medicationForm],
    });
    setMedicationForm({
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: '',
    });
  };

  const removeMedication = (index) => {
    setFormData({
      ...formData,
      medications: formData.medications.filter((_, i) => i !== index),
    });
  };

  const addTest = () => {
    if (!testForm.name) {
      toast.error('Please enter test name');
      return;
    }
    setFormData({
      ...formData,
      tests: [...formData.tests, testForm],
    });
    setTestForm({
      name: '',
      instructions: '',
    });
  };

  const removeTest = (index) => {
    setFormData({
      ...formData,
      tests: formData.tests.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/prescriptions', {
        appointment: appointmentId,
        ...formData,
      });
      toast.success('Prescription created successfully');
      navigate('/doctor/prescriptions');
    } catch (error) {
      toast.error('Failed to create prescription');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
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
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Create Prescription</h1>

        {appointment && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="font-semibold text-blue-900">Patient: {appointment.patient?.name}</p>
            <p className="text-sm text-blue-700">
              Appointment Date: {new Date(appointment.date).toLocaleDateString()} at{' '}
              {appointment.startTime}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Diagnosis</label>
            <textarea
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              placeholder="Enter diagnosis..."
            />
          </div>

          {/* Medications */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Medications</label>
            <div className="space-y-4">
              {formData.medications.map((med, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4 border-l-4 border-primary-500">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{med.name}</p>
                      <p className="text-sm text-gray-600">
                        {med.dosage} - {med.frequency} - {med.duration}
                      </p>
                      {med.instructions && (
                        <p className="text-xs text-gray-500 mt-1">{med.instructions}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeMedication(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <HiX className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <input
                    type="text"
                    placeholder="Medication Name *"
                    value={medicationForm.name}
                    onChange={(e) => setMedicationForm({ ...medicationForm, name: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="text"
                    placeholder="Dosage *"
                    value={medicationForm.dosage}
                    onChange={(e) => setMedicationForm({ ...medicationForm, dosage: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="text"
                    placeholder="Frequency *"
                    value={medicationForm.frequency}
                    onChange={(e) =>
                      setMedicationForm({ ...medicationForm, frequency: e.target.value })
                    }
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                  <input
                    type="text"
                    placeholder="Duration *"
                    value={medicationForm.duration}
                    onChange={(e) => setMedicationForm({ ...medicationForm, duration: e.target.value })}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Instructions (optional)"
                  value={medicationForm.instructions}
                  onChange={(e) =>
                    setMedicationForm({ ...medicationForm, instructions: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 mb-3"
                />
                <button
                  type="button"
                  onClick={addMedication}
                  className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                  <HiPlus className="h-4 w-4" />
                  <span>Add Medication</span>
                </button>
              </div>
            </div>
          </div>

          {/* Tests */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Recommended Tests</label>
            <div className="space-y-2 mb-3">
              {formData.tests.map((test, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                  <div>
                    <p className="font-medium text-gray-900">{test.name}</p>
                    {test.instructions && (
                      <p className="text-sm text-gray-600">{test.instructions}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTest(index)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <HiX className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="Test Name *"
                value={testForm.name}
                onChange={(e) => setTestForm({ ...testForm, name: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
              <input
                type="text"
                placeholder="Instructions (optional)"
                value={testForm.instructions}
                onChange={(e) => setTestForm({ ...testForm, instructions: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="button"
                onClick={addTest}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
              >
                <HiPlus className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              placeholder="Additional notes..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Follow-up Date</label>
            <input
              type="date"
              value={formData.followUpDate}
              onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex space-x-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-primary-600 to-secondary-600 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Prescription'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/doctor/appointments')}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default CreatePrescription;

