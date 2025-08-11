type Props = {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  error?: string;
  type?: string;
  noStyle?: boolean; // add this
};

const InputField = ({
  label,
  name,
  value,
  onChange,
  disabled,
  error,
  type = "text",
  noStyle = false, // default false
}: Props) => (
  <div>
    <label className="block font-medium mb-1">{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`border px-3 py-2 w-full rounded ${
        noStyle ? "" : "bg-blue-50 border-blue-500"
      }`}
    />
    {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
  </div>
);

export default InputField;
