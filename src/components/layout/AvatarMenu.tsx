import { asset } from "@/lib/env";
import { LogOutIcon, UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth, firestore } from "@/lib/firebase";
import { useEffect, useState } from "react";
import { doc, getDoc } from "@firebase/firestore";

export default function AvatarMenu() {
  const navigate = useNavigate();

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const cached = sessionStorage.getItem("userProfilePhoto");
      // Guard against corrupted cache values like "undefined" or "null"
      // (these are valid strings but not valid JSON, or represent no photo).
      if (cached && cached !== "undefined" && cached !== "null") {
        try {
          const parsed = JSON.parse(cached);
          setAvatarUrl(parsed);
          return;
        } catch {
          // Corrupted value somehow slipped through — clear it and refetch below
          sessionStorage.removeItem("userProfilePhoto");
        }
      }

      try {
        const userDoc = await getDoc(doc(firestore, "users", user.uid));
        if (userDoc.exists()) {
          const userdata = userDoc.get("photoUrl") ?? null;
          setAvatarUrl(userdata);
          // Only cache when we actually have a value — never cache undefined
          if (userdata) {
            sessionStorage.setItem("userProfilePhoto", JSON.stringify(userdata));
          } else {
            sessionStorage.removeItem("userProfilePhoto");
          }
        }
      } catch (error) {
        console.error("Failed to fetch user's profile photo", error);
      }
    };

    fetchProfile();
    window.addEventListener("photoUpdated", fetchProfile);
    return () => window.removeEventListener("photoUpdated", fetchProfile);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      sessionStorage.removeItem("userProfile");
      sessionStorage.removeItem("userProfilePhoto");
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <Avatar className="w-10 h-10 cursor-pointer ring-2 ring-white">
          <AvatarImage src={avatarUrl || asset("/user-avatar.webp")} alt="Profile" className="object-cover" />
          <AvatarFallback className="bg-shiraz-400 text-white select-none">
            U
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-48" align="end">
        <DropdownMenuItem>
          <Link to={"/profile"} className="flex items-center w-full text-base">
            <UserIcon className="mr-2" />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleLogout}>
          <div className="flex items-center w-full text-base cursor-pointer">
            <LogOutIcon className="mr-2" />
            Logout
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}