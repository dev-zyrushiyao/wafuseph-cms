"use client";

import {
  AnnouncementProp,
  deleteAnnouncementById,
  getAnnouncementById,
} from "@/app/service/announcementService";
import { getAuthUser } from "@/app/service/authService";
import { useAuthStore } from "@/app/store/authStore";
import { useParams, useRouter } from "next/navigation";

import React, { Suspense, useEffect, useState } from "react";

function AnnouncementUpdateContent() {
  const { id } = useParams<{ id: string }>();

  const router = useRouter();

  const [announcement, setAnnouncement] = useState<AnnouncementProp | null>(
    null,
  );
  const [loading, setLoading] = useState<boolean>(true);
  const authUser = useAuthStore((state) => state.authUser);
  const setAuthUser = useAuthStore((state) => state.setAuthUser);

  useEffect(() => {
    if (!id) return;

    async function fetchAnnouncement() {
      if (!authUser) {
        setLoading(false);
        const user = await getAuthUser();

        setAuthUser(user);
        return;
      }

      const data = await getAnnouncementById(id, authUser);

      setLoading(false);
      setAnnouncement(data);
    }

    fetchAnnouncement();
  }, [id, authUser]);

  if (!id || loading) {
    // Render fallback UI while params are not yet available
    return null;
  }

  async function handleDelete(id: string): Promise<void> {
    if (!authUser) return;

    await deleteAnnouncementById(id, authUser);
  }

  function handleEdit(id: string): void {
    if (!authUser) return;

    const link = `/announcements/update/${id}`;

    router.push(link);
  }

  return (
    <div className="p-20 flex flex-col gap-5">
      <div className="title-wrapper">
        <h3 className="text-4xl font-bold">{announcement?.title}</h3>
        {announcement?.subTitle && (
          <h5 className="text-2xl font-semibold">{announcement?.subTitle}</h5>
        )}
      </div>

      <div dangerouslySetInnerHTML={{ __html: announcement?.content ?? "" }} />

      <div className="flex flex-row gap-10">
        {(authUser?.role === "ADMIN" || authUser?.role === "EDITOR") && (
          <button
            type="button"
            className="bg-amber-200 w-30 p-5 rounded-xl cursor-pointer"
            onClick={() => {
              if (!announcement) return;

              handleEdit(announcement.id);
            }}
          >
            Edit
          </button>
        )}

        {authUser?.role === "ADMIN" && (
          <button
            type="button"
            className="bg-red-200 w-30 p-5 rounded-xl cursor-pointer"
            onClick={async () => {
              const confirmed = confirm(
                "Do you want to delete this announcement?",
              );

              if (!confirmed || !announcement) {
                return;
              }

              try {
                await handleDelete(announcement.id);
                router.replace("/dashboard");
                router.refresh();
              } catch (error) {
                console.error(error);
              }
            }}
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}

export default function AnnouncementUpdatePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AnnouncementUpdateContent />
    </Suspense>
  );
}
