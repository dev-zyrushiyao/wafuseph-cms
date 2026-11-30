import AnnouncementUpdateForm from "@/app/component/AnnouncementUpdateForm";

import React, { Suspense } from "react";

async function UpdateBody({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div className="form-wrapper">
      <AnnouncementUpdateForm id={id} />
    </div>
  );
}

export default function UpdatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="p-20">
      <h3 className="text-4xl">Update Record</h3>
      <Suspense fallback={<div>loading...</div>}>
        <UpdateBody params={params} />
      </Suspense>
    </div>
  );
}
