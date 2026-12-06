import { permanentRedirect } from "next/navigation";
export default function BookConsultationPage() {
  permanentRedirect("/consultation?source=legacy_booking");
}
