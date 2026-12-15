export type ListingMode = "buy" | "rent" | "sold";

export type PropertyType = "House" | "Condo" | "Townhouse" | "Lot/Land";

export type ListingBadge = "New" | "Price Drop" | "Open House" | "Sold";

export type AvailabilityStatus = "Available" | "Reserved" | "Sold" | "Rented";

export type ListingAgeFilter = "any" | "today" | "7days" | "30days";

export type SortOption =
  | "recommended"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "sqft-desc";

export type MapLayer =
  | "street"
  | "satellite"
  | "schools"
  | "flood"
  | "commute";

export type AlertFrequency = "instant" | "daily" | "weekly";

export type PaymentMethod =
  | "Bank Transfer"
  | "Bank Financing"
  | "Other Approved Payment";

export interface NearbySchool {
  name: string;
  level: string;
  rating: number;
  distanceKm: number;
}

export interface NearbyPlace {
  name: string;
  category: "Restaurant" | "Grocery" | "Mall" | "Hospital";
  distanceKm: number;
}

export interface PriceHistoryEvent {
  date: string;
  event: "Listed" | "Price Change" | "Sold" | "Tax Assessment";
  price: number;
  note?: string;
}

export interface AgentProfile {
  id: string;
  name: string;
  role: string;
  photo: string;
  bio: string;
  phone: string;
  email: string;
  license: string;
  socialLinks: {
    facebook?: string;
    linkedin?: string;
  };
  status: "Active" | "Inactive";
}

export interface Subdivision {
  id: string;
  name: string;
  city: string;
  barangay: string;
  developer: string;
  description: string;
  amenities: string[];
  bannerImage: string;
  mapX: number;
  mapY: number;
  lat: number;
  lng: number;
}

export interface Property {
  id: number;
  title: string;
  mode: ListingMode;
  availabilityStatus?: AvailabilityStatus;
  featured?: boolean;
  type: PropertyType;
  price: number;
  soldDate?: string;
  address: string;
  barangay: string;
  city: string;
  zip: string;
  subdivisionId?: string;
  schoolDistrict: string;
  beds: number;
  baths: number;
  floorSqm: number;
  floorSqft: number;
  lotSqm: number;
  yearBuilt: number;
  hoaFeeMonthly: number;
  annualPropertyTax: number;
  daysOnMarket: number;
  recommendedScore: number;
  views?: number;
  badges: ListingBadge[];
  images: string[];
  hasMatterport: boolean;
  hasVideo: boolean;
  description: string;
  interiorFeatures: string[];
  exteriorFeatures: string[];
  amenities: string[];
  mapX: number;
  mapY: number;
  lat: number;
  lng: number;
  floodRisk: "Low" | "Moderate" | "High";
  scores: {
    walk: number;
    transit: number;
    bike: number;
  };
  nearbySchools: NearbySchool[];
  nearbyPlaces: NearbyPlace[];
  commuteMinutes: {
    bacolodCapitol: number;
    airportSilay: number;
    upperEast: number;
    smBacolod: number;
  };
  priceHistory: PriceHistoryEvent[];
  agentId?: string;
  agent: {
    name: string;
    role: string;
    phone: string;
    email: string;
    license: string;
  };
}

export interface AutocompleteSuggestion {
  id: string;
  label: string;
  sublabel: string;
  category:
    | "City"
    | "Barangay"
    | "Neighborhood"
    | "ZIP"
    | "Address"
    | "School District";
  queryValue: string;
  mapFocus?: { x: number; y: number };
}

export interface FilterState {
  mode: ListingMode;
  searchQuery: string;
  subdivisionId: string | null;
  minPrice: number | null;
  maxPrice: number | null;
  minBeds: number | null;
  minBaths: number | null;
  propertyTypes: PropertyType[];
  minFloorSqm: number | null;
  maxFloorSqm: number | null;
  minLotSqm: number | null;
  amenities: string[];
  listingAge: ListingAgeFilter;
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: FilterState;
  frequency: AlertFrequency;
  channel: "email" | "browser";
  createdAt: string;
}

export interface ScheduledTour {
  id: string;
  propertyId: number;
  propertyTitle: string;
  propertyAddress: string;
  tourType: "In-Person" | "Video";
  date: string;
  timeSlot: string;
  status: "Confirmed" | "Pending";
  agentName: string;
}

export interface AgentMessage {
  id: string;
  propertyId: number;
  propertyTitle: string;
  agentName: string;
  sender: "user" | "agent";
  text: string;
  timestamp: string;
}

export interface UserProfile {
  id?: string; // Supabase auth user id
  name: string;
  email: string;
  phone: string;
}

export interface ReservationRecord {
  id: string;
  propertyId: number;
  propertyTitle: string;
  propertyPrice: number;
  reservationFee: number;
  date: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  status: "Pending" | "Confirmed" | "Cancelled";
  transactionType?: "buy" | "rent";
}

export interface PaymentRecord {
  id: string;
  refNumber: string;
  propertyId: number;
  propertyTitle: string;
  paymentType: "Reservation Fee" | "Down Payment" | "Installment";
  method: PaymentMethod;
  amountPaid: number;
  remainingBalance: number;
  date: string;
  status: "Pending Verification" | "Verified";
  transactionType?: "buy" | "rent";
}

export interface InquiryLead {
  id: string;
  propertyId: number;
  propertyTitle: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  pipeline: "New" | "Contacted" | "Scheduled" | "Closed" | "Spam";
  notes: string;
  followUpDate?: string;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  targetType: "Property" | "Agent";
  targetName: string;
  author: string;
  rating: number;
  comment: string;
  status: "Pending" | "Approved" | "Hidden";
  date: string;
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  savedCount: number;
  status: "Active" | "Suspended";
  joinedAt: string;
}

export interface SiteSettings {
  heroTitle: string;
  heroSubtitle: string;
  defaultInterestRate: number;
  defaultDownPaymentPct: number;
  defaultLoanTermYears: number;
  currencySymbol: string;
  highlightedNeighborhoods: string[];
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}
