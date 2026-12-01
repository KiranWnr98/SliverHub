import { useEffect, useState } from "react";

function checkLoginStatus(): boolean {
  return (
    localStorage.getItem("isLoggedIn") === "true" ||
    sessionStorage.getItem("isLoggedIn") === "true"
  );
}

export function useLoginStatus() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    checkLoginStatus
  );

  useEffect(() => {
    const updateLoginStatus = () => {
      setIsLoggedIn(checkLoginStatus());
    };

    window.addEventListener(
      "silverhub-auth-changed",
      updateLoginStatus
    );

    window.addEventListener(
      "storage",
      updateLoginStatus
    );

    updateLoginStatus();

    return () => {
      window.removeEventListener(
        "silverhub-auth-changed",
        updateLoginStatus
      );

      window.removeEventListener(
        "storage",
        updateLoginStatus
      );
    };
  }, []);

  return isLoggedIn;
}