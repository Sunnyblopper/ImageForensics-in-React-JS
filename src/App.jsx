import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Component/Navbar/navbar";
import GetStart from "./Component/Getstart/get-start";
import { useEffect, useState } from "react";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
   const location = useLocation();

  useEffect(() => {
  const checkLogin = () => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  };

  checkLogin();

  window.addEventListener("loginStatusChanged", checkLogin);

  return () => {
    window.removeEventListener("loginStatusChanged", checkLogin);
  };
}, []);

  return (
    <>
      <Navbar />
      <Outlet />
      {!isLoggedIn && location.pathname === "/" && <GetStart />}
    </>
  );
}

export default App;
