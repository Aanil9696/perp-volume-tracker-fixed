import dynamic from "next/dynamic";
const PerpVolumesDashboard = dynamic(() => import("@/components/PerpVolumesDashboard"), { ssr: false });

export default function Page() {
  return <PerpVolumesDashboard />;
}
