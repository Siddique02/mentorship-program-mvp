import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";

export default function Navbar({ userName }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <header className="w-full fixed top-3 left-3 right-3 bg-slate-800 border border-slate-700 rounded-2xl shadow-lg max-w-[calc(100%-1.5rem)]">
      <div className="px-6 h-16 flex items-center justify-between">
        {/* Left: Logo / App Name */}
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Logo" className="h-14 w-14 animate-logo" />
          <span className="text-white font-bold text-lg hidden sm:block">
            Mentorship Program
          </span>
        </div>

        {/* Right: User info + Logout */}
        <div className="flex items-center gap-4">
          <span className="text-slate-300 font-medium hidden sm:block">
            {userName}
          </span>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
