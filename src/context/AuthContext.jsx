import React, { createContext, useEffect, useState } from "react";
import api from "../utils/axios"; // Change the path if needed

export const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load user from localStorage when app starts
    useEffect(() => {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }

        setLoading(false);
    }, []);

    // Login
    const login = async (email, password) => {
        try {
            const { data } = await api.post("/auth/login", {
                email,
                password,
            });

            if (data.success) {
                setUser(data.user);

                localStorage.setItem("user", JSON.stringify(data.user));
                localStorage.setItem("token", data.token);
            }

            return data;
        } catch (error) {
            console.error(error.response?.data || error.message);
            throw error;
        }
    };

    //   Register
    const register = async (name, email, password) => {
        try {
            const { data } = await api.post("/auth/register", {
                name,
                email,
                password,
            });

            return data;
        } catch (error) {
            console.error(error.response?.data || error.message);
            throw error;
        }
    };






    // Verify Account OTP
    const verifyOtp = async (email, otp) => {
        try {
            const { data } = await api.post("/auth/verify-otp", {
                email,
                otp,
            });

            if (data.success) {
                setUser(data.user);

                localStorage.setItem("user", JSON.stringify(data.user));
                localStorage.setItem("token", data.token);
            }

            return data;
        } catch (error) {
            console.error(error.response?.data || error.message);
            throw error;
        }
    };

    // Logout
    const logout = () => {
        setUser(null);

        localStorage.removeItem("user");
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                register,
                login,
                verifyOtp,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;