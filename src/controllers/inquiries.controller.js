import Inquiry from '../models/Inquiry.js';

export const createInquiry = async (req, res) => {
  try {
    const body = req.body ?? {};
    const {
      name,
      email,
      phone = '',
      message,
      branch = 'general'
    } = body;

    if (![name, email, message].every((value) => typeof value === 'string' && value.trim())) {
      return res.status(400).json({ message: 'Name, email, and message are required.' });
    }

    const inquiry = await Inquiry.create({ name, email, phone, message, branch });

    res.status(201).json({ message: 'Inquiry submitted successfully', inquiry });
  } catch (error) {
    console.error('Failed to create inquiry:', error);
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: 'Please check the inquiry details and try again.' });
    }
    res.status(500).json({ message: 'Failed to send inquiry.' });
  }
};