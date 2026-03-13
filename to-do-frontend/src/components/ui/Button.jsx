import clsx from "clsx";

const variants = {
  primary:
    "bg-blue-950 text-white hover:bg-blue-900 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
  accent:
    "bg-rose-400 text-white hover:bg-rose-500 hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
  outline:
    "border-2 border-blue-950 text-blue-950 bg-transparent hover:bg-blue-950/5 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
};

const Button = ({ children, variant = "primary", className, ...props }) => {
  return (
    <button
      className={clsx(
        "px-4 py-2 rounded-lg font-semibold transition-all duration-200 transform",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
