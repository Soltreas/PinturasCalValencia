export type LeadField =
  | "nombre"
  | "telefono"
  | "ubicacion"
  | "metros_cuadrados"
  | "mensaje";

export type LeadFormValues = Partial<Record<LeadField, string>>;

export type LeadFormState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: LeadFormValues;
  values?: LeadFormValues;
  submittedAt?: number;
};

export const initialLeadState: LeadFormState = {
  status: "idle",
  message: "",
};
