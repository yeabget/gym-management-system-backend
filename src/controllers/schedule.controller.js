import Schedule from '../models/Schedule.js';

export const getScheduleByBranch = async (req, res) => {
  try {
    const { branch } = req.params;
    const schedule = await Schedule.findOne({ branchKey: branch.toLowerCase() });
    
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found for this branch' });
    }
    res.status(200).json(schedule);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch branch schedule', error: error.message });
  }
};