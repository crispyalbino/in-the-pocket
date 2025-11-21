import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useEffect } from "react";

interface User {
  id: number;
  name: string;
  role: "ADMIN" | "MOD" | "USER";
}

export function useRequireAdmin() {
  const [, navigate] = useLocation();
  
  const { data: user, isLoading, error } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "ADMIN")) {
      navigate("/");
    }
  }, [user, isLoading, navigate]);

  return { user, isLoading, isAdmin: user?.role === "ADMIN" };
}
