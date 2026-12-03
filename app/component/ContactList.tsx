import React, { useEffect } from "react";
import { ContactProps, getContacts } from "../service/contactService";
import { useAuthStore } from "../store/authStore";
import { getAuthUser } from "../service/authService";
import { useRouter } from "next/navigation";
import { formatDate } from "../utils/utils";
import Link from "next/link";

export default function ContactList() {
  const [contacts, setContacts] = React.useState<ContactProps[]>([]);

  const router = useRouter();

  const authUser = useAuthStore((state) => state.authUser);
  const setUser = useAuthStore((state) => state.setAuthUser);

  useEffect(() => {
    async function fetchContacts() {
      if (!authUser) {
        const user = await getAuthUser();

        if (!user) {
          router.replace("/");
          return;
        }
        setUser(user);
        return;
      }

      const data = await getContacts(authUser);
      setContacts(data);
    }

    fetchContacts();
  }, [authUser, router]);

  return (
    <div className="bg-amber-100 w-200 h-200 rounded-lg overflow-y-auto p-10">
      <h3 className="text-4xl">Inquiries</h3>
      {contacts.length === 0 ? (
        <div className="flex flex-col justify-center items-center h-full">
          <p>No inquiries found.</p>
        </div>
      ) : (
        <ul>
          {contacts.map((contact) => (
            <li
              key={contact.id}
              className="border-b border-gray-500  hover:bg-amber-200 px-5 py-3"
            >
              <p>
                {contact.senderName} -{" "}
                <span>
                  <Link href={`mailto:${contact.email}`}>{contact.email}</Link>
                </span>
              </p>
              <p>{formatDate(contact.createdAt)}</p>
              <p>{contact.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
