import React from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

type Props = {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  show: boolean;
  toggleShow: () => void;
  error?: string;
};

const PasswordField = ({
  label,
  name,
  value,
  onChange,
  show,
  toggleShow,
  error,
}: Props) => (
  <div className="relative">
    <label className="block font-medium mb-1">{label}</label>
    <input
      type={show ? "text" : "password"}
      name={name}
      value={value}
      onChange={onChange}
      className="border px-3 py-2 w-full rounded"
    />
    <button
      type="button"
      onClick={toggleShow}
      className="absolute right-2 top-8 text-sm text-blue-600 cursor-pointer"
    >
      {show ? <FaEyeSlash size={20} /> : <FaEye size={20} />}{" "}
    </button>
    {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
  </div>
);

export default PasswordField;
