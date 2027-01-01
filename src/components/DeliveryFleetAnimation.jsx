import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Keep every vehicle image path in one place so asset updates are easy to review.
 * These are local files served from the frontend's public/images folder.
 */
export const VEHICLE_IMAGES = Object.freeze({
  truck: {
    src: "/images/orion-z5-truck.png",
    alt: "Photorealistic side-profile semi-truck with an orange cargo trailer and stacked boxes",
  },
  vanSolid: {
    src: "/images/nova-c3-van-solid.png",
    alt: "Photorealistic white cargo van with closed, opaque body panels",
  },
  vanXray: {
    src: "/images/nova-c3-van-xray.png",
    alt: "Photorealistic white cargo van with a transparent cutaway showing stacked boxes",
  },
  motorbike: {
    src: "/images/zypher-x1-bike.png",
    alt: "Photorealistic side-profile delivery motorbike with a rear cargo box",
  },
});

/**
 * @typedef {"truck" | "van" | "motorbike"} DeliveryFleetVehicle
 */

/**
 * @typedef {"customer" | "driver"} DeliveryFleetRole
 */

/**
 * @typedef {Object} DeliveryFleetAnimationProps
 * @property {DeliveryFleetVehicle} [vehicleType="van"] Vehicle whose local photo is shown.
 * @property {DeliveryFleetRole} userRole Labels the panel for the customer or driver.
 * @property {boolean} isAccepted Starts packaging only after the backend confirms assignment.
 * @property {number} [packagingProgress] Optional 0–100 van reveal value; values are clamped.
 * @property {boolean} [showReplayButton=false] Adds a QA replay control after acceptance.
 * @property {() => void} [onAnimationComplete] Runs once when this acceptance cycle finishes.
 * @property {string} [className] Extra classes for the outer panel.
 */

/**
 * Shows a photorealistic delivery vehicle and starts its animation only after acceptance.
 *
 * The van's solid and transparent photos must have matching dimensions so they line up.
 *
 * @param {DeliveryFleetAnimationProps} props
 * @returns {JSX.Element}
 */
