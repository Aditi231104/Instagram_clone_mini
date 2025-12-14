// 1️⃣ Backend URL & current user
const API_URL = "http://localhost:5000/api";
const CURRENT_USER_ID = "64ab98765f1c2b0098765432"; // Replace with your actual logged-in user ID

// 2️⃣ Wait for DOM to load before running script
document.addEventListener("DOMContentLoaded", () => {
  const feed = document.getElementById("feed");
  const suggestions = document.getElementById("suggestions");

  // 3️⃣ Fetch and render posts
  async function fetchPosts() {
    try {
      const res = await fetch(`${API_URL}/posts/all`);
      const posts = await res.json();
      renderPosts(posts);
    } catch (err) {
      console.error("Error fetching posts:", err);
    }
  }

  // 4️⃣ Fetch and render users in the sidebar
  async function fetchUsers() {
    try {
      const res = await fetch(`${API_URL}/auth/users`);
      const users = await res.json();
      renderUsers(users);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  }

  // 5️⃣ Render posts in the feed
  function renderPosts(posts) {
    feed.innerHTML = "";
    posts.forEach(post => {
      const liked = post.likes.includes(CURRENT_USER_ID);
      const likeCount = post.likes.length;

      const postEl = document.createElement("div");
      postEl.classList.add("post");

      postEl.innerHTML = `
        <div class="post-header">
          <strong>${post.user.username}</strong>
        </div>
        <img src="${post.image}" alt="Post Image">
        <div class="post-footer">
          <div>
            <button class="like-btn" data-post-id="${post._id}">❤️ ${likeCount} likes</button>
          </div>
          <p>${post.caption}</p>
        </div>
        <div class="comments" id="comments-${post._id}">
          ${post.comments.map(comment => `<p><strong>${comment.user.username}:</strong> ${comment.text}</p>`).join("")}
        </div>
        <div class="add-comment">
          <input type="text" placeholder="Add a comment" id="comment-input-${post._id}">
          <button class="comment-btn" data-post-id="${post._id}">Post</button>
        </div>
      `;

      feed.appendChild(postEl);
    });

    // Attach event listeners for like and comment buttons
    document.querySelectorAll(".like-btn").forEach(button => {
      button.addEventListener("click", () => {
        const postId = button.getAttribute("data-post-id");
        const liked = button.classList.contains("liked");
        toggleLike(postId, liked, button);
      });
    });

    document.querySelectorAll(".comment-btn").forEach(button => {
      button.addEventListener("click", () => {
        const postId = button.getAttribute("data-post-id");
        addComment(postId);
      });
    });
  }

  // 6️⃣ Render users in the sidebar
  function renderUsers(users) {
    suggestions.innerHTML = "";

    users.forEach(user => {
      if (user._id === CURRENT_USER_ID) return; // skip current user

      const isFollowing = user.followers.includes(CURRENT_USER_ID);

      const li = document.createElement("li");
      li.innerHTML = `
        ${user.username} 
        <button class="follow-btn" data-user-id="${user._id}">
          ${isFollowing ? "Unfollow" : "Follow"}
        </button>
      `;
      suggestions.appendChild(li);
    });

    // Attach event listeners for follow/unfollow buttons
    document.querySelectorAll(".follow-btn").forEach(button => {
      button.addEventListener("click", () => {
        const userId = button.getAttribute("data-user-id");
        toggleFollow(userId, button);
      });
    });
  }

  // 7️⃣ Like or unlike a post
  async function toggleLike(postId, liked, button) {
    try {
      const endpoint = liked
        ? `${API_URL}/posts/unlike/${postId}`
        : `${API_URL}/posts/like/${postId}`;

      await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: CURRENT_USER_ID }),
      });

      fetchPosts(); // refresh posts
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  }

  // 8️⃣ Add comment to a post
  async function addComment(postId) {
    const input = document.
