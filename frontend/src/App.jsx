import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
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
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
