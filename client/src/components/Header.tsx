import { Link, useLocation } from "wouter";
import { Menu, X, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function Header() {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Check if user is logged in as admin
  const { data: authData } = useQuery<{ user: User | null }>({
    queryKey: ['/api/auth/me'],
  });

  const user = authData?.user;
  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/watch", label: "Watch" },
    { href: "/episodes", label: "Episodes" },
    { href: "/sponsors", label: "Sponsors" },
    { href: "/board", label: "Board" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-background/95 backdrop-blur-md border-b border-border" : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" data-testid="link-home-logo">
            <div className="flex items-center gap-2 hover-elevate px-3 py-2 rounded-md transition-all cursor-pointer">
              <h1 className="font-display text-2xl md:text-3xl tracking-tight text-primary">
                IN THE POCKET
              </h1>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" data-testid="nav-desktop">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Button
                  variant={location === link.href ? "secondary" : "ghost"}
                  size="sm"
                  data-testid={`link-${link.label.toLowerCase()}`}
                  className="text-sm font-medium"
                >
                  {link.label}
                </Button>
              </Link>
            ))}
            
            {/* Admin Button or Admin Login */}
            <div className="ml-2 pl-2 border-l border-border">
              {isAdmin ? (
                <Link href="/admin/dashboard">
                  <Button
                    variant="default"
                    size="sm"
                    data-testid="button-admin-dashboard"
                    className="text-sm font-medium"
                  >
                    Admin
                  </Button>
                </Link>
              ) : (
                <a href="/api/auth/discord/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="button-admin-login"
                    className="text-sm font-medium text-muted-foreground hover:text-foreground"
                  >
                    <LogIn className="h-4 w-4 mr-1.5" />
                    Admin Login
                  </Button>
                </a>
              )}
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden min-h-11 min-w-11"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav
            className="lg:hidden border-t border-border py-4 bg-background"
            data-testid="nav-mobile"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <Button
                    variant={location === link.href ? "secondary" : "ghost"}
                    className="w-full justify-start"
                    data-testid={`link-mobile-${link.label.toLowerCase()}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Button>
                </Link>
              ))}
              
              {/* Admin Button or Admin Login (Mobile) */}
              {isAdmin ? (
                <Link href="/admin/dashboard">
                  <Button
                    variant="default"
                    className="w-full justify-start"
                    data-testid="button-mobile-admin-dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Admin
                  </Button>
                </Link>
              ) : (
                <a href="/api/auth/discord/login">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-muted-foreground hover:text-foreground"
                    data-testid="button-mobile-admin-login"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <LogIn className="h-4 w-4 mr-2" />
                    Admin Login
                  </Button>
                </a>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
