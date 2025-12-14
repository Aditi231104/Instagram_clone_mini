const express = require("express");
const Post = require("../models/Post");
const User = require("../models/User");

const router = express.Router();

// CREATE POST
router.post("/create", async (req, res) => {
  try {
    const post = new Post({
      image: req.body.image,
      caption: req.body.caption
    });
    await post.save();
    res.json(post);
  } catch (err) {
    res.status(500).json(err);
  }
});

// GET ALL POSTS
router.get("/all", async (req, res) => {
  const posts = await Post.find();
  res.json(posts);
});

module.exports = router;

// GET ALL POSTS (FEED)
router.get("/all", async (req, res) => {
  try {
    const posts = await Post.find();
    res.json(posts);
  } catch (err) {
    res.status(500).json(err);
  }
});

// LIKE A POST
router.put("/like/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    // req.body.userId = logged-in user id
    post.likes.push(req.body.userId);

    await post.save();
    res.json("Post Liked");
  } catch (err) {
    res.status(500).json(err);
  }
});

// COMMENT ON POST
router.post("/comment/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    post.comments.push({
      user: req.body.userId,
      text: req.body.text
    });

    await post.save();
    res.json("Comment Added");
  } catch (err) {
    res.status(500).json(err);
  }
});

// UNLIKE A POST
router.put("/unlike/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    post.likes = post.likes.filter(
      (id) => id.toString() !== req.body.userId
    );

    await post.save();
    res.json("Post Unliked");
  } catch (err) {
    res.status(500).json(err);
  }
});

// FOLLOWING FEED (POSTS OF FOLLOWED USERS)
router.get("/feed/:userId", async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);

    if (!user) {
      return res.status(404).json("User not found");
    }

    const posts = await Post.find({
      user: { $in: user.following }
    }).populate("user", "username");

    res.json(posts);
  } catch (err) {
    console.error("FEED ERROR:", err);
    res.status(500).json("Server error");
  }
});

