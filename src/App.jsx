import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { supabase } from '../lib/supabase';
import ProfileCompletionModal from './components/ProfileCompletionModal';
import WhatsAppMessagingComponent from './components/WhatsAppMessagingComponent';

function AppContent() {
  const { user, profile, hasCompleteProfile, loading } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    if (!loading && user && !hasCompleteProfile) {
      setShowProfileModal(true);
    }
  }, [user, hasCompleteProfile, loading]);

  const handleProfileComplete = () => {
    setShowProfileModal(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1badc4]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-[#1badc4]">Deliveri</h1>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {profile?.first_name || user.email}
                  </span>
                  <button
                    onClick={async () => {
                      const { error } = await supabase.auth.signOut();
                      if (error) {
                        console.error('Error signing out:', error);
                      }
                    }}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Déconnexion
                  </button>
                </div>
              ) : (
                <span className="text-sm text-gray-500">Non connecté</span>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <WhatsAppMessagingComponent />
      </main>

      {/* Profile Completion Modal */}
      {showProfileModal && (
        <ProfileCompletionModal
          isOpen={showProfileModal}
          onClose={handleProfileComplete}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}


