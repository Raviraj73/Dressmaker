export interface Tailor {
  id: string;
  name: string;
  specialty: string;
  city: string;
  rating: number;
  avatar: string;
  bio: string;
  pricing: string;
  supportedStyles: string[];
  lat?: number;
  lng?: number;
}

export interface Measurements {
  chest?: string;
  waist?: string;
  hips?: string;
  shoulder?: string;
  inseam?: string;
  height?: string;
  unit?: string;
  customerName?: string;
  additionalNotes?: string;
  garmentType?: string;
}

export interface DesignDetails {
  garmentStyle?: string;
  fabricType?: string;
  colorPalette?: string[];
  keyFeatures?: string[];
  estimatedFabricRequired?: string;
  stitchingComplexity?: string;
  description?: string;
}

export interface Message {
  id: string;
  sender: "user" | "tailor" | "system";
  senderName: string;
  text: string;
  timestamp: string;
}

export interface Order {
  id: string;
  customerName: string;
  tailorId: string;
  status: "PENDING" | "ACCEPTED" | "PAYMENT_DONE" | "IN_PROGRESS" | "QUALITY_CHECK" | "DISPATCHED" | "DELIVERED" | "CANCELLED";
  totalAmount: number;
  fabric: string;
  designNotes: string;
  createdAt: string;
  deliveryDate: string;
  measurements?: Measurements;
  tracking?: {
    lat: number;
    lng: number;
    eta: string;
    route: [number, number][];
    currentIndex: number;
  };
  paymentDetails?: {
    transactionId: string;
    method: "card" | "upi" | "netbanking";
    paidAt: string;
  };
}
