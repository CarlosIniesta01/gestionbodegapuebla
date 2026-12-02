import { describe, it, expect } from "vitest";
import { esErrorSesionInvalida } from "@/routes/_authenticated";

describe("Clasificación de errores de sesión en _authenticated", () => {
  it("mantiene la sesión ante fallos de red, timeout o 5xx/429", () => {
    expect(esErrorSesionInvalida({ name: "AuthRetryableFetchError", status: 0, message: "Failed to fetch" })).toBe(false);
    expect(esErrorSesionInvalida({ name: "AuthRetryableFetchError", status: 503, message: "Service Unavailable" })).toBe(false);
    expect(esErrorSesionInvalida({ name: "AuthApiError", status: 500, message: "Internal Server Error" })).toBe(false);
    expect(esErrorSesionInvalida({ name: "AuthApiError", status: 502, message: "Bad Gateway" })).toBe(false);
    expect(esErrorSesionInvalida({ name: "AuthApiError", status: 429, message: "Too Many Requests" })).toBe(false);
    expect(esErrorSesionInvalida({ name: "AuthApiError", status: 408, message: "Request Timeout" })).toBe(false);
    expect(esErrorSesionInvalida({ name: "AuthUnknownError", message: "Network failure" })).toBe(false);
    expect(esErrorSesionInvalida(new Error("Failed to fetch"))).toBe(false);
  });

  it("cierra sesión solo ante confirmación de sesión inválida, caducada o revocada", () => {
    expect(esErrorSesionInvalida({ name: "AuthApiError", status: 401, code: "bad_jwt" })).toBe(true);
    expect(esErrorSesionInvalida({ name: "AuthApiError", status: 403, code: "session_not_found" })).toBe(true);
    expect(esErrorSesionInvalida({ name: "AuthApiError", status: 403, code: "user_not_found" })).toBe(true);
    expect(esErrorSesionInvalida({ name: "AuthApiError", status: 400, code: "refresh_token_not_found" })).toBe(true);
    expect(esErrorSesionInvalida({ name: "AuthApiError", status: 400, code: "refresh_token_already_used" })).toBe(true);
    expect(esErrorSesionInvalida({ name: "AuthSessionMissingError", status: 400 })).toBe(true);
    expect(esErrorSesionInvalida({ name: "AuthInvalidJwtError", status: 401 })).toBe(true);
  });
});