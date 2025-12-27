import React from 'react';
import { Routes, Route } from 'react-router-dom';
import PatientList from './components/PatientList';
import PatientForm from './components/PatientForm';
import PatientDetail from './components/PatientDetail';

const Patients = () => {
  return (
    <Routes>
      <Route path="/" element={<PatientList />} />
      <Route path="new" element={<PatientForm />} />
      <Route path=":id" element={<PatientDetail />} />
      <Route path="edit/:id" element={<PatientForm />} />
    </Routes>
  );
};

export default Patients;
