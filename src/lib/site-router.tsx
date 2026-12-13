/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

export type MatchedRoute =
  | { name: "home" }
  | { name: "collections" }
  | { name: "product"; productId: string }
  | { name: "account" }
  | { name: "checkout" }
  | { name: "info" }
  | { name: "admin" }
  | { name: "not-found" };

type RouterContextValue = {
  route: MatchedRoute;
  path: string;
  search: string;
  searchParams: URLSearchParams;
  href: (to: string) => string;
  navigate: (to: string) => void;
};

const BASE_PATH =
  import.meta.env.BASE_URL === "/" ? "" : import.meta.env.BASE_URL.replace(/\/$/, "");

const RouterContext = createContext<RouterContextValue | null>(null);

function normalizePath(pathname: string) {
  let nextPath = pathname;

  if (BASE_PATH) {
    if (nextPath === BASE_PATH) {
      nextPath = "/";
    } else if (nextPath.startsWith(`${BASE_PATH}/`)) {
      nextPath = nextPath.slice(BASE_PATH.length);
    }
  }

  if (nextPath.length > 1 && nextPath.endsWith("/")) {
    nextPath = nextPath.slice(0, -1);
  }

  return nextPath || "/";
}

function matchRoute(pathname: string): MatchedRoute {
  const normalized = normalizePath(pathname);

  if (normalized === "/") {
    return { name: "home" };
  }
  if (normalized === "/collections") {
    return { name: "collections" };
  }
  if (normalized === "/account") {
    return { name: "account" };
  }
  if (normalized === "/checkout") {
    return { name: "checkout" };
  }
  if (normalized === "/info") {
    return { name: "info" };
  }
  if (normalized === "/admin") {
    return { name: "admin" };
  }
  if (normalized.startsWith("/product/")) {
    const productId = decodeURIComponent(normalized.slice("/product/".length));
    if (productId && !productId.includes("/")) {
      return { name: "product", productId };
    }
  }

  return { name: "not-found" };
}

function splitTarget(to: string): { pathname: string; search: string; hash: string } {
  let rest = to;
  let hash = "";
  let search = "";

  const hashIndex = rest.indexOf("#");
  if (hashIndex >= 0) {
    hash = rest.slice(hashIndex);
    rest = rest.slice(0, hashIndex);
  }

  const queryIndex = rest.indexOf("?");
  if (queryIndex >= 0) {
    search = rest.slice(queryIndex);
    rest = rest.slice(0, queryIndex);
  }

  const pathname = rest.startsWith("/") ? rest : `/${rest}`;
  return { pathname, search, hash };
}

function hrefForTarget(to: string) {
  const { pathname, search, hash } = splitTarget(to);
  const basePrefix = !BASE_PATH
    ? pathname
    : pathname === "/"
      ? `${BASE_PATH}/`
      : `${BASE_PATH}${pathname}`;
  return `${basePrefix}${search}${hash}`;
}

function currentLocationState() {
  if (typeof window === "undefined") {
    return { path: "/", search: "" };
  }
  return {
    path: normalizePath(window.location.pathname),
    search: window.location.search,
  };
}

export function SpaRouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState(() => currentLocationState());

  useEffect(() => {
    const handlePopState = () => {
      setLocation(currentLocationState());
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (typeof window === "undefined") {
      return;
    }

    const nextHref = hrefForTarget(to);
    const { hash } = splitTarget(to);

    if (
      `${window.location.pathname}${window.location.search}${window.location.hash}` !== nextHref
    ) {
      window.history.pushState({}, "", nextHref);
      setLocation(currentLocationState());
    }

    if (hash) {
      const targetId = hash.slice(1);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);

  const value = useMemo<RouterContextValue>(() => {
    const route = matchRoute(location.path);
    const searchParams = new URLSearchParams(location.search);

    return {
      route,
      path: location.path,
      search: location.search,
      searchParams,
      href: hrefForTarget,
      navigate,
    };
  }, [location.path, location.search, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useSpaRouter() {
  const context = useContext(RouterContext);

  if (!context) {
    throw new Error("useSpaRouter must be used inside SpaRouterProvider");
  }

  return context;
}

type RouterLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  activeClassName?: string;
  exact?: boolean;
};

export function RouterLink({
  to,
  activeClassName,
  exact = false,
  className,
  onClick,
  ...props
}: RouterLinkProps) {
  const { path, search, href, navigate } = useSpaRouter();
  const target = splitTarget(to);
  const isActive = exact
    ? path === target.pathname && search === target.search
    : path === target.pathname && (!target.search || search === target.search);
  const { ["aria-current"]: ariaCurrent, ...restProps } = props;

  return (
    <a
      href={href(to)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) {
          return;
        }
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.altKey ||
          event.shiftKey
        ) {
          return;
        }
        event.preventDefault();
        navigate(to);
      }}
      className={cn(className, isActive && activeClassName)}
      aria-current={isActive ? "page" : ariaCurrent}
      {...restProps}
    />
  );
}
