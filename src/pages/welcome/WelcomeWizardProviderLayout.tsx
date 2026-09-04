import { Outlet } from "react-router-dom";

/** Groups `/welcome/*` and `/setup-guide` under one route branch. */
export default function WelcomeWizardProviderLayout() {
  return <Outlet />;
}
