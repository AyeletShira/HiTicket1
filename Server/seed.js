import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

import UserProfile from './models/userProfileModel.js';
import UserAuth    from './models/userAuthModel.js';
import Hall        from './models/hallModel.js';
import Event       from './models/eventModel.js';
import Ticket      from './models/ticketModel.js';

dotenv.config();

/* -----------------------------------------------------------
   Utility helpers
----------------------------------------------------------- */
function generateSeats(numRows, seatsPerRow) {
  const seats = [];
  for (let row = 1; row <= numRows; row++) {
    for (let number = 1; number <= seatsPerRow; number++) {
      seats.push({ row, number });
    }
  }
  return seats;
}

const dims = (numRows, seatsPerRow) => ({
  numRows,
  seatsPerRow,
  seats: generateSeats(numRows, seatsPerRow)
});

function generateEventSeats(numRows, seatsPerRow, basePrice = 100) {
  const seats = [];
  for (let row = 1; row <= numRows; row++) {
    for (let number = 1; number <= seatsPerRow; number++) {
      const price = basePrice + (numRows - row) * 5;
      seats.push({ row, number, price, isAvailable: true });
    }
  }
  return seats;
}

/* -----------------------------------------------------------
   Seed script
----------------------------------------------------------- */
async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Clean collections
    await Promise.all([
      UserProfile.deleteMany(),
      UserAuth.deleteMany(),
      Hall.deleteMany(),
      Event.deleteMany(),
      Ticket.deleteMany()
    ]);

    /* Users and auth */
    const passwordHash = await bcrypt.hash('123456', 10);

    const profiles = await UserProfile.insertMany([
      {
        fullName: 'David Cohen',
        email: 'david@example.com',
        role: 'admin',
        notifications: [
          { message: 'ברוך הבא למערכת', read: false },
          { message: 'בדוק אירועים חדשים', read: false }
        ]
      },
      { fullName: 'Leah Levi',  email: 'leah@example.com',  role: 'eventManager' },
      { fullName: 'Moshe Katz', email: 'moshe@example.com', role: 'client' }
    ]);

    await Promise.all(
      profiles.map(profile => new UserAuth({ userId: profile._id, passwordHash }).save())
    );

    await Promise.all(
      profiles.map(async profile => {
        const auth = await UserAuth.findOne({ userId: profile._id });
        profile.auth = auth._id;
        await profile.save();
      })
    );

    /* Halls */
    const halls = await Hall.insertMany([
      { name: 'הבימה',             location: 'תל‑אביב',  ...dims(12, 15) },
      { name: 'תיאטרון ירושלים',   location: 'ירושלים',  ...dims(10, 14) },
      { name: 'היכל התרבות TLV',    location: 'תל‑אביב',  ...dims(16, 18) },
      { name: 'היכל התרבות רעננה', location: 'רעננה',    ...dims( 8, 16) },
      { name: 'בנייני האומה',      location: 'ירושלים',  ...dims(15, 20) },
      { name: 'אודיטוריום חיפה',   location: 'חיפה',     ...dims(11, 17) }
    ]);

 /* Existing events */
const eventData = [
  {
    title: 'קונצרט פסנתר – מוצרט ושופן',
    hall: 'הבימה',
    date: '2025-07-01T20:00:00',
    performer: 'Yonatan M.',
    description: 'ערב קלאסי חגיגי',
    isApproved: true,
    isPaymentDone: true
  },
  {
    title: 'סטנד‑אפ בערב קיץ',
    hall: 'היכל התרבות TLV',
    date: '2025-07-05T21:00:00',
    performer: 'Noa Segal',
    description: 'שעה וחצי של צחוק נטו',
    isApproved: true,
    isPaymentDone: true
  },
  {
    title: 'פסטיבל ג׳אז חיפה',
    hall: 'אודיטוריום חיפה',
    date: '2025-07-10T19:30:00',
    performer: 'Haifa Jazz Collective',
    description: 'מיטב האמנים בז׳אנר',
    isApproved: true,
    isPaymentDone: true
  },
  {
    title: 'מחזמר לכל המשפחה',
    hall: 'בנייני האומה',
    date: '2025-07-15T17:00:00',
    performer: 'Theater Kids',
    description: 'הרפתקה מוזיקלית צבעונית',
    isApproved: true,
    isPaymentDone: true
  },
  {
    title: 'כנס החדשנות השנתי',
    hall: 'תיאטרון ירושלים',
    date: '2025-08-01T09:00:00',
    performer: 'Speakers Line‑Up',
    description: 'יום של הרצאות וסדנאות',
    isApproved: true,
    isPaymentDone: true
  },
  {
    title: 'סדנת צילום מתקדמת',
    hall: 'היכל התרבות רעננה',
    date: '2025-08-08T10:00:00',
    performer: 'Dana P.',
    description: 'מהתאוריה עד הפרקטיקה',
    isApproved: true,
    isPaymentDone: true
  },
  {
    title: 'מופע תזמורת כלי נשיפה',
    hall: 'אודיטוריום חיפה',
    date: '2025-08-20T20:30:00',
    performer: 'Orchestra Brass',
    description: 'צלילה לעולם הנשיפה',
    isApproved: true,
    isPaymentDone: true
  },
  {
    title: 'ערב להקות נוער',
    hall: 'היכל התרבות TLV',
    date: '2025-08-25T18:30:00',
    performer: 'Young Bands',
    description: 'במות לפנים חדשות במוזיקה',
    isApproved: true,
    isPaymentDone: true
  }
];

/* New events with requested performers and titles */
const performerList = [
  'שמוליק סוכות',
  'נפתלי קמפה',
  'יעקב שוואקי',
  'אברהם פריד',
  'ישי ריבו'
];

const titlesList = [
  'ערב חיזוק',
  'קונצרט מרגש',
  'בוקר התעוררות לנשים',
  'מופע סטנדאפ'
];

for (let i = 0; i < 10; i++) {
  eventData.push({
    title: titlesList[i % titlesList.length],
    hall: halls[i % halls.length].name,
    date: new Date(2025, 8, 1 + i, 20, 0, 0).toISOString(),
    performer: performerList[i % performerList.length],
    description: 'תיאור מופע טכני',
    isApproved: true,
    isPaymentDone: true
  });
}

/* Insert all events */
const events = await Event.insertMany(
  eventData.map(evt => {
    const hall = halls.find(h => h.name === evt.hall);
    return {
      title: evt.title,
      hall: hall._id,
      date: new Date(evt.date),
      performer: evt.performer,
      description: evt.description,
      creator: profiles[1]._id,
      imageUrl: 'https://placehold.co/600x400',
      seats: generateEventSeats(hall.numRows, hall.seatsPerRow),
      isApproved: evt.isApproved,
      isPaymentDone: evt.isPaymentDone
    };
  })
);



    /* Example ticket */
    await Ticket.create({
      event: events[0]._id,
      user:  profiles[2]._id,
      seat:  { row: 3, number: 8 },
      price: 120
    });

    console.log('✅ Database seeded successfully!');
    process.exit(0);

  } catch (err) {
    console.error('❌ Error while seeding:', err);
    process.exit(1);
  }
}

seedDatabase();
