import { asset } from "@/lib/env";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "./ui/button";
import { DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useState } from "react";
import { Avatar, AvatarImage } from "./ui/avatar";
import { firestore, storage } from "@/lib/firebase";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { doc, updateDoc } from "@firebase/firestore";
import imageCompression from 'browser-image-compression';

interface UploadProfilePhotoModalProps {
  currentPhoto: string | undefined;
  onPhotoUpdated: () => void;
  onSaveChanges: () => void;
}

export default function UploadProfilePhotoModal({
  currentPhoto,
  onPhotoUpdated,
  onSaveChanges
}: UploadProfilePhotoModalProps) {
  const { user } = useAuth();
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(currentPhoto);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;

    const file = e.target.files[0];

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  const handleUploadPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedFile) return;

    const compressedFile = await imageCompression(selectedFile, {
      maxSizeMB: 1,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
      fileType: 'image/jpeg',
      initialQuality: 0.75,
    });

    try {
      const fileRef = ref(storage, `users/${user.uid}/profile.jpg`);
      await uploadBytes(fileRef, compressedFile);
      const url = await getDownloadURL(fileRef);

      await updateDoc(doc(firestore, "users", user.uid), {
        photoUrl: url
      });

      setPhotoUrl(url);
      setSelectedFile(null);
      setPreviewUrl(null);

      sessionStorage.removeItem("userProfilePhoto");
      window.dispatchEvent(new Event("photoUpdated"));

      onPhotoUpdated();
      onSaveChanges();
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <DialogContent>
      <form onSubmit={handleUploadPhoto}>
        <DialogHeader>
          <DialogTitle className="text-shiraz-500">
            Upload Profile Photo
          </DialogTitle>
        </DialogHeader>
        <div className="my-4 flex flex-col gap-4 items-center">
          <Avatar className="w-36 h-36 my-2">
            <AvatarImage src={previewUrl || photoUrl || asset("/user-avatar.webp")} alt="Profile" className="object-cover" />
          </Avatar>
          <div className="flex flex-col gap-2  w-full">
            <Button variant={"outline"} asChild>
              <Label className="cursor-pointer">
                Choose Photo
                <Input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              </Label>
            </Button>
            <Button type="submit" className="cursor-pointer">
              Save changes
            </Button>
          </div>
        </div>
        {/* <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="cursor-pointer">
              Cancel
            </Button>
          </DialogClose>
          
        </DialogFooter> */}
      </form>
    </DialogContent>
  );
}
