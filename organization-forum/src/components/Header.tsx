import { useEffect, useRef, useState } from "react";
import Login from "../pages/auth/Login";
import Signup from "../pages/auth/Signup";
import { FaUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useUserFromStorage } from "../hooks/useUserFromStorage";

function Header() {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [user, setUser] = useState<any>(null); // track logged in user
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useUserFromStorage(setUser);

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    // Add event listeners
    document.addEventListener("mousedown", handleClickOutside);

    // Cleanup both listeners
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("userUpdated"));
    setUser(null);
    setDropdownOpen(false);
    navigate("/"); // <-- navigate to home after logout
  };

  const handleLoginSuccess = (loggedInUser: any) => {
    localStorage.setItem("user", JSON.stringify(loggedInUser));
    window.dispatchEvent(new Event("userUpdated"));
    setUser(loggedInUser); // update user in state
    setShowLogin(false);
  };

  return (
    <>
      <header className="bg-[#393939] shadow-[0_3px_3px_rgba(0,0,0,0.2)] p-4 text-white sticky top-0 z-50">
        <div className="grid grid-cols-[1fr_auto] gap-6 items-center">
          {/* Middle: Search box */}
          <form action="" className="w-full">
            <input
              type="text"
              placeholder="Search..."
              className="w-full px-4 py-2 rounded-md text-black bg-white outline-none"
            />
          </form>

          {/* Right: Auth buttons or Profile */}
          <div className="flex gap-4 items-center relative" ref={dropdownRef}>
            {user ? (
              <div
                className="flex items-center gap-2 cursor-pointer select-none"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <FaUserCircle className="text-2xl" />
                <span>{user.name}</span>
              </div>
            ) : (
              <>
                <button
                  className="px-4 py-2 rounded-md bg-white text-black font-medium hover:bg-gray-200 transition cursor-pointer"
                  onClick={() => setShowLogin(true)}
                >
                  Login
                </button>
                <button
                  className="px-4 py-2 rounded-md bg-blue-500 text-white font-medium hover:bg-blue-600 transition cursor-pointer"
                  onClick={() => setShowSignup(true)}
                >
                  Sign Up
                </button>
              </>
            )}

            {/* Dropdown menu */}
            {dropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-40 bg-white text-black rounded shadow-lg z-50">
                <ul className="flex flex-col">
                  <li>
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-gray-100"
                      onClick={() => {
                        // Future: navigate to profile
                        setDropdownOpen(false);
                        navigate("/profile");
                      }}
                    >
                      Profile
                    </button>
                  </li>
                  <li>
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-gray-100"
                      onClick={() => {
                        // Future: navigate to profile
                        setDropdownOpen(false);
                        navigate("/profile?tab=password");
                      }}
                    >
                      Update Password
                    </button>
                  </li>
                  <li>
                    <button
                      className="w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </header>

      {showLogin && (
        <Login
          onClose={() => setShowLogin(false)}
          onLogin={handleLoginSuccess}
        />
      )}
      {showSignup && <Signup onClose={() => setShowSignup(false)} />}
    </>
  );
}

export default Header;
