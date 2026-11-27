const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:5000/api/v1";

interface ApiOptions
  extends Omit<RequestInit, "body"> {
  auth?: boolean | string;
  body?: unknown;
}

export async function api<T>(
  endpoint: string,
  options: ApiOptions = {},
): Promise<T> {
  const {
    auth = true,
    headers,
    body,
    ...fetchOptions
  } = options;

  const requestHeaders = new Headers(headers);

  /*
   * -------------------------------------------------------
   * REQUEST BODY
   * -------------------------------------------------------
   */

  let requestBody: BodyInit | undefined;

  if (body instanceof FormData) {
    requestBody = body;

    // Let the browser set the multipart/form-data boundary.
    requestHeaders.delete("Content-Type");
  } else if (body !== undefined && body !== null) {
    requestHeaders.set(
      "Content-Type",
      "application/json",
    );

    requestBody =
      typeof body === "string"
        ? body
        : JSON.stringify(body);
  }

  /*
   * -------------------------------------------------------
   * AUTHENTICATION
   * -------------------------------------------------------
   */

if (auth) {
  const token: string | null =
    typeof auth === "string"
      ? auth
      : localStorage.getItem("accessToken");

  if (token !== null && token !== "") {
    requestHeaders.set(
      "Authorization",
      `Bearer ${token}`,
    );
  }
}

  /*
   * -------------------------------------------------------
   * REQUEST
   * -------------------------------------------------------
   */

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...fetchOptions,
      body: requestBody,
      headers: requestHeaders,
    },
  );

  /*
   * -------------------------------------------------------
   * TOKEN EXPIRED / INVALID
   * -------------------------------------------------------
   */

  if (response.status === 401 && auth === true) {
    window.dispatchEvent(
      new Event("schoolos:auth-expired"),
    );
  }

  /*
   * -------------------------------------------------------
   * HANDLE ERROR RESPONSE
   * -------------------------------------------------------
   */

  if (!response.ok) {
    let message = "Something went wrong";

    try {
      const errorData = await response.json();

      if (errorData?.message) {
        message = errorData.message;
      }
    } catch {
      // Ignore invalid/non-JSON error responses
    }

    throw new Error(message);
  }

  /*
   * -------------------------------------------------------
   * EMPTY RESPONSE
   * -------------------------------------------------------
   */

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}