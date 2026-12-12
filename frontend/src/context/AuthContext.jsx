import React, {
  createContext,
  useState,
  useEffect,
} from "react";

/* =========================
   CREATE CONTEXT
========================= */
export const AuthContext =
  createContext();

/* =========================
   PROVIDER
========================= */
const AuthProvider = ({
  children,
}) => {

  /* USER STATE */
  // Read the stored user synchronously so protected routes don't bounce
  // to /auth on refresh or deep links (e.g. /dashboard?activity=breathing).
  const [user, setUser] =
    useState(() => {
      try {
        return JSON.parse(localStorage.getItem("user") || "null");
      } catch {
        return null;
      }
    });

  const [loading, setLoading] =
    useState(true);

  /* =========================
     LOAD USER ON START
  ========================= */
  useEffect(() => {

    try {

      const storedUser =
        localStorage.getItem("user");

      if (storedUser) {

        const parsedUser =
          JSON.parse(storedUser);

        setUser(parsedUser);
      }

    } catch (error) {

      console.log(
        "Auth load error:",
        error
      );

      localStorage.removeItem("user");
    }

    setLoading(false);

  }, []);

  /* =========================
     LOGIN
  ========================= */
  const login = (userData) => {

    if (!userData) return;

    localStorage.setItem(
      "user",
      JSON.stringify(userData)
    );

    setUser(userData);
  };

  /* =========================
     LOGOUT
  ========================= */
  const logout = () => {

    localStorage.removeItem("user");

    setUser(null);
  };

  /* =========================
     UPDATE USER
  ========================= */
  const updateUser = (
    updatedData
  ) => {

    const updatedUser = {
      ...user,
      ...updatedData,
    };

    localStorage.setItem(
      "user",
      JSON.stringify(updatedUser)
    );

    setUser(updatedUser);
  };

  /* =========================
     CONTEXT VALUE
  ========================= */
  const value = {

    user,

    loading,

    isLoggedIn: !!user,

    login,

    logout,

    updateUser,
  };

  return (

    <AuthContext.Provider
      value={value}
    >

      {children}

    </AuthContext.Provider>

  );
};

export default AuthProvider;