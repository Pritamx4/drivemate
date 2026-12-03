import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Car from '../models/Car.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

export const INITIAL_CARS = [
  {
    name: 'Hyundai i20',
    category: 'Hatchback',
    pricePerDay: 1500,
    seats: 5,
    fuelType: 'Petrol',
    fuel: 'Petrol',
    transmission: 'Manual',
    image: '/cars/i20.png',
    isAvailable: true,
    tagline: 'The premium hatchback',
    description: 'Smooth, stylish, and perfect for city driving and weekend getaways with premium comfort.',
    minAge: 21,
    mileageLimit: 'Unlimited KMs',
  },
  {
    name: 'Mahindra Thar',
    category: 'SUV',
    pricePerDay: 2500,
    seats: 4,
    fuelType: 'Diesel',
    fuel: 'Diesel',
    transmission: 'Manual',
    image: '/cars/thar.png',
    isAvailable: true,
    tagline: 'Built for adventure',
    description: 'Iconic 4x4 off-road SUV ready for mountain terrains, highway cruising, and rugged adventures.',
    minAge: 21,
    mileageLimit: 'Unlimited KMs',
  },
  {
    name: 'Hyundai Venue',
    category: 'SUV',
    pricePerDay: 2000,
    seats: 5,
    fuelType: 'Petrol',
    fuel: 'Petrol',
    transmission: 'Auto',
    image: '/cars/venue.png',
    isAvailable: true,
    tagline: 'The connected compact SUV',
    description: 'Feature-packed compact SUV with high ground clearance, modern infotainment, and agile driving dynamics.',
    minAge: 21,
    mileageLimit: 'Unlimited KMs',
  },
  {
    name: 'Mahindra Scorpio N',
    category: 'SUV',
    pricePerDay: 2800,
    seats: 7,
    fuelType: 'Diesel',
    fuel: 'Diesel',
    transmission: 'Auto',
    image: '/cars/scorpio_n.png',
    isAvailable: true,
    tagline: 'The #BigDaddyOfSUVs',
    description: 'Bold styling, 7-seater luxury, commanding driving position, and exceptional diesel performance.',
    minAge: 21,
    mileageLimit: 'Unlimited KMs',
  },
  {
    name: 'Mahindra Bolero',
    category: 'SUV',
    pricePerDay: 2300,
    seats: 7,
    fuelType: 'Diesel',
    fuel: 'Diesel',
    transmission: 'Manual',
    image: '/cars/bolero.png',
    isAvailable: true,
    tagline: 'The rugged workhorse',
    description: 'Perfect for rural roads, long outstation trips, and group outings with unmatched durability.',
    minAge: 21,
    mileageLimit: 'Unlimited KMs',
  },
  {
    name: 'Maruti Swift',
    category: 'Hatchback',
    pricePerDay: 1300,
    seats: 5,
    fuelType: 'Petrol',
    fuel: 'Petrol',
    transmission: 'Manual',
    image: '/cars/swift.png',
    isAvailable: true,
    tagline: 'The urban legend',
    description: 'Highly fuel efficient, compact, and remarkably agile for city traffic.',
    minAge: 21,
    mileageLimit: 'Unlimited KMs',
  },
  {
    name: 'Mercedes Benz C-Class',
    category: 'Sedan',
    pricePerDay: 8500,
    seats: 5,
    fuelType: 'Petrol',
    fuel: 'Petrol',
    transmission: 'Auto',
    image: '/cars/mercedes.png',
    isAvailable: true,
    tagline: 'Luxury defined',
    description: 'Experience the pinnacle of comfort, prestige, and executive luxury.',
    minAge: 25,
    mileageLimit: '300 KMs/day',
  },
  {
    name: 'Audi Q7',
    category: 'SUV',
    pricePerDay: 9000,
    seats: 7,
    fuelType: 'Diesel',
    fuel: 'Diesel',
    transmission: 'Auto',
    image: '/cars/audi_q7.png',
    isAvailable: true,
    tagline: 'Uncompromised luxury',
    description: 'The ultimate 7-seater luxury SUV for VIP travel and family celebrations.',
    minAge: 25,
    mileageLimit: '300 KMs/day',
  },
  {
    name: 'Porsche 911',
    category: 'Sports',
    pricePerDay: 15000,
    seats: 2,
    fuelType: 'Petrol',
    fuel: 'Petrol',
    transmission: 'Auto',
    image: '/cars/porsche_911.png',
    isAvailable: true,
    tagline: 'Pure performance',
    description: 'Unmatched speed, precision steering, and exhilarating handling on every curve.',
    minAge: 25,
    mileageLimit: '200 KMs/day',
  },
  {
    name: 'Tesla Model 3',
    category: 'Sedan',
    pricePerDay: 4500,
    seats: 5,
    fuelType: 'Electric',
    fuel: 'Electric',
    transmission: 'Auto',
    image: '/cars/tesla.png',
    isAvailable: true,
    tagline: 'The future of driving',
    description: 'Zero emissions, instant torque acceleration, and cutting-edge tech.',
    minAge: 23,
    mileageLimit: 'Unlimited KMs',
  },
];

const seedData = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in environment variables.');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB Atlas...');
    await Car.deleteMany({});
    console.log('Cleared existing cars.');
    const createdCars = await Car.insertMany(INITIAL_CARS);
    console.log(`Data Seeded Successfully! Added ${createdCars.length} cars.`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
