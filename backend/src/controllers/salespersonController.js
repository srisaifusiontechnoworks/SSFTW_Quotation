const Salesperson = require('../models/Salesperson');

const getSalespersons = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const list = await Salesperson.find(query).sort({ name: 1 });
    res.json(list);
  } catch (error) {
    next(error);
  }
};

const createSalesperson = async (req, res, next) => {
  try {
    const { name, contactNumber, email, status } = req.body;
    if (!name) return res.status(400).json({ message: 'Salesperson name is required' });
    const sp = await Salesperson.create({ name, contactNumber, email, status: status || 'active' });
    res.status(201).json(sp);
  } catch (error) {
    next(error);
  }
};

const updateSalesperson = async (req, res, next) => {
  try {
    const sp = await Salesperson.findById(req.params.id);
    if (!sp) return res.status(404).json({ message: 'Salesperson not found' });
    ['name', 'contactNumber', 'email', 'status'].forEach((f) => {
      if (req.body[f] !== undefined) sp[f] = req.body[f];
    });
    await sp.save();
    res.json(sp);
  } catch (error) {
    next(error);
  }
};

module.exports = { getSalespersons, createSalesperson, updateSalesperson };
