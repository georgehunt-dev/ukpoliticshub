import OnboardingDialog from "@/components/OnboardingDialog";
import { areaOptions, partyOptions } from "@/components/party-options";

/** The profile questions, mounted once in the layout. See OnboardingDialog. */
export default function Onboarding() {
  return <OnboardingDialog parties={partyOptions("sm")} areas={areaOptions()} />;
}
