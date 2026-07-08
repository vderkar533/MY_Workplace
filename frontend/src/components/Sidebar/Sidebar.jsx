import { Box, Divider } from "@mui/material";
import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiPlusCircle,
  FiClipboard,
  FiBookOpen,
  FiStar,
  FiUsers,
  FiSettings,
  FiBarChart2,
  FiShield,
  FiLayers,
  FiSliders,
  FiHelpCircle,
  FiBriefcase,
  FiFileText,
} from "react-icons/fi";

import { useAuth } from "../../context/AuthContext";
import styles from "./Sidebar.module.css";

const employeeMenus = [
  {
    label: "Overview",
    icon: FiHome,
    to: "/dashboard",
  },
  {
    label: "Create Ticket",
    icon: FiPlusCircle,
    to: "/tickets/create",
  },
  {
    label: "My Tickets",
    icon: FiClipboard,
    to: "/tickets/my",
  },
  {
    label: "Knowledge Base",
    icon: FiBookOpen,
    to: "/knowledge-base",
  },
];

const hrMenus = [
  {
    title: "HR Desk",
    roles: [
      "HR Executive",
      "HR Manager",
      "HR Head",
      "Super Admin",
    ],
    items: [
      {
        label: "Assigned Tickets",
        icon: FiBriefcase,
        to: "/hr-executive/assigned",
      },
      {
        label: "All Tickets",
        icon: FiFileText,
        to: "/hr-manager/all-tickets",
        roles: ["HR Manager", "HR Head", "Super Admin"],
      },
      {
        label: "Escalations",
        icon: FiBarChart2,
        to: "/hr-manager/escalations",
        roles: ["HR Manager", "HR Head"],
      },
    ],
  },
  {
    title: "Administration",
    roles: ["HR Executive", "HR Manager", "HR Head", "Super Admin"],
    items: [
      {
        label: "Employee Master",
        icon: FiUsers,
        to: "/admin/employee-master",
        roles: ["HR Executive", "HR Manager", "HR Head", "Super Admin"],
      },
      {
        label: "Users & Roles",
        icon: FiUsers,
        to: "/admin/users",
        roles: ["HR Head", "HR Manager", "Super Admin"],
      },
      {
        label: "Categories",
        icon: FiLayers,
        to: "/admin/categories",
        roles: ["Super Admin"],
      },
      {
        label: "Sub Categories",
        icon: FiSliders,
        to: "/admin/subcategories",
        roles: ["Super Admin"],
      },
      {
        label: "Workflow",
        icon: FiHelpCircle,
        to: "/admin/workflow",
        roles: ["HR Manager", "HR Head", "Super Admin"],
      },
      {
        label: "FAQ",
        icon: FiBookOpen,
        to: "/admin/faq",
        roles: ["HR Executive", "HR Manager", "HR Head", "Super Admin"],
      },
      {
        label: "Settings",
        icon: FiSettings,
        to: "/admin/settings",
        roles: ["Super Admin"],
      },
      {
        label: "Reports",
        icon: FiBarChart2,
        to: "/admin/reports",
        roles: ["HR Executive", "HR Manager", "HR Head", "Super Admin"],
      },
      {
        label: "Super Admin",
        icon: FiShield,
        to: "/admin/super-admin",
        roles: ["Super Admin"],
      },
    ],
  },
];

function Sidebar({ mobileOpen, setMobileOpen }) {
  const { role } = useAuth();

  const handleLinkClick = () => {
    if (setMobileOpen) {
      setMobileOpen(false);
    }
  };

  return (
    <>
      {mobileOpen && (
        <div className={styles.backdrop} onClick={() => setMobileOpen(false)} />
      )}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.mobileOpen : ''}`}>
        <Box className={styles.brand}>
          <img
            className={styles.logo}
            src="/my_workplace_simple_logo.svg"
            alt="LMEL"
          />

          <div className={styles.brandText}>
            <strong>MY WORKSPACE</strong>
            <span>LMEL HR Ticketing System</span>
          </div>
        </Box>

        <Divider sx={{ borderColor: '#1e293b' }} />

        <div className={styles.sectionTitle}></div>

        <nav className={styles.nav}>
          {employeeMenus
            .filter((item) => {
              if (item.label === "Overview") {
                return role !== "Employee";
              }
              return role === "Employee";
            })
            .map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={handleLinkClick}
                  className={({ isActive }) =>
                    `${styles.button} ${isActive ? styles.active : ""}`
                  }
                >
                  <Icon />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

          {hrMenus
            .filter((group) => !group.roles || group.roles.includes(role))
            .map((group) => (
              <div key={group.title}>
                <div className={styles.sectionTitle}>{group.title}</div>

                {group.items
                  .filter((item) => !item.roles || item.roles.includes(role))
                  .map((item) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={handleLinkClick}
                        className={({ isActive }) =>
                          `${styles.button} ${
                            isActive ? styles.active : ""
                          }`
                        }
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
              </div>
            ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;