import { NavLink } from "react-router-dom";

import {
  House,
  ShoppingBag,
  LayoutGrid,
  Sparkles,
  Info,
} from "lucide-react";

import styles from "./MobileBottomNav.module.css";

const navItems = [
  { name: "Home", path: "/", icon: House },
  { name: "Shop", path: "/shop", icon: ShoppingBag },
  { name: "Collections", path: "/collections", icon: LayoutGrid },
  { name: "New Arrivals", path: "/new-arrivals", icon: Sparkles },
  { name: "About", path: "/about", icon: Info },
];

export default function MobileBottomNav() {
  return (
    <nav
      className={styles.bottomNav}
      aria-label="Mobile navigation"
    >
      {navItems.map(({ name, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          end
          className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.active : ""}`
          }
        >
          <div className={styles.iconWrapper}>
            <Icon size={22} strokeWidth={1.7} />
          </div>

          <span className={styles.navLabel}>
            {name}
          </span>
        </NavLink>
      ))}
    </nav>
  );
}