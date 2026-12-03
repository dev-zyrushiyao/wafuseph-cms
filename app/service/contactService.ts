import { User } from "./authService";

export type ContactProps = {
  id: number;
  email: string;
  senderName: string;
  message: string;
  createdAt: Date;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export async function getContacts(user: User): Promise<ContactProps[] | []> {
  try {
    const response = await fetch(`${apiUrl}/api/auth/view/contacts`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${user.token}`,
      },
    });
    if (!response.ok) {
      console.log("Error fetching contacts:", response.statusText);
      return [];
    }
    const contacts = (await response.json()) as ContactProps[];
    return contacts;
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return [];
  }
}
