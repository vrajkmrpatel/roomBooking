# Room Booking Application

A full-stack room booking application built with React, Node.js, Express, and PostgreSQL.

## Features

### User Features
- User authentication (signup/login)
- View all available rooms
- Filter rooms by location, type, capacity, and availability
- Book rooms for specific time slots
- View and manage personal bookings
- Cancel bookings

### Admin Features
- Manage rooms (create, update, delete)
- View all bookings
- Approve/reject booking requests
- Manage booking status

## Tech Stack

- **Frontend**: React, React Router, Axios
- **Backend**: Node.js, Express
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs

## Project Structure

```
RoomBooking/
├── backend/
│   ├── database/
│   │   ├── connection.js
│   │   └── schema.sql
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── rooms.js
│   │   └── bookings.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Update the `.env` file with your PostgreSQL credentials:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=roombooking
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

5. Create the PostgreSQL database:
```bash
createdb roombooking
```

6. Run the database schema:
```bash
psql -U postgres -d roombooking -f database/schema.sql
```

7. Start the backend server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional, defaults to localhost:5000):
```
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login

### Rooms
- `GET /api/rooms` - Get all rooms (with optional filters)
- `GET /api/rooms/:id` - Get single room
- `POST /api/rooms` - Create room (Admin only)
- `PUT /api/rooms/:id` - Update room (Admin only)
- `DELETE /api/rooms/:id` - Delete room (Admin only)

### Bookings
- `GET /api/bookings` - Get bookings (user's own or all for admin)
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking status
- `DELETE /api/bookings/:id` - Delete booking

## Database Schema

### Users Table
- id (SERIAL PRIMARY KEY)
- username (VARCHAR, UNIQUE)
- email (VARCHAR, UNIQUE)
- password (VARCHAR, hashed)
- role (VARCHAR: 'user' or 'admin')
- created_at (TIMESTAMP)

### Rooms Table
- id (SERIAL PRIMARY KEY)
- name (VARCHAR)
- location (VARCHAR)
- capacity (INTEGER)
- type (VARCHAR)
- description (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

### Bookings Table
- id (SERIAL PRIMARY KEY)
- room_id (INTEGER, FOREIGN KEY)
- user_id (INTEGER, FOREIGN KEY)
- start_time (TIMESTAMP)
- end_time (TIMESTAMP)
- status (VARCHAR: 'pending', 'approved', 'rejected', 'cancelled')
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

## Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Role-based access control (RBAC)
- Protected API routes
- Input validation

## Usage

1. Start both backend and frontend servers
2. Sign up for a new account or login
3. Browse available rooms and apply filters
4. Book a room by selecting a time slot
5. View your bookings in the Profile page
6. Admins can manage rooms and bookings from the Admin Dashboard

## Creating an Admin User

To create an admin user, you can either:
1. Manually update the database:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your_email@example.com';
```

2. Or modify the signup route to allow admin creation (for development only)

## License

This project is open source and available under the MIT License.

