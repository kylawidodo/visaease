import {
  Country,
  CountryDisplay,
  VisaType,
  VisaRequirement,
} from "@/types/Country";
import { VISA_TYPES } from "@/constants/visa";

/** Get the visa requirement for a given passport, or undefined if none exists. */
export function getRequirement(
  country: Country,
  passport: string
): VisaRequirement | undefined {
  if (!country?.visaRequirements || !passport) return undefined;
  return country.visaRequirements[passport];
}

/**
 * Map a Country to a flat CountryDisplay for a given passport.
 * Returns null when the country has no requirement for that passport.
 */
export function toCountryDisplay(
  country: Country,
  passport: string
): CountryDisplay | null {
  const requirement = getRequirement(country, passport);
  if (!requirement) return null;
  return {
    id: country.id,
    name: country.name,
    isoCode: country.isoCode,
    visaType: requirement.visaType,
    stayDuration: requirement.stayDuration,
  };
}

export interface BuildOpts {
  /** Case-insensitive substring matched against country name. */
  search?: string;
  /** "All" or a specific VisaType. */
  filter?: string;
}

/**
 * Filter by search (name, case-insensitive) and visa filter, map to display
 * objects, and sort by name ascending. Mirrors the inline explore.tsx logic.
 */
export function buildDisplayList(
  countries: Country[],
  passport: string,
  opts: BuildOpts = {}
): CountryDisplay[] {
  if (!Array.isArray(countries) || !passport) return [];
  const search = (opts.search ?? "").toLowerCase();
  const filter = opts.filter ?? "All";

  return countries
    .filter((country) =>
      country?.name?.toLowerCase().includes(search)
    )
    .map((country) => toCountryDisplay(country, passport))
    .filter((display): display is CountryDisplay => display !== null)
    .filter((display) => filter === "All" || display.visaType === filter)
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Count how many destinations fall into each visa type for the given passport. */
export function countByVisaType(
  countries: Country[],
  passport: string
): Record<VisaType, number> {
  const counts = VISA_TYPES.reduce((acc, type) => {
    acc[type] = 0;
    return acc;
  }, {} as Record<VisaType, number>);

  if (!Array.isArray(countries) || !passport) return counts;

  for (const country of countries) {
    const requirement = getRequirement(country, passport);
    if (requirement && counts[requirement.visaType] !== undefined) {
      counts[requirement.visaType] += 1;
    }
  }
  return counts;
}
