import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); // State for displaying error messages
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); // Prevent default form submission
    setError(""); // Clear previous errors
    
    if (!userId || !password) {
      setError("Please fill in both User ID and Password.");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/login", { userId, password });
      
      // Successfully logged in (You would typically store a token here)
      console.log(res.data.message);
      navigate("/home");

    } catch (err) {
      // Handle login failure
      const errorMessage = err.response?.data?.message || "Login failed. Check server connection or credentials.";
      setError(errorMessage);
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    // Outer container for the whole page with a light blue background
    <div 
      style={{ 
        minHeight: "100vh", 
        backgroundColor: "#eef1f7", // Slightly lighter, modern background
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center", 
        padding: "20px",
        fontFamily: 'Arial, sans-serif'
      }}
    >
      {/* Central Card Container: Updated Design */}
      <div 
        style={{ 
          maxWidth: 400, 
          width: "100%",
          padding: "35px", // Increased padding
          backgroundColor: "white", 
          borderRadius: "15px", // More rounded corners
          // Enhanced professional shadow and border
          boxShadow: "0 10px 30px rgba(0, 50, 100, 0.1), 0 0 0 1px rgba(0, 50, 100, 0.05)",
          border: '1px solid #ddd',
          textAlign: "center" 
        }}
      >
        <h2 style={{ marginBottom: "10px", color: "#1f2937", fontWeight: '700' }}>System Login</h2>
        <p style={{ marginBottom: "25px", color: "#6b7280", fontSize: '0.9em' }}>
            Enter your credentials to access your workspace.
        </p>
        
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          
          <input
            type="text"
            placeholder="User ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            style={{ 
              padding: "12px", 
              border: "1px solid #d1d5db", 
              borderRadius: "8px", // Smoother input fields
              fontSize: "16px",
              transition: 'border-color 0.2s',
              outline: 'none',
            }}
            onFocus={(e) => e.target.style.borderColor = '#4f46e5'} // Focus effect
            onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            disabled={loading}
          />
          
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ 
              padding: "12px", 
              border: "1px solid #d1d5db", 
              borderRadius: "8px", 
              fontSize: "16px",
              transition: 'border-color 0.2s',
              outline: 'none',
            }}
            onFocus={(e) => e.target.style.borderColor = '#4f46e5'} // Focus effect
            onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
            disabled={loading}
          />
          
          {/* Error Message Display */}
          {error && (
            <p style={{ color: "#b91c1c", fontSize: "0.9em", backgroundColor: "#fee2e2", padding: "10px", borderRadius: "8px", margin: "0", border: '1px solid #fca5a5' }}>
              {error}
            </p>
          )}

          <button 
            type="submit"
            style={{ 
              padding: "12px", 
              // Branded deep purple/indigo color
              backgroundImage: 'linear-gradient(to right, #4f46e5, #6366f1)',
              color: "white", 
              border: "none", 
              borderRadius: "8px", 
              cursor: "pointer", 
              fontSize: "17px",
              fontWeight: "bold",
              boxShadow: "0 4px 10px rgba(79, 70, 229, 0.3)",
              transition: 'opacity 0.2s',
            }}
            onMouseOver={(e) => e.target.style.opacity = 0.9}
            onMouseOut={(e) => e.target.style.opacity = 1}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <p style={{ marginTop: 25, fontSize: '0.9em' }}>
          Don’t have an account? 
          <Link to="/request-access" style={{ color: '#4f46e5', marginLeft: '5px', textDecoration: 'none', fontWeight: '600' }}>
            Request Access
          </Link>
        </p>
        
        {/* Admin Dashboard Link */}
        <p style={{ marginTop: 20, fontSize: '0.8em' }}>
          <Link to="/admin-dashboard" style={{ color: '#9ca3af', textDecoration: 'none' }}>
            [Owner] Approval Dashboard
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
