// controllers/hallController.js
import * as hallService from '../services/hallService.js';

export const getAllHalls = async (req, res) => {
  try {
    const halls = await hallService.getAllHalls();
    res.status(200).json(halls);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getHallNames = async (req, res) => {
  try {
    const hallNames = await hallService.getHallNames();
     res.status(200).json(hallNames);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getSizeHallById = async (req, res) => {
  try {
    const hall = await hallService.getSizeHallById(req.params.id);
    res.status(200).json(hall);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

export const createHall = async (req, res) => {
  try {
    const newHall = await hallService.createHall(req.body);
    res.status(201).json(newHall);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

export const updateHall = async (req, res) => {
  try {
    const updatedHall = await hallService.updateHall(req.params.id, req.body);
    res.status(200).json(updatedHall);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

export const deleteHall = async (req, res) => {
  try {
    await hallService.deleteHall(req.params.id);
    res.status(200).json({ message: 'Hall deleted successfully' });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

