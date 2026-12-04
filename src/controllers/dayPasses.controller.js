import DayPass from '../models/DayPass.js';

export const getDayPasses = async (req, res) => {
  try {
    const passes = await DayPass.find().sort({ createdAt: 1 });
    res.status(200).json(passes);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch day passes', error: error.message });
  }
};