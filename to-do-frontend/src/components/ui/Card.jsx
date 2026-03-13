const Card = ({ children, className }) => {
  return (
    <div
      className={`bg-white rounded-2xl border border-gray-300/50 p-6 shadow-lg hover:shadow-xl transition-shadow duration-300 ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
