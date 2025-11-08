export type Role = "talent" | "client";

export interface RegisterPayload {
  email: string;
  password: string;
  role: Role;
  profile?: { company?: string };
  preferences?: { skills: string[] };
}

export type MinimalUser = {
  email: string;
  displayName: string;
  roles: string[];   
};