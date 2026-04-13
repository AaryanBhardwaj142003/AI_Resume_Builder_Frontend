import React, { createContext, useState, useEffect } from 'react';
import { jwtDecode } from "jwt-decode"; 

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('jwt_token'));
    const [user, setUser] = useState(null);

    useEffect(() => {
        if (token) {
            localStorage.setItem('jwt_token', token);
            try {
                const decoded = jwtDecode(token);
                // Check if token is expired
                if (decoded.exp * 1000 < Date.now()) {
                    logout();
                } else {
                    setUser(decoded);
                }
            } catch (err) {
                logout();
            }
        } else {
            localStorage.removeItem('jwt_token');
            setUser(null);
        }
    }, [token]);

    const login = (jwt) => {
        setToken(jwt);
    };

    const logout = () => {
        setToken(null);
        window.location.href = "/";
    };

    return (
        <AuthContext.Provider value={{ token, user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
