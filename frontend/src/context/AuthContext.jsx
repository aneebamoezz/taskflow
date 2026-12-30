import { createContext, useContext } from 'react';
import { useState } from 'react'

const AuthContext = createContext();

// Login "id" bhejta hai, baqi endpoints "_id". Hum hamesha "id" rakhte hain.
const withId = (user) => user ? { ...user, id: user.id || user._id } : null;

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(
        withId(JSON.parse(localStorage.getItem("user")))
    );

    const [token, setToken] = useState(
        localStorage.getItem("token") || null
    )

    const login = (userData, tokenData) => {
        setUser(userData);
        setToken(tokenData);
        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("token", tokenData)
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
    }
    
    const updateUser = (updatedUser) => {
        const newUser = withId(updatedUser);
        setUser(newUser);
        localStorage.setItem("user", JSON.stringify(newUser))
    }

    return (
        <AuthContext.Provider value={{ user, token, login, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)