import Car from '../models/Car.js';
import Booking from '../models/Booking.js';

// @desc    Get all cars
// @route   GET /api/cars
export const getCars = async (req, res) => {
  try {
    const [cars, bookingCounts] = await Promise.all([
      Car.find({}).lean(),
      Booking.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: '$carId', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(
      bookingCounts.map(entry => [String(entry._id), entry.count])
    );

    const carsWithCounts = cars.map(car => ({
      ...car,
      bookingCount: countMap.get(String(car._id)) || 0,
    }));

    res.json(carsWithCounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a car
// @route   POST /api/cars
export const createCar = async (req, res) => {
  try {
    const car = new Car(req.body);
    const createdCar = await car.save();
    res.status(201).json(createdCar);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a car
// @route   PUT /api/cars/:id
export const updateCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (car) {
      const updates = { ...req.body };

      if (Object.prototype.hasOwnProperty.call(updates, 'available') && !Object.prototype.hasOwnProperty.call(updates, 'isAvailable')) {
        updates.isAvailable = updates.available;
      }

      if (Object.prototype.hasOwnProperty.call(updates, 'isAvailable') && typeof updates.isAvailable === 'string') {
        updates.isAvailable = updates.isAvailable === 'true';
      }

      delete updates.available;

      Object.assign(car, updates);
      const updatedCar = await car.save();
      res.json(updatedCar);
    } else {
      res.status(404).json({ message: 'Car not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a car
// @route   DELETE /api/cars/:id
export const deleteCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);
    if (car) {
      await car.deleteOne();
      res.json({ message: 'Car removed' });
    } else {
      res.status(404).json({ message: 'Car not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
