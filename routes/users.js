var express = require('express');
var router = express.Router();
let User = require('../schemas/users');

// Get all users (non-deleted)
router.get('/', async function (req, res, next) {
  try {
    const users = await User.find({ isDeleted: false }).populate('role', 'name description');
    res.send(users);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

// Get user by ID
router.get('/:id', async function (req, res, next) {
  try {
    const user = await User.findOne({ _id: req.params.id, isDeleted: false }).populate('role', 'name description');
    if (!user) return res.status(404).send({ message: 'ID NOT FOUND' });
    res.send(user);
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});

// Create user
router.post('/', async function (req, res) {
  try {
    let existingEmail = await User.findOne({ email: req.body.email });
    let existingUsername = await User.findOne({ username: req.body.username });
    if (existingEmail || existingUsername) {
      return res.status(400).send({ message: 'username or email already exists' });
    }
    const user = new User({
      username: req.body.username,
      password: req.body.password,
      email: req.body.email,
      fullName: req.body.fullName,
      avatarUrl: req.body.avatarUrl,
      status: req.body.status,
      role: req.body.role,
      loginCount: req.body.loginCount
    });
    await user.save();
    res.status(201).send(user);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// Update user
router.put('/:id', async function (req, res) {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).send({ message: 'ID NOT FOUND' });
    res.send(user);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// Soft delete user
router.delete('/:id', async function (req, res) {
  try {
    const user = await User.findOne({ _id: req.params.id, isDeleted: false });
    if (!user) return res.status(404).send({ message: 'ID NOT FOUND' });
    user.isDeleted = true;
    await user.save();
    res.send({ message: 'soft delete successful', user });
  } catch (err) {
    res.status(404).send({ message: err.message });
  }
});

// Enable user by email + username
router.post('/enable', async function (req, res) {
  try {
    const { email, username } = req.body;
    if (!email || !username) return res.status(400).send({ message: 'email and username required' });
    const user = await User.findOne({ email, username, isDeleted: false });
    if (!user) return res.status(404).send({ message: 'user not found' });
    user.status = true;
    await user.save();
    res.send({ message: 'status enabled', user });
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// Disable user by email + username
router.post('/disable', async function (req, res) {
  try {
    const { email, username } = req.body;
    if (!email || !username) return res.status(400).send({ message: 'email and username required' });
    const user = await User.findOne({ email, username, isDeleted: false });
    if (!user) return res.status(404).send({ message: 'user not found' });
    user.status = false;
    await user.save();
    res.send({ message: 'status disabled', user });
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;

