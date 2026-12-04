import ClinicServicePage, { serviceMetadata } from "@/components/ClinicServicePage";
import { getClinicService } from "@/lib/clinicServices";

const service = getClinicService("self-esteem-therapy-ottawa")!;
export const metadata = serviceMetadata(service);
export default function Page() {
  return <ClinicServicePage service={service}/>;
}
