import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Plan from './src/models/Plan.js';
import DayPass from './src/models/DayPass.js';

dotenv.config();

const initialPlans = [
  {
    id: 'individual-full-access',
    name: 'Individual (Full Access)',
    note: 'Standard gym & facility access',
    periods: [
      { duration: '3 Months', price: '19,999' },
      { duration: '6 Months', price: '35,999' },
      { duration: '12 Months', price: '67,999' }
    ]
  },
  {
    id: 'individual-off-peak',
    name: 'Individual (Off-Peak)',
    note: 'Access restricted to 11:00 AM–3:00 PM',
    periods: [
      { duration: '3 Months', price: '14,999' },
      { duration: '6 Months', price: '26,999' },
      { duration: '12 Months', price: '49,999' }
    ]
  },
  {
    id: 'crossfit-class',
    name: 'CrossFit Class',
    note: 'Includes scheduled CrossFit group sessions',
    periods: [
      { duration: '3 Months', price: '29,999' },
      { duration: '6 Months', price: '54,999' },
      { duration: '12 Months', price: '99,999' }
    ]
  },
  {
    id: 'crossfit-class-pro',
    name: 'CrossFit Class Pro',
    note: 'Expanded CrossFit & performance access',
    periods: [
      { duration: '3 Months', price: '34,999' },
      { duration: '6 Months', price: '65,999' },
      { duration: '12 Months', price: '119,999' }
    ]
  },
  {
    id: 'personal-training-boxing',
    name: 'Personal Training / Boxing / Kickboxing',
    note: 'Base membership plus dedicated coach rate',
    periods: [
      { duration: '3 Months', price: '19,999 + Trainer Fee' },
      { duration: '6 Months', price: '35,999 + Trainer Fee' },
      { duration: '12 Months', price: '67,999 + Trainer Fee' }
    ]
  }
];

const initialDayPasses = [
  {
    id: 'gym-day-pass',
    name: 'Standard Gym Day Pass',
    price: '999',
    note: 'With a trainer: 1,499 ETB'
  },
  { id: 'group-class-day-pass', name: 'Group Class Day Pass', price: '1,499' },
  { id: 'boxing-day-pass', name: 'Boxing / Kickboxing Day Pass', price: '1,799' },
  { id: 'kids-gymnastics-day-pass', name: 'Kids Gymnastics Day Pass', price: '699' },
  { id: 'nutrition-consultation', name: 'Nutritional Consultation', price: '699' }
];

const syncById = async (Model, records) => {
  await Model.bulkWrite(
    records.map((record) => ({
      replaceOne: {
        filter: { id: record.id },
        replacement: record,
        upsert: true
      }
    }))
  );
  await Model.deleteMany({ id: { $nin: records.map((record) => record.id) } });
};

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas for seeding...');

    await syncById(Plan, initialPlans);
    await syncById(DayPass, initialDayPasses);

    console.log('Pricing plans and day passes seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seedDB();