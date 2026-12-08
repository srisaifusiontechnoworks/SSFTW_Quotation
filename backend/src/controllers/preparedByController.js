const PreparedByPerson = require('../models/PreparedByPerson');

const getPreparedByPersons = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const list = await PreparedByPerson.find(query).sort({ name: 1 });
    res.json(list);
  } catch (error) {
    next(error);
  }
};

const createPreparedByPerson = async (req, res, next) => {
  try {
    const { name, designation, status } = req.body;
    if (!name) return res.status(400).json({ message: 'Person name is required' });
    const person = await PreparedByPerson.create({
      name,
      designation: designation || '',
      status: status || 'active',
    });
    res.status(201).json(person);
  } catch (error) {
    next(error);
  }
};

const updatePreparedByPerson = async (req, res, next) => {
  try {
    const person = await PreparedByPerson.findById(req.params.id);
    if (!person) return res.status(404).json({ message: 'Prepared By person not found' });
    ['name', 'designation', 'status'].forEach((f) => {
      if (req.body[f] !== undefined) person[f] = req.body[f];
    });
    await person.save();
    res.json(person);
  } catch (error) {
    next(error);
  }
};

module.exports = { getPreparedByPersons, createPreparedByPerson, updatePreparedByPerson };
