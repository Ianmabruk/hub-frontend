import type { VehicleType } from "@/types/shipment";

export type VehiclePackingMode = "grid-stack" | "compact-rows" | "box-slot";

export interface BayBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WheelCenter {
  x: number;
  y: number;
  radius: number;
}

type RigShape =
  | {
      kind: "path";
      d: string;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      fillOpacity?: number;
      lineJoin?: "round" | "bevel" | "miter";
      lineCap?: "round" | "butt" | "square";
    }
  | {
      kind: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      rx?: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      fillOpacity?: number;
    }
  | {
      kind: "line";
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke?: string;
      strokeWidth?: number;
    }
  | {
      kind: "circle";
      cx: number;
      cy: number;
      radius: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
    };

export interface VehicleSpec {
  type: VehicleType;
  label: string;
  viewBox: string;
  bayBounds: BayBounds;
  packingMode: VehiclePackingMode;
  maxWeightKg: number;
  maxVolumeM3: number;
  wheelCenterCoords: readonly WheelCenter[];
  rig: {
    shellBack: readonly RigShape[];
    shellGlass: readonly RigShape[];
    shellForeground: readonly RigShape[];
  };
}

export const VEHICLES: Record<VehicleType, VehicleSpec> = {
  trailer: {
    type: "trailer",
    label: "Trailer truck",
    viewBox: "0 0 560 300",
    bayBounds: { x: 26, y: 56, width: 346, height: 178 },
    packingMode: "grid-stack",
    maxWeightKg: 20000,
    maxVolumeM3: 45,
    wheelCenterCoords: [
      { x: 398, y: 247, radius: 27 },
      { x: 492, y: 247, radius: 27 },
    ],
    rig: {
      shellBack: [
        { kind: "rect", x: 24, y: 52, width: 352, height: 186, rx: 8, fill: "#DCE2E8", stroke: "#59616B", strokeWidth: 3 },
        { kind: "rect", x: 33, y: 62, width: 334, height: 163, rx: 3, fill: "#EFF2F5" },
        { kind: "line", x1: 34, y1: 220, x2: 366, y2: 220, stroke: "#8D969F", strokeWidth: 2 },
      ],
      shellGlass: [
        { kind: "path", d: "M28 58h344v174H28z", fill: "#9BC5D8", fillOpacity: 0.22, stroke: "#65717B", strokeWidth: 2 },
        { kind: "path", d: "M40 64 174 64 72 224 40 224Z", fill: "#FFFFFF", fillOpacity: 0.13 },
        { kind: "line", x1: 371, y1: 61, x2: 371, y2: 228, stroke: "#434B54", strokeWidth: 3 },
      ],
      shellForeground: [
        { kind: "path", d: "M378 92 400 72h111l28 37v115H378z", fill: "#F5A623", stroke: "#22262B", strokeWidth: 4, lineJoin: "round" },
        { kind: "path", d: "M405 84h61v53h-78v-36z", fill: "#B9D2DF", stroke: "#22262B", strokeWidth: 3, lineJoin: "round" },
        { kind: "path", d: "M473 84h34l22 31v22h-56z", fill: "#A8C8D8", stroke: "#22262B", strokeWidth: 3, lineJoin: "round" },
        { kind: "rect", x: 394, y: 146, width: 22, height: 8, rx: 3, fill: "#30353B" },
        { kind: "path", d: "M376 225h167v16H376z", fill: "#353B42", stroke: "#22262B", strokeWidth: 3 },
        { kind: "line", x1: 46, y1: 239, x2: 542, y2: 239, stroke: "#30363D", strokeWidth: 8 },
        { kind: "line", x1: 50, y1: 51, x2: 362, y2: 51, stroke: "#363D45", strokeWidth: 5 },
      ],
    },
  },
  van: {
    type: "van",
    label: "Delivery van",
    viewBox: "0 0 500 280",
    bayBounds: { x: 36, y: 73, width: 266, height: 138 },
    packingMode: "compact-rows",
    maxWeightKg: 1500,
    maxVolumeM3: 7.5,
    wheelCenterCoords: [
      { x: 102, y: 235, radius: 23 },
      { x: 405, y: 235, radius: 23 },
    ],
    rig: {
      shellBack: [
        { kind: "path", d: "M30 73h274v143H30a9 9 0 0 1-9-9V83a10 10 0 0 1 9-10Z", fill: "#E3E7EB", stroke: "#5D6670", strokeWidth: 3 },
        { kind: "rect", x: 39, y: 82, width: 256, height: 120, rx: 4, fill: "#F0F3F5" },
        { kind: "line", x1: 40, y1: 198, x2: 294, y2: 198, stroke: "#8B949D", strokeWidth: 2 },
      ],
      shellGlass: [
        { kind: "path", d: "M29 77h272v135H29z", fill: "#A7CCDC", fillOpacity: 0.25, stroke: "#65717B", strokeWidth: 2 },
        { kind: "path", d: "M40 83h111l-77 117H40z", fill: "#FFFFFF", fillOpacity: 0.15 },
        { kind: "line", x1: 299, y1: 78, x2: 299, y2: 211, stroke: "#424A52", strokeWidth: 3 },
      ],
      shellForeground: [
        { kind: "path", d: "M300 88h91l45 56v72H294V92z", fill: "#F5A623", stroke: "#22262B", strokeWidth: 4, lineJoin: "round" },
        { kind: "path", d: "M317 98h67v45h-73v-39z", fill: "#B8D2DE", stroke: "#22262B", strokeWidth: 3, lineJoin: "round" },
        { kind: "path", d: "M391 99h9l31 44h-40z", fill: "#A8C8D8", stroke: "#22262B", strokeWidth: 3, lineJoin: "round" },
        { kind: "rect", x: 420, y: 157, width: 11, height: 14, rx: 3, fill: "#FFF4D6", stroke: "#22262B", strokeWidth: 2 },
        { kind: "path", d: "M26 211h418v17H26z", fill: "#343A41", stroke: "#22262B", strokeWidth: 3 },
        { kind: "line", x1: 32, y1: 69, x2: 292, y2: 69, stroke: "#363D45", strokeWidth: 5 },
      ],
    },
  },
  motorbike: {
    type: "motorbike",
    label: "Motorbike",
    viewBox: "0 0 420 280",
    bayBounds: { x: 66, y: 83, width: 103, height: 69 },
    packingMode: "box-slot",
    maxWeightKg: 30,
    maxVolumeM3: 0.12,
    wheelCenterCoords: [
      { x: 82, y: 220, radius: 29 },
      { x: 326, y: 220, radius: 29 },
    ],
    rig: {
      shellBack: [
        { kind: "path", d: "M61 77h114a9 9 0 0 1 9 9v71H57V81a4 4 0 0 1 4-4Z", fill: "#E2E6EA", stroke: "#5D6670", strokeWidth: 3 },
        { kind: "rect", x: 69, y: 87, width: 98, height: 61, rx: 5, fill: "#F2F4F6" },
        { kind: "line", x1: 68, y1: 146, x2: 166, y2: 146, stroke: "#8B949D", strokeWidth: 2 },
      ],
      shellGlass: [
        { kind: "path", d: "M62 80h112v74H62z", fill: "#A7CCDC", fillOpacity: 0.28, stroke: "#65717B", strokeWidth: 2 },
        { kind: "path", d: "M70 87h46L80 147h-10z", fill: "#FFFFFF", fillOpacity: 0.15 },
      ],
      shellForeground: [
        { kind: "path", d: "m158 175 37-24 41 3 35 25 27 7 19 16-10 9h-31l-24-22-37 4-26 19-42-4-19-13 10-13z", fill: "#F5A623", stroke: "#22262B", strokeWidth: 4, lineJoin: "round" },
        { kind: "path", d: "m194 151 13-19h37l21 22-26 10z", fill: "#333940", stroke: "#22262B", strokeWidth: 3, lineJoin: "round" },
        { kind: "path", d: "m287 177 21-21 16 6-6 29-23 1z", fill: "#F5A623", stroke: "#22262B", strokeWidth: 3, lineJoin: "round" },
        { kind: "path", d: "M82 219h245", fill: "none", stroke: "#333940", strokeWidth: 5 },
        { kind: "path", d: "m127 208 50-35m99 4 39 27M178 173l27 39m61-38-17 40", fill: "none", stroke: "#59616B", strokeWidth: 5, lineCap: "round" },
        { kind: "path", d: "m207 135-12-12m48 10 13-8m57 34 17-4", fill: "none", stroke: "#333940", strokeWidth: 4, lineCap: "round" },
        { kind: "circle", cx: 333, cy: 158, radius: 7, fill: "#FFF4D6", stroke: "#22262B", strokeWidth: 2 },
      ],
    },
  },
  bicycle: {
    type: "bicycle",
    label: "Bicycle",
    viewBox: "0 0 360 245",
    bayBounds: { x: 55, y: 68, width: 108, height: 70 },
    packingMode: "box-slot",
    maxWeightKg: 15,
    maxVolumeM3: 0.05,
    wheelCenterCoords: [
      { x: 92, y: 191, radius: 27 },
      { x: 282, y: 191, radius: 27 },
    ],
    rig: {
      shellBack: [
        { kind: "rect", x: 51, y: 64, width: 116, height: 78, rx: 6, fill: "#E2E6EA", stroke: "#5D6670", strokeWidth: 3 },
        { kind: "rect", x: 59, y: 72, width: 100, height: 61, rx: 3, fill: "#F2F4F6" },
        { kind: "line", x1: 60, y1: 130, x2: 158, y2: 130, stroke: "#8B949D", strokeWidth: 2 },
      ],
      shellGlass: [
        { kind: "path", d: "M54 67h110v72H54z", fill: "#A7CCDC", fillOpacity: 0.28, stroke: "#65717B", strokeWidth: 2 },
        { kind: "path", d: "M62 73h44l-29 63H62z", fill: "#FFFFFF", fillOpacity: 0.15 },
      ],
      shellForeground: [
        { kind: "path", d: "m92 191 65-72 57 72H92l40 0 25-72 38 0 19 72 68 0m-111-72-26-24m61 0 22 3", fill: "none", stroke: "#343A41", strokeWidth: 6, lineJoin: "round", lineCap: "round" },
        { kind: "line", x1: 157, y1: 119, x2: 149, y2: 105, stroke: "#343A41", strokeWidth: 6 },
        { kind: "line", x1: 241, y1: 96, x2: 267, y2: 96, stroke: "#343A41", strokeWidth: 5 },
        { kind: "line", x1: 130, y1: 106, x2: 163, y2: 106, stroke: "#343A41", strokeWidth: 5 },
      ],
    },
  },
};

export function resolveVehicleType(vehicleCategory?: string | null): VehicleType {
  const category = vehicleCategory?.toLowerCase() || "";
  if (category === "bicycle" || category === "bike") return "bicycle";
  if (/motor|bike|motorcycle/.test(category)) return "motorbike";
  if (/truck|trailer|lorry/.test(category)) return "trailer";
  return "van";
}
