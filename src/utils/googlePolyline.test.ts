import { describe, expect, it } from "vitest";
import { decodeGooglePolyline } from "@/utils/googlePolyline";

describe("decodeGooglePolyline", () => {
  it("decodes the encoded route coordinates in latitude/longitude order", () => {
    const coordinates = decodeGooglePolyline("_p~iF~ps|U_ulLnnqC_mqNvxq`@");
    expect(coordinates).toHaveLength(3);
    expect(coordinates[0]).toEqual([38.5, -120.2]);
    expect(coordinates[1]).toEqual([40.7, -120.95]);
    expect(coordinates[2][0]).toBeCloseTo(43.252, 5);
    expect(coordinates[2][1]).toBeCloseTo(-126.453, 5);
  });

  it("rejects incomplete or invalid encoded route geometry", () => {
    expect(() => decodeGooglePolyline("_")).toThrow("Invalid encoded route geometry.");
    expect(() => decodeGooglePolyline("!")).toThrow("Invalid encoded route geometry.");
  });
});
