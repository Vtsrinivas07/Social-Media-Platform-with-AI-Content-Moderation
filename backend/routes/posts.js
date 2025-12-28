const router = require("express").Router();
const {
    createPost,
    getPosts,
    getPostById,
    addComment,
    toggleLike,
    deletePost
} = require("../controllers/postController");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");

// Public routes
router.get("/", auth, getPosts);
router.get("/:id", getPostById);

// Protected routes
router.post("/", auth, upload.single("media"), createPost);
router.post("/:id/comments", auth, addComment);
router.post("/:id/like", auth, toggleLike);

router.delete("/:id", auth, deletePost);

module.exports = router;
