import { api } from "../../lib/api";
import type { SchoolResponse } from "./school.types";

export async function getMySchool(): Promise<SchoolResponse> {
  return api<SchoolResponse>("/schools/me", {
    method: "GET",
    auth: true,
  });
}