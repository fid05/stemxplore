import { asset } from "@/lib/env";
interface CertificateTemplateProps {
  displayName: string;
  school: string;
  role: string;
  seriesName: string;
  issuedDate: string;
}

export default function CertificateTemplate({
  displayName,
  school,
  role,
  seriesName,
  issuedDate,
}: CertificateTemplateProps) {
  const roleLabel = role === "teacher" ? "TEACHER" : "PARTICIPANT";

  return (
    <div
      id="certificate-template"
      style={{
        width: "850px",
        height: "1203px",
        background: "#ffffff",
        padding: "56px 72px",
        fontFamily: "Georgia, 'Times New Roman', serif",
        color: "#1a1a1a",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        boxSizing: "border-box",
      }}
    >
      {/* Header — STEMXPLORE branding */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
        <img
          src={asset("/assets/logo_stemxplorer_black.png")}
          alt="STEMXPLORE"
          crossOrigin="anonymous"
          style={{ height: 90, objectFit: "contain" }}
        />
        <div
          style={{
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 3,
            marginTop: 18,
            fontFamily: "Arial, sans-serif",
          }}
        >
          CERTIFICATE OF ACHIEVEMENT
        </div>
      </div>

      {/* Congratulations */}
      <div
        style={{
          fontSize: 60,
          fontWeight: 800,
          color: "#C8102E",
          marginTop: 60,
          marginBottom: 46,
        }}
      >
        Congratulations
      </div>

      {/* Name — between two horizontal lines, matching the blank template's
          "STUDENT'S NAME" placeholder styling */}
      <div style={{ width: "100%", borderTop: "1.5px solid #1a1a1a", paddingTop: 14 }} />
      <div
        style={{
          fontSize: 22,
          fontWeight: 700,
          padding: "0 0 14px",
          width: "100%",
          textAlign: "center",
        }}
      >
        {displayName}
      </div>
      <div style={{ width: "100%", borderTop: "1.5px solid #1a1a1a", marginBottom: 34 }} />

      {/* School */}
      <div style={{ fontSize: 24, marginBottom: 34 }}>{school}</div>

      <div style={{ fontSize: 20, marginBottom: 18 }}>On Completion of</div>

      <div
        style={{
          fontSize: 26,
          fontWeight: 700,
          letterSpacing: 0.5,
          marginBottom: 18,
          textAlign: "center",
        }}
      >
        {seriesName}
      </div>

      <div style={{ fontSize: 20, marginBottom: 18 }}>as</div>

      <div style={{ fontSize: 24, marginBottom: 18 }}>{roleLabel}</div>

      <div style={{ fontSize: 20, marginBottom: 60 }}>{issuedDate}</div>

      {/* Signatures — pinned toward the bottom */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          width: "100%",
          marginTop: "auto",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Generic sign-off lines (no real names or signatures in the public version) */}
        {["Programme Supervisor", "Programme Leader"].map((title) => (
          <div key={title} style={{ textAlign: "center", width: "46%" }}>
            <div style={{ height: 56 }} />
            <div style={{ borderTop: "1.5px solid #1a1a1a", paddingTop: 6, fontSize: 15, fontWeight: 700 }}>
              {title}
            </div>
            <div style={{ fontSize: 13, lineHeight: 1.5, marginTop: 4 }}>STEMXPLORE</div>
          </div>
        ))}
      </div>
    </div>
  );
}