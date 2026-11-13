import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import { createRoot } from "react-dom/client";
import CertificateTemplate from "@/components/CertificateTemplate";

interface CertificateData {
  displayName: string;
  school: string;
  role: string;
  seriesName?: string;
}

export async function downloadCertificateAsPDF(data: CertificateData) {
  // Month + Year of TODAY (when the certificate is downloaded/generated),
  // not the original issuedAt date stored in Firestore — per requirement.
  const currentMonthYear = new Date().toLocaleDateString("en-MY", {
    month: "long",
    year: "numeric",
  });

  const templateData = {
    displayName: data.displayName,
    school: data.school,
    role: data.role,
    seriesName: data.seriesName || "STEMXPLORE LEARNING SERIES",
    issuedDate: currentMonthYear,
  };

  // Create an off-screen container
  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.left = "-9999px";
  container.style.top = "0";
  document.body.appendChild(container);

  const root = createRoot(container);
  root.render(<CertificateTemplate {...templateData} />);

  // Wait a tick for it to actually render (and images to load)
  await new Promise((resolve) => setTimeout(resolve, 500));

  const el = container.querySelector("#certificate-template") as HTMLElement;
  if (!el) {
    document.body.removeChild(container);
    return;
  }

  const canvas = await html2canvas(el, { scale: 2, useCORS: true });
  const imgData = canvas.toDataURL("image/png");

  const pdf = new jsPDF({
  orientation: "portrait",
  unit: "px",
  format: [canvas.width, canvas.height],
});
  pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
  pdf.save(`STEMXPLORE-Certificate-${data.displayName.replace(/\s+/g, "_")}.pdf`);

  root.unmount();
  document.body.removeChild(container);
}