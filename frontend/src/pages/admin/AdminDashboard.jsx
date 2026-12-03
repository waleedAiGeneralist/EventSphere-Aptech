import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
    const API = "/api/auth/users";
    const role = localStorage.getItem('role');
    const config = {headers: {Authorization: `Bearer ${localStorage.getItem('token')}`}};
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState({name:"", email:"", password:"", role: "attendee"});
    const [editId, setEditId] = useState(null);
    const navigate = useNavigate();
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    useEffect(() => {
        axios.get(API, config)
        .then(res => {
            setUsers(res.data.data || []);
        })
        .catch(err => console.error("Fetch fail", err));
    }, []);
    
    const handleChange = (e) => {
        setForm({...form, [e.target.name]:e.target.value});
    };

    const submitData = (e) => {
        e.preventDefault();
        if (editId) {
            axios.put(`${API}/${editId}`, form, config)
            .then(res => {
                setUsers(users.map(item => item._id === editId?res.data.data:item));
                setForm({name:"", email:"", password:"", role: "attendee"});
                setEditId(null);
                alert("User updated successfully");
            })
            .catch(err => console.error("Update fail", err));
        } else {
            axios.post("/api/auth/register", form)
            .then(res => {
                setUsers([...users, res.data.data]);
                setForm({name:"", email:"", password:"", role: "attendee"});
                alert("User added successfully");
            })
            .catch(err => alert(err.response?.data?.message || "Add fail"));
        }
    };

    const deleteData = (id) => {
        axios.delete(`${API}/${id}`, config)
        .then(() => {
            setUsers(users.filter(item => item._id!==id));
        })
        .catch(err => console.error("Delete fail", err));
    };

    const editData = (item) => {
        setForm({name: item.name, email: item.email, password: "", role: item.role});
        setEditId(item._id);
    };

  return (
    <div style={{padding: "20px", maxWidth: "600px", margin: "0 auto"}}>
        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center"}}>
            <h1>Welcome to Dashboard</h1>
            <button onClick={handleLogout} style={{padding: "8px 15px", background: "#dc3545", color: "white", border: "none", borderRadius: "4px", cursor: "pointer"}}>Logout</button>
        </div>
        <p>Mange Users below</p>
        <form onSubmit={submitData} style={{background: "#f9f9f9", padding: "15px", borderRadius: "8px", marginBottom: "20px"}}>
            <h3>{editId?"Update User":"Add new User"}</h3>
            <input type="text" name='name' value={form.name} onChange={handleChange} placeholder='Enter your name' required style={{display: "block", width: "100%", marginBottom: "10px", padding: "8px", boxSizing: "border-box"}}/>
            <input type="email" name='email' value={form.email} onChange={handleChange} placeholder='Enter your email' required style={{display: "block", width: "100%", marginBottom: "10px", padding: "8px", boxSizing: "border-box"}}/>
            <input type="password" name='password' value={form.password} onChange={handleChange} placeholder='Enter your password' required style={{display: "block", width: "100%", marginBottom: "10px", padding: "8px", boxSizing: "border-box"}}/>
            <select name="role" value={form.role} onChange={handleChange} style={{display: "block", width: "100%", marginBottom: "10px", padding: "8px", boxSizing: "border-box"}}>
                <option value="attendee">Attendee</option>
                <option value="admin">Admin</option>
                <option value="exhibutor">Exhibutor</option>
            </select>
            <button type='submit' style={{padding: "8px 15px", background: "#007BFF", color: "white", border: "none", borderRadius: "4px", cursor: "pointer"}}>{editId ? "Update User": "Add User"}</button>
            {editId&&<button type='button' onClick={() => {setEditId(null); setForm({name: "", email: "", password: "", role: "attendee"});}} style={{marginLeft: "10px", padding: "8px 15px", background: "#6c757d", color: "white", border: "none", borderRadius: "4px", cursor: "pointer"}}>Cancel</button>}
        </form>
        <h2>Users List</h2>
        {users&&users.map(item => (
            <div key={item._id} style={{border: "1px solid #ccc", margin: "10px 0", padding: "10px", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                <div>
                    <h4 style={{margin: "0 0 5px 0"}}>{item.name}</h4>
                    <p style={{margin: "0"}}><strong>Email:</strong>{item.email}</p>
                    <p style={{margin: "0"}}><strong>Role:</strong>{item.role}</p>
                </div>
                <div>
                    <button onClick={() => editData(item)} style={{marginRight: "5px", padding: "5px 10x", background: "#ffc107", border: "none", borderRadius: "4px", cursor: "pointer"}}>Edit</button>
                    <button onClick={() => deleteData(item._id)} style={{padding: "5px 10x", background: "#dc3545", border: "none", borderRadius: "4px", cursor: "pointer"}}>Delete</button>
                </div>
            </div>
        ))}
    </div>
  );
}