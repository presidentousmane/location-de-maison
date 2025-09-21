import { Redirect } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import LoadingSpinner from '../components/LoadingSpinner';
import { auth } from '../services/firebase';

export default function Index() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  // Redirection vers les onglets si connecté, vers welcome sinon
  return <Redirect href={user ? "/(tabs)" : "/welcome"} />;
}