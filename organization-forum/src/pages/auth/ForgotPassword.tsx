import React, { useState } from "react";
import { requestPasswordReset } from "../../services/auth";
import { EmailField, Button } from "../../components/common";
import { useNavigate } from "react-router-dom";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await requestPasswordReset(email);
    navigate("/");
  };

  return (
    <div className="max-w-md mx-auto mt-20 bg-white shadow rounded p-6">
      {/* <div className="max-w-md mx-auto mt-10"> */}
      <h2 className="text-xl font-semibold mb-4">Forgot Password</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <EmailField
          label="Email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button
          text="Send Reset Link"
          type="submit"
          //   onClick={onClose}
          variant="primary"
        />
      </form>
      {/* </div> */}
    </div>
  );
};

export default ForgotPassword;
