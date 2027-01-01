export type DeliveryFleetVehicle = "truck" | "van" | "motorbike";
export type DeliveryFleetRole = "customer" | "driver";

export interface DeliveryFleetAnimationProps {
  vehicleType?: DeliveryFleetVehicle;
  userRole: DeliveryFleetRole;
  isAccepted: boolean;
  packagingProgress?: number;
  showReplayButton?: boolean;
  onAnimationComplete?: () => void;
  className?: string;
}

export interface DeliveryFleetFallbackNoticeProps {
  userRole: DeliveryFleetRole;
  isAccepted: boolean;
  vehicleLabel: string;
  className?: string;
}

export declare const VEHICLE_IMAGES: Readonly<{
  truck: { src: string; alt: string };
  vanSolid: { src: string; alt: string };
  vanXray: { src: string; alt: string };
  motorbike: { src: string; alt: string };
}>;

export declare function DeliveryFleetAnimation(
  props: DeliveryFleetAnimationProps,
): JSX.Element;

export declare function DeliveryFleetFallbackNotice(
  props: DeliveryFleetFallbackNoticeProps,
): JSX.Element;

export default DeliveryFleetAnimation;
