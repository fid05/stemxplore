import { DialogClose, DialogDescription } from "@radix-ui/react-dialog";
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { getAuth } from "@firebase/auth";
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { firestore } from "@/lib/firebase";
import { toast } from "sonner";

type EditProfileModalProps = {
  currentDisplayName: string;
  currentSchool: string;
  onProfileUpdated: () => void;
  onSaveChanges: () => void;
};

export default function EditProfileModal({
  currentDisplayName = "",
  currentSchool,
  onProfileUpdated,
  onSaveChanges
}: EditProfileModalProps) {
  const auth = getAuth();
  const user =  auth.currentUser;
  if(!user?.uid) {
    console.error("User is not logged in yet");
    return;
  }
  const userDocRef = doc(firestore, "users", user.uid);

  const [displayName, setDisplayName] = useState(currentDisplayName || "");
  const [school, setSchool] = useState(currentSchool || "");
  const [status, setStatus] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("");

    try {
      const values = {
        displayName: "",
        school: "",
      };

      if (displayName !== currentDisplayName) {
        values.displayName = displayName;
      }
      if (school !== currentSchool) {
        values.school = school;
      }

      const updates = Object.fromEntries(
        Object.entries(values).filter(([_, value]) => value !== "") // !!value is a shorthand to cast the value to boolean
      );
      await updateDoc(userDocRef, updates);
      onProfileUpdated();

      toast.success("Profile updated", {
        description: "Everything looks good.",
        duration: 2000,
      });
      onSaveChanges();
    } catch (error) {
      setStatus(`Error updating profile: ${error}`);
    }
  };

  return (
    <DialogContent>
      <form onSubmit={handleSubmit}>
        <DialogHeader>
          <DialogTitle className="text-shiraz-500">
            Edit Profile
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500">
            Update your name and school below.
          </DialogDescription>
        </DialogHeader>
        <div className="my-4">
            <div className="space-y-2">
              <Label htmlFor="displayName" className="font-semibold">
                  Name
              </Label>
              <Input
                  id="displayName"
                  type="text"
                  className="text-box"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
              />
            </div>
            <div className="space-y-2 mt-2">
              <Label htmlFor="school" className="font-semibold">
                  School
              </Label>
              <Input
                  id="school"
                  type="text"
                  className="text-box"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  required
              />
            </div>

            <div className="text-green-600 mt-2">
                {status && <p>{status}</p>}
            </div>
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
