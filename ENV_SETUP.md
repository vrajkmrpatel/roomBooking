# Environment Variables Setup Guide

## Backend .env Configuration

The backend `.env` file is located at `backend/.env` and contains the following variables:

### Required Variables:

1. **PORT** - Server port (default: 5000)
   ```
   PORT=5000
   ```

2. **NODE_ENV** - Environment mode (development/production)
   ```
   NODE_ENV=development
   ```

3. **Database Configuration** - PostgreSQL connection details
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=roombooking
   DB_USER=postgres
   DB_PASSWORD=postgres
   ```
   **Important**: Update `DB_PASSWORD` with your actual PostgreSQL password.

4. **JWT_SECRET** - Secret key for JWT token signing
   ```
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_use_random_string
   ```
   **Critical**: Change this to a strong, random string in production. You can generate one using:
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

### Example Backend .env:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=roombooking
DB_USER=postgres
DB_PASSWORD=your_actual_postgres_password

# JWT Secret Key
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_use_random_string
```

## Frontend .env Configuration

The frontend `.env` file is located at `frontend/.env` and contains:

### Required Variables:

1. **REACT_APP_API_URL** - Backend API base URL
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```
   **Note**: React requires the `REACT_APP_` prefix for environment variables to be accessible in the browser.

### Example Frontend .env:
```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api
```

## Setup Instructions

### 1. Backend Setup:
```bash
cd backend
# Copy .env.example to .env if it doesn't exist
cp .env.example .env
# Edit .env with your actual database credentials
nano .env  # or use your preferred editor
```

### 2. Frontend Setup:
```bash
cd frontend
# Copy .env.example to .env if it doesn't exist
cp .env.example .env
# Edit .env if your backend runs on a different port
nano .env  # or use your preferred editor
```

## Important Notes:

1. **Never commit .env files to version control** - They are already in `.gitignore`
2. **Use .env.example as a template** - Share the example file, not the actual .env
3. **Change JWT_SECRET in production** - Use a strong, random secret key
4. **Update database credentials** - Use your actual PostgreSQL username and password
5. **Frontend variables** - Only variables prefixed with `REACT_APP_` are accessible in React

## Security Best Practices:

1. Use strong, randomly generated JWT secrets
2. Never share .env files publicly
3. Use different credentials for development and production
4. Rotate secrets regularly in production
5. Use environment-specific .env files (.env.development, .env.production)

## Troubleshooting:

- **Backend can't connect to database**: Check DB_HOST, DB_PORT, DB_USER, and DB_PASSWORD
- **JWT errors**: Ensure JWT_SECRET is set and not using the default value
- **Frontend can't reach API**: Verify REACT_APP_API_URL matches your backend URL
- **Port already in use**: Change PORT in backend/.env to a different port (e.g., 5001)

