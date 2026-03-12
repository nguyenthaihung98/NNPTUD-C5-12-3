var express = require('express');
var router = express.Router();
let Role = require('../schemas/roles');
let User = require('../schemas/users');

// Get all roles (non-deleted)
router.get('/', async function (req, res, next) {
  try {
    let roles = await Role.find({ isDeleted: false });
    res.send(roles);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

// Get role by ID
router.get('/:id', async function (req, res, next) {
  try {
    const role = await Role.findOne({ _id: req.params.id, isDeleted: false });
    if (!role) return res.status(404).send({ message: 'ID NOT FOUND' });
    res.send(role);
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});

// Create role
router.post('/', async function (req, res) {
  try {
    const role = new Role({
      name: req.body.name,
      description: req.body.description
    });
    await role.save();
    res.status(201).send(role);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// Update role
router.put('/:id', async function (req, res) {
  try {
    const role = await Role.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    );
    if (!role) return res.status(404).send({ message: 'ID NOT FOUND' });
    res.send(role);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// Soft delete role
router.delete('/:id', async function (req, res) {
  try {
    const role = await Role.findOne({ _id: req.params.id, isDeleted: false });
    if (!role) return res.status(404).send({ message: 'ID NOT FOUND' });
    role.isDeleted = true;
    await role.save();
    res.send({ message: 'soft delete successful', role });
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});

// Get all users for a role
router.get('/:id/users', async function (req, res) {
  try {
    const role = await Role.findOne({ _id: req.params.id, isDeleted: false });
    if (!role) return res.status(404).send({ message: 'Role not found' });
    const users = await User.find({ role: req.params.id, isDeleted: false }).populate('role', 'name description');
    res.send(users);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;
