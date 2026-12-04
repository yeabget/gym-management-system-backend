import Plan from '../models/Plan.js';

export const getPlans = async (req, res) => {
  try {
    const plans = await Plan.find().sort({ createdAt: 1 });
    res.status(200).json(plans);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch membership plans', error: error.message });
  }
};