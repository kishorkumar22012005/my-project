// RegistrationForm.js (or whatever name you choose for the final step)

import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate, Link } from "react-router-dom";

function RegistrationForm() {
  // Get the unique token from the URL path: /register/:token
  const { token } = useParams(); 
  const navigate = useNavigate();
  
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState({ state: 'loading', message: 'Verifying registration link...' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initial check for the token's presence in the URL
  useEffect(() => {
    if (!token) {
        setStatus({ state: 'error', message: 'Registration token missing. Please use the complete link sent in your approval email.' });
    } else {
        // Assume the token is present and the backend will handle validation during submission
        setStatus({ state: 'ready', message: 'Access link confirmed. Complete your account details below.' });
    }
  }, [token]);


  const handleRegistration = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }
    if (!userId || !password) {
      alert("User ID and Password are required.");
      return;
    }
    if (!token) {
        alert("Cannot register: Missing approval token.");
        return;
    }

    setIsSubmitting(true);
    
    // API Call to the updated /register endpoint, which requires the token
    axios.post("http://localhost:5000/register", { token, userId, password })
      .then(res => {
        alert(res.data.message);
        navigate("/"); // Redirect to the login page
      })
      .catch(err => {
        alert(err.response?.data?.message || "Registration error occurred.");
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };
  
  // --- Conditional Rendering based on Token Status ---

  if (status.state === 'loading') {
    return (
        <div style={{ maxWidth: 400, margin: "50px auto", textAlign: "center" }}>
            <h2>Processing Request...</h2>
            <p>{status.message}</p>
        </div>
    );
  }
  
  if (status.state === 'error') {
    return (
        <div style={{ maxWidth: 400, margin: "50px auto", textAlign: "center", color: 'red' }}>
            <h2>Access Denied 🔒</h2>
            <p>{status.message}</p>
            <p style={{ marginTop: 15 }}><Link to="/">Go to Login</Link></p>
        </div>
    );
  }

  // --- Final Registration Form (status.state === 'ready') ---
  return (
    <div style={{ maxWidth: 400, margin: "50px auto", textAlign: "center" }}>
      <h2>Complete Your Registration</h2>
      <p>{status.message}</p>
      
      <form onSubmit={handleRegistration}>
        <input
          type="text"
          placeholder="Choose User ID"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          style={{ display: "block", width: "100%", margin: "10px 0", padding: "8px" }}
          required
        />
        <input
          type="password"
          placeholder="Set Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ display: "block", width: "100%", margin: "10px 0", padding: "8px" }}
          required
        />
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          style={{ display: "block", width: "100%", margin: "10px 0", padding: "8px" }}
          required
        />
        <button 
            type="submit" 
            onClick={handleRegistration}
            disabled={isSubmitting}
            style={{ width: "100%", padding: "10px", marginTop: "10px" }}
        >
          {isSubmitting ? 'Finalizing Account...' : 'Complete Registration'}
        </button>
      </form>
      
      <p style={{ marginTop: 15 }}>
        Already registered? <Link to="/">Login Here</Link>
      </p>
    </div>
  );
}

export default RegistrationForm;