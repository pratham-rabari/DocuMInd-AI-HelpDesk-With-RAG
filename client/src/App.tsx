import "./App.css";
import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Admin from "./components/Admin/Admin";
import Login from "./components/Login";
import Register from "./components/Register";
import HomePage from "./HomePage";

type SessionStatus = "checking" | "authenticated" | "unauthenticated" | "error";

function App() {
  const [sessionStatus, setSessionStatus] = useState<SessionStatus>("checking");
  const [homePath, setHomePath] = useState<"/" | "/admin">("/");

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/auth/refresh", {
          method: "POST",
          credentials: "include",
          headers: { "X-Requested-With": "app" },
        });

        if (!active) return;
        if (response.ok) {
          const result = await response.json();
                  console.log(result.role,"r");
          if (!active) return;
          setHomePath(result.role === "admin" ? "/admin" : "/");
          setSessionStatus("authenticated");
        } else if (response.status === 401) {
          setHomePath("/");
          setSessionStatus("unauthenticated");
        } else {
          setSessionStatus("error");
        }
      

      } catch {
        if (active) setSessionStatus("error");
      }
    };

    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  if (sessionStatus === "checking") return <p>Checking session...</p>;
  if (sessionStatus === "error") {
    return (
      <p role="alert">
        Could not verify your session. Check the server and try again.
      </p>
    );
  }

  const isAuthenticated = sessionStatus === "authenticated";

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            !isAuthenticated ? (
              <Navigate to="/login" replace />
            ) : homePath === "/admin" ? (
              <Navigate to="/admin" replace />
            ) : (
              <HomePage />
            )
          }
        />
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to={homePath} replace />
            ) : (
              <Login
                onAuthenticated={() => setSessionStatus("authenticated")}
              />
            )
          }
        />
        <Route
          path="/register"
          element={
            isAuthenticated ? <Navigate to={homePath} replace /> : <Register />
          }
        />
        <Route
          path="/admin"
          element={
            !isAuthenticated ? (
              <Navigate to="/login" replace />
            ) : homePath === "/admin" ? (
              <Admin />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="*"
          element={
            <Navigate to={isAuthenticated ? homePath : "/login"} replace />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
