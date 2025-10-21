import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

// ⚠️ WARNING: This password check is for DEVELOPMENT ONLY. 
// A real application requires secure backend authentication.
const OWNER_PASSWORD = 'kishor9150'; // <-- Set your chosen password here

function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for Admin Authentication
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  // Effect runs only after successful login
  useEffect(() => {
    if (isLoggedIn) {
      fetchRequests();
    }
    // Note: Removed dependency array to prevent initial fetch before login, 
    // ensuring fetchRequests only runs when isLoggedIn changes to true.
  }, [isLoggedIn]);

  const handleLogin = () => {
    if (passwordInput === OWNER_PASSWORD) {
      setIsLoggedIn(true);
      setAuthError('');
    } else {
      setAuthError('Incorrect password. Access denied.');
      setPasswordInput('');
    }
  };

  const fetchRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch all pending and approved requests from the backend
      const response = await axios.get('http://localhost:5000/admin/pending');
      
      // Filter out 'COMPLETED' registrations (if your backend returns them)
      const pendingAndApproved = response.data.filter(r => r.status !== 'COMPLETED');
      
      // Sort requests by requestedAt date (newest first)
      const sortedRequests = pendingAndApproved.sort((a, b) => 
        new Date(b.requestedAt) - new Date(a.requestedAt)
      );
      setRequests(sortedRequests);
    } catch (err) {
      setError('Failed to load requests. Ensure the backend server is running on port 5000 and the /admin/pending route is working.');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (requestId, actionType) => {
    // Re-adding confirmation step for safety
    if (!window.confirm(`Are you sure you want to ${actionType} this request?`)) {
        return;
    }

    try {
      const endpoint = actionType === 'approve' ? '/admin/approve' : '/admin/reject';
      
      const response = await axios.post(`http://localhost:5000${endpoint}`, { 
        requestId 
      });

      // Using alert() since we cannot use custom modals here
      alert(response.data.message);
      
      // Logic to open the registration page in a new tab upon approval
      if (actionType === 'approve' && response.data.token) {
          // Get the domain (e.g., http://localhost:3000) from the current window.
          const baseHost = window.location.origin;
          
          // Construct the full registration URL with the token.
          const registrationUrl = `${baseHost}/register/${response.data.token}`;
          
          // Open the registration page in a new tab/window for testing by the owner
          window.open(registrationUrl, '_blank');
      }

      // Refresh the list on the dashboard
      fetchRequests(); 

    } catch (err) {
      alert(`Failed to ${actionType} request: ${err.response?.data?.message || 'Server error'}`);
    }
  };

  // --- Render Authentication Gate ---
  if (!isLoggedIn) {
    return (
      <div style={{ maxWidth: 400, margin: '100px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center' }}>
        <h2>Owner Dashboard Login</h2>
        <input
          type="password"
          placeholder="Owner Password"
          value={passwordInput}
          onChange={(e) => setPasswordInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          style={{ display: 'block', width: '100%', padding: '10px', margin: '20px 0 10px 0', boxSizing: 'border-box' }}
        />
        <button 
          onClick={handleLogin}
          style={{ width: '100%', padding: '10px', backgroundColor: '#333', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Access Dashboard
        </button>
        {authError && <p style={{ color: 'red', marginTop: '10px' }}>{authError}</p>}
        <p style={{ marginTop: '20px' }}><Link to="/">Go to User Login</Link></p>
      </div>
    );
  }
  // --- End Render Authentication Gate ---


  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: 50 }}>Loading pending requests...</div>;
  }

  // Enhanced error display
  if (error) {
    return <div style={{ textAlign: 'center', marginTop: 50, color: 'red', padding: '20px', border: '1px solid red' }}>Error: {error}</div>;
  }

  return (
    <div style={{ maxWidth: 800, margin: '50px auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '30px', borderBottom: '2px solid #333', paddingBottom: '10px' }}>Owner Approval Dashboard</h2>
      
      {requests.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#555', padding: '20px', border: '1px dashed #ccc' }}>🎉 No pending or approved requests found.</p>
      ) : (
        requests.map((request) => (
          <div 
            key={request._id} 
            style={{ 
              // Restoring visual status indicators
              border: `1px solid ${request.status === 'APPROVED' ? '#4CAF50' : request.status === 'PENDING' ? '#FFC107' : '#f44336'}`, 
              borderRadius: '8px', 
              padding: '15px', 
              marginBottom: '15px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              backgroundColor: request.status === 'APPROVED' ? '#e8f5e9' : request.status === 'REJECTED' ? '#ffebee' : '#fff',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}
          >
            <div>
              <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>Name: {request.name}</p>
              <p style={{ margin: '0 0 5px 0', fontSize: '0.9em' }}>Email: {request.email}</p>
              <p style={{ margin: 0, fontSize: '0.8em', color: request.status === 'PENDING' ? 'orange' : request.status === 'APPROVED' ? 'green' : 'red' }}>
                Status: {request.status} 
                {request.status === 'APPROVED' && <span> (Token Sent to User)</span>}
              </p>
              <p style={{ margin: 0, fontSize: '0.8em', color: '#888' }}>
                Requested At: {new Date(request.requestedAt).toLocaleString()}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              {request.status === 'PENDING' && (
                <>
                  <button 
                    onClick={() => handleAction(request._id, 'approve')}
                    style={{ padding: '8px 15px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Approve
                  </button>
                  <button 
                    onClick={() => handleAction(request._id, 'reject')}
                    style={{ padding: '8px 15px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Reject
                  </button>
                </>
              )}
               {request.status === 'APPROVED' && (
                 <span style={{ color: 'green', fontWeight: 'bold', border: '1px solid green', padding: '5px 10px', borderRadius: '4px' }}>ACCESS GRANTED</span>
              )}
              {request.status === 'REJECTED' && (
                 <span style={{ color: 'red', fontWeight: 'bold', border: '1px solid red', padding: '5px 10px', borderRadius: '4px' }}>REJECTED</span>
              )}
            </div>
          </div>
        ))
      )}
      <p style={{ textAlign: 'center', marginTop: '20px' }}>
        <Link to="/">Go to Login</Link>
      </p>
    </div>
  );
}

export default AdminDashboard;