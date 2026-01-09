import { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) {
      setStatus('invalid');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/auth/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password })
      });
      if (res.ok) {
        setStatus('ok');
        setTimeout(() => navigate('/auth'), 1500);
      } else {
        setStatus('invalid');
      }
    } catch (e) {
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Reset password</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm">New password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-2 border rounded" />
          </div>
          <button className="btn btn-primary" type="submit">Reset password</button>
        </form>
        <div className="mt-4">
          {status === 'ok' && <p>Password reset. Redirecting to sign in...</p>}
          {status === 'invalid' && <p>Reset link invalid or expired.</p>}
          {status === 'error' && <p>Error occurred. Try again later.</p>}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
