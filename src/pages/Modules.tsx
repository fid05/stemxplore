import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { ModuleCard } from "@/components/ModuleCard";
import { firestore } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";
import type { Module } from "@/types/Module";
import { collection, getDocs, query, where } from "firebase/firestore";
import FunLoader from "@/components/FunLoader";
import { useEffect, useState } from "react";

export default function Modules() {
  const { user } = useAuth();
  // docId = Firestore document ID, which is always unique (module.id is not)
  const [modules, setModules] = useState<(Module & { docId: string })[]>([]);
  const [completedModuleIds, setCompletedModuleIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const modulesCol = collection(firestore, "modules");

    const fetchDocs = async () => {
      const snapshot = await getDocs(modulesCol);
      const moduleArr = snapshot.docs
        .map((doc) => ({ ...(doc.data() as Module), docId: doc.id }))
        .sort((a, b) => Number(a.id) - Number(b.id));

      setModules(moduleArr);

      // Fetch which modules this user has already completed
      if (user?.uid) {
        const completionsQuery = query(
          collection(firestore, "moduleCompletions"),
          where("userId", "==", user.uid)
        );
        const completionsSnap = await getDocs(completionsQuery);
        const completedIds = new Set<string>();
        completionsSnap.forEach((doc) => {
          completedIds.add(String(doc.data().moduleId));
        });
        setCompletedModuleIds(completedIds);
      }

      setLoading(false);
    };

    fetchDocs().catch((err) => {
      console.error("Failed to load modules:", err);
      setLoading(false);
    });
  }, [user?.uid]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-grow">
        <div className="modules px-4 sm:px-8 lg:px-12 py-8 h-full">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2 text-left text-[#222222] flex items-center gap-3">
            Modules <span className="inline-block animate-float text-3xl sm:text-4xl" aria-hidden="true">🚀</span>
          </h1>
          <p className="text-left text-gray-600 mb-2">Pick a module and start exploring!</p>
          <div className="w-14 border-2 border-shiraz-500"></div>
          {loading ? (
            <div className="w-full grid place-items-center">
              <FunLoader label="Fetching modules" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-4 mt-8">
              {modules.map((module, index) => (
                <div key={module.docId} className="stagger-in" style={{ "--i": Math.min(index, 20) } as React.CSSProperties}>
                <ModuleCard
                  id={module.id}
                  docUrl={module.docUrl}
                  slideUrl={module.slideUrl}
                  title={module.title}
                  description={module.description}
                  thumbnail={module.thumbnail}
                  activities={module.activities}
                  completed={completedModuleIds.has(String(module.id))}
                />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}