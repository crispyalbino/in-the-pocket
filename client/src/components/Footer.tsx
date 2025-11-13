import { Link } from "wouter";
import { Youtube, Instagram, MessageCircle } from "lucide-react";
import { SiTiktok } from "react-icons/si";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-card border-t border-card-border mt-24">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="font-display text-2xl tracking-tight text-primary mb-3">
              IN THE POCKET
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Live drums. Real talk. Weekly.
            </p>
            <div className="flex items-center gap-2">
              <a
                href="https://youtube.com/@inthepocketshow"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-youtube"
              >
                <Button variant="ghost" size="icon" className="min-h-11 min-w-11">
                  <Youtube className="h-5 w-5" />
                </Button>
              </a>
              <a
                href="https://tiktok.com/@taylor.dorothea"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-tiktok"
              >
                <Button variant="ghost" size="icon" className="min-h-11 min-w-11">
                  <SiTiktok className="h-4 w-4" />
                </Button>
              </a>
              <a
                href="https://instagram.com/inthepocketlive"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-instagram"
              >
                <Button variant="ghost" size="icon" className="min-h-11 min-w-11">
                  <Instagram className="h-5 w-5" />
                </Button>
              </a>
              <a
                href="https://discord.streamingartistagency.com"
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-discord"
              >
                <Button variant="ghost" size="icon" className="min-h-11 min-w-11">
                  <MessageCircle className="h-5 w-5" />
                </Button>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wide mb-4">Quick Links</h4>
            <div className="flex flex-col gap-2 text-sm">
              <Link href="/about" data-testid="link-about">
                <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  About
                </span>
              </Link>
              <Link href="/hosts" data-testid="link-hosts">
                <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Hosts
                </span>
              </Link>
              <Link href="/press" data-testid="link-press">
                <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Press
                </span>
              </Link>
              <Link href="/contact" data-testid="link-contact-footer">
                <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Contact
                </span>
              </Link>
            </div>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wide mb-4">Legal</h4>
            <div className="flex flex-col gap-2 text-sm">
              <Link href="/privacy" data-testid="link-privacy">
                <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Privacy Policy
                </span>
              </Link>
              <Link href="/terms" data-testid="link-terms">
                <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                  Terms of Service
                </span>
              </Link>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wide mb-4">Stay Updated</h4>
            <p className="text-sm text-muted-foreground mb-3">
              Get notified about new episodes and special events.
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Enter your email"
                className="flex-1 min-h-11"
                data-testid="input-newsletter"
              />
              <Button variant="default" className="min-h-11" data-testid="button-subscribe">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6 text-center text-sm text-muted-foreground">
          <p data-testid="text-copyright">
            © {currentYear} In The Pocket. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
