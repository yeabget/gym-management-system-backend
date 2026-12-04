import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Plan from './src/models/Plan.js';
import DayPass from './src/models/DayPass.js';
import Schedule from './src/models/Schedule.js';
import Gallery from './src/models/Gallery.js';

dotenv.config();

const initialPlans = [
  {
    id: 'p1',
    name: 'Individual Membership',
    isPopular: true,
    note: 'Full gym floor access',
    price: '3,000',
    periods: [
      { duration: '3 Months', price: '3,000' },
      { duration: '6 Months', price: '5,500' },
      { duration: '12 Months', price: '10,000' }
    ]
  },
  {
    id: 'p2',
    name: 'CrossFit Group Plan',
    isPopular: false,
    note: 'Includes scheduled group sessions',
    price: '4,500',
    periods: [
      { duration: '3 Months', price: '4,500' },
      { duration: '6 Months', price: '8,000' },
      { duration: '12 Months', price: '15,000' }
    ]
  }
];

const initialDayPasses = [
  {
    id: 'dp1',
    name: 'Standard Day Pass',
    price: '500',
    note: 'Single-day open gym access'
  },
  {
    id: 'dp2',
    name: 'Day Pass + Coach Session',
    price: '900',
    note: 'Single-day access with trainer guidance'
  }
];

const initialSchedules = [
  {
    branchKey: 'bole',
    hours: '5:00 AM – 10:00 PM Daily',
    offPeak: '11:00 AM – 3:00 PM Daily',
    slots: [
      {
        id: 'b1',
        title: 'Morning Group Classes',
        category: 'Group Fitness',
        time: '9:00 AM – 10:00 AM',
        coach: 'Staff Coach',
        days: ['Mon', 'Wed', 'Fri']
      },
      {
        id: 'b2',
        title: 'Evening CrossFit Group',
        category: 'CrossFit / HIIT',
        time: '6:00 PM',
        coach: 'Coach Esubalew',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
      }
    ]
  },
  {
    branchKey: 'bisrate',
    hours: '5:30 AM – 10:00 PM Daily',
    offPeak: '11:00 AM – 3:00 PM Daily',
    slots: [
      {
        id: 'bg1',
        title: 'Midday Conditioning',
        category: 'Conditioning',
        time: '12:00 PM – 1:00 PM',
        coach: 'Staff Coach',
        days: ['Tue', 'Thu', 'Sat']
      }
    ]
  },
  {
    branchKey: 'summit',
    hours: '5:30 AM – 10:00 PM Daily',
    offPeak: '11:00 AM – 3:00 PM Daily',
    slots: [
      {
        id: 's1',
        title: 'Evening Strength & Core',
        category: 'Strength',
        time: '5:30 PM – 6:30 PM',
        coach: 'Staff Coach',
        days: ['Mon', 'Wed', 'Fri']
      }
    ]
  }
];

const initialGallery = [
  {
    id: 7,
    title: 'Strength & Conditioning Floor',
    image: '/images/g7.jpg',
    description: 'Free weights and performance racks.'
  },
  {
    id: 8,
    title: 'Group Training Zone',
    image: '/images/g8.jpg',
    description: 'Dedicated space for structured classes.'
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas for seeding...');

    await Plan.deleteMany({});
    await DayPass.deleteMany({});
    await Schedule.deleteMany({});
    await Gallery.deleteMany({});

    await Plan.insertMany(initialPlans);
    await DayPass.insertMany(initialDayPasses);
    await Schedule.insertMany(initialSchedules);
    await Gallery.insertMany(initialGallery);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seedDB();