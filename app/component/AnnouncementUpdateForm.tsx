"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { AnnouncementProp, getAnnouncementById } from "../service/announcement";
import { useAuthStore } from "../store/authStore";
import JoditEditor from "jodit-react";
import PrimaryButton from "./PrimaryButton";
import { getAuthUser } from "../service/authService";
import { toast } from "sonner";
import { slugify } from "../service/utils";
import { useRouter } from "next/navigation";

type Validation = Partial<Record<keyof AnnouncementProp, string>>;

export default function AnnouncementUpdateForm({ id }: { id: string }) {
  const [announcement, setAnnouncement] = useState<AnnouncementProp | null>(
    null,
  );
  const [content, setContent] = useState<string>("<p></p>");
  const router = useRouter();

  const authUser = useAuthStore((state) => state.authUser);
  const setAuthUser = useAuthStore((state) => state.setAuthUser);

  useEffect(() => {
    async function fetchAnnouncement() {
      if (!authUser) {
        const user = await getAuthUser();

        if (!user) {
          router.replace("/");
          return;
        }

        setAuthUser(user);
        return;
      }

      const data = await getAnnouncementById(id, authUser);
      if (!data) return;

      setAnnouncement(data);
      setContent(data?.content);
    }

    fetchAnnouncement();
  }, [id, authUser, router]);

  //jodit default
  const config = useMemo(() => ({ height: 400 }), []);

  //form config
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<AnnouncementProp>({
    defaultValues: {
      //   title: announcement?.title,
      //   content: announcement?.content,
    },
  });

  const onSubmit = async (payload: AnnouncementProp) => {
    const loadingToastId: string = "loading-toast";

    if (!authUser || !announcement) return;

    //added a slug before it send to API - it can be sent to API without the Image url
    payload.title = payload.title.length
      ? payload.title.trim()
      : announcement.title;
    payload.slug = slugify(payload.title);
    payload.subTitle = payload.subTitle?.trim() || null;
    payload.content = content; // content is a state separate from the useForm

    const myJson = JSON.stringify(payload);
    console.log("myJson", myJson);

    //toast execute loading state
    toast.loading("loading...", { id: loadingToastId });

    const res = await fetch(
      `http://localhost:8080/api/editor/announcement/update/${id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authUser.token}`,
        },
        body: JSON.stringify(payload),
      },
    );

    if (res.status === 400) {
      const errors: Record<string, string> = await res.json();

      //content is triggered via state default value because it is default by "<p></p> by Jodit and can't trigger the @NotBlank springboot annotation"
      if (content === "<p></p>") {
        const message = "Content is required";
        toast.dismiss(loadingToastId);
        toast.error(`Error 400: ${message}`);

        setError("content", {
          type: "server",
          message,
        });

        return;
      }

      Object.entries(errors).forEach(([field, msg]) => {
        setError(field as keyof Validation, {
          type: "server",
          message: msg,
        });
      });

      const combinedMessage = Object.values(errors).join(", ");
      toast.dismiss(loadingToastId);
      toast.error(`Error 400: ${combinedMessage || "Invalid input"}`);

      return;
    }

    if (res.status === 403) {
      const { message } = await res.json();

      toast.dismiss(loadingToastId);
      toast.error(`Error 403: ${message} Access Denied: Unauthorized Access`);
      return;
    }

    //validation
    if (res.status === 409) {
      const { message } = await res.json();
      setError("title" as keyof Validation, {
        type: "server",
        message: `${message}: Duplicate title/slug detected`,
      });

      toast.dismiss(loadingToastId);
      toast.error(`Error 409: ${message} Duplicate Data/Invalid input`);

      return;
    }

    if (res.status === 500) {
      const { message } = await res.json();

      toast.dismiss(loadingToastId);
      toast.error(`Error 500: Internal Server Error`);

      return;
    }

    //form validation
    if (!res.ok) {
      const body = (await res.json()) as Validation;
      Object.entries(body).forEach(([field, message]) => {
        setError(field as keyof AnnouncementProp, {
          type: "server",
          message,
        });
      });

      toast.dismiss(loadingToastId);
      return;
    }

    //post success message
    toast.dismiss(loadingToastId);
    toast.success("Announcement post success");
    //react-form-hook reset and the state where some values are stored
    reset();
    setContent("");
    router.replace(`/announcements/${id}`);
  };

  if (!authUser) {
    return null;
  }

  return (
    <div className="flex flex-col gap-10 h-auto lg:w-200 w-fit p-10 bg-[#eaae4e] ">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <div>
          <label htmlFor="title">Title</label>
          <input
            {...register("title")}
            id="title"
            name="title"
            type="text"
            placeholder={announcement?.title}
          />
          <p role="alert" className="text-red-500 font-semibold">
            {errors.title?.message}
          </p>
        </div>
        <div>
          <label htmlFor="subTitle">
            Subtitle <span className="text-gray-600">(Optional)</span>
          </label>
          <input
            {...register("subTitle")}
            id="subTitle"
            name="subTitle"
            type="text"
            placeholder={announcement?.subTitle ?? ""}
          />
          <p role="alert" className="text-red-500 font-semibold">
            {errors.subTitle?.message}
          </p>
        </div>

        {/* content is added on the post method (onSubmit) using the values of content state */}
        {/* <div className="visible">
          <label htmlFor="content">Content</label>
          <input
            {...register("content")}
            id="content"
            name="content"
            type="text"
            value={content}
            readOnly
          />
          <p role="alert" className="text-red-500 font-semibold">
            {errors.content?.message}
          </p>
        </div> */}

        <p role="alert" className="text-red-500 font-semibold">
          {errors.content?.message}
        </p>
        <JoditEditor
          className="[&_a]:text-blue-400 [&_a]:underline [&_ul]:list-disc [&_ol]:list-decimal [&_ul,ol]:pl-6 "
          value={content}
          config={config}
          onBlur={(value) => {
            setContent(value);
          }}
        />

        <PrimaryButton buttonType="submit" label="Update Announcement" />
      </form>
    </div>
  );
}
