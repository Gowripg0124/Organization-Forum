import { useEffect } from 'react';

export const useUserFromStorage = (setUser: (user: any) => void) => {
  useEffect(() => {
    const loadUser = () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    };

    loadUser(); // initial load

    const handleUserUpdate = () => {
      loadUser(); // on custom event
    };

    window.addEventListener("userUpdated", handleUserUpdate);

    return () => {
      window.removeEventListener("userUpdated", handleUserUpdate);
    };
  }, [setUser]);
};
