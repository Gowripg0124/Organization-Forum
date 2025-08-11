import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { ResetPassword } from "../../services/auth";
import { PasswordField, Button } from "../../components/common";
import { useNavigate } from "react-router-dom";

const ResetPasswordModule = () => {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    await ResetPassword(password, token);
    // Redirect to home
    navigate("/");
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Reset Password</h2>
      <form onSubmit={handleReset} className="space-y-4">
        <PasswordField
          label="New Password"
          name="newPassword"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          show={showPassword}
          toggleShow={() => setShowPassword(!showPassword)}
        />
        <Button text="Set New Password" type="submit" variant="primary" />
      </form>
    </div>
  );
};

export default ResetPasswordModule;
