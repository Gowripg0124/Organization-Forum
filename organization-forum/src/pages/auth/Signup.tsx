import { useState } from "react";
import { signup } from "../../services/auth";
import {
  InputField,
  EmailField,
  PasswordField,
  Button,
} from "../../components/common";

interface Props {
  onClose: () => void;
}

const SignupModel: React.FC<Props> = ({ onClose }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await signup({ name, email, password });
      onClose(); // Close the modal
    } catch (err) {}
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded w-96 shadow-lg">
        <h2 className="text-xl mb-4">Signup</h2>
        <form onSubmit={handleSignup} className="space-y-4">
          <InputField
            label="Name"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            noStyle
          />
          <EmailField
            label="Email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <PasswordField
            label="Password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            show={showPassword}
            toggleShow={() => setShowPassword(!showPassword)}
          />
          <div className="flex justify-end space-x-2">
            <Button
              text="Cancel"
              type="button"
              onClick={onClose}
              variant="secondary"
            />
            <Button
              text="SignUp"
              type="submit"
              // onClick={onClose}
              variant="primary"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupModel;
