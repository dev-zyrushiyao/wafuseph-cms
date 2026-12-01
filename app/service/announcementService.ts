"use server";

import { cacheLife } from "next/cache";
import { getAuthUser, User } from "./authService";

export type AnnouncementProp = {
  id: string;
  title: string;
  subTitle: string | null;
  content: string;
  slug: string;
  imageUrl: string | null;
  createdAt: string;
};

export async function getAnnouncements(
  user: User,
): Promise<AnnouncementProp[] | []> {
  const res = await fetch("http://localhost:8080/api/auth/view/announcements", {
    method: "GET",
    cache: "no-cache",
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${user.token}`,
    },
  });

  if (!res.ok) {
    throw Error(`${res.status} Unable to fetch data`);
  }

  const data = (await res.json()) as AnnouncementProp[];

  return data || [];
}

export async function getAnnouncementById(
  id: string,
  user: User,
): Promise<AnnouncementProp | null> {
  const res = await fetch(
    `http://localhost:8080/api/auth/view/announcements/${id}`,
    {
      method: "GET",
      cache: "no-cache",
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${user.token}`,
      },
    },
  );

  if (!res.ok) {
    throw Error("Unable to fetch data");
  }

  const data = (await res.json()) as AnnouncementProp;

  return data || null;
}

export async function deleteAnnouncementById(
  id: string,
  user: User,
): Promise<void> {
  const res = await fetch(
    `http://localhost:8080/api/admin/announcement/delete/${id}`,
    {
      method: "DELETE",
      cache: "no-store",
      headers: {
        // "Content-Type": "application/json",
        Authorization: `Bearer ${user.token}`,
      },
    },
  );
  if (!res.ok) {
    throw new Error(`${res.status}: Unable to delete data`);
  }
}