export function DeliveryFleetAnimation({
  vehicleType = "van",
  userRole,
  isAccepted,
  packagingProgress,
  showReplayButton = false,
  onAnimationComplete,
  className = "",
}) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const [isPackaging, setIsPackaging] = useState(false);
  const [vehicleEntered, setVehicleEntered] = useState(true);
  const [vanXrayVisible, setVanXrayVisible] = useState(false);
  const [failedImages, setFailedImages] = useState({});
  const [replayKey, setReplayKey] = useState(0);
  const timerIdsRef = useRef(new Set());
  const mountedRef = useRef(false);
  const acceptanceCycleRef = useRef(0);
  const animationRunRef = useRef(0);
  const completedCycleRef = useRef(null);
  const onCompleteRef = useRef(onAnimationComplete);

  const hasProgressOverride = typeof packagingProgress === "number";
  const clampedProgress = hasProgressOverride
    ? Number.isFinite(packagingProgress)
      ? Math.min(100, Math.max(0, packagingProgress))
      : 0
    : null;
  const showXray = hasProgressOverride
    ? (clampedProgress || 0) / 100
    : vanXrayVisible
      ? 1
      : 0;
  const vehicleLabel = vehicleType === "truck"
    ? "Truck"
    : vehicleType === "motorbike"
      ? "Motorbike"
      : "Van";
  const viewLabel = userRole === "customer" ? "Send Parcel View" : "Deliver Parcel View";
  const acceptedCaption = userRole === "customer"
    ? "Driver Accepted! Packaging your parcel..."
    : "Delivery Accepted! Preparing your cargo...";
  const animationIsLive = isAccepted && isPackaging;
  const vanSolidOpacity = animationIsLive ? 1 - showXray : 1;
  const vanXrayOpacity = animationIsLive ? showXray : 0;
  const activeImageUnavailable = vehicleType === "van"
    ? (animationIsLive && vanXrayOpacity > vanSolidOpacity
      ? failedImages.vanXray
      : failedImages.vanSolid)
    : failedImages[vehicleType];

  const clearPendingTimers = useCallback(() => {
    for (const timerId of timerIdsRef.current) {
      window.clearTimeout(timerId);
    }
    timerIdsRef.current.clear();
  }, []);

  const finishCycle = useCallback((cycle, run) => {
    if (
      !mountedRef.current
      || acceptanceCycleRef.current !== cycle
      || animationRunRef.current !== run
      || completedCycleRef.current === cycle
    ) {
      return;
    }

    completedCycleRef.current = cycle;
    onCompleteRef.current?.();
  }, []);

  const markImageFailed = useCallback((imageKey) => {
    setFailedImages((current) => ({ ...current, [imageKey]: true }));
  }, []);

  useEffect(() => {
    onCompleteRef.current = onAnimationComplete;
  }, [onAnimationComplete]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearPendingTimers();
    };
  }, [clearPendingTimers]);

  // A rejected, cancelled, or reassigned order starts a fresh standby cycle.
  useEffect(() => {
    acceptanceCycleRef.current += 1;
    completedCycleRef.current = null;
    setIsPackaging(isAccepted);
    setVehicleEntered(!isAccepted);
    setVanXrayVisible(false);
  }, [isAccepted]);

  // Keep the image fallback state tied to the selected local asset.
  useEffect(() => {
    setFailedImages({});
  }, [vehicleType]);

  useEffect(() => {
    clearPendingTimers();
    const cycle = acceptanceCycleRef.current;
    const run = animationRunRef.current + 1;
    animationRunRef.current = run;

    if (!isAccepted) {
      setIsPackaging(false);
      setVehicleEntered(true);
      setVanXrayVisible(false);
      return clearPendingTimers;
    }

    setIsPackaging(true);
    setVanXrayVisible(false);

    const schedule = (callback, delay) => {
      const timerId = window.setTimeout(() => {
        timerIdsRef.current.delete(timerId);
        if (
          !mountedRef.current
          || acceptanceCycleRef.current !== cycle
          || animationRunRef.current !== run
        ) {
          return;
        }
        callback();
      }, delay);
      timerIdsRef.current.add(timerId);
      return timerId;
    };

    const complete = () => finishCycle(cycle, run);

    if (prefersReducedMotion) {
      setVehicleEntered(true);
      setVanXrayVisible(true);
      if (vehicleType !== "van" || !hasProgressOverride) complete();
      return clearPendingTimers;
    }

    if (vehicleType === "van") {
      if (hasProgressOverride) {
        setVehicleEntered(true);
        return clearPendingTimers;
      }

      setVehicleEntered(true);
      schedule(() => {
        setVanXrayVisible(true);
        schedule(complete, 1000);
      }, 800);
      return clearPendingTimers;
    }

    const entranceDuration = vehicleType === "truck" ? 1000 : 700;
    setVehicleEntered(false);
    schedule(() => {
      setVehicleEntered(true);
      schedule(complete, entranceDuration);
    }, 32);
    return clearPendingTimers;
  }, [
    clearPendingTimers,
    finishCycle,
    hasProgressOverride,
    isAccepted,
    prefersReducedMotion,
    replayKey,
    vehicleType,
  ]);

  // Backend progress directly controls the van cutaway when supplied.
  useEffect(() => {
    if (
      isAccepted
      && vehicleType === "van"
      && hasProgressOverride
      && clampedProgress === 100
    ) {
      finishCycle(acceptanceCycleRef.current, animationRunRef.current);
    }
  }, [clampedProgress, finishCycle, hasProgressOverride, isAccepted, vehicleType]);

  const vehicleMotionDuration = prefersReducedMotion
    ? "0ms"
    : vehicleType === "truck"
      ? "1000ms"
      : "700ms";
  const entranceTransform = vehicleEntered
    ? `translateX(0) scale(${vehicleType === "motorbike" ? 1.05 : 1})`
    : `translateX(${vehicleType === "truck" ? "-2.5rem" : "-3rem"}) scale(1)`;
  const entranceOpacity = vehicleEntered ? 1 : vehicleType === "truck" ? 0.7 : 0.8;
  const entranceTransition = prefersReducedMotion
    ? "none"
    : `opacity ${vehicleMotionDuration} ease-out, transform ${vehicleMotionDuration} ease-out`;
  const vanTransition = prefersReducedMotion
    ? "none"
    : "opacity 1000ms ease-in-out, transform 1000ms ease-in-out";

  return (
    <section className={`overflow-hidden rounded-[22px] border border-[#E7E9ED] bg-white shadow-[0_8px_24px_rgba(17,19,21,0.05)] ${className}`.trim()}>
      <header className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <div>
          <h2 className="text-sm font-extrabold text-[#111315]">{viewLabel}</h2>
          <p className="mt-0.5 text-[10px] font-semibold text-[#737B86]">{vehicleLabel} delivery</p>
        </div>
        <span
          className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
            animationIsLive ? "bg-[#FFF3D9] text-[#78520E]" : "bg-[#F3F4F6] text-[#515965]"
          }`}
        >
          {animationIsLive ? "Live Packaging" : "Standby"}
        </span>
      </header>

      <div className="relative h-[280px] overflow-hidden bg-[linear-gradient(180deg,#F8FAFC_0%,#EDF1F4_72%,#E4E8EC_100%)] sm:h-[320px]">
        <span className="absolute right-4 top-4 rounded-full border border-white/80 bg-white/80 px-2.5 py-1 text-[9px] font-bold text-[#515965] shadow-sm">
          {vehicleType === "motorbike" ? "Delivery bike" : `${vehicleLabel} cargo`}
        </span>

        <div aria-hidden="true" className="absolute bottom-5 left-5 right-5 h-px bg-[#AEB6BE]" />

        {vehicleType === "van" ? (
          <div className="absolute bottom-5 left-1/2 h-[74%] w-[92%] -translate-x-1/2">
            {!failedImages.vanSolid && (
              <img
                src={VEHICLE_IMAGES.vanSolid.src}
                alt={VEHICLE_IMAGES.vanSolid.alt}
                draggable={false}
                decoding="async"
                onError={() => markImageFailed("vanSolid")}
                aria-hidden={vanSolidOpacity < 0.5}
                className="absolute inset-0 h-full w-full select-none object-contain object-bottom drop-shadow-[0_10px_12px_rgba(17,19,21,0.18)]"
                style={{
                  opacity: vanSolidOpacity,
                  transform: "scale(1)",
                  transition: vanTransition,
                }}
              />
            )}
            {!failedImages.vanXray && (
              <img
                src={VEHICLE_IMAGES.vanXray.src}
                alt={VEHICLE_IMAGES.vanXray.alt}
                draggable={false}
                decoding="async"
                onError={() => markImageFailed("vanXray")}
                aria-hidden={vanXrayOpacity < 0.5}
                className="absolute inset-0 h-full w-full select-none object-contain object-bottom drop-shadow-[0_10px_12px_rgba(17,19,21,0.18)]"
                style={{
                  opacity: vanXrayOpacity,
                  transform: `scale(${1 + 0.02 * vanXrayOpacity})`,
                  transition: vanTransition,
                }}
              />
            )}
          </div>
        ) : (
          <div
            className="absolute bottom-5 left-1/2 h-[74%] w-[92%] -translate-x-1/2"
            style={{
              opacity: isAccepted ? entranceOpacity : 1,
              transform: `translateX(-50%) ${isAccepted ? entranceTransform : "translateX(0) scale(1)"}`,
              transition: entranceTransition,
            }}
          >
            {!failedImages[vehicleType] && (
              <img
                src={VEHICLE_IMAGES[vehicleType].src}
                alt={VEHICLE_IMAGES[vehicleType].alt}
                draggable={false}
                decoding="async"
                onError={() => markImageFailed(vehicleType)}
                className="h-full w-full select-none object-contain object-bottom drop-shadow-[0_10px_12px_rgba(17,19,21,0.18)]"
              />
            )}
          </div>
        )}

        {activeImageUnavailable && (
          <p role="status" className="absolute inset-x-5 bottom-12 rounded-xl bg-white/90 px-4 py-3 text-center text-xs font-semibold text-[#515965] shadow-sm">
            The {vehicleLabel.toLowerCase()} photo is unavailable. The delivery view is still active.
          </p>
        )}

        {showReplayButton && animationIsLive && (
          <button
            type="button"
            onClick={() => setReplayKey((current) => current + 1)}
            disabled={vehicleType === "van" && hasProgressOverride}
            title={vehicleType === "van" && hasProgressOverride
              ? "Van reveal is controlled by packaging progress."
              : "Replay the vehicle animation without changing delivery status."}
            className="absolute bottom-3 right-3 rounded-full border border-white/80 bg-white/90 px-3 py-2 text-[10px] font-bold text-[#414852] shadow-sm transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Replay animation
          </button>
        )}
      </div>

      <p aria-live="polite" aria-atomic="true" className="min-h-11 px-4 py-3 text-center text-xs font-bold text-[#414852] sm:text-sm">
        {animationIsLive
          ? acceptedCaption
          : "Waiting for an eligible driver to accept this delivery."}
      </p>
    </section>
  );
}

/**
 * Keep the delivery status visible when a vehicle does not have an approved photo.
 *
 * @param {{
 *   userRole: DeliveryFleetRole,
 *   isAccepted: boolean,
 *   vehicleLabel: string,
 *   className?: string
 * }} props
 * @returns {JSX.Element}
 */
export function DeliveryFleetFallbackNotice({
  userRole,
  isAccepted,
  vehicleLabel,
  className = "",
}) {
  const viewLabel = userRole === "customer" ? "Send Parcel View" : "Deliver Parcel View";
  const acceptedCaption = userRole === "customer"
    ? "Driver Accepted! Packaging your parcel..."
    : "Delivery Accepted! Preparing your cargo...";

  return (
    <section className={`overflow-hidden rounded-[22px] border border-[#E7E9ED] bg-white shadow-[0_8px_24px_rgba(17,19,21,0.05)] ${className}`.trim()}>
      <header className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <h2 className="text-sm font-extrabold text-[#111315]">{viewLabel}</h2>
        <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
          isAccepted ? "bg-[#FFF3D9] text-[#78520E]" : "bg-[#F3F4F6] text-[#515965]"
        }`}>
          {isAccepted ? "Live Packaging" : "Standby"}
        </span>
      </header>
      <div className="flex h-[280px] items-center justify-center bg-[linear-gradient(180deg,#F8FAFC_0%,#EDF1F4_72%,#E4E8EC_100%)] px-8 text-center sm:h-[320px]">
        <p className="max-w-sm text-xs font-semibold leading-5 text-[#515965]">
          No photo is configured for this {vehicleLabel.toLowerCase()} type. No substitute illustration is shown.
        </p>
      </div>
      <p aria-live="polite" aria-atomic="true" className="min-h-11 px-4 py-3 text-center text-xs font-bold text-[#414852] sm:text-sm">
        {isAccepted
          ? acceptedCaption
          : "Waiting for an eligible driver to accept this delivery."}
      </p>
    </section>
  );
}

export default DeliveryFleetAnimation;
