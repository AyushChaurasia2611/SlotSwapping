# SlotSwapper – Peer-to-Peer Time Slot Swapping App

A full-stack web application where users can mark calendar events as swappable and exchange them with other users.

## 🚀 Tech Stack

### Frontend
- **React** with Vite
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Context API** for state management
- **Axios** for API calls

### Backend
- **FastAPI** (Python)
- **SQLAlchemy** ORM
- **MySQL** database
- **JWT** authentication
- **Bcrypt** password hashing

## 📋 Features

### ✅ User Authentication
- Sign up with name, email, and password
- Login with JWT token generation (1-hour expiration)
- Protected routes requiring authentication
- Password hashing with bcrypt

### ✅ Event Management
- Create, Read, Update, Delete events
- Each event has title, start time, end time, and status
- Event statuses: BUSY, SWAPPABLE, SWAP_PENDING
- Only event owners can modify their events

### ✅ Swap Functionality
- Mark events as SWAPPABLE to list in marketplace
- Browse other users' swappable time slots
- Request swaps by offering one of your swappable slots
- Accept or reject incoming swap requests
- Automatic owner exchange on acceptance
- Transaction safety with row-level locking

## 📁 Project Structure

```
SlotSwapper/
├── backend/
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── auth_routes.py
│   │   ├── event_routes.py
│   │   └── swap_routes.py
│   ├── auth.py
│   ├── config.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── main.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Marketplace.jsx
│   │   │   └── Requests.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 🛠️ Setup & Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- MySQL 8.0+
- Docker (optional)

### Option 1: Local Setup

#### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file from example:
```bash
cp .env.example .env
```

5. Update `.env` with your MySQL credentials:
```env
DATABASE_URL=mysql+pymysql://root:yourpassword@localhost:3306/slotswapper
SECRET_KEY=your-super-secret-key-change-this
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

6. Create MySQL database:
```sql
CREATE DATABASE slotswapper;
```

7. Run the backend server:
```bash
python main.py
# OR
uvicorn main:app --reload
```

Backend will be available at: `http://localhost:8000`

#### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from example:
```bash
cp .env.example .env
```

4. Run the development server:
```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`

### Option 2: Docker Setup

1. Make sure Docker and Docker Compose are installed

2. Create `.env` files in both backend and frontend directories

3. Run with Docker Compose:
```bash
docker-compose up --build
```

Services will be available at:
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- MySQL: `localhost:3306`

## 📡 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/signup` | Register new user | ❌ |
| POST | `/api/auth/login` | Login and get JWT | ❌ |
| GET | `/api/auth/me` | Get current user info | ✅ |

### Event Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/events` | Get current user's events | ✅ |
| POST | `/api/events` | Create new event | ✅ |
| PUT | `/api/events/:id` | Update event | ✅ |
| DELETE | `/api/events/:id` | Delete event | ✅ |

### Swap Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/swappable-slots` | Get all swappable slots from other users | ✅ |
| POST | `/api/swap-request` | Create swap request | ✅ |
| GET | `/api/swap-requests` | Get all swap requests (incoming & outgoing) | ✅ |
| POST | `/api/swap-response/:id` | Accept or reject swap request | ✅ |

### Request/Response Examples

#### Signup
```json
POST /api/auth/signup
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword"
}

Response:
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com"
}
```

#### Login
```json
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "securepassword"
}

Response:
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer"
}
```

#### Create Event
```json
POST /api/events
Authorization: Bearer <token>
{
  "title": "Team Meeting",
  "start_time": "2025-11-10T10:00:00",
  "end_time": "2025-11-10T11:00:00",
  "status": "BUSY"
}
```

#### Create Swap Request
```json
POST /api/swap-request
Authorization: Bearer <token>
{
  "my_slot_id": 5,
  "their_slot_id": 12
}
```

#### Respond to Swap
```json
POST /api/swap-response/1
Authorization: Bearer <token>
{
  "accept": true
}
```

## 🎯 Usage Flow

1. **Sign Up / Login**
   - Create an account or login to existing account
   - JWT token stored in localStorage

2. **Create Events**
   - Go to Dashboard
   - Click "Create Event"
   - Fill in event details (title, time range)
   - Choose status: BUSY or SWAPPABLE

3. **Mark Event as Swappable**
   - In Dashboard, click "Make Swappable" on any BUSY event
   - Event appears in marketplace for other users

4. **Request a Swap**
   - Go to Marketplace
   - Browse available swappable slots
   - Click "Request Swap"
   - Select one of your swappable slots to offer
   - Submit request

5. **Respond to Swap Requests**
   - Go to Requests page
   - View incoming requests
   - Accept or Reject
   - On acceptance, event ownership is swapped automatically

## 🔒 Security Features

- Passwords hashed with bcrypt
- JWT tokens with 1-hour expiration
- Protected API endpoints
- Row-level locking for swap transactions
- Owner validation on all event operations

## 🗄️ Database Schema

### Users Table
```sql
- id (INT, PK)
- name (VARCHAR)
- email (VARCHAR, UNIQUE)
- hashed_password (VARCHAR)
```

### Events Table
```sql
- id (INT, PK)
- owner_id (INT, FK → users.id)
- title (VARCHAR)
- start_time (DATETIME)
- end_time (DATETIME)
- status (ENUM: 'BUSY', 'SWAPPABLE', 'SWAP_PENDING')
```

### Swap Requests Table
```sql
- id (INT, PK)
- requester_id (INT, FK → users.id)
- responder_id (INT, FK → users.id)
- my_slot_id (INT, FK → events.id)
- their_slot_id (INT, FK → events.id)
- status (ENUM: 'PENDING', 'ACCEPTED', 'REJECTED')
```

## 🧪 Testing

### Manual Testing Steps

1. Create two user accounts
2. Create events for both users
3. Mark some events as SWAPPABLE
4. User A requests swap with User B's slot
5. User B accepts the request
6. Verify ownership has been exchanged

### Future Enhancements
- Unit tests with pytest (backend)
- Component tests with React Testing Library (frontend)
- E2E tests with Playwright

## 🚀 Deployment

### Backend (Render/Railway)
1. Push code to GitHub
2. Connect repository to Render/Railway
3. Set environment variables
4. Deploy

### Frontend (Vercel/Netlify)
1. Push code to GitHub
2. Connect repository to Vercel/Netlify
3. Set build command: `npm run build`
4. Set environment variable: `VITE_API_URL`
5. Deploy

### Database (PlanetScale/AWS RDS)
- Use managed MySQL service
- Update DATABASE_URL in backend environment

## 🐛 Known Issues & Assumptions

- Events can overlap (no conflict detection)
- No email notifications for swap requests
- No real-time updates (manual refresh required)
- One swap request per slot at a time
- Deleted events may leave orphaned swap requests

## 📝 Future Improvements

- [ ] WebSocket support for real-time notifications
- [ ] Email notifications for swap requests
- [ ] Calendar view with drag-and-drop
- [ ] Event conflict detection
- [ ] Multi-user group swaps
- [ ] Event categories/tags
- [ ] Search and filter functionality
- [ ] User profiles and ratings
- [ ] Mobile app (React Native)

## 👨‍💻 Development

### Backend Development
```bash
cd backend
python main.py
# API docs available at http://localhost:8000/docs
```

### Frontend Development
```bash
cd frontend
npm run dev
```

### Database Migrations
Currently using SQLAlchemy's `create_all()`. For production, use Alembic:
```bash
pip install alembic
alembic init migrations
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Built with ❤️ using React, FastAPI, and MySQL**
