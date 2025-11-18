# College Event Hub - Backend API

Express.js backend for College Event Hub with MySQL database integration.

## Features

✅ **MySQL Database** - Robust relational database
✅ **JWT Authentication** - Secure token-based auth
✅ **Role-Based Access Control** - Student, Admin, SuperAdmin
✅ **Event Management** - Create, approve, publish events
✅ **Two-Level Approval Workflow** - Admin → SuperAdmin
✅ **Registration System** - Event registration with auto-approval
✅ **Feedback & Analytics** - Collect feedback and ratings
✅ **CORS Support** - Ready for frontend integration

## Prerequisites

- **Node.js** >= 16.0.0
- **MySQL** >= 5.7
- **npm** or **yarn**

## Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup MySQL Database

Create a MySQL database and user:

```sql
CREATE DATABASE college_event_hub;
CREATE USER 'event_admin'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON college_event_hub.* TO 'event_admin'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Configure Environment

Copy `.env.example` to `.env` and update:

```bash
cp .env.example .env
```

Update the following in `.env`:

```bash
DB_HOST=localhost
DB_USER=event_admin
DB_PASSWORD=your_password
DB_NAME=college_event_hub
JWT_SECRET=your-super-secret-key-minimum-32-characters
FRONTEND_URL=http://localhost:5173
```

### 4. Run Database Migration

Create tables:

```bash
npm run migrate
```

### 5. Start Development Server

```bash
npm run dev
```

Server will start at: **http://localhost:5000**

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Events
- `GET /api/events` - Get all approved events
- `GET /api/events/:id` - Get event details
- `POST /api/events` - Create event (protected)
- `GET /api/events/admin/all` - Get all events (admin only)
- `POST /api/events/:id/approve` - Admin approve event (admin only)
- `POST /api/events/:id/superadmin-approve` - SuperAdmin final approve (superadmin only)
- `DELETE /api/events/:id` - Delete event (admin/superadmin only)

### Approvals
- `GET /api/approvals` - Get pending approvals (admin/superadmin only)
- `GET /api/approvals/:id` - Get approval details
- `PATCH /api/approvals/:id` - Update approval status (admin/superadmin only)

### Registrations
- `POST /api/registrations` - Register for event (protected)
- `GET /api/registrations/my` - Get my registrations (protected)
- `GET /api/registrations/event/:eventId` - Get event registrations (protected)
- `DELETE /api/registrations/:id` - Cancel registration (protected)

### Feedback
- `POST /api/feedback` - Submit feedback (protected)
- `GET /api/feedback/event/:eventId` - Get event feedback
- `GET /api/feedback/my` - Get my feedback (protected)
- `DELETE /api/feedback/:id` - Delete feedback (protected)

### Stats
- `GET /api/stats/dashboard` - Dashboard stats (protected)
- `GET /api/stats/admin` - Admin stats (admin/superadmin only)
- `GET /api/stats/event/:eventId` - Event stats

### Health
- `GET /api/health` - Server health check

## Database Schema

### Users
- id (UUID)
- email (unique)
- password (hashed)
- full_name
- college
- department
- year
- role (student/admin/superadmin)
- profile_image
- created_at, updated_at

### Events
- id (UUID)
- title
- description
- image, image_name, image_type
- date, time
- location
- category
- organizer_id (FK to users)
- status (pending/pending_superadmin/approved/rejected)
- max_participants, current_participants
- requirements, tags
- created_at, updated_at

### Approvals
- id (UUID)
- event_id (FK to events)
- type (event_create/registration)
- name, submitted_by, source_type
- status (pending/approved/rejected)
- level (admin/superadmin)
- comments, reviewed_by
- created_at, updated_at

### Registrations
- id (UUID)
- event_id (FK to events)
- user_id (FK to users)
- student_email
- department, year
- status (pending/approved/rejected)
- checked_in, check_in_time
- created_at, updated_at

### Feedback
- id (UUID)
- event_id (FK to events)
- user_id (FK to users)
- rating (1-5)
- comment
- created_at, updated_at

### Comments
- id (UUID)
- event_id (FK to events)
- user_id (FK to users)
- comment
- created_at, updated_at

## Authentication

The API uses JWT (JSON Web Tokens) for authentication.

### Login Flow

1. **Register** or **Login** at `/api/auth/register` or `/api/auth/login`
2. Receive JWT token in response
3. Include token in all subsequent requests:
   ```
   Authorization: Bearer <your_token>
   ```

### Token Claims

```json
{
  "id": "uuid",
  "email": "user@example.com",
  "role": "student|admin|superadmin",
  "iat": 1234567890,
  "exp": 1234654290
}
```

## Approval Workflow

```
Event Created (Admin Review)
         ↓
Admin Approves → Status: pending_superadmin
         ↓
SuperAdmin Reviews
         ↓
SuperAdmin Approves → Status: approved (visible to students)
         ↓
Students Can Register
```

## Error Responses

All errors follow this format:

```json
{
  "ok": false,
  "message": "Error description",
  "errors": [] // optional validation errors
}
```

## Production Deployment

### Environment Variables

Update these for production:

```bash
NODE_ENV=production
JWT_SECRET=<generate-strong-random-string>
DB_HOST=<your-db-host>
DB_USER=<your-db-user>
DB_PASSWORD=<your-db-password>
FRONTEND_URL=<your-frontend-url>
```

### Database Setup

1. Create MySQL database on production server
2. Run migrations: `npm run migrate`
3. Set strong passwords for DB users

### Running on Production

```bash
npm run build  # If applicable
npm start
```

### Recommended: Use Process Manager

Use PM2 to keep server running:

```bash
npm install -g pm2
pm2 start src/index.js --name "event-hub-api"
pm2 save
pm2 startup
```

## Development

### Scripts

```bash
npm run dev       # Start with nodemon (auto-reload)
npm start         # Start production server
npm run migrate   # Create database tables
```

### Logging

Development mode logs all requests using Morgan.

### Testing

(Add test suite instructions here)

## Troubleshooting

### Database Connection Error

```
✗ Failed to connect to database
```

Check:
- MySQL is running
- Database credentials in `.env`
- Database exists: `SHOW DATABASES;`

### JWT Token Errors

```
Invalid or expired token
```

Solutions:
- Check token format: `Authorization: Bearer <token>`
- Verify token hasn't expired (7 days default)
- Regenerate with new login

### CORS Errors

Ensure `FRONTEND_URL` in `.env` matches your frontend URL.

## Contributing

1. Create feature branch: `git checkout -b feature/name`
2. Commit changes: `git commit -am 'Add feature'`
3. Push branch: `git push origin feature/name`
4. Create Pull Request

## License

MIT

## Support

For issues and questions:
- GitHub Issues: [project-repo/issues](https://github.com/springboardmentor2807/college-event-hub-team1-frontend)
- Email: support@eventhubnew.com
