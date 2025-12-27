const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// Helper: check if doctor is available at a specific datetime
const isDoctorAvailable = async (doctorId, dateTime) => {
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) return false;

  const dayOfWeek = dateTime.toLocaleLowerCase('en-US', { weekday: 'long' });
  const workingHours = doctor.availability?.workingHours?.find(wh => wh.day === dayOfWeek);
  if (!workingHours) return false;

  const time = dateTime.toTimeString().slice(0, 5);
  if (time < workingHours.start || time > workingHours.end) return false;

  const unavailableBlocks = doctor.availability?.unavailableBlocks || [];
  for (const block of unavailableBlocks) {
    if (dateTime >= block.start && dateTime < block.end) return false;
  }

  const existingAppointment = await Appointment.findOne({
    doctor: doctorId,
    date: dateTime.toISOString().split('T')[0],
    time: time,
    status: { $in: ['scheduled', 'confirmed'] }
  });
  if (existingAppointment) return false;

  return true;
};

// Get available doctors for a specific date/time
exports.getAvailableDoctors = async (req, res) => {
  try {
    const { date, time } = req.query;
    if (!date || !time) return res.status(400).json({ success: false, message: 'Date and time required' });

    const dateTime = new Date(`${date}T${time}`);
    if (isNaN(dateTime)) return res.status(400).json({ success: false, message: 'Invalid date/time' });

    const doctors = await Doctor.find({ isVerified: true })
      .select('name specialization experience consultationFee rating availability')
      .lean();

    const availableDoctors = [];
    for (const doctor of doctors) {
      if (await isDoctorAvailable(doctor._id, dateTime)) {
        availableDoctors.push(doctor);
      }
    }

    res.json({ success: true, data: availableDoctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update doctor availability
exports.updateAvailability = async (req, res) => {
  try {
    const doctorId = req.user.id;
    const { workingHours, unavailableBlocks, slotDurationMinutes } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    if (workingHours) doctor.availability.workingHours = workingHours;
    if (unavailableBlocks) doctor.availability.unavailableBlocks = unavailableBlocks;
    if (slotDurationMinutes) doctor.availability.slotDurationMinutes = slotDurationMinutes;

    await doctor.save();
    res.json({ success: true, data: doctor.availability });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get doctor availability
exports.getAvailability = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const doctor = await Doctor.findById(doctorId).select('availability');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    res.json({ success: true, data: doctor.availability });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
