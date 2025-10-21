// CustomerRequest.js

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios'; // Import axios for API calls

function CustomerRequest() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false); // State to prevent double submissions
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!name || !email) {
      setMessage('❌ Please provide both your full name and email address.');
      return;
    }
    
    setIsSubmitting(true); // Disable button
    
    try {
      // 1. Send the request to your backend API using the correct endpoint
      const response = await axios.post('http://localhost:5000/request-access', { 
        name, 
        email 
      });

      // 2. Handle successful response
      setMessage(`✅ ${response.data.message}`);
      
      // Clear inputs
      setName('');
      setEmail('');

      // Redirect to login after a few seconds
      setTimeout(() => {
        navigate('/login');
      }, 5000); 

    } catch (error) {
      // Handle API submission error (e.g., email already requested)
      const errorMessage = error.response?.data?.message || '❌ An error occurred. Please check your connection or try again.';
      setMessage(errorMessage);
      console.error('Request submission failed:', error);
    } finally {
      setIsSubmitting(false); // Re-enable button
    }
  };

  // Minimal inline styling for structure
  const inputStyle = {
    display: 'block', 
    width: '100%', 
    padding: '10px', 
    margin: '10px 0', 
    boxSizing: 'border-box'
  };
  const containerStyle = {
    maxWidth: '400px', 
    margin: '50px auto', 
    textAlign: 'center', 
    padding: '20px', 
    border: '1px solid #ccc', 
    borderRadius: '8px'
  };
  const buttonStyle = {
    width: '100%', 
    padding: '10px', 
    backgroundColor: '#007bff', 
    color: 'white', 
    border: 'none', 
    borderRadius: '4px', 
    cursor: isSubmitting ? 'not-allowed' : 'pointer'
  };

  return (
    <div style={containerStyle}>
      <h2>Request for Registration Access</h2>
      <p>Please provide your name and email. An owner must approve your request before you can finalize your account.</p>
      
      <form onSubmit={handleSubmit} style={{textAlign: 'left'}}>
        <input 
          type="text" 
          placeholder="Full Name" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={inputStyle}
          required 
        />
        <input 
          type="email" 
          placeholder="Email Address" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
          required 
        />
        <button type="submit" style={buttonStyle} disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>

      {message && (
        <p style={{ marginTop: '15px', color: message.startsWith('❌') ? 'red' : 'green' }}>
          {message}
        </p>
      )}
      
      <p style={{ marginTop: '20px' }}>
        Already have an account? <Link to="/">Login Here</Link>
      </p>
    </div>
  );
}

export default CustomerRequest;