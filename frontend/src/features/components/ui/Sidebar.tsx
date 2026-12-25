import { useNavigate } from "react-router";
import {
  BadgeCheck,
  CircleAlert,
  CircleCheck,
  CircleUserRound,
  ClipboardList,
  LayoutGrid,
  LogOut,
  Search,
  Shield,
} from "lucide-react";

type SidebarProps = {
  activeItem?: string;
};

const Sidebar = ({ activeItem = "Browse Items" }: SidebarProps) => {
  const navigate = useNavigate();

  const menuItems = [
    { label: "Dashboard", icon: LayoutGrid, path: "/student" },
    { label: "Browse Items", icon: Search, path: "/student/items" },
    { label: "Report Lost Item", icon: CircleAlert, path: "/student/report-lost" },
    { label: "Report Found Item", icon: CircleCheck, path: "/student/report-found" },
    { label: "My Reports", icon: ClipboardList, path: "/student/reports" },
    { label: "My Claims", icon: BadgeCheck, path: "/student/claims" },
    { label: "Profile", icon: CircleUserRound, path: "/student/profile" },
  ];

  return (
    <aside className="sidebar-shell">
      <header className="flex items-center gap-[8px]">
        <div className="sidebar-brand-mark">
          <Shield className="sidebar-icon-md" strokeWidth={2.4} />
        </div>
        <div>
          <h1 className="text-[12px] font-bold leading-none">IntegrITy</h1>
          <p className="mt-[3px] text-[7px] font-semibold leading-none">
            Campus Lost &amp; Found
          </p>
        </div>
      </header>

      <div className="mt-[27px] flex items-center gap-[6px] px-0 text-[8px] font-bold uppercase">
        <span className="h-[6px] w-[6px] rounded-full bg-[#ffc62f]" />
        <span>Member Portal</span>
      </div>

      <nav className="mt-[10px] space-y-[1px]" aria-label="Member portal">
        {menuItems.map(({ label, icon: Icon, path }) => {
          const active = label === activeItem;

          return (
            <button
              key={label}
              type="button"
              onClick={() => navigate(path)}
              className={`sidebar-nav-item ${active ? "sidebar-nav-item-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="sidebar-icon-sm" strokeWidth={2} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-auto pb-[12px]">
        <div className="flex items-center gap-[7px] px-0">
          <div className="sidebar-profile-avatar">
            JD
          </div>
          <div className="min-w-0 leading-none">
            <p className="truncate text-[9px] font-bold leading-tight">Juan Dela Cruz</p>
            <p className="mt-[3px] whitespace-nowrap text-[6.5px] font-medium leading-tight">
              Member (BSIT 3-A · Student)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/login")}
          className="sidebar-logout mt-[10px]"
        >
          <LogOut className="sidebar-icon-xs" strokeWidth={2} />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;