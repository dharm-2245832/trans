import { Link, useLocation } from "react-router-dom";
import { Upload, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

const Sidebar = () => {
  const location = useLocation();

  const links = [
    { name: "Upload", path: "/upload", icon: Upload },
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  ];

  return (
    <aside className="w-64 border-r border-white/10 bg-black/40 backdrop-blur-md hidden md:block">
      <nav className="p-4 space-y-2 mt-4">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname.startsWith(link.path);
          return (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                isActive
                  ? "bg-primary/20 text-primary border border-primary/30 shadow-[0_0_15px_rgba(147,51,234,0.15)]"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              )}
            >
              <Icon size={20} />
              <span className="font-medium">{link.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
