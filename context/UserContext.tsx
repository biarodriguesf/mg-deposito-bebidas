import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

type User = {
  nome: string;
};

type UserContextType = {
  user: User | null;
  login: (nome: string) => void;
  logout: () => void;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

type ProviderProps = {
  children: ReactNode;
};

export function UserProvider({ children }: ProviderProps) {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback((nome: string) => {
    setUser({ nome });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
    }),
    [user, login, logout]
  );

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("useUser deve ser usado dentro do UserProvider");
  }

  return context;
}