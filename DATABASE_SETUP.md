# Database Setup Guide

## Current Error
```
password authentication failed for user "postgres"
```

This means the PostgreSQL password in your `.env` file doesn't match the actual PostgreSQL password.

## Quick Solutions

### Solution 1: Reset PostgreSQL Password (Recommended)

1. **Connect to PostgreSQL as the postgres user:**
   ```bash
   sudo -u postgres psql
   ```

2. **Reset the password:**
   ```sql
   ALTER USER postgres WITH PASSWORD 'postgres';
   \q
   ```

3. **Update your `.env` file** (already set to 'postgres'):
   ```env
   DB_PASSWORD=postgres
   ```

### Solution 2: Use Peer Authentication (Linux/Unix)

If you're on Linux and can't use password authentication, you can use peer authentication:

1. **Edit PostgreSQL config:**
   ```bash
   sudo nano /etc/postgresql/*/main/pg_hba.conf
   ```

2. **Find this line:**
   ```
   local   all             all                                     md5
   ```

3. **Change to:**
   ```
   local   all             all                                     peer
   ```

4. **Restart PostgreSQL:**
   ```bash
   sudo systemctl restart postgresql
   ```

5. **Update `.env` to use peer authentication:**
   ```env
   DB_HOST=localhost
   DB_USER=postgres
   DB_PASSWORD=  # Leave empty or remove this line
   ```

### Solution 3: Create a New Database User

1. **Connect to PostgreSQL:**
   ```bash
   sudo -u postgres psql
   ```

2. **Create new user and database:**
   ```sql
   CREATE USER roombooking_user WITH PASSWORD 'your_secure_password';
   CREATE DATABASE roombooking OWNER roombooking_user;
   GRANT ALL PRIVILEGES ON DATABASE roombooking TO roombooking_user;
   \q
   ```

3. **Update `backend/.env`:**
   ```env
   DB_USER=roombooking_user
   DB_PASSWORD=your_secure_password
   ```

### Solution 4: Use the Setup Script

Run the automated setup script:
```bash
cd backend
./setup-database.sh
```

## Verify Connection

Test your connection:
```bash
# With password
PGPASSWORD=postgres psql -h localhost -U postgres -d postgres -c "SELECT version();"

# Or without password (peer auth)
sudo -u postgres psql -c "SELECT version();"
```

## Create Database Schema

Once connected, create the schema:
```bash
# With password
PGPASSWORD=postgres psql -h localhost -U postgres -d roombooking -f backend/database/schema.sql

# Or without password
sudo -u postgres psql -d roombooking -f backend/database/schema.sql
```

## Common Issues

### Issue: "role 'postgres' does not exist"
**Solution:** Create the postgres user:
```bash
sudo -u postgres createuser -s postgres
```

### Issue: "database 'roombooking' does not exist"
**Solution:** Create the database:
```bash
sudo -u postgres createdb roombooking
```

### Issue: "permission denied"
**Solution:** Grant privileges:
```bash
sudo -u postgres psql
GRANT ALL PRIVILEGES ON DATABASE roombooking TO postgres;
\q
```

## Testing the Connection from Node.js

You can test the connection using the backend:
```bash
cd backend
node -e "
const pool = require('./database/connection');
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Connection error:', err.message);
    process.exit(1);
  } else {
    console.log('✓ Database connected successfully!');
    console.log('Current time:', res.rows[0].now);
    process.exit(0);
  }
});
"
```

## Production Considerations

For production environments:
1. Use strong, unique passwords
2. Create dedicated database users (not 'postgres')
3. Use SSL connections
4. Restrict database access to specific IPs
5. Regularly backup your database

