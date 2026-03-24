import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const loginAsStaff = () => setUser({ role: 'staff', name: 'Staff User' });
  const loginAsPatient = () => setUser({ role: 'patient', name: 'Chidi Okeke', patientId: 1 });
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, loginAsStaff, loginAsPatient, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
