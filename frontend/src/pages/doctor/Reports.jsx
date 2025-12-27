import React, { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { HiFolder, HiDownload, HiDocument, HiPencilAlt } from 'react-icons/hi';

const DoctorReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteDrafts, setNoteDrafts] = useState({});
  const [savingNoteId, setSavingNoteId] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await api.get('/reports');
      setReports(response.data.data.reports || []);
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const onChangeDraft = (reportId, value) => {
    setNoteDrafts((prev) => ({ ...prev, [reportId]: value }));
  };

  const addNote = async (reportId) => {
    const note = (noteDrafts[reportId] || '').trim();
    if (!note) {
      toast.error('Please write a note');
      return;
    }

    try {
      setSavingNoteId(reportId);
      await api.patch(`/reports/${reportId}/notes`, { note });
      toast.success('Note added');
      setNoteDrafts((prev) => ({ ...prev, [reportId]: '' }));
      fetchReports();
    } catch (error) {
      toast.error('Failed to add note');
    } finally {
      setSavingNoteId(null);
    }
  };

  const sortedReports = useMemo(() => {
    return [...reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [reports]);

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
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Patient Reports</h1>
        </div>

        {sortedReports.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <HiFolder className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No reports found</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {sortedReports.map((report) => (
              <div
                key={report._id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-blue-400 flex items-center justify-center flex-shrink-0">
                      <HiDocument className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-1">{report.title}</h3>
                      <p className="text-gray-600 mb-2 capitalize">{report.type} Report</p>
                      <p className="text-sm text-gray-500">
                        Uploaded: {new Date(report.createdAt).toLocaleDateString()}
                      </p>
                      {report.patient && (
                        <p className="text-sm text-gray-500">
                          Patient: {report.patient.name} {report.patient.email ? `(${report.patient.email})` : ''}
                        </p>
                      )}
                      {report.testDate && (
                        <p className="text-sm text-gray-500">
                          Test Date: {new Date(report.testDate).toLocaleDateString()}
                        </p>
                      )}
                      {report.description && (
                        <p className="text-gray-600 mt-2">{report.description}</p>
                      )}

                      {report.doctorNotes?.length > 0 && (
                        <div className="mt-4 bg-blue-50 rounded-lg p-3">
                          <p className="text-sm font-medium text-blue-900 mb-2">Doctor Notes:</p>
                          <div className="space-y-2">
                            {report.doctorNotes.map((note, index) => (
                              <div key={index} className="text-sm text-blue-900">
                                <p className="text-blue-800">{note.note}</p>
                                {note.doctor?.name && (
                                  <p className="text-xs text-blue-700 mt-1">By: {note.doctor.name}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="mt-4 border border-gray-200 rounded-lg p-3">
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                          <HiPencilAlt className="h-4 w-4" />
                          <span>Add note</span>
                        </label>
                        <textarea
                          value={noteDrafts[report._id] || ''}
                          onChange={(e) => onChangeDraft(report._id, e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                          placeholder="Write clinical notes / remarks..."
                        />
                        <div className="mt-3 flex justify-end">
                          <button
                            onClick={() => addNote(report._id)}
                            disabled={savingNoteId === report._id}
                            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:opacity-60"
                          >
                            {savingNoteId === report._id ? 'Saving...' : 'Save Note'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                  <a
                    href={`http://localhost:5000${report.fileUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-4 p-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                    title="Download / View"
                  >
                    <HiDownload className="h-5 w-5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DoctorReports;
