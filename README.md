# 🚀 SocialAI - Social Media Platform with AI Content Moderation

A modern, full-stack social media platform featuring **AI-powered content moderation** using OpenAI's Moderation API. Built with the MERN stack (MongoDB, Express.js, React.js, Node.js) and integrated with Cloudinary for media management.

## ✨ Features

### Core Functionality
- **User Authentication** - Secure registration and login with JWT
- **User Profiles** - Personalized user accounts with role-based access and bio
- **Social Feed** - Real-time feed of approved posts
- **Post Creation** - Text and image posts with rich media support
- **Comments & Likes** - Interactive engagement features
- **Image Upload** - Cloudinary integration for optimized media storage
- **Real-time Chat** - Direct messaging between users
- **Follow System** - Follow/unfollow users and view followers/following
- **User Search** - Search for users by username or name
- **Suggested Users** - Discover new users to follow

### AI Moderation Pipeline
- **Automatic Content Screening** - Every post and comment is analyzed by OpenAI's Moderation API
- **Real-time Flagging** - Hate speech, spam, and sensitive content automatically detected
- **Moderation Logs** - Comprehensive logging of all moderation decisions
- **Category Analysis** - Detailed breakdown of flagged content categories

### Admin Dashboard
- **Flagged Content Review** - Review and manage AI-flagged posts
- **Moderation Statistics** - Real-time analytics on content moderation
- **Content Management** - Approve, flag, or reject content manually
- **Audit Trail** - Complete moderation history with timestamps

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication and authorization
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **OpenAI API** - Content moderation
- **Cloudinary** - Image hosting and optimization

### Frontend
- **React.js** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Modern CSS** - Responsive design with gradients and animations

## 📁 Project Structure

```
social-media-ai-moderation/
│
├── backend/
│   ├── config/          # Configuration files (DB, OpenAI, Cloudinary)
│   ├── models/          # Mongoose schemas (User, Post, Message, ModerationLog)
│   ├── controllers/     # Business logic (auth, posts, messages, profile, etc.)
│   ├── routes/          # API endpoints (auth, posts, messages, profile, search, admin)
│   ├── middleware/      # Auth and upload middleware
│   ├── utils/           # Helper functions (AI moderation)
│   ├── server.js        # Entry point
│   ├── seed.js          # Database seeding script
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/  # Reusable React components (CreatePost, PostCard, SearchBar, SuggestedUsers)
    │   ├── pages/       # Page components (Feed, Profile, Chat, Admin, Login, Register)
    │   ├── api.js       # API client configuration
    │   ├── App.js       # Main app component
    │   └── index.js     # Entry point
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- OpenAI API key
- Cloudinary account

### Installation

#### 1. Clone the repository
```bash
cd c:\Mern\social-media-ai-moderation
```

#### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
OPENAI_API_KEY=your_openai_api_key
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
PORT=5000
MODERATION_FLAG_THRESHOLD=0.7
```

Start the backend server:
```bash
npm start
```

#### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend` directory (optional):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend development server:
```bash
npm start
```

The application will open at `http://localhost:3000`

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)

### Posts
- `GET /api/posts` - Get all approved posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create new post (protected, with image upload)
- `POST /api/posts/:id/comments` - Add comment (protected)
- `POST /api/posts/:id/like` - Toggle like (protected)
- `DELETE /api/posts/:id` - Delete post (protected)

### Profile
- `GET /api/profile/:username` - Get user profile by username
- `PUT /api/profile` - Update user profile (protected)
- `POST /api/profile/follow/:userId` - Follow/unfollow user (protected)
- `GET /api/profile/:userId/followers` - Get user followers
- `GET /api/profile/:userId/following` - Get users being followed

### Messages
- `GET /api/messages/conversations` - Get all conversations (protected)
- `GET /api/messages/:userId` - Get messages with specific user (protected)
- `POST /api/messages/:userId` - Send message to user (protected)
- `PATCH /api/messages/:messageId/read` - Mark message as read (protected)

### Search
- `GET /api/search/users?q=query` - Search for users by username or name

### Admin
- `GET /api/admin/logs` - Get moderation logs (admin only)
- `GET /api/admin/flagged` - Get flagged content (admin only)
- `GET /api/admin/stats` - Get moderation statistics (admin only)
- `PATCH /api/admin/content/:id/status` - Update content status (admin only)

## 🤖 AI Moderation Pipeline

### How It Works

1. **Content Submission** - User submits a post or comment
2. **AI Analysis** - Content is sent to OpenAI Moderation API
3. **Decision Making** - API returns flagged status and category scores
4. **Automatic Action** - Content is approved or flagged based on results
5. **Logging** - Decision is logged with full details
6. **Admin Review** - Flagged content appears in admin dashboard

### Moderation Categories

The OpenAI Moderation API checks for:
- Hate speech
- Harassment
- Self-harm
- Sexual content
- Violence
- Graphic content

### Moderation Statuses

- **Approved** - Content passed AI moderation
- **Flagged** - Content detected as potentially harmful
- **Rejected** - Content manually rejected by admin

## 👤 User Roles

### Regular User
- Create posts and comments
- Like and interact with content
- View approved content only

