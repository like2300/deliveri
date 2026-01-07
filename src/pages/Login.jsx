import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import EmailVerification from '../components/EmailVerification';

const Login = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showVerification, setShowVerification] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  const { signIn, verifyOtp } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!email.trim()) {
        throw new Error('Veuillez saisir votre email');
      }

      const { error } = await signIn(email);
      if (error) throw error;
      setUserEmail(email);
      setShowVerification(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (code) => {
    setLoading(true);
    setError('');
    try {
      const { error } = await verifyOtp(userEmail, code, 'email');
      if (error) {
        // Check for various expiration-related error messages and codes from Supabase
        const errorMessage = error.message?.toLowerCase() || '';
        const errorCode = error.code?.toLowerCase() || '';

        if (
          errorMessage.includes('expired') ||
          errorMessage.includes('otp_expired') ||
          errorMessage.includes('code has expired') ||
          errorMessage.includes('invalid or expired') ||
          errorMessage.includes('session expired') ||
          errorCode.includes('otp_expired') ||
          errorCode.includes('expired')
        ) {
          setError('Le code de vérification a expiré. Veuillez renvoyer un nouveau code.');
        } else {
          setError(error.message || 'Une erreur est survenue. Veuillez réessayer.');
        }
      }
    } finally {
      setLoading(false);
    }
    // Verification successful, user will be redirected by auth state change
  };

  const handleResendOtp = async () => {
    setError('');
    setLoading(true);
    try {
      const { error } = await signIn(userEmail);
      if (error) {
        setError(error.message);
      } else {
        // Successfully resent, clear any previous error
        setError('');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancelVerification = () => {
    setShowVerification(false);
    setUserEmail('');
  };

  if (showVerification) {
    return (
      <EmailVerification
        email={userEmail}
        onVerify={handleVerifyOtp}
        onResend={handleResendOtp}
        onCancel={handleCancelVerification}
        error={error}
        loading={loading}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Connexion
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Entrez votre email pour recevoir un lien de connexion
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-[#1badc4] focus:border-[#1badc4]"
                  placeholder="votre@email.com"
                />
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-sm text-center">
                {error}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#1badc4] hover:bg-[#1799a8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1badc4] disabled:opacity-50"
              >
                {loading ? 'Envoi du lien...' : 'Envoyer le lien de connexion'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;