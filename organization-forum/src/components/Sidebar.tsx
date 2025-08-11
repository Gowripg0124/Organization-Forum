import {
  FaStackOverflow,
  FaHome,
  FaQuestion,
  FaTags,
  FaBookmark,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useUserFromStorage } from "../hooks/useUserFromStorage";
import { useState } from "react";

const Sidebar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [showLogin, setShowLogin] = useState(false);

  useUserFromStorage(setUser);

  const handleLoginSuccess = (loggedInUser: any) => {
    localStorage.setItem("user", JSON.stringify(loggedInUser));
    window.dispatchEvent(new Event("userUpdated"));
    setUser(loggedInUser); // update user in state
    setShowLogin(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("userUpdated"));
    setUser(null);
    navigate("/"); // <-- navigate to home after logout
  };

  return (
    <aside className="w-60 h-screen bg-[#393939] text-white fixed top-0 left-0 shadow-lg">
      <div className="p-5.5 text-xl font-bold border-b border-gray-700">
        <div
          onClick={() => navigate("/")}
          className="flex items-center text-white no-underline cursor-pointer"
        >
          <FaStackOverflow className="text-xl mr-1" />
          <span className="text-[1.2rem] font-light">
            Organization <b className="font-normal ml-[4px]">Forum</b>
          </span>
        </div>
      </div>

      <nav className="mt-4 flex flex-col gap-2 px-4">
        <div
          onClick={() => navigate("/")}
          className="flex items-center gap-3 p-2 hover:bg-gray-700 rounded cursor-pointer"
        >
          <FaHome />
          Home
        </div>

        <div
          onClick={() => navigate("/questions")}
          className="flex items-center gap-3 p-2 hover:bg-gray-700 rounded cursor-pointer"
        >
          <FaQuestion />
          Questions
        </div>

        <div
          onClick={() => navigate("/tags")}
          className="flex items-center gap-3 p-2 hover:bg-gray-700 rounded cursor-pointer"
        >
          <FaTags />
          Tags
        </div>
        {user && (
          <div
            onClick={() => navigate("/saves")}
            className="flex items-center gap-3 p-2 hover:bg-gray-700 rounded cursor-pointer"
          >
            <FaBookmark />
            Saves
          </div>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
