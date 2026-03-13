import clsx from "clsx";

const Input = ({ label, error, className, ...props }) => {
  return (
    <div className="w-full space-y-2">
      {label && (
        <label className="text-sm font-semibold text-blue-950">{label}</label>
      )}
      <input
        className={clsx(
          "w-full px-4 py-3 rounded-lg border-2 transition-all duration-200",
          error
            ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200"
            : "border-gray-300 bg-white text-gray-900 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20",
          className,
        )}
        {...props}
      />
      {error && (
        <p className="text-red-500 text-sm font-medium mt-1">{error}</p>
      )}
    </div>
  );
};

export default Input;
