import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type PagePrototypeBannerContextValue = {
  register: () => () => void;
  active: boolean;
};

const PagePrototypeBannerContext = createContext<PagePrototypeBannerContextValue | null>(
  null,
);

export function PagePrototypeBannerProvider({ children }: { children: ReactNode }) {
  const [registrationCount, setRegistrationCount] = useState(0);

  const register = useCallback(() => {
    setRegistrationCount((count) => count + 1);
    return () => setRegistrationCount((count) => Math.max(0, count - 1));
  }, []);

  const value = useMemo(
    () => ({
      register,
      active: registrationCount > 0,
    }),
    [register, registrationCount],
  );

  return (
    <PagePrototypeBannerContext.Provider value={value}>
      {children}
    </PagePrototypeBannerContext.Provider>
  );
}

export function usePagePrototypeBannerActive() {
  return useContext(PagePrototypeBannerContext)?.active ?? false;
}

export function useRegisterPrototypeFormBanner() {
  const context = useContext(PagePrototypeBannerContext);
  if (!context) {
    throw new Error("useRegisterPrototypeFormBanner must be used within PagePrototypeBannerProvider");
  }
  return context.register;
}
