import React, { createContext, useState, useEffect } from 'react';
import localforage from 'localforage';
import { login as loginApi, register as registerApi } from '../api/api';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadUser = async () => {
            const token = await localforage.getItem('token');
            if (token) {
                try {
                    const decodedUser = jwtDecode(token);
                    setUser(decodedUser);
                } catch (error) {
                    console.error("Failed to decode token:", error);
                    await localforage.removeItem('token');
                }
            }
            setLoading(false);
        };
        loadUser();
    }, []);

    const login = async (credentials) => {
        const { data } = await loginApi(credentials);
        await localforage.setItem('token', data.access_token);
        const decodedUser = jwtDecode(data.access_token);
        setUser(decodedUser);
    };

    const register = async (userInfo) => {
        await registerApi(userInfo);
    };

    const logout = async () => {
        await localforage.removeItem('token');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
};
