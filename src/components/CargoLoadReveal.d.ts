interface CargoLoadItem {
  id: string | number;
  name: string;
  qty: number;
  weightKg: number;
  dimensions: string;
}

interface CargoLoadRevealProps {
  vehicleType?: "truck" | "van" | "motorbike" | "bicycle";
  orderId?: string;
  customerName?: string;
  agreedPrice?: number;
  currency?: string;
  distanceKm?: number;
  etaMinutes?: number;
  pickupLabel?: string;
  dropoffLabel?: string;
  items?: CargoLoadItem[];
  onStartTrip?: () => void;
  onClose?: () => void;
}

export default function CargoLoadReveal(props: CargoLoadRevealProps): JSX.Element;
