import Registration from '../models/Registration.js';

export const createRegistration = async (req, res) => {
  try {
    const body = req.body ?? {};
    const {
      planName,
      duration,
      price,
      branch,
      fullName,
      phone,
      email,
      startDate,
      paymentMethod
    } = body;

    if (!planName || !duration || !price || !branch || !fullName || !phone || !startDate || !paymentMethod) {
      return res.status(400).json({ message: 'Missing required checkout fields' });
    }

    const newRegistration = await Registration.create({
      planName,
      duration,
      price,
      branch,
      fullName,
      phone,
      email,
      startDate,
      paymentMethod
    });

    res.status(201).json({
      message: 'Registration created successfully',
      registration: newRegistration
    });
  } catch (error) {
    console.error('Failed to create registration:', error);
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: 'Please check the registration details and try again.' });
    }
    res.status(500).json({ message: 'Failed to process checkout registration.' });
  }
};