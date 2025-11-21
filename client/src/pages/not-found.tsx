import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { PageMeta } from "@/components/PageMeta";
import { AlertCircle, Home, Search, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

export default function NotFound() {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/episodes?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PageMeta
        title="404 - Page Not Found | In The Pocket"
        description="The page you're looking for doesn't exist. Explore our episodes, highlights, and more."
      />
      <Header />
      
      <div className="flex-1 flex items-center justify-center px-4 pt-16">
        <div className="max-w-2xl w-full text-center">
          {/* Error Icon */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
              <div className="relative bg-primary/10 p-8 rounded-full">
                <AlertCircle className="h-24 w-24 text-primary" />
              </div>
            </div>
          </div>

          {/* Error Message */}
          <h1 className="font-display text-6xl md:text-8xl tracking-tight mb-4 text-primary">
            404
          </h1>
          <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-4">
            Page Not Found
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
            The page you're looking for doesn't exist or has been moved. Let's get you back on track.
          </p>

          {/* Quick Search */}
          <Card className="p-6 mb-6">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search episodes or guests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
              <Button type="submit" data-testid="button-search">
                Search
              </Button>
            </form>
          </Card>

          {/* Navigation Links */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button variant="default" size="lg" data-testid="button-home">
                <Home className="mr-2 h-5 w-5" />
                Go Home
              </Button>
            </Link>
            <Link href="/episodes">
              <Button variant="outline" size="lg" data-testid="button-episodes">
                Browse Episodes
              </Button>
            </Link>
            <Link href="/watch">
              <Button variant="outline" size="lg" data-testid="button-watch">
                Watch Live
              </Button>
            </Link>
          </div>

          {/* Back Button */}
          <Button
            variant="ghost"
            onClick={() => window.history.back()}
            className="mt-6"
            data-testid="button-back"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
