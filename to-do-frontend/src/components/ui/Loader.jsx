export default function Loader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-300">
      <div className="text-center">
        <div className="inline-block">
          <div className="w-16 h-16 border-4 border-gray-300/20 border-t-rose-400 rounded-full animate-spin"></div>
        </div>
        <p className="text-stone-400 mt-4 text-lg font-medium">Loading...</p>
      </div>
    </div>
  );
}
