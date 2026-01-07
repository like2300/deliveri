import React, { useState, useEffect } from 'react';

const EmailVerification = ({ email, onVerify, onResend, onCancel, error, loading }) => {
  const [code, setCode] = useState('');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);
  
  useEffect(() => {
    if (error) {
      setCode(''); // Clear the code input on any error
      if (error.toLowerCase().includes('expir') || error.toLowerCase().includes('otp_expired')) {
        setCanResend(true);
        setTimeLeft(0);
      }
    }
  }, [error]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (code.length === 6) {
      await onVerify(code);
    }
  };

  const handleResend = () => {
    setTimeLeft(300);
    setCanResend(false);
    onResend();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Vérification Email
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Un code de vérification a été envoyé à {email}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-gray-700">
                Code de vérification
              </label>
              <div className="mt-1">
                <input
                  id="code"
                  name="code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength="6"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md placeholder-gray-400 focus:outline-none focus:ring-[#1badc4] focus:border-[#1badc4] text-center text-2xl tracking-widest"
                  placeholder="000000"
                />
              </div>
              <p className="mt-2 text-sm text-gray-500">
                Entrez les 6 chiffres reçus par email
              </p>
            </div>

            {error && (
              <div className="text-red-600 text-sm text-center">
                {error}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#1badc4] hover:bg-[#1799a8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1badc4] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Vérification...' : 'Vérifier le code'}
              </button>
            </div>

            <div className="text-center space-y-2">
              {!canResend ? (
                <p className="text-sm text-gray-600">
                  Renvoyer le code dans {formatTime(timeLeft)}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  className="text-[#1badc4] hover:text-[#1799a8] text-sm font-medium"
                >
                  Renvoyer le code
                </button>
              )}

              <button
                type="button"
                onClick={onCancel}
                className="block w-full text-gray-600 hover:text-gray-800 text-sm"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;