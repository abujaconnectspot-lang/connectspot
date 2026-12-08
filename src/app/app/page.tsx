import { redirect } from "next/navigation";
import { getAccessState } from "@/lib/auth/session";

export default async function AppHomePage() {
  const state = await getAccessState();
  redirect(state.isOnboarded ? "/app/discover" : "/app/onboarding");
}
