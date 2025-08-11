import React from "react";

type Props = {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  disabled?: boolean;
  error?: string;
};

const TextareaField = ({
  label,
  name,
  value,
  onChange,
  disabled,
  error,
}: Props) => (
  <div>
    <label className="block font-medium mb-1">{label}</label>
    <textarea
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`border px-3 py-2 w-full rounded ${
        disabled ? "" : "bg-blue-50 border-blue-500"
      }`}
    />
    {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
  </div>
);

export default TextareaField;
