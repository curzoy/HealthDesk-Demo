import { useState,useContext } from 'react';
import { Mail, Lock, User,Phone  } from 'lucide-react';
import api from '../axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext'; // Import AuthContext

const Login = () => {
  const [step, setStep] = useState('credentials'); // steps: 'credentials' → '2fa'
  const [tempToken, setTempToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [twoFactorPin, setTwoFactorPin] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { refreshUser } = useContext(AuthContext);


  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/auth/login', { username, password });

      if (res.data.twoFactorRequired) {
        setTempToken(res.data.tempToken);
        setStep('2fa');
      } else {
        await refreshUser(); // 👈 this ensures user gets updated after cookie is set
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Invalid username or password');
    }
  };

  const handle2FAVerify = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/2fa/verify', {
        tempToken,
        token: twoFactorPin,
      });

      if (res.data.success) {
        await refreshUser(); // 👈 this ensures user gets updated after cookie is set
        navigate('/dashboard');
      } else {
        setError('Invalid 2FA code');
      }
    } catch (err) {
      setError('2FA verification failed');
    }
  };

  return (
    <div className="flex flex-col min-h-screen justify-between">
      <main className="flex-grow">
        <div className="min-h-screen flex items-center justify-center bg-white">
          <div className="h-screen grid grid-cols-1 md:grid-cols-2 w-full overflow-hidden">
            <div className="bg-white hidden md:flex items-center justify-center p-6">
              <img
                src="/images/health-login-illustration.png"
                alt="Healthcare Login Illustration"
                className="max-w-md"
              />
            </div>

            <div className="bg-blue-600 flex items-center justify-center p-8">
              <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">Welcome Back</h2>
                <p className="text-sm text-gray-500 mb-4">
                  {step === 'credentials'
                    ? 'Login to access your health dashboard'
                    : 'Enter your 2FA verification code'}
                </p>

                {error && (
                  <div className="text-red-500 text-sm mb-2">{error}</div>
                )}

                <form
                  className="space-y-4"
                  onSubmit={step === 'credentials' ? handleLogin : handle2FAVerify}
                >
                  {step === 'credentials' ? (
                    <>
                      <div className="flex items-center border rounded-full px-4 py-2 bg-gray-50">
                        <User className="w-4 h-4 text-gray-400 mr-2" />
                        <input
                          type="text"
                          placeholder="Username"
                          className="bg-transparent w-full outline-none text-sm"
                          onChange={(e) => setUsername(e.target.value)}
                          value={username}
                          required
                        />
                      </div>

                      <div className="flex items-center border rounded-full px-4 py-2 bg-gray-50">
                        <Lock className="w-4 h-4 text-gray-400 mr-2" />
                        <input
                          type="password"
                          placeholder="Password"
                          className="bg-transparent w-full outline-none text-sm"
                          onChange={(e) => setPassword(e.target.value)}
                          value={password}
                          required
                        />
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center border rounded-full px-4 py-2 bg-gray-50">
                      <Mail className="w-4 h-4 text-gray-400 mr-2" />
                      <input
                        type="text"
                        placeholder="Enter 2FA Code"
                        className="bg-transparent w-full outline-none text-sm"
                        onChange={(e) => setTwoFactorPin(e.target.value)}
                        value={twoFactorPin}
                        required
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-sm font-semibold transition duration-200"
                  >
                    {step === 'credentials' ? 'Login' : 'Verify 2FA'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="flex justify-center items-center gap-2 py-1 px-1 text-sm text-gray-600 absolute bottom-0 w-full bg-gray-200">
  Powered by Zagros Solutions
</footer>
    </div>
  );
};

export default Login;
