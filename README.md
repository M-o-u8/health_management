# HealthSphere - Telemedicine Platform

A comprehensive MERN stack telemedicine application with role-based access for Patients and Doctors, enabling online consultations, appointment management, medical records, prescriptions, payments, and additional services.

## Features

### Core Features
- ✅ Secure authentication and registration for Patients and Doctors
- ✅ Role-based access control
- ✅ Profile management for both roles
- ✅ Appointment booking and management
- ✅ Prescription management (create, view, download, print)
- ✅ Patient report upload and viewing
- ✅ Payment system with transaction history
- ✅ Ambulance request system
- ✅ Analytics dashboards
- ✅ Email notifications (Gmail API integration ready)
- ✅ Real-time appointment dashboard

### Patient Features
- Book appointments with doctors
- View appointment history
- Upload and manage medical reports
- View and download prescriptions
- Make payments for consultations
- Request ambulance services
- View analytics and spending history

### Doctor Features
- Manage appointments (confirm, cancel, complete)
- Create and manage prescriptions
- View patient list and history
- Set availability and consultation fees
- View earnings and appointment statistics
- Add notes to patient reports

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- Multer for file uploads
- Nodemailer for emails

### Frontend
- React.js
- React Router
- TailwindCSS
- React Hot Toast
- Axios
- React Icons

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/healthsphere
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=90d
EMAIL_SERVICE=gmail
GMAIL_USER=your-email@gmail.com
GMAIL_PASS=your-app-password
EMAIL_FROM=HealthSphere <noreply@healthsphere.com>
```

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory (optional):
```env
REACT_APP_API_URL=http://localhost:5000/api/v1
```

4. Start the frontend development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Project Structure

```
healthsphere/
├── backend/
│   ├── controllers/      # Route controllers
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── utils/            # Utility functions
│   └── server.js         # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── context/      # React context
│   │   ├── services/     # API services
│   │   └── App.js        # Main app component
│   └── public/
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - Register new user
- `POST /api/v1/auth/login` - Login user
- `PATCH /api/v1/auth/update-password` - Update password

### Users
- `GET /api/v1/users/me` - Get current user
- `PATCH /api/v1/users/update-me` - Update profile
- `GET /api/v1/users/doctors` - Get all doctors

### Appointments
- `GET /api/v1/appointments` - Get all appointments
- `POST /api/v1/appointments` - Create appointment
- `GET /api/v1/appointments/:id` - Get appointment by ID
- `PATCH /api/v1/appointments/:id` - Update appointment
- `GET /api/v1/appointments/available-slots` - Get available slots

### Prescriptions
- `GET /api/v1/prescriptions` - Get all prescriptions
- `POST /api/v1/prescriptions` - Create prescription
- `GET /api/v1/prescriptions/:id` - Get prescription by ID
- `PATCH /api/v1/prescriptions/:id` - Update prescription

### Payments
- `GET /api/v1/payments` - Get all payments
- `POST /api/v1/payments` - Create payment
- `GET /api/v1/payments/stats` - Get payment statistics
- `PATCH /api/v1/payments/:id/process` - Process payment

### Reports
- `GET /api/v1/reports` - Get all reports
- `POST /api/v1/reports` - Upload report
- `GET /api/v1/reports/:id` - Get report by ID
- `PATCH /api/v1/reports/:id/notes` - Add doctor notes

### Ambulance
- `GET /api/v1/ambulance` - Get all requests
- `POST /api/v1/ambulance` - Create request
- `PATCH /api/v1/ambulance/:id` - Update request

### Analytics
- `GET /api/v1/analytics/dashboard` - Get dashboard stats
- `GET /api/v1/analytics/trends` - Get appointment trends

## Demo Credentials

For testing purposes, you can create accounts through the registration page, or use these sample credentials after creating them:

**Patient:**
- Email: patient@demo.com
- Password: password123

**Doctor:**
- Email: doctor@demo.com
- Password: password123
- Specialization: Cardiology

## Features in Detail

### Appointment System
- Patients can view available doctors and their specializations
- Book appointments by selecting date and available time slots
- Categorize appointments (Urgent, Routine, Follow-up)
- Doctors can confirm, cancel, or mark appointments as completed
- Real-time dashboard showing upcoming appointments

### Prescription Management
- Doctors create digital prescriptions after consultations
- Include medications with dosage, frequency, and duration
- Add recommended tests and follow-up dates
- Patients can view, download, and print prescriptions

### Payment System
- Secure payment processing (Stripe integration ready)
- Transaction history and receipts
- Payment statistics for both patients and doctors
- Automatic invoice generation

### Report Management
- Patients upload medical reports (PDF, images)
- Doctors can view reports and add notes
- Organized by type (Lab, X-Ray, Scan, etc.)
- Download functionality

### Ambulance Request
- Emergency ambulance booking
- Priority levels (Low, Medium, High, Critical)
- Emergency contact information
- Status tracking

## Deployment

### Backend (Render/Vercel)
1. Push code to GitHub
2. Connect repository to Render
3. Set environment variables
4. Deploy

### Frontend (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set build command: `npm run build`
4. Set output directory: `build`
5. Deploy

## Future Enhancements

- [ ] Google Calendar API integration for automatic slot syncing
- [ ] Real-time chat between patients and doctors
- [ ] Video consultation integration (Zoom/WebRTC)
- [ ] Push notifications
- [ ] Advanced analytics with charts
- [ ] Multi-language support
- [ ] Mobile app (React Native)

## Contributing

This is a team project. Please follow the coding standards and create pull requests for any changes.

## License

ISC

## Support

For issues or questions, please contact the development team.

