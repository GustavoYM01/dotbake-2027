type Digit = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
type Numeric<T> = T extends `${infer N extends number}` ? N : never;

export type HttpErrorStatus = Numeric<`${4 | 5}${Digit}${Digit}`>;

export function isHttpErrorStatus(value: number): value is HttpErrorStatus {
  return Number.isInteger(value) && value >= 400 && value < 600;
}
