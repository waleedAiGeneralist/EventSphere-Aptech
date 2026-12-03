import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function AttendeeDashboard() {
    const navigate = useNavigate();
    const handleLogout = () => {
        const role = localStorage.getItem('role');
        const config = {headers: {Authorization: `Bearer ${localStorage.getItem('token')}`}};
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };
  return (
    <div>
        <h1>Welcome Attendee! to Attendee Dashboard</h1>
    <button onClick={handleLogout} style={{padding: "8px 15px", background: "#dc3545", color: "white", border: "none", borderRadius: "4px", cursor: "pointer"}}>Logout</button>
    </div>
  )
}