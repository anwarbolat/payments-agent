import { Navigate } from "react-router-dom";

/** Keep the retired return-detail URL pointing at the embedded Current Return tab. */
export default function VatPage() {
  return <Navigate to="/vat" replace />;
}
