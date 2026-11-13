// src/components/layout/Footer.tsx

import { Separator } from "../ui/separator";

export default function Footer() {
  return (
    <div>
      <Separator orientation="horizontal" />
      <footer className="p-6 bg-white">
        <div></div>
        <div>
          <p className="text-primary text-sm">
            &copy; {new Date().getFullYear()} STEMXPLORE. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
