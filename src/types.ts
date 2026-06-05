// Types for the SDM & Legal "Legal-Permit War Room".

/** A generic record (heterogeneous per collection); always has an `id`. */
export type Rec = Record<string, any>;

/** The full data set: collection name → records. */
export type DB = Record<string, Rec[]>;

export interface AuthUser {
  username: string;
  name: string;
  role: "admin" | "viewer";
}

export type FieldType = "text" | "number" | "select" | "textarea" | "date" | "project";

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: (string | FieldOption)[];
  placeholder?: string;
  tip?: string;
  why?: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
}
export interface NavGroup {
  group: string;
  items: NavItem[];
}
