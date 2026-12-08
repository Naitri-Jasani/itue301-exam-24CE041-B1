const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { cache, DOCTORS_CACHE_KEY } = require('../utils/cache');

const registerDoctor = async (req, res, next) => {
  try {
    const { name, email, password, phone, specialization, consultationFee } = req.body;

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password is required and must be at least 6 characters',
      });
    }

    const parsedFee = Number(consultationFee);
    const formattedName =
      name && !String(name).trim().toLowerCase().startsWith('dr.')
        ? `Dr. ${String(name).trim()}`
        : String(name || '').trim();

    const hashedPassword = await bcrypt.hash(password, 10);

    const userDoc = new User({
      name: formattedName,
      email,
      password: hashedPassword,
      phone,
      role: 'doctor',
    });

    const doctorDoc = new Doctor({
      name: formattedName,
      specialization,
      consultationFee: parsedFee,
      isAvailable: true,
    });

    // Validate both documents before persisting either one
    await userDoc.validate();
    await doctorDoc.validate();

    await userDoc.save();
    await doctorDoc.save();

    cache.del(DOCTORS_CACHE_KEY);

    const token = jwt.sign(
      { id: userDoc._id.toString(), role: userDoc.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: userDoc._id,
        name: userDoc.name,
        email: userDoc.email,
        phone: userDoc.phone,
        role: userDoc.role,
      },
      doctor: doctorDoc,
    });
  } catch (err) {
    return next(err);
  }
};

const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);

    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedDoctors.length,
        doctors: cachedDoctors,
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(DOCTORS_CACHE_KEY, doctors);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (err) {
    return next(err);
  }
};

const toggleDoctorAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found',
      });
    }

    if (typeof req.body?.isAvailable === 'boolean') {
      doctor.isAvailable = req.body.isAvailable;
    } else {
      doctor.isAvailable = !doctor.isAvailable;
    }

    await doctor.save();
    cache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  registerDoctor,
  getDoctors,
  toggleDoctorAvailability,
};
