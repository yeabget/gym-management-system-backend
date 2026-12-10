import mongoose from 'mongoose';
import DayPass from '../models/DayPass.js';
import Inquiry from '../models/Inquiry.js';
import Member from '../models/Member.js';
import Plan from '../models/Plan.js';
import Registration from '../models/Registration.js';
import Schedule from '../models/Schedule.js';

const isValidObjectId = (id) => mongoose.isValidObjectId(id);

const pick = (source, fields) =>
  Object.fromEntries(fields.filter((field) => source[field] !== undefined)
    .map((field) => [field, source[field]]));

const respondWithError = (res, error, message) => {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: 'Please check the submitted data.' });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: 'A record with that ID already exists.' });
  }
  console.error(`${message}:`, error);
  return res.status(500).json({ message });
};

export const getAdminOverview = async (req, res) => {
  try {
    const [
      registrations,
      pendingRegistrations,
      confirmedRegistrations,
      members,
      inquiries,
      newInquiries,
      plans,
      dayPasses
    ] = await Promise.all([
      Registration.countDocuments(),
      Registration.countDocuments({ status: 'PENDING' }),
      Registration.countDocuments({ status: 'CONFIRMED' }),
      Member.countDocuments(),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({
        $or: [{ status: 'NEW' }, { status: { $exists: false } }]
      }),
      Plan.countDocuments(),
      DayPass.countDocuments()
    ]);

    res.status(200).json({
      registrations,
      pendingRegistrations,
      confirmedRegistrations,
      members,
      inquiries,
      newInquiries,
      plans,
      dayPasses
    });
  } catch (error) {
    respondWithError(res, error, 'Failed to load dashboard overview.');
  }
};

export const getAdminRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find()
      .sort({ createdAt: -1 })
      .populate('member', 'fullName email')
      .lean();
    res.status(200).json(registrations);
  } catch (error) {
    respondWithError(res, error, 'Failed to load registrations.');
  }
};

export const updateAdminRegistration = async (req, res) => {
  const updates = {};
  const { status, memberId } = req.body ?? {};

  if (status !== undefined) {
    if (!['PENDING', 'CONFIRMED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid registration status.' });
    }
    updates.status = status;
  }

  if (status === undefined && memberId === undefined) {
    return res.status(400).json({ message: 'No valid registration changes were provided.' });
  }

  try {
    if (memberId !== undefined) {
      if (memberId !== null && !isValidObjectId(memberId)) {
        return res.status(400).json({ message: 'Invalid member account.' });
      }
      if (memberId !== null && !(await Member.exists({ _id: memberId }))) {
        return res.status(404).json({ message: 'Member account not found.' });
      }
      updates.member = memberId;
    }

    const registration = await Registration.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('member', 'fullName email');
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found.' });
    }
    res.status(200).json(registration);
  } catch (error) {
    respondWithError(res, error, 'Failed to update registration.');
  }
};

export const getAdminMembers = async (req, res) => {
  try {
    const members = await Member.find()
      .sort({ createdAt: -1 })
      .select('fullName email phone createdAt')
      .lean();
    res.status(200).json(members);
  } catch (error) {
    respondWithError(res, error, 'Failed to load member accounts.');
  }
};

export const getAdminInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 }).lean();
    res.status(200).json(inquiries);
  } catch (error) {
    respondWithError(res, error, 'Failed to load inquiries.');
  }
};

export const updateAdminInquiry = async (req, res) => {
  const { status } = req.body ?? {};
  if (!['NEW', 'CONTACTED', 'RESOLVED'].includes(status)) {
    return res.status(400).json({ message: 'Invalid inquiry status.' });
  }

  try {
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found.' });
    res.status(200).json(inquiry);
  } catch (error) {
    respondWithError(res, error, 'Failed to update inquiry.');
  }
};

export const getAdminPlans = async (req, res) => {
  try {
    const plans = await Plan.find().sort({ createdAt: 1 }).lean();
    res.status(200).json(plans);
  } catch (error) {
    respondWithError(res, error, 'Failed to load membership plans.');
  }
};

export const createAdminPlan = async (req, res) => {
  try {
    const plan = await Plan.create(pick(req.body ?? {}, [
      'id', 'name', 'isPopular', 'note', 'price', 'periods'
    ]));
    res.status(201).json(plan);
  } catch (error) {
    respondWithError(res, error, 'Failed to create membership plan.');
  }
};

export const updateAdminPlan = async (req, res) => {
  try {
    const plan = await Plan.findOneAndUpdate(
      { id: req.params.id },
      pick(req.body ?? {}, ['name', 'isPopular', 'note', 'price', 'periods']),
      { new: true, runValidators: true }
    );
    if (!plan) return res.status(404).json({ message: 'Membership plan not found.' });
    res.status(200).json(plan);
  } catch (error) {
    respondWithError(res, error, 'Failed to update membership plan.');
  }
};

export const deleteAdminPlan = async (req, res) => {
  try {
    const plan = await Plan.findOneAndDelete({ id: req.params.id });
    if (!plan) return res.status(404).json({ message: 'Membership plan not found.' });
    res.status(200).json({ message: 'Membership plan deleted.' });
  } catch (error) {
    respondWithError(res, error, 'Failed to delete membership plan.');
  }
};

export const getAdminDayPasses = async (req, res) => {
  try {
    const passes = await DayPass.find().sort({ createdAt: 1 }).lean();
    res.status(200).json(passes);
  } catch (error) {
    respondWithError(res, error, 'Failed to load day passes.');
  }
};

export const createAdminDayPass = async (req, res) => {
  try {
    const pass = await DayPass.create(pick(req.body ?? {}, ['id', 'name', 'price', 'note']));
    res.status(201).json(pass);
  } catch (error) {
    respondWithError(res, error, 'Failed to create day pass.');
  }
};

export const updateAdminDayPass = async (req, res) => {
  try {
    const pass = await DayPass.findOneAndUpdate(
      { id: req.params.id },
      pick(req.body ?? {}, ['name', 'price', 'note']),
      { new: true, runValidators: true }
    );
    if (!pass) return res.status(404).json({ message: 'Day pass not found.' });
    res.status(200).json(pass);
  } catch (error) {
    respondWithError(res, error, 'Failed to update day pass.');
  }
};

export const deleteAdminDayPass = async (req, res) => {
  try {
    const pass = await DayPass.findOneAndDelete({ id: req.params.id });
    if (!pass) return res.status(404).json({ message: 'Day pass not found.' });
    res.status(200).json({ message: 'Day pass deleted.' });
  } catch (error) {
    respondWithError(res, error, 'Failed to delete day pass.');
  }
};

export const getAdminSchedules = async (req, res) => {
  try {
    const schedules = await Schedule.find().sort({ branchKey: 1 }).lean();
    res.status(200).json(schedules);
  } catch (error) {
    respondWithError(res, error, 'Failed to load schedules.');
  }
};

export const updateAdminSchedule = async (req, res) => {
  const branchKey = req.params.branch;
  if (!['bole', 'bisrate', 'summit'].includes(branchKey)) {
    return res.status(400).json({ message: 'Invalid branch.' });
  }

  try {
    const schedule = await Schedule.findOneAndUpdate(
      { branchKey },
      pick(req.body ?? {}, ['hours', 'offPeak', 'slots']),
      { new: true, runValidators: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.status(200).json(schedule);
  } catch (error) {
    respondWithError(res, error, 'Failed to save schedule.');
  }
};

