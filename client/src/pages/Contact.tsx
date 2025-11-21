import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { PageMeta } from "@/components/PageMeta";
import { Mail, Phone, MapPin } from "lucide-react";
import { useState } from "react";

export default function Contact() {
  const [selectedTab, setSelectedTab] = useState("general");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Will be implemented in phase 3
    alert("Form submission will be implemented in the backend phase");
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Contact Us - In The Pocket"
        description="Get in touch with In The Pocket. Questions about the show, guest appearances, or sponsorship opportunities? We'd love to hear from you."
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
              Get In Touch
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Have a question, want to be a guest, or interested in sponsorship? We'd love to
              hear from you.
            </p>
          </div>
        </section>

        {/* Contact Info */}
        <section className="py-8 bg-card">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Mail className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium break-all" data-testid="text-email">
                    booking@inthepocketlive.com
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Phone className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium" data-testid="text-phone">
                    310-867-9730
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-medium">Los Angeles, CA</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Form */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <Card className="max-w-3xl mx-auto p-6 md:p-8">
              <Tabs value={selectedTab} onValueChange={setSelectedTab}>
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 mb-8">
                  <TabsTrigger value="general" data-testid="tab-general">
                    General
                  </TabsTrigger>
                  <TabsTrigger value="booking" data-testid="tab-booking">
                    Guest Pitch
                  </TabsTrigger>
                  <TabsTrigger value="sponsorship" data-testid="tab-sponsorship">
                    Sponsorship
                  </TabsTrigger>
                  <TabsTrigger value="press" data-testid="tab-press">
                    Press
                  </TabsTrigger>
                </TabsList>

                {/* General Inquiry */}
                <TabsContent value="general">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name">Name *</Label>
                        <Input
                          id="name"
                          required
                          placeholder="Your name"
                          data-testid="input-name"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          placeholder="your@email.com"
                          data-testid="input-email"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        placeholder="What's this about?"
                        data-testid="input-subject"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        required
                        rows={6}
                        placeholder="Your message..."
                        data-testid="textarea-message"
                      />
                    </div>

                    <Button type="submit" size="lg" className="w-full" data-testid="button-submit">
                      Send Message
                    </Button>
                  </form>
                </TabsContent>

                {/* Guest/Booking */}
                <TabsContent value="booking">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="booking-name">Name *</Label>
                        <Input
                          id="booking-name"
                          required
                          placeholder="Your name"
                          data-testid="input-booking-name"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="booking-email">Email *</Label>
                        <Input
                          id="booking-email"
                          type="email"
                          required
                          placeholder="your@email.com"
                          data-testid="input-booking-email"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="booking-bio">Your Bio / Background *</Label>
                      <Textarea
                        id="booking-bio"
                        required
                        rows={4}
                        placeholder="Tell us about yourself and your drumming experience..."
                        data-testid="textarea-booking-bio"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="booking-topic">Proposed Topics *</Label>
                      <Textarea
                        id="booking-topic"
                        required
                        rows={4}
                        placeholder="What would you like to discuss on the show?"
                        data-testid="textarea-booking-topic"
                      />
                    </div>

                    <Button type="submit" size="lg" className="w-full" data-testid="button-submit-booking">
                      Submit Guest Pitch
                    </Button>
                  </form>
                </TabsContent>

                {/* Sponsorship */}
                <TabsContent value="sponsorship">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="sponsor-name">Name *</Label>
                        <Input
                          id="sponsor-name"
                          required
                          placeholder="Your name"
                          data-testid="input-sponsor-name"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="sponsor-email">Email *</Label>
                        <Input
                          id="sponsor-email"
                          type="email"
                          required
                          placeholder="your@email.com"
                          data-testid="input-sponsor-email"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="sponsor-company">Company Name *</Label>
                      <Input
                        id="sponsor-company"
                        required
                        placeholder="Your company"
                        data-testid="input-sponsor-company"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="sponsor-message">Message *</Label>
                      <Textarea
                        id="sponsor-message"
                        required
                        rows={6}
                        placeholder="Tell us about your sponsorship interests..."
                        data-testid="textarea-sponsor-message"
                      />
                    </div>

                    <Button type="submit" size="lg" className="w-full" data-testid="button-submit-sponsor">
                      Request Sponsorship Info
                    </Button>
                  </form>
                </TabsContent>

                {/* Press */}
                <TabsContent value="press">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="press-name">Name *</Label>
                        <Input
                          id="press-name"
                          required
                          placeholder="Your name"
                          data-testid="input-press-name"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="press-email">Email *</Label>
                        <Input
                          id="press-email"
                          type="email"
                          required
                          placeholder="your@email.com"
                          data-testid="input-press-email"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="press-outlet">Publication / Outlet *</Label>
                      <Input
                        id="press-outlet"
                        required
                        placeholder="Your publication"
                        data-testid="input-press-outlet"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="press-inquiry">Press Inquiry *</Label>
                      <Textarea
                        id="press-inquiry"
                        required
                        rows={6}
                        placeholder="What can we help you with?"
                        data-testid="textarea-press-inquiry"
                      />
                    </div>

                    <Button type="submit" size="lg" className="w-full" data-testid="button-submit-press">
                      Submit Press Inquiry
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </Card>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
