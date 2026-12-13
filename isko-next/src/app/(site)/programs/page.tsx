import { ProgramExplorer } from "@/components/program-explorer";
import { PageTitle } from "@/components/ui";

export const metadata = { title: "Programs offered" };

export default function ProgramsPage() {
  return (
    <div className="shell space-y-10 pt-10">
      <PageTitle title="Programs offered" intro="Choose and find the path for your course." />
      <ProgramExplorer />
    </div>
  );
}
