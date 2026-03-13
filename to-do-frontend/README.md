# TaskFlow - Production-Ready Task Management Application

A complete, responsive, feature-rich task management application built with React 19, Vite, Redux Toolkit, TailwindCSS, and integrated with a comprehensive backend API.

![TaskFlow](https://img.shields.io/badge/Version-1.0.0-blue)
![Production Ready](https://img.shields.io/badge/Status-Production%20Ready-green)
![React](https://img.shields.io/badge/React-19.2-blue?logo=react)
![Vite](https://img.shields.io/badge/Vite-7.3-purple?logo=vite)
![Redux](https://img.shields.io/badge/Redux-Toolkit-764ABC?logo=redux)

## ✨ Features at a Glance

### 🔐 Complete Authentication

- User registration with email verification
- Two-factor authentication with OTP
- Secure login and logout
- Password reset workflow
- Session management with token storage

### 📊 Workspace Management

- Create and manage multiple workspaces
- Invite team members
- Role-based access control
- Member management
- Workspace invitations with acceptance/rejection

### 📋 Board Management

- Multiple boards per workspace
- Color-coded board organization
- Board details and settings
- Workspace-board hierarchy

### 🎯 Advanced Task Management

- Kanban board with 4 status columns (todo, in-progress, review, done)
- Create tasks with title, description, priority, and due date
- Drag-and-drop task organization
- Task assignment to team members
- Priority levels (Low, Medium, High)
- Task deletion and management

### 🔔 Notifications System

- Real-time notification fetching
- Unread notification badge
- Mark notifications as read
- Delete notifications
- Multiple notification types

### 📝 Activity Logging

- Personal activity timeline
- Workspace-level activity tracking
- Entity-specific activity logs
- Detailed change history
- Visual timeline with icons

### 📱 Responsive Design

- Mobile-first approach
- Tablet optimization
- Desktop enhancement
- Touch-friendly interface
- Dark mode ready

## 🚀 Quick Start

### Prerequisites

- Node.js 16 or higher
- npm or yarn
- Backend API running on `http://localhost:3000`

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open browser
# http://localhost:5173
```

### Build for Production

```bash
npm run build      # Create optimized build
npm run preview    # Preview production build
npm run lint       # Check code quality
```

## 📁 Project Structure

```
taskflow-frontend/
├── src/
│   ├── api/                    # Axios setup & API endpoints
│   ├── app/                    # Redux store configuration
│   ├── components/             # Reusable components
│   │   ├── layout/            # Layout components (Navbar, Sidebar)
│   │   └── ui/                # UI components (Button, Input, Card)
│   ├── features/              # Feature modules
│   │   ├── auth/             # Authentication
│   │   ├── workspace/        # Workspace management
│   │   ├── board/            # Board management
│   │   ├── task/             # Task management
│   │   ├── invitation/       # Invitation system
│   │   ├── notification/     # Notifications
│   │   └── activity/         # Activity logging
│   ├── pages/                 # Main pages
│   ├── routes/                # Router configuration
│   ├── styles/                # Global styles
│   ├── utils/                 # Helper functions
│   └── App.jsx / main.jsx     # Entry points
├── public/                     # Static assets
└── package.json
```


### Responsive Breakpoints

- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

## 🔌 Integration Overview

### 28 API Endpoints Integrated

- 8 Authentication endpoints
- 6 Workspace endpoints
- 5 Board endpoints
- 7 Task endpoints
- 4 Invitation endpoints
- 5 Notification endpoints
- 3 Activity endpoints

All endpoints are documented in `src/api/endpoints.js` and use Redux Thunks for state management.

## 🛠️ Technology Stack

### Frontend Framework

- **React 19.2** - Latest React with hooks
- **Vite 7.3** - Lightning-fast build tool
- **React Router v7** - Client-side routing

### State Management

- **Redux Toolkit** - Simplified Redux setup
- **Redux DevTools** - Debugging support

### Styling

- **TailwindCSS v4** - Utility-first CSS
- **CSS Variables** - Custom theme system

### Form Management

- **React Hook Form** - Performant forms
- **Zod** - Type-safe validation

### HTTP Client

- **Axios** - Promise-based HTTP client
- Request/Response interceptors
- Automatic token attachment

### UI & UX

- **Lucide React** - Icon library
- **React Hot Toast** - Toast notifications
- **Framer Motion** - Animation library
- **dayjs** - Date handling
- **clsx** - Class name management

## 📊 Redux State Structure

```javascript
{
  auth: { user, loading, isAuthenticated, otpSent, loginOtpSent },
  theme: { isDark },
  workspace: { workspaces, currentWorkspace, loading },
  board: { boards, currentBoard, loading },
  task: { tasks, loading },
  invitation: { invitations, loading },
  notification: { notifications, unreadCount, loading },
  activity: { logs, loading }
}
```

## 🔐 Authentication Flow

### Registration

```
Register → OTP Verification → Dashboard
```

### Login

```
Login → OTP Verification → Dashboard
```

### Password Reset

```
Forgot Password → Verification Email → Reset Password → Login
```

## 📱 Responsive Features

- Sidebar collapses on mobile
- Touch-friendly buttons (48px minimum)
- Responsive grid layouts
- Mobile-optimized modals
- Adaptive typography
- Flexible navigation

## 🧪 Testing Features

### Built-in Error Handling

- Form validation on submit
- Field-level error messages
- Toast notifications for errors
- Network error handling
- 401 auto-redirect to login

### Loading States

- Loading spinners
- Disabled button states
- Optimistic UI updates
- Skeleton screens ready

### Form Validation

- Email format validation
- Password matching
- Required field checking
- Phone number validation
- Custom validation rules


## 🐛 Troubleshooting

### API Connection Issues

- Ensure backend is running on `http://localhost:3000`
- Check CORS settings in backend
- Update baseURL in `src/api/axios.js`

### Styles Not Applying

- Clear browser cache (Ctrl+Shift+R)
- Rebuild: `npm run build`
- Check Tailwind config

### Token Expired

- Normal behavior - re-login required
- Token stored in localStorage
- Auto-logout on 401 response

## 📞 Support

For issues and questions:

1. Check documentation files
2. Review Redux DevTools for state
3. Check Network tab for API calls
4. Look for errors in browser console

## 🤝 Contributing

This is a production application. For modifications:

1. Create feature branches
2. Follow existing code patterns
3. Test thoroughly
4. Update documentation

## 📄 License

Proprietary - Built for production use

## 🎉 Credits

Built with modern React best practices including:

- Functional components with hooks
- Redux for state management
- Form validation with Zod
- TailwindCSS for styling
- Responsive design patterns
- Error handling best practices

