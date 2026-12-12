// src/pages/Module.tsx
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Module } from "@/types/Module";
import { Link } from "react-router-dom";
import { useParams, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { firestore } from "@/lib/firebase";
import { IS_DEMO } from "@/lib/env";
import { Film, Presentation } from "lucide-react";
import { collection, getDocs, limit, query, where } from "firebase/firestore";

export default function Module() {
  const { id } = useParams();
  const location = useLocation();

  const [module, setModule] = useState<Module | null>(null);
  const [fileUrl, setFileUrl] = useState<string>("");
  const [slidesUrl, setSlideUrl] = useState<string>("");
  const [notFound, setNotFound] = useState(false);

  // Extract filename from URL to detect file type
  const getFileNameFromUrl = (url: string) => {
    try {
      const parts = url.split("/");
      return parts[parts.length - 1].split("?")[0];
    } catch {
      return "";
    }
  };

  // Load module data
  useEffect(() => {
    const apply = (m: Module) => {
      setModule(m);
      setFileUrl(m.docUrl || "");
      setSlideUrl(m.slideUrl || "");
    };

    // Coming from the Modules list: data is passed along, no fetch needed.
    if (location.state) {
      apply(location.state as Module);
      return;
    }

    // Opened directly (refresh, bookmark, shared link): load it from Firestore.
    if (!id) return;
    const q = query(collection(firestore, "modules"), where("id", "==", Number(id)), limit(1));
    getDocs(q)
      .then((snap) => {
        if (!snap.empty) apply(snap.docs[0].data() as Module);
        else setNotFound(true);
      })
      .catch((err) => {
        console.error("Failed to load module:", err);
        setNotFound(true);
      });
  }, [location.state, id]);

  // Determine file type
  const fileName = fileUrl ? getFileNameFromUrl(fileUrl) : "";
  const isVideo = /\.(mp4|webm|ogg)$/i.test(fileName);
  const isOfficeDoc = /\.(pptx|ppt|docx|doc|xlsx|xls)$/i.test(fileName);

  // Determine slides file type
  const slideName = slidesUrl ? getFileNameFromUrl(slidesUrl) : "";
  const isSlidesPdf = /\.pdf$/i.test(slideName);

  return (
    <div className="min-h-screen flex flex-col text-[#222222]">
      <Header />
      <div className="flex-grow px-4 sm:px-8 md:px-12 py-6 sm:p-8">
        <div className="flex flex-col gap-8">
          {/* Module Title */}
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 text-left">
              {module?.title || (notFound ? "Module not found" : "Loading...")}
            </h1>
            <div className="w-14 border-2 border-shiraz-500"></div>
          </div>

          {/* Video / Office File */}
          <div className="video rounded-2xl bg-gray-200 h-64 sm:h-96 md:h-128">
            {!fileUrl && (
              <div className="h-full w-full flex flex-col gap-2 items-center justify-center text-gray-500 px-6 text-center">
                {module ? (
                  <>
                    <Film className="w-10 h-10 text-gray-400" />
                    {IS_DEMO
                      ? "Video lessons are part of the full version. You can still read about the module and take its quiz below."
                      : "No video for this module."}
                  </>
                ) : (
                  "Loading file..."
                )}
              </div>
            )}
            {fileUrl && isVideo && (
              <video
                src={fileUrl}
                controls
                className="h-full w-full rounded-2xl"
              />
            )}
            {fileUrl && isOfficeDoc && (
              <iframe
                src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
                  fileUrl
                )}`}
                className="h-full w-full rounded-2xl"
              />
            )}
            {fileUrl && !isVideo && !isOfficeDoc && (
              <div className="h-full w-full flex items-center justify-center text-gray-500">
                File type not supported
              </div>
            )}
          </div>

          {/* Module Description & Quiz */}
          <div className="flex flex-col md:flex-row gap-4 min-h-24 md:min-h-48">
            <div className="md:flex-2 text-left bg-[#F4F4F4] rounded-2xl p-6">
              <div className="font-semibold text-xl sm:text-2xl text-primary">
                About this module
              </div>
              <div className="font-light text-gray-700 mt-4">
                {module?.description || "No description available"}
              </div>
            </div>
            <Card className="text-left md:flex-1">
              <CardHeader>
                <CardTitle className="text-xl sm:text-2xl text-primary">
                  Test your Knowledge
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  Ready to check your understanding? Take the quiz for this
                  module!
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild className="px-8 py-4 text-base cursor-pointer w-full sm:w-fit">
                  <Link
                    to={`/quiz/${id}/1`}
                    state={{ title: module?.title || "" }}
                  >
                    Take Quiz
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>

          {/* Slides Section */}
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-left mb-4">
              Module Slides
            </h2>

            <div className="rounded-xl bg-gray-100 h-[400px] sm:h-[500px] md:h-150">
              {/* Loading state */}
              {!slidesUrl && (
                <div className="h-full w-full flex flex-col gap-2 items-center justify-center text-gray-500 px-6 text-center">
                  {module ? (
                    <>
                      <Presentation className="w-10 h-10 text-gray-400" />
                      {IS_DEMO ? "Slides are part of the full version." : "No slides for this module."}
                    </>
                  ) : (
                    "Loading slides..."
                  )}
                </div>
              )}

              {/* PDF Slides — routed through Google Docs Viewer so mobile
                  touch-scrolling works correctly (raw PDF in an iframe
                  often can't be scrolled with touch on mobile browsers) */}
              {slidesUrl && isSlidesPdf ? (
                <iframe
                  src={`https://docs.google.com/viewer?url=${encodeURIComponent(
                    slidesUrl
                  )}&embedded=true`}
                  className="h-full w-full rounded-xl"
                  style={{ WebkitOverflowScrolling: "touch" }}
                />
              ) : slidesUrl ? (
                <div className="h-full w-full flex items-center justify-center text-gray-500">
                  Slides format not supported
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}