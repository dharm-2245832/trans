import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <header className="h-16 border-b border-white/10 flex items-center px-6 sticky top-0 bg-black/60 backdrop-blur-xl z-50">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center font-bold text-white shadow-lg">
          T
        </div>
        <h1 className="text-xl font-bold gradient-text tracking-wide">Transcripto AI</h1>
      </Link>

      <div className="ml-auto flex items-center gap-4">
        {/* Placeholder for future auth/user info */}
        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
          <span className="text-sm font-medium">U</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
