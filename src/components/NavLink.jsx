import { NavLink as RouterNavLink } from "react-router-dom";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

// Accessible wrapper around react-router NavLink
const NavLink = forwardRef(({ className, activeClassName, pendingClassName, to, children, ...props }, ref) => {
    // Ensure meaningful aria-current and keyboard focus styles are preserved
    return (
        <RouterNavLink
            ref={ref}
            to={to}
            className={({ isActive, isPending }) =>
                cn(className, isActive && activeClassName, isPending && pendingClassName)
            }
            aria-current={({ isActive }) => (isActive ? "page" : undefined)}
            {...props}
        >
            {children}
        </RouterNavLink>
    );
});

NavLink.displayName = "NavLink";

export { NavLink };
