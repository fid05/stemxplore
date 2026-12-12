// src/components/ModuleCard.tsx
import { asset } from "@/lib/env";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginDialog from "./LoginDialog";
import { CheckCircle2 } from "lucide-react";

interface Activity {
  id: string;
  title: string;
}

interface ModuleCardProps {
  id: number;
  docUrl: string;
  slideUrl: string;
  title: string;
  duration?: string;
  thumbnail?: string;
  description?: string;
  activities?: Activity[];
  completed?: boolean;
}

export function ModuleCard({
  id,
  docUrl = "",
  slideUrl = "",
  title,
  thumbnail = "",
  description = "This module covers XYZ topics in STEM.",
  activities = [],
  completed = false,
}: ModuleCardProps) {
  const { user } = useAuth();
  const [showDialog, setShowDialog] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const navigate = useNavigate();

  const handleClick = () => {
    if (user) {
      navigate(`/module/${id}`, {
        state: {
          id,
          docUrl,
          slideUrl,
          title,
          description,
        },
      });
    } else {
      setShowDialog(true);
    }
  };

  return (
    <>
      <Card
        className={`module-card max-w-sm hover:shadow-2xl hover:-translate-y-1.5 hover:rotate-[0.6deg] transition-all duration-300 group relative overflow-hidden p-0 gap-0 ${
          completed ? "opacity-70" : ""
        }`}
      >
        {completed && (
          <div className="absolute top-2 right-2 z-10 bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1 shadow">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Completed
          </div>
        )}

        <div className={`w-full ${completed ? "grayscale" : ""}`}>
          {thumbnail && !imgFailed ? (
            <img
              src={thumbnail}
              alt=""
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-30 md:h-40 w-full object-cover rounded-md transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            // Placeholder when there's no thumbnail or it fails to load
            <div className="h-30 md:h-40 w-full rounded-md bg-gradient-to-br from-shiraz-500 to-shiraz-700 flex items-center justify-center">
              <img src={asset(asset("/assets/logo_stemxplorer_white.png"))} alt="" className="w-28 opacity-80 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3" />
            </div>
          )}
        </div>

        <CardContent className="flex flex-col justify-center items-start py-5">
          <span className="mb-0.5 font-medium text-lg text-left text-[#222222]">
            {title}
          </span>
        </CardContent>

        {/* HOVER OVERLAY */}
        <div className="absolute inset-0 bg-black/80 text-white text-left p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col overflow-y-auto cursor-pointer">
          <p className="text-sm mb-3">{description}</p>

          {Array.isArray(activities) && activities.length > 0 && (
            <div className="mb-3">
              <h4 className="text-sm font-semibold mb-1">Activities:</h4>
              <ul className="list-disc list-inside text-sm space-y-1">
                {activities.map((activity) => (
                  <li key={activity.id}>{activity.title}</li>
                ))}
              </ul>
            </div>
          )}

          {completed && (
            <div className="mb-3 flex items-center gap-2 text-green-400 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              You've completed this module
            </div>
          )}

          <span
            className="underline text-sm hover:text-shiraz-500 mt-auto"
            onClick={handleClick}
          >
            {completed ? "Review this module" : "Click here to learn more"}
          </span>
        </div>
      </Card>

      <LoginDialog open={showDialog} onOpenChange={setShowDialog} />
    </>
  );
}