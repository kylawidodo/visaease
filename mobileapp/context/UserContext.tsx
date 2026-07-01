import React, { createContext, useState, useContext, useEffect } from 'react';
import { Platform } from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebaseConfig';
import { getCurrentUser } from '../services/authService';

// Web preview-only: lets the screenshot/UI-verification harness seed a passport
// country via `?passport=United%20States`. No effect on native or normal web usage.
const getPreviewPassport = (): string | null => {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    return new URLSearchParams(window.location.search).get('passport');
  } catch {
    return null;
  }
};

interface UserContextType {
  passportCountry: string;
  setPassportCountry: (country: string) => void;
  refreshPassportCountry: () => Promise<void>;
  isLoadingPassportCountry: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [passportCountry, setPassportCountry] = useState<string>('');
  const [isLoadingPassportCountry, setIsLoadingPassportCountry] = useState(true);

  const fetchPassportCountry = async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      setIsLoadingPassportCountry(false);
      return;
    }

    try {
      const userDocRef = doc(db, 'users', currentUser.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setPassportCountry(userData.passportCountry || '');
      }
    } catch (error) {
      console.error('Error fetching user passport country:', error);
    } finally {
      setIsLoadingPassportCountry(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    const preview = getPreviewPassport();
    if (preview) {
      setPassportCountry(preview);
      setIsLoadingPassportCountry(false);
      return;
    }
    fetchPassportCountry();
  }, []);

  const refreshPassportCountry = async () => {
    setIsLoadingPassportCountry(true);
    await fetchPassportCountry();
  };

  return (
    <UserContext.Provider value={{ 
      passportCountry, 
      setPassportCountry, 
      refreshPassportCountry,
      isLoadingPassportCountry 
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}; 