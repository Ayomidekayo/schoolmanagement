import { api } from "../../lib/api";

import type {
  LoginInput,
  LoginResponse,
  MeResponse,
} from "./auth.types";



export async function login(
  input: LoginInput,
): Promise<LoginResponse> {
  return api<LoginResponse>("/auth/login", {
    method: "POST",
    auth: false,
    body: input,
  });
}

export async function getCurrentUser(): Promise<MeResponse> {
  return api<MeResponse>("/auth/me", {
    method: "GET",
    auth: true,
  });
}