import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaMountain,
  FaClipboardList,
  FaUsers,
  FaImages,
  FaBars,
  FaChevronDown,
  FaStar,
  FaEnvelope,
  FaInfoCircle,
  FaTicketAlt,
  FaRoute,
} from "react-icons/fa";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: <FaHome /> },
  { name: "User Management", path: "/users", icon: <FaUsers /> },
  { name: "Booking Types", path: "/bookingTreks", icon: <FaMountain /> },
  {
    name: "Trek Categories",
    icon: <FaClipboardList />,
    submenu: [
      { name: "Create Trek Category", path: "/categories/create" },
      { name: "Manage Trek Categories", path: "/categories/manage" },
    ],
  },
  {
    name: "Treks / Trips",
    icon: <FaMountain />,
    submenu: [
      { name: "Create Trek", path: "/treks/create" },
      { name: "Manage Treks", path: "/treks/manage" },
       { name: "Manage Trips", path: "/trips/manage" },
    ],
  },
  // {
  //   name: "Trips",
  //   icon: <FaRoute />,
  //   submenu: [
  //     { name: "Create Trip", path: "/trips/create" },
     
  //   ],
  // },
  {
    name: "Stay",
    path: "/stay",
    icon: <FaHome />,
    submenu: [
      { name: "Create Stay", path: "/stay/create" },
      { name: "Manage Stay", path: "/stay/manage" },
    ],
  },
  {
    name: "Bookings",
    path: "/bookings",
    icon: <FaClipboardList />,
    submenu: [
      { name: "All Bookings", path: "/bookings/manage" },
      { name: "Trek Bookings", path: "/bookings/manage?type=Trek" },
      { name: "Trip Bookings", path: "/bookings/manage?type=Trip" },
      { name: "Stay Bookings", path: "/bookings/manage?type=Stay" },
    ],
  },
  {
    name: "Gallery",
    path: "/gallery",
    icon: <FaImages />,
    submenu: [
      { name: "Create Gallery Item", path: "/gallery/create" },
      { name: "Manage Gallery Items", path: "/gallery/manage" },
    ],
  },
  {
    name: "Coupons",
    path: "/coupons",
    icon: <FaTicketAlt />,
    submenu: [
      { name: "Create Coupon", path: "/coupons/create" },
      { name: "Manage Coupons", path: "/coupons/manage" },
    ],
  },
  { name: "Contacts", path: "/contacts", icon: <FaUsers /> },
  {
    name: "User Insights",
    icon: <FaMountain />,
    submenu: [
      { name: "Hero", path: "/userInsights/hero" },
      { name: "Mission and Vision", path: "/userInsights/missionVision" },
      { name: "How it Works", path: "/userInsights/howItWorks" },
      { name: "Why Choose Us", path: "/userInsights/whyChooseUs" },
      { name: "Safety Standards", path: "/userInsights/safetyStandards" },
      { name: "FAQs", path: "/userInsights/faq" },
      { name: "Features", path: "/userInsights/features" },
      { name: "About US", path: "/aboutUs" },
      { name: "Contact US", path: "/contactUs" },
      { name: "Footer", path: "/userInsights/footer" },
    ],
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState("");

  return (
    <aside
      className={`h-screen flex flex-col bg-linear-to-b from-blue-950 to-blue-900 text-white shadow-2xl transition-all duration-300 border-r border-blue-800/50
    ${collapsed ? "w-22" : "w-72"}`}
    >
      {/* HEADER / LOGO + HAMBURGER */}
      <div className="flex items-center justify-between p-6 border-b border-blue-800/50">
        {!collapsed && (
          <div className="flex flex-col">
            <h1 className="text-xl font-black flex items-center gap-3">
              <div className="p-1.5 bg-white rounded-lg shadow-inner">
                <img
                  src="/vatadya_logo.png"
                  alt="Vatadya Logo"
                  className="h-7 w-7 object-contain"
                />
              </div>
              <span className="tracking-tight">
                Admin <span className="text-blue-400">Panel</span>
              </span>
            </h1>
            <p className="text-[10px] text-blue-300/60 uppercase tracking-[0.3em] mt-2 font-bold">
              Management Suite
            </p>
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2.5 rounded-xl hover:bg-white/10 transition-all active:scale-95 text-blue-200 hover:text-white"
        >
          <FaBars size={18} />
        </button>
      </div>

      {/* NAV */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
        {menuItems.map((item) =>
          item.submenu ? (
            <div key={item.name} className="space-y-1">
              {/* Parent Button */}
              <button
                onClick={() =>
                  setOpenSubmenu(openSubmenu === item.name ? "" : item.name)
                }
                className={`flex items-center justify-between w-full px-5 py-3.5 rounded-2xl transition-all duration-300 group
                ${
                  openSubmenu === item.name
                    ? "bg-blue-600/20 text-blue-100 shadow-inner"
                    : "text-blue-300/80 hover:bg-white/5 hover:text-white"
                }
                ${collapsed ? "justify-center px-0" : ""}`}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`text-xl transition-transform duration-300 group-hover:scale-110 ${
                      openSubmenu === item.name ? "text-blue-400" : ""
                    }`}
                  >
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className="font-semibold tracking-wide">
                      {item.name}
                    </span>
                  )}
                </div>
                {!collapsed && (
                  <FaChevronDown
                    className={`text-xs transition-transform duration-500 ${
                      openSubmenu === item.name
                        ? "rotate-180 text-blue-400"
                        : "opacity-40"
                    }`}
                  />
                )}
              </button>

              {/* Submenu */}
              {!collapsed && openSubmenu === item.name && (
                <div className="ml-9 mt-1 flex flex-col space-y-1 border-l border-blue-800/50 pl-4 py-1">
                  {item.submenu.map((sub) => (
                    <NavLink
                      key={sub.name}
                      to={sub.path}
                      className={({ isActive }) =>
                        `px-4 py-2.5 rounded-xl text-sm transition-all duration-200
                        ${
                          isActive
                            ? "bg-blue-600 text-white font-bold shadow-lg shadow-blue-900/40"
                            : "text-blue-300/60 hover:text-white hover:bg-white/5"
                        }`
                      }
                    >
                      {sub.name}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <NavLink
              key={item.name}
              to={item.path}
              end
              className={({ isActive }) =>
                `flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 group
                ${
                  isActive
                    ? "bg-blue-600 text-white shadow-xl shadow-blue-950/50 font-bold"
                    : "text-blue-300/80 hover:bg-white/5 hover:text-white"
                }
                ${collapsed ? "justify-center px-0" : ""}`
              }
            >
              <span
                className={`text-xl transition-transform duration-300 group-hover:scale-110`}
              >
                {item.icon}
              </span>
              {!collapsed && (
                <span className="font-semibold tracking-wide">{item.name}</span>
              )}
            </NavLink>
          ),
        )}
      </nav>
    </aside>
  );
}
