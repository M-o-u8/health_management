const express = require('express');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

const router = express.Router();

// Search doctors (public)
router.get('/doctors', async (req, res) => {
  try {
    const { q, specialty, rating, sortBy = 'relevance' } = req.query;
    if (!q) return res.status(400).json({ success: false, message: 'Query required' });

    const query = {
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { specialty: { $regex: q, $options: 'i' } },
        { bio: { $regex: q, $options: 'i' } },
      ],
    };

    if (specialty) query.specialty = specialty;
    if (rating) query.rating = { $gte: parseFloat(rating) };

    let sort = {};
    if (sortBy === 'rating') sort.rating = -1;
    else if (sortBy === 'experience') sort.experience = -1;
    else if (sortBy === 'name') sort.name = 1;
    else sort = { $score: { $meta: 'textScore' } };

    const doctors = await Doctor.find(query)
      .select('name email specialty experience consultationFee rating bio availability')
      .sort(sort)
      .limit(50);

    res.json({ success: true, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Search patients (doctors only)
router.get('/patients', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ success: false, message: 'Query required' });

    const doctorId = req.user?.id;
    if (!doctorId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const appointments = await Appointment.find({ doctor: doctorId }).distinct('patient');
    const query = {
      _id: { $in: appointments },
      role: 'patient',
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
      ],
    };

    const patients = await User.find(query)
      .select('name email phone dateOfBirth gender bloodGroup')
      .limit(50);

    res.json({ success: true, data: patients });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
