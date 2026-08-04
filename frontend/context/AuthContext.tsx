'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Address } from '@/types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => { success: boolean; message?: string };
  logout: () => void;
  register: (name: string, email: string) => void;
  addAddress: (address: Omit<Address, 'id'>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_USER_KEY = 'gymsuppli_auth_user';

const DEMO_USER: User = {
  id: 'usr-1',
  name: 'John Athlete',
  email: 'john.athlete@example.com',
  phone: '+91 98765 43210',
  role: 'CUSTOMER',
  emailVerified: true,
  addresses: [
    {
      id: 'addr-1',
      fullName: 'John Athlete',
      phone: '+91 98765 43210',
      line1: 'Flat 402, Sunshine Heights',
      line2: 'Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      postalCode: '400050',
      isDefault: true,
    },
  ],
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(AUTH_USER_KEY);
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (err) {
      console.error('Failed to load user', err);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    try {
      if (user) {
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_USER_KEY);
      }
    } catch (err) {
      console.error('Failed to save user state', err);
    }
  }, [user, isInitialized]);

  const login = (email: string, password?: string) => {
    const loggedUser: User = {
      ...DEMO_USER,
      email,
      name: email.includes('@') ? email.split('@')[0].replace('.', ' ') : 'Customer Account',
    };
    setUser(loggedUser);
    return { success: true, message: 'Logged in successfully' };
  };

  const register = (name: string, email: string) => {
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name,
      email,
      role: 'CUSTOMER',
      emailVerified: false,
      addresses: [],
    };
    setUser(newUser);
  };

  const logout = () => {
    setUser(null);
  };

  const addAddress = (addressData: Omit<Address, 'id'>) => {
    if (!user) return;
    const newAddr: Address = {
      ...addressData,
      id: `addr-${Date.now()}`,
    };

    const updatedAddresses = addressData.isDefault
      ? user.addresses.map((a) => ({ ...a, isDefault: false })).concat(newAddr)
      : [...user.addresses, newAddr];

    setUser({
      ...user,
      addresses: updatedAddresses,
    });
  };

  const deleteAddress = (id: string) => {
    if (!user) return;
    setUser({
      ...user,
      addresses: user.addresses.filter((a) => a.id !== id),
    });
  };

  const setDefaultAddress = (id: string) => {
    if (!user) return;
    setUser({
      ...user,
      addresses: user.addresses.map((a) => ({
        ...a,
        isDefault: a.id === id,
      })),
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        register,
        addAddress,
        deleteAddress,
        setDefaultAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
