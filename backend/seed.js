const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const doctorsData = [
  {
    name: 'Dr. Ananya Patel',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Mehta',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Neha Sharma',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rajesh Nair',
    specialization: 'Neurology',
    consultationFee: 1200,
    isAvailable: false,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    for (const doc of doctorsData) {
      await Doctor.findOneAndUpdate(
        { name: doc.name },
        doc,
        { upsert: true, new: true, runValidators: true }
      );
    }

    const hashedPassword = await bcrypt.hash('password123', 10);

    await User.findOneAndUpdate(
      { email: 'doctor@medislot.com' },
      {
        name: 'Dr. Ananya Patel',
        email: 'doctor@medislot.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'doctor',
      },
      { upsert: true, new: true, runValidators: true }
    );

    await User.findOneAndUpdate(
      { email: 'patient@medislot.com' },
      {
        name: 'Naitri Jasani',
        email: 'patient@medislot.com',
        password: hashedPassword,
        phone: '9876501234',
        role: 'patient',
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('Seeded doctors and sample accounts (doctor@medislot.com, patient@medislot.com)');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
