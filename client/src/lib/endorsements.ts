// Mapping of endorsement brands to their official websites
export const endorsementLinks: Record<string, string> = {
  "Paiste": "https://paiste.com",
  "Evans": "https://evansdrumheads.com",
  "Promark": "https://promark.com",
  "Tamburo": "https://tamburodrums.com",
  "Revolution": "https://revolutiondrums.com",
  "Pearl Drums": "https://pearldrum.com",
  "Zildjian": "https://zildjian.com",
  "Zildjian Cymbals": "https://zildjian.com",
  "Vic Firth": "https://vicfirth.com",
  "Vic Firth Sticks": "https://vicfirth.com",
  "Evans Drumheads": "https://evansdrumheads.com",
  "Remo": "https://remo.com",
  "DW Drums": "https://dwdrums.com",
  "Tama": "https://tamadrum.co.jp",
  "Yamaha": "https://yamaha.com/drums",
  "Sabian": "https://sabian.com",
  "Meinl": "https://meinlcymbals.com",
  "LP": "https://lpmusic.com",
  "Latin Percussion": "https://lpmusic.com",
};

// Get URL for an endorsement brand (case-insensitive)
export function getEndorsementUrl(endorsement: string): string | null {
  // Try exact match first
  if (endorsementLinks[endorsement]) {
    return endorsementLinks[endorsement];
  }
  
  // Try case-insensitive match
  const lowerEndorsement = endorsement.toLowerCase();
  for (const [brand, url] of Object.entries(endorsementLinks)) {
    if (brand.toLowerCase() === lowerEndorsement) {
      return url;
    }
  }
  
  return null;
}
