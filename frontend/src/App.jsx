import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Expos from './pages/Expos';
import ExpoDetail from './pages/ExpoDetail';
import Schedule from './pages/Schedule';
import Exhibitors from './pages/Exhibitors';
import ExhibitorProfile from './pages/ExhibitorProfile';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './pages/admin/AdminDashboard';
import AttendeeDashboard from './pages/attendee/AttendeeDashboard';
import ExhibutorDashboard from './pages/exhibutor/ExhibutorDashboard';
import NotFound from './pages/NotFound';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
      { path: 'contact', element: <Contact /> },
      { path: 'expos', element: <Expos /> },
      { path: 'expos/:expoId', element: <ExpoDetail /> },
      { path: 'schedule', element: <Schedule /> },
      { path: 'events', element: <Navigate to="/schedule" replace /> },
      { path: 'exhibitors', element: <Exhibitors /> },
      { path: 'exhibitors/:exhibitorId', element: <ExhibitorProfile /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'forgot-password', element: <ForgotPassword /> },
      { path: 'reset-password/:token', element: <ResetPassword /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute role="admin">
        <AdminDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: '/attendee',
    element: (
      <ProtectedRoute role="attendee">
        <AttendeeDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: '/exhibutor',
    element: (
      <ProtectedRoute role="exhibutor">
        <ExhibutorDashboard />
      </ProtectedRoute>
    ),
  },
]);

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
