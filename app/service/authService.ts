import { redirect } from "next/dist/server/api-utils";
import { Role } from "../constants/role";

export type User = {
  id: string;
  token: string;
  tokenType: string;
  email: string;
  name: string;
  role: Role;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export async function getAuthUser() {
  try {
    const raw = localStorage.getItem("auth");
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export async function logoutUser() {
  localStorage.removeItem("auth");
}

export async function getAllUser(
  id: string,
  authUser: User,
): Promise<User[] | []> {
  try {
    const response = await fetch(`${apiUrl}/api/admin/view/users`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${authUser.token}`,
      },
    });
    if (!response.ok) {
      return [];
    }
    return (await response.json()) as User[];
  } catch (error) {
    console.error("Error searching user:", error);
    return [];
  }
}

export async function promoteUser(
  id: string,
  newRole: Role,
  authUser: User,
): Promise<boolean> {
  const res = await fetch(`${apiUrl}/api/admin/update/role/user/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${authUser.token}`,
    },
    body: JSON.stringify(newRole),
  });

  if (!res.ok) {
    return false;
  }

  return true;
}
