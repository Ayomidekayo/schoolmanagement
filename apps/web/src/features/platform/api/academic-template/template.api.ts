
import { api } from "../../../../lib/api";
import type {
  AcademicTemplate,
  AcademicTemplateListResponse,
} from "./template.types";

export async function getAcademicTemplates(
  token: string,
  params?: {
    page?: number;
    limit?: number;
    search?: string;
    country?: string;
  },
) {
  const query = new URLSearchParams();

  if (params?.page) query.set("page", String(params.page));
  if (params?.limit) query.set("limit", String(params.limit));
  if (params?.search) query.set("search", params.search);
  if (params?.country) query.set("country", params.country);

  const suffix = query.toString() ? `?${query.toString()}` : "";

  return api<{ success: boolean; data: AcademicTemplateListResponse }>(
    `/academic-templates${suffix}`,
    {
      method: "GET",
      auth: token,
    },
  );
}

export async function getAcademicTemplate(token: string, id: string) {
  return api<{ success: boolean; data: AcademicTemplate }>(
    `/academic-templates/${id}`,
    {
      method: "GET",
      auth: token,
    },
  );
}

export async function createAcademicTemplate(
  token: string,
  input: unknown,
) {
  return api<{ success: boolean; data: AcademicTemplate }>(
    "/academic-templates",
    {
      method: "POST",
      auth: token,
      body: input,
    },
  );
}

export async function deleteAcademicTemplate(
  token: string,
  id: string,
) {
  return api<{ success: boolean }>(
    `/academic-templates/${id}`,
    {
      method: "DELETE",
      auth: token,
    },
  );
}
