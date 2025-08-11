type Props = {
  text: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary" | "link";
};

const Button = ({
  text,
  onClick,
  type = "button",
  variant = "primary",
}: Props) => {
  let classes = "";

  if (variant === "primary") {
    classes = "bg-blue-500 text-white";
  } else if (variant === "secondary") {
    classes = "bg-gray-200 text-gray-700";
  } else if (variant === "link") {
    classes = "text-blue-600 hover:underline p-0 bg-transparent";
  }
  
  return (
    <button
      type={type}
      onClick={onClick}
      className={`${classes} px-4 py-2 rounded cursor-pointer`}
    >
      {text}
    </button>
  );
};

export default Button;
