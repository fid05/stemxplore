import { useState } from "react";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { updatePassword, type User } from "@firebase/auth";
import { toast } from "sonner";

type ChangePasswordModalProps = {
  user: User | null;
  onSaveChanges: () => void;
}

export default function ChangePasswordModal(
  { user, onSaveChanges }: ChangePasswordModalProps
) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      return;
    }
    
    try {
      if (newPassword !== "") {
        if (newPassword !== confirmPassword) {
          setStatus("Passwords do not match!")
          return;
        } else {
          if (newPassword.length < 6) {
            setStatus("Password must be at least 6 characters.");
            return;
          }
          await updatePassword(user, newPassword);

          toast.success("Password changed", {
            description: "Your password has been updated successfully."
          });
        }
      }
    } catch (error) {
      if (error !== null && typeof error === "object" && "code" in error) {
        const err = error as { code: string, message?: string };
        if (error.code === "auth/requires-recent-login") {
          toast.error("Login session is too old", {
            description:"Please re-login before changing your password."
          })
        } else {
          toast.error(err.message || "Something went wrong.")
        }
      } else {
        toast.error("An unexpected error occurred.");
      }
    }
    onSaveChanges();
  };

  return (
    <DialogContent>
      <form onSubmit={handleSubmit}>
        <DialogHeader>
          <DialogTitle className="text-shiraz-500">
            Change Password
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            Leave the password field empty to keep your
            current one. Password must be at least 6 characters.
          </DialogDescription>
        </DialogHeader>
        <div className="my-4">
          <div className="">    
            <div className="space-y-2 mt-2">
              <Label htmlFor="newPass" className="font-semibold">
                New Password
              </Label>
              <Input
                id="newPass"
                type="password"
                className="text-box"
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="space-y-2 mt-2">
              <Label htmlFor="confirmPass" className="font-semibold">
                Confirm Password
              </Label>
              <Input
                id="confirmPass"
                type="password"
                className="text-box"
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>
          { status && <p className="mt-2 text-sm text-red-600">{status}</p>}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="cursor-pointer">
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" className="cursor-pointer">
            Save changes
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
