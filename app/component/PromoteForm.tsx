import React, { useEffect, useState } from "react";
import {
  getAllUser,
  getAuthUser,
  promoteUser,
  User,
} from "../service/authService";
import { useAuthStore } from "../store/authStore";
import { stat } from "fs";
import PrimaryButton from "./PrimaryButton";
import { Role } from "../constants/role";
import { toast } from "sonner";

export default function PromoteForm() {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<User[] | []>([]);
  const [selectedRole, setSelectedRole] = useState<Role>(Role.USER);

  const authUser = useAuthStore((state) => state.authUser);
  const setAuthUser = useAuthStore((state) => state.setAuthUser);

  useEffect(() => {
    async function fetchSearchResults() {
      if (!authUser) {
        const user = await getAuthUser();

        if (!user) return;
        setAuthUser(user);
      } else {
        const data = await getAllUser(searchQuery, authUser);
        setSearchResults(data);
      }
    }

    fetchSearchResults();
  }, []);

  const filterUser = searchResults?.filter(
    (user) => user.id.toLowerCase() === searchQuery.toLowerCase().trim(),
  );

  async function handleClick(id: string, newRole: Role): Promise<void> {
    if (!authUser) {
      toast.error("User not authenticated. Please log in.");
      return;
    }

    const promoted = await promoteUser(id, newRole, authUser);

    if (promoted) {
      toast.success("User role updated successfully!");
      return;
    }

    toast.error("Failed to update user role. Please try again.");
  }

  return (
    <div className="w-100 flex flex-col gap-5">
      <div>
        Search User ID:
        <input
          type="text"
          placeholder="Enter user ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div>
        {searchQuery.length > 0 &&
          filterUser?.map((user) => (
            <div
              className="user-wrapper bg-amber-400 rounded-xl p-2 flex flex-col gap-1"
              key={user.id}
            >
              <p>Name: {user.name}</p>
              <p>Email: {user.email}</p>
              <p>Role: {user.role}</p>

              <div>
                <span>Change role:</span>
                <select
                  name="role"
                  id="role"
                  disabled={user.id === authUser?.id}
                  value={selectedRole}
                  onChange={(e) => {
                    const newRole = e.target.value as Role;
                    setSelectedRole(newRole);
                  }}
                  className={`${user.id === authUser?.id ? "text-gray-400" : "text-gray-700"}`}
                >
                  {Object.values(Role).map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </div>
              {user.id !== authUser?.id && (
                <PrimaryButton
                  buttonType="button"
                  label="Save changes"
                  onClick={() => {
                    handleClick(user.id, selectedRole);
                  }}
                />
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
