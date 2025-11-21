import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { GuestCard } from "@/components/GuestCard";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageMeta } from "@/components/PageMeta";
import { Search } from "lucide-react";
import { useState } from "react";

export default function Guests() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInstrument, setSelectedInstrument] = useState("all");

  // Mock data - will be connected to backend in phase 3
  const guests = Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    slug: `guest-${i + 1}`,
    name: `Guest Artist ${i + 1}`,
    photo: null,
    bio: `Professional drummer with over ${10 + i} years of experience. Known for innovative techniques and creative performances.`,
    instrument: i % 3 === 0 ? "Drums" : i % 3 === 1 ? "Percussion" : "Kit",
    episodeCount: Math.floor(Math.random() * 5) + 1,
    links: {
      website: "https://example.com",
      youtube: "https://youtube.com",
    },
  }));

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Guest Artists - In The Pocket"
        description="Discover legendary drummers and rising stars who've appeared on the show. Explore their episodes, techniques, and stories. Find your next drumming inspiration."
        keywords="guest drummers, professional percussionists, drum artists, drumming guests, famous drummers"
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
              Guests
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Explore our guest directory and discover your new favorite drummers.
            </p>
          </div>
        </section>

        {/* Filters */}
        <section className="sticky top-16 z-40 bg-background/95 backdrop-blur-md border-b border-border">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search guests..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-search-guests"
                />
              </div>

              <Select value={selectedInstrument} onValueChange={setSelectedInstrument}>
                <SelectTrigger className="w-full md:w-48" data-testid="select-instrument">
                  <SelectValue placeholder="Instrument" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Instruments</SelectItem>
                  <SelectItem value="drums">Drums</SelectItem>
                  <SelectItem value="percussion">Percussion</SelectItem>
                  <SelectItem value="kit">Kit</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* Guests Grid */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {guests.map((guest) => (
                <GuestCard key={guest.id} {...guest} />
              ))}
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
