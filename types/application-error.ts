import type { HttpErrorStatus } from "./http-status";

export interface ErrorContext<Code extends string> {
  code: Code;
  status?: HttpErrorStatus;
  cause?: unknown;
}

export interface ApplicationError<Code extends string> extends ErrorContext<Code> {
  message: string;
}
