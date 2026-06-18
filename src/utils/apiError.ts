import { isAxiosError } from "axios";

type ApiErrorResponse = {
  error?: unknown;
  errors?: unknown;
  message?: unknown;
};

export const getApiErrorMessage = (
  caughtError: unknown,
  fallback: string,
) => {
  if (!isAxiosError<ApiErrorResponse | string>(caughtError)) {
    return fallback;
  }

  const data = caughtError.response?.data;

  if (typeof data === "string") {
    return data;
  }

  if (!data || typeof data !== "object") {
    return fallback;
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  if (Array.isArray(data.errors)) {
    const messages = data.errors.filter(
      (message): message is string => typeof message === "string",
    );

    return messages.length > 0 ? messages.join(" ") : fallback;
  }

  if (data.errors && typeof data.errors === "object") {
    const messages = Object.values(data.errors).filter(
      (message): message is string => typeof message === "string",
    );

    return messages.length > 0 ? messages.join(" ") : fallback;
  }

  if (typeof data.error === "string") {
    return data.error;
  }

  return fallback;
};
