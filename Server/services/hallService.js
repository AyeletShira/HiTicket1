// services/hallService.js
import Hall from '../models/hallModel.js';

export const getAllHalls = async () => {
  try {
    return await Hall.find();
  } catch (err) {
    throw new Error('Failed to fetch halls: ' + err.message);
  }
};


export const getHallNames = async () => {
  try {
    const halls = await Hall.find().select('name').lean();
    return halls.map(h => ({
      id: h._id.toString(),
      name: h.name
    }));
  } catch (err) {
    throw new Error('Failed to fetch hall names: ' + err.message);
  }
};



export const getSizeHallById = async (id) => {
  try {
    const hall = await Hall.findById(id).select('-seats').lean();
    if (!hall) {
      throw new Error('Hall not found: ' + id);
    }
    return hall;
  } catch (err) {
    throw new Error('Failed to fetch hall: ' + err.message);
  }
};

export const createHall = async (hallData) => {
  try {
    const newHall = new Hall(hallData);
    return await newHall.save();
  } catch (err) {
    throw new Error('Failed to create hall: ' + err.message);
  }
};

export const updateHall = async (id, updatedData) => {
  try {
    const updated = await Hall.findByIdAndUpdate(id, updatedData, { new: true });
    if (!updated) throw new Error('Hall not found');
    return updated;
  } catch (err) {
    throw new Error('Failed to update hall: ' + err.message);
  }
};

export const deleteHall = async (id) => {
  try {
    const deleted = await Hall.findByIdAndDelete(id);
    if (!deleted) throw new Error('Hall not found');
    return deleted;
  } catch (err) {
    throw new Error('Failed to delete hall: ' + err.message);
  }
};
