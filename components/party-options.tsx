import Portrait from "@/components/Portrait";
import { parties } from "@/data/parties";
import { POLICY_AREAS } from "@/data/policy-areas";
import type { PartySlug, PolicyArea } from "@/lib/types";

/**
 * What the profile questions need to know about each party, built on the
 * server so the client pieces never import the full party dossiers.
 * The portraits arrive already rendered for the same reason.
 */
export type PartyOption = {
  slug: PartySlug;
  shortName: string;
  leader: string;
  colour: string;
  /** Our placement on the −10 to +10 scale, for the "where do you sit" question. */
  spectrum: number;
  portrait: React.ReactNode;
};

export type AreaOption = { id: PolicyArea; name: string };

/**
 * Alphabetical, the one order that favours nobody. The front page's standings
 * run in poll order because that is what they report; a question asking who
 * you would vote for must not.
 */
export function partyOptions(size: "xs" | "sm" | "md" = "sm"): PartyOption[] {
  return [...parties]
    .sort((a, b) => a.shortName.localeCompare(b.shortName))
    .map((party) => ({
      slug: party.slug,
      shortName: party.shortName,
      leader: party.leader.name,
      colour: party.colour,
      spectrum: party.spectrum,
      portrait: (
        <Portrait
          slug={party.leader.slug}
          name={party.leader.name}
          size={size}
          party={party.slug}
          accent={party.colour}
        />
      ),
    }));
}

export function areaOptions(): AreaOption[] {
  return POLICY_AREAS.map((area) => ({ id: area.id, name: area.name }));
}