### Admin
- All user permissions
- Access admin dashboard
- Review flagged content
- Manually approve/reject content
- View moderation logs and statistics

### Creating an Admin User

To create an admin user, you can:
1. Register a normal user
2. Manually update the user's role in MongoDB:
```javascript
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)
```

## 🎨 UI Features

- **Modern Design** - Gradient backgrounds and smooth animations
- **Responsive Layout** - Works on desktop, tablet, and mobile
- **Real-time Updates** - Instant feedback on user actions
- **Image Previews** - Preview images before posting
- **Interactive Cards** - Engaging post and comment UI
- **Admin Dashboard** - Professional statistics and management interface

## 🔒 Security Features

- **Password Hashing** - bcryptjs with salt rounds
- **JWT Authentication** - Secure token-based auth
- **Protected Routes** - Frontend and backend route protection
- **Role-based Access** - Admin-only endpoints
- **Input Validation** - Server-side validation
- **File Type Validation** - Image upload restrictions
- **File Size Limits** - 5MB maximum upload size

## 📊 Database Schema

### User
```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  role: String (user/admin),
  profileImage: String,
  bio: String,
  followers: Array of ObjectIds,
  following: Array of ObjectIds,
  createdAt: Date
}
```

### Post
```javascript
{
  userId: ObjectId (ref: User),
  text: String,
  imageUrl: String,
  status: String (approved/flagged/rejected),
  comments: Array,
  likes: Array of ObjectIds,
  createdAt: Date
}
```

### Message
```javascript
{
  sender: ObjectId (ref: User),
  receiver: ObjectId (ref: User),
  content: String,
  read: Boolean,
  createdAt: Date
}
```

### ModerationLog
```javascript
{
  contentId: ObjectId,
  contentType: String (post/comment),
  userId: ObjectId (ref: User),
  text: String,
  decision: String,
  categories: Object,
  categoryScores: Object,
  flagged: Boolean,
  createdAt: Date
}
```

## 🚀 Deployment

### Backend Deployment (Render/Heroku)

1. Create a new web service
2. Connect your GitHub repository
3. Set environment variables
4. Deploy

### Frontend Deployment (Vercel/Netlify)

1. Build the production bundle:
```bash
npm run build
```

2. Deploy the `build` folder
3. Set `REACT_APP_API_URL` to your backend URL

### MongoDB Atlas

1. Create a free cluster
2. Whitelist your IP or allow all IPs (0.0.0.0/0)
3. Get connection string
4. Add to backend `.env`

## 📝 Environment Variables

### Backend (.env)
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
JWT_SECRET=your_super_secret_key_here
OPENAI_API_KEY=sk-...
CLOUD_NAME=your_cloud_name
CLOUD_API_KEY=123456789012345
CLOUD_API_SECRET=your_secret
PORT=5000
```

### Frontend (.env)
```env
REACT_APP_API_URL=https://your-backend-url.com/api
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] User registration
- [ ] User login
- [ ] Create text post
- [ ] Create post with image
- [ ] Like/unlike post
- [ ] Add comment
- [ ] Delete own post
- [ ] Update profile (bio, profile image)
- [ ] Follow/unfollow users
- [ ] View followers and following lists
- [ ] Search for users
- [ ] Send direct messages
- [ ] View conversations
- [ ] Mark messages as read
- [ ] View moderation logs (admin)
- [ ] Review flagged content (admin)
- [ ] Approve/reject content (admin)

### Test AI Moderation

Try posting content with:
- Offensive language
- Hate speech
- Spam patterns
- Normal content (should be approved)

## 🐛 Troubleshooting

### Backend won't start
- Check MongoDB connection string
- Verify all environment variables are set
- Ensure port 5000 is not in use

### Frontend can't connect to backend
- Verify backend is running
- Check CORS configuration
- Confirm API URL in frontend

### Images not uploading
- Verify Cloudinary credentials
- Check file size (max 5MB)
- Ensure file type is image

### Moderation not working
- Verify OpenAI API key
- Check API quota/limits
- Review console for errors

## 📚 Additional Resources

- [OpenAI Moderation API Docs](https://platform.openai.com/docs/guides/moderation)
- [Cloudinary Documentation](https://cloudinary.com/documentation)
- [MongoDB Atlas Guide](https://docs.atlas.mongodb.com/)
- [React Documentation](https://react.dev/)
- [Express.js Guide](https://expressjs.com/)

## 🎯 Future Enhancements

- [ ] Real-time notifications
- [ ] Group messaging/chat rooms
- [ ] Hashtag support
- [ ] Content reporting by users
- [ ] Email notifications
- [ ] Two-factor authentication
- [ ] Profile customization themes
- [ ] Post editing
- [ ] Video upload support
- [ ] Analytics dashboard
- [ ] Story/Status feature
- [ ] Post sharing
- [ ] Saved/bookmarked posts

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Built as a demonstration of modern full-stack development with AI integration.

## 🙏 Acknowledgments

- OpenAI for the Moderation API
- Cloudinary for media management
- MongoDB for database hosting
- The MERN stack community

---

**Ready to deploy and impress! 🚀**

For questions or issues, please refer to the troubleshooting section or check the inline code comments.
