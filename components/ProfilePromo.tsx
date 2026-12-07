import ProfilePromoPanel from "@/components/ProfilePromoPanel";
import { areaOptions, partyOptions } from "@/components/party-options";

/** The front page's invitation to set up a profile. See ProfilePromoPanel. */
export default function ProfilePromo() {
  return <ProfilePromoPanel parties={partyOptions("xs")} areas={areaOptions()} />;
}
