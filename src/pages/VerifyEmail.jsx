import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

const VerifyEmail = () => {
  const [status, setStatus] = useState('pending');
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) {
      setStatus('invalid');
      return;
    }
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/auth/verify?token=${encodeURIComponent(token)}`);
        if (res.ok) {
          setStatus('ok');
          setTimeout(() => navigate('/auth'), 1500);
        } else {
          setStatus('invalid');
        }
      } catch (e) {
        setStatus('error');
      }
    })();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md text-center">
        {status === 'pending' && <p>Verifying your email...</p>}
        {status === 'ok' && <p>Your email has been verified. Redirecting to sign in...</p>}
        {status === 'invalid' && <p>Verification link is invalid or expired.</p>}
        {status === 'error' && <p>An error occurred. Please try again later.</p>}
      </div>
    </div>
  );
};

export default VerifyEmail;
