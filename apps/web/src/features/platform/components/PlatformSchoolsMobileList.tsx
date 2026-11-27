import type { PlatformSchool } from "../api/platform.types";
import { PlatformSchoolCard } from "./PlatformSchoolCard";

interface PlatformSchoolsMobileListProps {
  schools: PlatformSchool[];
}

export function PlatformSchoolsMobileList({
  schools,
}: PlatformSchoolsMobileListProps) {
  return (
    <div className="space-y-3 lg:hidden">
      {schools.map((school, index) => (
        <PlatformSchoolCard
          key={school.id}
          school={school}
          index={index}
        />
      ))}
    </div>
  );
}