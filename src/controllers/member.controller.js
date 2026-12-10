import Member from '../models/Member.js';
import Registration from '../models/Registration.js';

export const getMemberProfile = async (req, res) => {
  try {
    const member = await Member.findById(req.auth.memberId);
    if (!member) {
      return res.status(404).json({ message: 'Member account not found.' });
    }
    res.status(200).json({
      id: member._id,
      fullName: member.fullName,
      email: member.email,
      phone: member.phone,
      preferences: {
        membershipEmails: member.preferences?.membershipEmails ?? true,
        gymNewsEmails: member.preferences?.gymNewsEmails ?? false
      },
      createdAt: member.createdAt
    });
  } catch (error) {
    console.error('Failed to fetch member profile:', error);
    res.status(500).json({ message: 'Failed to load member profile.' });
  }
};

export const updateMemberProfile = async (req, res) => {
  const { fullName, phone, preferences } = req.body ?? {};
  const updates = {};

  if (fullName !== undefined) {
    if (typeof fullName !== 'string' || !fullName.trim() || fullName.trim().length > 100) {
      return res.status(400).json({ message: 'Enter a name between 1 and 100 characters.' });
    }
    updates.fullName = fullName.trim();
  }
  if (phone !== undefined) {
    if (typeof phone !== 'string' || !phone.trim() || phone.trim().length > 40) {
      return res.status(400).json({ message: 'Enter a valid phone number.' });
    }
    updates.phone = phone.trim();
  }
  if (preferences !== undefined) {
    if (!preferences || typeof preferences !== 'object' || Array.isArray(preferences)) {
      return res.status(400).json({ message: 'Invalid notification preferences.' });
    }
    for (const key of ['membershipEmails', 'gymNewsEmails']) {
      if (preferences[key] !== undefined && typeof preferences[key] !== 'boolean') {
        return res.status(400).json({ message: 'Invalid notification preferences.' });
      }
    }
    updates.preferences = {
      membershipEmails: preferences.membershipEmails,
      gymNewsEmails: preferences.gymNewsEmails
    };
  }
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: 'No profile changes were provided.' });
  }

  try {
    const member = await Member.findById(req.auth.memberId);
    if (!member) return res.status(404).json({ message: 'Member account not found.' });

    if (updates.fullName !== undefined) member.fullName = updates.fullName;
    if (updates.phone !== undefined) member.phone = updates.phone;
    if (updates.preferences !== undefined) {
      member.preferences = {
        membershipEmails: updates.preferences.membershipEmails ?? member.preferences?.membershipEmails ?? true,
        gymNewsEmails: updates.preferences.gymNewsEmails ?? member.preferences?.gymNewsEmails ?? false
      };
    }
    await member.save();

    res.status(200).json({
      id: member._id,
      fullName: member.fullName,
      email: member.email,
      phone: member.phone,
      preferences: {
        membershipEmails: member.preferences?.membershipEmails ?? true,
        gymNewsEmails: member.preferences?.gymNewsEmails ?? false
      },
      createdAt: member.createdAt
    });
  } catch (error) {
    console.error('Failed to update member profile:', error);
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: 'Please check the profile details and try again.' });
    }
    res.status(500).json({ message: 'Failed to update member profile.' });
  }
};

export const getMemberRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ member: req.auth.memberId })
      .sort({ createdAt: -1 })
      .select('-__v');
    res.status(200).json(registrations);
  } catch (error) {
    console.error('Failed to fetch member registrations:', error);
    res.status(500).json({ message: 'Failed to load member registrations.' });
  }
};
