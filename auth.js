const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

router.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json(err);
  }
});

router.post("/signup", async (req, res) => {
  const hashedPassword = await bcrypt.hash(req.body.password, 10);
  const user = new User({
    username: req.body.username,
    email: req.body.email,
    password: hashedPassword
  });
  await user.save();
  res.json("User Registered");
});

router.post("/login", async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.json("User not found");

  const isMatch = await bcrypt.compare(req.body.password, user.password);
  if (!isMatch) return res.json("Wrong password");

  const token = jwt.sign({ id: user._id }, "secret");
  res.json(token);
});

module.exports = router;

// FOLLOW A USER
router.put("/follow/:id", async (req, res) => {
  try {
    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.body.userId);

    if (!userToFollow.followers.includes(req.body.userId)) {
      userToFollow.followers.push(req.body.userId);
      currentUser.following.push(req.params.id);

      await userToFollow.save();
      await currentUser.save();

      res.json("User followed");
    } else {
      res.status(400).json("Already following");
    }
  } catch (err) {
    res.status(500).json(err);
  }
});

// UNFOLLOW A USER
router.put("/unfollow/:id", async (req, res) => {
  try {
    const userToUnfollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.body.userId);

    userToUnfollow.followers = userToUnfollow.followers.filter(
      (id) => id.toString() !== req.body.userId
    );

    currentUser.following = currentUser.following.filter(
      (id) => id.toString() !== req.params.id
    );

    await userToUnfollow.save();
    await currentUser.save();

    res.json("User unfollowed");
  } catch (err) {
    res.status(500).json(err);
  }
});
