# Secure Leave and Performance Review System - Frontend

This is the frontend application for the Secure Leave and Performance Review System, built with React, TypeScript, and Tailwind CSS.

## Project Structure

```
src/
├── components/     # Reusable UI components
├── contexts/       # React contexts for state management
├── hooks/          # Custom React hooks
├── pages/          # Page components
├── services/       # API services and business logic
├── utils/          # Utility functions
├── App.tsx         # Main application component
├── main.tsx        # Application entry point
└── index.css       # Global styles
```

## Authentication Flow

The application implements a complete authentication flow:

1. **Registration**: Users can create an account with username, email, and password
2. **Login**: Users can authenticate with their credentials
3. **Token Management**: JWT tokens are used for authentication
4. **Protected Routes**: Certain pages require authentication
5. **Logout**: Users can securely logout

## API Integration

The frontend communicates with the backend API through a dedicated service layer:

- **API Service**: Handles HTTP requests and common headers
- **Auth Service**: Manages authentication-related API calls
- **React Hooks**: Custom hooks for easy API integration in components
- **Context Provider**: Shares authentication state across the application

## Key Features

- **Responsive Design**: Works on desktop and mobile devices
- **Type Safety**: Full TypeScript support for better developer experience
- **Error Handling**: Comprehensive error handling and user feedback
- **Loading States**: Visual feedback during API requests
- **Security**: Proper token management and protected routes

## Development

To run the application locally:

```bash
npm install
npm run dev
```

The application will be available at `http://localhost:5173` by default.

## Backend API

The frontend connects to the backend API running on `http://localhost:5000/api`.

Key endpoints:
- `POST /auth/register` - User registration
- `POST /auth/login` - User authentication
- `POST /auth/mfa/verify` - MFA token verification
- `POST /auth/refresh` - Token refresh

## Security Features

- JWT-based authentication
- Protected routes for authenticated users only
- Secure token storage and management
- Role-based access control (RBAC)
- Multi-factor authentication (MFA) support