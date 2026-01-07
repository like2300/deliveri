import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { sendWhatsAppMessageClient } from '../utils/whatsapp';
import ProfileCompletionModal from './ProfileCompletionModal';

const WhatsAppMessagingComponent = () => {
  const { profile, hasCompleteProfile, loading } = useAuth();
  const [message, setMessage] = useState('');
  const [recipientNumber, setRecipientNumber] = useState('');
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    if (!loading) {
      setIsProfileComplete(hasCompleteProfile);
      // Set default recipient to user's phone number if available
      if (profile?.phone_number) {
        setRecipientNumber(profile.phone_number);
      }
    }
  }, [hasCompleteProfile, loading, profile]);

  const handleSendMessage = () => {
    if (!isProfileComplete) {
      setShowProfileModal(true);
      return;
    }

    if (!recipientNumber || !message) {
      alert('Veuillez remplir le numéro de téléphone et le message');
      return;
    }

    // Send WhatsApp message
    sendWhatsAppMessageClient(recipientNumber, message);
  };

  let content;

  if (loading) {
    content = (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1badc4]"></div>
      </div>
    );
  } else if (!isProfileComplete) {
    content = (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <div className="mx-auto bg-yellow-100 rounded-full p-3 w-16 h-16 flex items-center justify-center mb-4">
            <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Profil incomplet</h3>
          <p className="text-gray-600 mb-6">
            Vous devez compléter votre profil pour utiliser cette fonctionnalité.
          </p>
          <button
            onClick={() => setShowProfileModal(true)}
            className="w-full bg-[#1badc4] text-white py-2 px-4 rounded-md hover:bg-[#1799a8] transition duration-200"
          >
            Compléter le profil
          </button>
        </div>
      </div>
    );
  } else {
    content = (
      <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
        <h2 className="text-xl font-bold text-center mb-6">Envoyer un message WhatsApp</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Numéro de téléphone
            </label>
            <input
              type="tel"
              value={recipientNumber}
              onChange={(e) => setRecipientNumber(e.target.value)}
              placeholder="Entrez le numéro (ex: 123456789)"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#1badc4] focus:border-[#1badc4]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Entrez votre message..."
              rows="4"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#1badc4] focus:border-[#1badc4]"
            />
          </div>

          <button
            onClick={handleSendMessage}
            disabled={!recipientNumber || !message}
            className="w-full bg-[#1badc4] text-white py-2 px-4 rounded-md hover:bg-[#1799a8] disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
          >
            Envoyer via WhatsApp
          </button>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-md">
          <h3 className="font-medium text-gray-900 mb-2">Aperçu du message:</h3>
          <p className="text-sm text-gray-600 break-words">
            {message || 'Aucun message saisi'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {content}
      {showProfileModal && (
        <ProfileCompletionModal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </>
  );
};

export default WhatsAppMessagingComponent;