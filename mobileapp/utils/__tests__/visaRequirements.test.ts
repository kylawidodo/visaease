import { Country } from "@/types/Country";
import {
  buildDisplayList,
  countByVisaType,
  toCountryDisplay,
  getRequirement,
} from "@/utils/visaRequirements";

const countries: Country[] = [
  {
    id: "1",
    name: "Japan",
    isoCode: "jp",
    visaRequirements: {
      Indonesia: { visaType: "Visa Required" },
      USA: { visaType: "Visa-Free", stayDuration: 90 },
    },
  },
  {
    id: "2",
    name: "Australia",
    isoCode: "au",
    visaRequirements: {
      Indonesia: { visaType: "eVisa", stayDuration: 30 },
    },
  },
  {
    id: "3",
    name: "Thailand",
    isoCode: "th",
    visaRequirements: {
      Indonesia: { visaType: "Visa-Free", stayDuration: 30 },
      USA: { visaType: "Visa on Arrival" },
    },
  },
];

describe("getRequirement / toCountryDisplay", () => {
  it("returns the requirement for a passport", () => {
    expect(getRequirement(countries[0], "USA")).toEqual({
      visaType: "Visa-Free",
      stayDuration: 90,
    });
  });

  it("returns undefined for unknown passport", () => {
    expect(getRequirement(countries[1], "USA")).toBeUndefined();
  });

  it("returns null display when no requirement exists", () => {
    expect(toCountryDisplay(countries[1], "USA")).toBeNull();
  });

  it("maps to a flat display object", () => {
    expect(toCountryDisplay(countries[1], "Indonesia")).toEqual({
      id: "2",
      name: "Australia",
      isoCode: "au",
      visaType: "eVisa",
      stayDuration: 30,
    });
  });
});

describe("buildDisplayList", () => {
  it("includes only countries with a requirement, sorted by name asc", () => {
    const result = buildDisplayList(countries, "USA");
    expect(result.map((c) => c.name)).toEqual(["Japan", "Thailand"]);
  });

  it("filters by case-insensitive search on name", () => {
    const result = buildDisplayList(countries, "Indonesia", { search: "th" });
    expect(result.map((c) => c.name)).toEqual(["Thailand"]);
  });

  it("filters by visa type", () => {
    const result = buildDisplayList(countries, "Indonesia", {
      filter: "Visa-Free",
    });
    expect(result.map((c) => c.name)).toEqual(["Thailand"]);
  });

  it('returns all (with requirement) when filter is "All"', () => {
    const result = buildDisplayList(countries, "Indonesia", { filter: "All" });
    expect(result.map((c) => c.name)).toEqual([
      "Australia",
      "Japan",
      "Thailand",
    ]);
  });

  it("returns empty for missing passport or empty list", () => {
    expect(buildDisplayList(countries, "")).toEqual([]);
    expect(buildDisplayList([], "Indonesia")).toEqual([]);
  });
});

describe("countByVisaType", () => {
  it("counts destinations per visa type", () => {
    expect(countByVisaType(countries, "Indonesia")).toEqual({
      "Visa-Free": 1,
      "Visa on Arrival": 0,
      "eVisa": 1,
      "Visa Required": 1,
    });
  });

  it("returns all-zero counts for missing passport", () => {
    expect(countByVisaType(countries, "")).toEqual({
      "Visa-Free": 0,
      "Visa on Arrival": 0,
      "eVisa": 0,
      "Visa Required": 0,
    });
  });
});
