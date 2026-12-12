import Portrait from "@/components/Portrait";
import type { Party } from "@/lib/types";

/**
 * A party leader's face at the comparison's sizes, with the party crest as
 * its badge. Rendered on the server and handed to the board as a node, so
 * the portrait files and crops never ship to the browser as data.
 */

/** Big, for the faceoff band: grows with the screen. */
export function StageFace({ party }: { party: Party }) {
  const props = { slug: party.leader.slug, name: party.leader.name, party: party.slug, accent: party.colour };
  return (
    <>
      <span className="block sm:hidden">
        <Portrait size="md" {...props} />
      </span>
      <span className="hidden sm:block 2xl:hidden">
        <Portrait size="lg" {...props} />
      </span>
      <span className="hidden 2xl:block">
        <Portrait size="xl" {...props} />
      </span>
    </>
  );
}

/** Small, for the row of six a reader picks from. */
export function ChipFace({ party }: { party: Party }) {
  return <Portrait slug={party.leader.slug} name={party.leader.name} size="sm" />;
}
