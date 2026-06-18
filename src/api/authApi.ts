import api from "./axios";
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  VerifyEmailRequest,
} from "../types/auth";

export const login =
  async (
    request: LoginRequest
  ) => {

    const response =
      await api.post<AuthResponse>(
        "/auth/login",
        request
      );

    return response.data;
  };

export const register =
  async (
    request: RegisterRequest
  ) => {

    const response =
      await api.post<void>(
        "/auth/register",
        request
      );

    return response.data;
  };

export const verifyEmail =
  async (
    request: VerifyEmailRequest
  ) => {

    const response =
      await api.get<void>(
        "/auth/verify-email",
        {
          params: {
            token: request.token,
          },
        }
      );

    return response.data;
  };
