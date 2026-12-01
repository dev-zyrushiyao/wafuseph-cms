"use client";

import React, { useEffect, useState } from "react";
import PrimaryButton from "../component/PrimaryButton";
import { getAuthUser, logoutUser } from "../service/authService";
import { useRouter } from "next/navigation";

import AnnouncementPostForm from "../component/AnnouncementPostForm";
import { isTokenExpired } from "../service/jwtPayloadService";

import { MdArrowDropUp, MdKeyboardArrowRight } from "react-icons/md";
import { MdArrowDropDown } from "react-icons/md";
import AnnouncementList from "../component/AnnouncementList";
import { useAuthStore } from "../store/authStore";
import PromoteForm from "../component/PromoteForm";

export default function Dashboard() {
  const authUser = useAuthStore((state) => state.authUser);
  const setAuthUser = useAuthStore((state) => state.setAuthUser);

  const [isChecking, setIsChecking] = useState(true);

  const [announcementToggle, setAnnouncementToggle] = useState<boolean>(false);
  const [mode, setMode] = useState<string | null>("view");
  const router = useRouter();

  useEffect(() => {
    async function fetchAuthUser() {
      const user = await getAuthUser();

      const tokenExpire = isTokenExpired(user?.token);

      if (tokenExpire || !user) {
        logoutUser();
        setAuthUser(null);
        router.replace("/");
      }

      setAuthUser(user);
      setIsChecking(false);
    }
    fetchAuthUser();
  }, [router]);

  function handleLogout(): void {
    logoutUser();
    router.replace("/");
  }

  function handleToggleAnnouncement() {
    setAnnouncementToggle((prev) => !prev);
  }

  if (isChecking || !authUser) {
    return null; // or a simple loading spinner
  }

  return (
    <div className="min-h-dvh w-full">
      <main className="flex flex-row h-full w-full">
        <div className="left-panel w-100 min-h-dvh text-white bg-[#3d200a] flex flex-col px-5 py-10 justify-around">
          <div>
            <h3>Wafuseph CMS</h3>
            <h5>User: {`${authUser?.name} - ${authUser?.role}`}</h5>
            <h6>ID: {authUser?.id}</h6>
          </div>

          <div className="h-1/2">
            <h6>Menu:</h6>
            <ul className="flex flex-col gap-5">
              <ul className="text-2xl announcement-ul [&_li]:pl-7">
                <h3
                  className="cursor-pointer hover:text-amber-100"
                  onClick={handleToggleAnnouncement}
                >
                  <div className="flex flex-row items-center">
                    <span>Announcements</span>
                    {announcementToggle ? (
                      <MdArrowDropUp />
                    ) : (
                      <MdArrowDropDown />
                    )}
                  </div>
                </h3>
                {announcementToggle && (
                  <ul className="[&_li]:hover:text-yellow-200">
                    {authUser.role === "ADMIN" && (
                      <li
                        data-mode="create"
                        className="flex flex-row items-center cursor-pointer"
                        onClick={(e) => {
                          const createMode = e.currentTarget.dataset.mode;
                          if (!createMode) return;

                          setMode(createMode);
                        }}
                      >
                        <MdKeyboardArrowRight /> <span>Create post</span>
                      </li>
                    )}

                    {authUser.role === "ADMIN" && (
                      <li
                        data-mode="promote"
                        className="flex flex-row items-center cursor-pointer"
                        onClick={(e) => {
                          const createMode = e.currentTarget.dataset.mode;
                          if (!createMode) return;

                          setMode(createMode);
                        }}
                      >
                        <MdKeyboardArrowRight /> <span>Promote role</span>
                      </li>
                    )}

                    <li
                      data-mode="view"
                      className="flex flex-row items-center cursor-pointer"
                      onClick={(e) => {
                        const createMode = e.currentTarget.dataset.mode;
                        if (!createMode) return;

                        setMode(createMode);
                      }}
                    >
                      <MdKeyboardArrowRight />
                      <span>View announcements</span>
                    </li>
                  </ul>
                )}
              </ul>

              <li
                className="text-4xl text-gray-400"
                title="feature is not yet available"
              >
                Message
              </li>
            </ul>
          </div>

          <PrimaryButton
            buttonType="button"
            label="Logout"
            onClick={handleLogout}
          />
        </div>
        <div className="w-full min-h-dvh flex flex-col justify-center items-center  bg-gray-200">
          {mode === "create" && <AnnouncementPostForm />}
          {mode === "promote" && <PromoteForm />}
          {mode === "view" && <AnnouncementList />}
        </div>
      </main>
    </div>
  );
}
