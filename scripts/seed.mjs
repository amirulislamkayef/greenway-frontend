// Development seed: creates demo Admin/Operator/Customer accounts via Better
// Auth (secure hashing), promotes roles server-side, and inserts sample
// categories, areas and a recycling center. Run: npm run seed  (from client/)
// Never run this in production with real credentials.
import { MongoClient, ObjectId } from 'mongodb';
import { auth, db } from '../src/lib/auth.js';

const DEMO = [
  { name: 'GreenWay Admin', email: 'admin@greenway.example', password: 'Admin123!', role: 'admin', phone: '+8801000000001' },
  { name: 'GreenWay Operator', email: 'operator@greenway.example', password: 'Operator123!', role: 'operator', phone: '+8801000000002' },
  { name: 'Demo Customer', email: 'customer@greenway.example', password: 'Customer123!', role: 'customer', phone: '+8801000000003' },
];

const CATEGORIES = [
  { name: 'Plastic', description: 'Bottles, containers, packaging and plastic items.', pricePerKg: 2, acceptedWasteExamples: ['PET bottles', 'Plastic containers', 'Polythene bags'], image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=900&q=70' },
  { name: 'Paper & Cardboard', description: 'Newspapers, cardboard boxes and office paper.', pricePerKg: 1.5, acceptedWasteExamples: ['Cardboard boxes', 'Newspapers', 'Office paper'], image: 'https://images.unsplash.com/photo-1607166452427-7e4477079cb9?auto=format&fit=crop&w=900&q=70' },
  { name: 'Glass', description: 'Glass bottles and jars.', pricePerKg: 1, acceptedWasteExamples: ['Glass bottles', 'Jars', 'Glass containers'], image: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=900&q=70' },
  { name: 'Metal', description: 'Aluminium cans and metal scrap.', pricePerKg: 5, acceptedWasteExamples: ['Aluminium cans', 'Tin cans', 'Metal scrap'], image: 'https://images.unsplash.com/photo-1536939458816-3bfaa5b3abfe?auto=format&fit=crop&w=900&q=70' },
  { name: 'Organic Waste', description: 'Food scraps and garden waste for composting.', pricePerKg: 0.5, acceptedWasteExamples: ['Food scraps', 'Leaves', 'Garden waste'], image: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=900&q=70' },
  { name: 'E-Waste', description: 'Old electronics and batteries.', pricePerKg: 8, acceptedWasteExamples: ['Old phones', 'Batteries', 'Cables'], image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=70' },
];

async function ensureUser(u) {
  const existing = await db.collection('user').findOne({ email: u.email });
  if (existing) {
    await db.collection('user').updateOne({ _id: existing._id }, { $set: { role: u.role, phone: u.phone, isActive: true } });
    console.log(`exists  ${u.email} (${u.role})`);
    return existing;
  }
  const res = await auth.api.signUpEmail({ body: { name: u.name, email: u.email, password: u.password } });
  const id = res?.user?.id;
  let filter = { _id: String(id) };
  try { filter = { _id: new ObjectId(String(id)) }; } catch {}
  await db.collection('user').updateOne(filter, { $set: { role: u.role, phone: u.phone, isActive: true } });
  console.log(`created ${u.email} (${u.role}) password: ${u.password}`);
  return db.collection('user').findOne(filter);
}

const now = new Date();
for (const u of DEMO) await ensureUser(u);

const cats = db.collection('wastecategories');
for (const c of CATEGORIES) {
  await cats.updateOne({ name: c.name }, { $set: { ...c, isActive: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
}
console.log(`seeded ${CATEGORIES.length} waste categories`);

const areas = db.collection('serviceareas');
for (const a of [
  { areaName: 'Dhanmondi', city: 'Dhaka', description: 'Central Dhaka residential area.' },
  { areaName: 'Uttara', city: 'Dhaka', description: 'North Dhaka residential area.' },
  { areaName: 'Mirpur', city: 'Dhaka', description: 'West Dhaka service zone.' },
]) {
  await areas.updateOne({ areaName: a.areaName }, { $set: { ...a, isActive: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
}
console.log('seeded 3 service areas');

const centers = db.collection('recyclecenters');
await centers.updateOne({ centerName: 'GreenWay Central Recycling Facility' }, { $set: { centerName: 'GreenWay Central Recycling Facility', location: 'Industrial Zone, Dhaka', description: 'Main sorting and processing facility.', isActive: true, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
console.log('seeded recycling center');
console.log('Done. Demo logins: admin@greenway.example / operator@greenway.example / customer@greenway.example (passwords printed above).');
process.exit(0);
