import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = () => {
    if (!userId || !password) {
      alert("Please fill all fields");
      return;
    }

    axios.post("http://localhost:5000/login", { userId, password })
      .then(res => {
        alert(res.data.message);
        navigate("/home");
      })
      .catch(err => alert(err.response.data.message));
  };

  return (
    <div style={{ maxWidth: 400, margin: "50px auto", textAlign: "center" }}>
      <h2>Login</h2>
      <input
        type="text"
        placeholder="User ID"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        style={{ display: "block", width: "100%", margin: "10px 0", padding: "8px" }}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ display: "block", width: "100%", margin: "10px 0", padding: "8px" }}
      />
      <button onClick={handleLogin} style={{ marginTop: 10 }}>Login</button>
      <p style={{ marginTop: 15 }}>
        Don't have an account? <Link to="/register">Register Here</Link>
      </p>
    </div>
  );
}

export default Login;
