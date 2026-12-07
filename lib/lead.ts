export type LeadField =
  | "nombre"
  | "telefono"
  | "ubicacion"
  | "metros_cuadrados"
  | "mensaje";

export type LeadFormState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: Partial<Record<LeadField, string>>;
  submittedAt?: number;
};

export const initialLeadState: LeadFormState = {
  status: "idle",
  message: "",
};
