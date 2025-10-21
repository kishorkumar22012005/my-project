import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./Login";
import Register from "./RegisterForm"; // Assuming this file holds the token-validated registration form
import Home from "./Home";
import CustomerRequest from "./CustomerRequest";
import AdminDashboard from "./AdminDashboard"; // <-- Added AdminDashboard import

function App() {
  return (
    <Router>
      <Routes>
        {/* Default route and login page */}
        <Route path="/" element={<Login />} />
        
        {/* Step 1: Initial Request - User clicks "Register Here" and lands here */}
        <Route path="/request-access" element={<CustomerRequest/>}/> 
        
        {/* Step 2: Final Registration - This route requires a unique token in the URL. */}
        <Route path="/register/:token" element={<Register />} />
        
        {/* Standard authenticated home page */}
        <Route path="/home" element={<Home />} />
        
        {/* Admin Dashboard Route (linked from Login.js) */}
        <Route path="/admin-dashboard" element={<AdminDashboard />} /> 

      </Routes>
    </Router>
  );
}

export default App;
