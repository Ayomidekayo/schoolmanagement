import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getSchoolConfiguration,
} from "../api/school-configuration.api";

export const schoolConfigurationKeys = {
  all: ["school-configuration"] as const,

  detail: () =>
    [...schoolConfigurationKeys.all, "detail"] as const,
};

export function useSchoolConfiguration() {
  const query = useQuery({
    queryKey: schoolConfigurationKeys.detail(),
    queryFn: getSchoolConfiguration,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (!query.error) return;

    console.error(
      "Get school configuration error:",
      query.error,
    );

    toast.error("Unable to load school configuration.", {
      description:
        query.error instanceof Error
          ? query.error.message
          : "Something went wrong. Please try again.",
    });
  }, [query.error]);

  return query;
}