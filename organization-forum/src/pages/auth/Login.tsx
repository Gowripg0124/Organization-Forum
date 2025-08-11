import React, { useState } from "react";
import { login } from "../../services/auth";
import { useNavigate } from "react-router-dom";
import { EmailField, PasswordField, Button } from "../../components/common";

interface Props {
  onClose: () => void;
  onLogin: (user: any) => void;
}

const LoginModal: React.FC<Props> = ({ onClose, onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await login({ email, password });
    console.log("data", data);
    localStorage.setItem("user", JSON.stringify(data.user));
    localStorage.setItem("token", data.token);
    onLogin(data.user); // Pass user to Header
    onClose(); // Close modal on success
  };

  const handleForgotPassword = () => {
    onClose(); // Close login modal first
    navigate("/forgot-password"); // Go to forgot password route
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded w-96 shadow-lg">
        <h2 className="text-xl mb-4">Login</h2>
        <form onSubmit={handleLogin} className="space-y-4">
          {/* <input
            type="email"
            value={email}
            placeholder="Email"
            onChange={(e) => setEmail(e.target.value)}
            className="border p-2 w-full"
            required
          /> */}
          <EmailField
            label="Email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <div className="relative">
            {/* <input
              type={showPassword ? "text" : "password"}
              value={password}
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
              className="border p-2 w-full"
              required
            /> */}
            <PasswordField
              label="Password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              show={showPassword}
              toggleShow={() => setShowPassword(!showPassword)}
              //   error={passwordErrors.newPassword}
            />
            {/* <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-2 text-sm text-blue-600"
            >
              {showPassword ? "Hide" : "Show"}
            </button> */}
          </div>
          {/* Forgot password link */}
          <div className="text-right">
            {/* <button
              type="button"
              onClick={handleForgotPassword}
              className="text-sm text-blue-600 hover:underline cursor-pointer"
            >
              Forgot Password?
            </button> */}
            <Button
              text="Forgot Password"
              type="button"
              onClick={handleForgotPassword}
              variant="link"
            />
          </div>
          <div className="flex justify-end space-x-2">
            {/* <button
              type="button"
              onClick={onClose}
              className="text-gray-500 px-4 cursor-pointer"
            >
              Cancel
            </button> */}
            <Button
              text="Cancel"
              type="button"
              onClick={onClose}
              variant="secondary"
            />
            {/* <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 cursor-pointer"
            >
              Login
            </button> */}
            <Button
              text="Login"
              type="submit"
              //   onClick={onClose}
              variant="primary"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;
