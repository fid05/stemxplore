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
      {/* Top row — logos */}
      <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
        <div style={{ textAlign: "center", width: "45%" }}>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 0.5,
              marginBottom: 10,
              fontFamily: "Arial, sans-serif",
            }}
          >
            PROJECT CHAMPION
          </div>
          <img
            src={asset(asset("/certificate/partner-logo-1.jpg"))}
            alt="Partner"
            crossOrigin="anonymous"
            style={{ height: 150, objectFit: "contain", transform: "translateX(15px) translateY(-12px)" }}
          />
        </div>
        <div style={{ textAlign: "center", width: "45%" }}>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 0.5,
              marginBottom: 10,
              fontFamily: "Arial, sans-serif",
            }}
          >
            IN COLLABORATION WITH
          </div>
          <img
            src={asset(asset("/certificate/partner-logo-2.png"))}
            alt="Partner"
            crossOrigin="anonymous"
            style={{ height: 62, objectFit: "contain", transform: "translateX(80px) translateY(27px)" }}
          />
        </div>
      </div>

      {/* Congratulations */}
      <div
        style={{
          fontSize: 60,
          fontWeight: 800,
          color: "#C8102E",
          marginTop: 70,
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
        <div style={{ textAlign: "center", width: "46%" }}>
          <img
            src={asset(asset("/certificate/signature-1.png"))}
            alt="Signature"
            crossOrigin="anonymous"
            // Signature images are not in the public repo; leave the space blank if missing.
            onError={(e) => (e.currentTarget.style.visibility = "hidden")}
            style={{ height: 56, objectFit: "contain", marginBottom: -4, transform: "translateX(90px)"}}
          />
          <div style={{ borderTop: "1.5px solid #1a1a1a", paddingTop: 6, fontSize: 15, fontWeight: 700 }}>
            Programme Supervisor
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.5, marginTop: 4 }}>
            Supervisor
            <br />
            Programme Office
            <br />
            Partner Organisation
          </div>
        </div>

        <div style={{ textAlign: "center", width: "46%" }}>
          <img
            src={asset(asset("/certificate/signature-2.png"))}
            alt="Signature"
            crossOrigin="anonymous"
            // Signature images are not in the public repo; leave the space blank if missing.
            onError={(e) => (e.currentTarget.style.visibility = "hidden")}
            style={{ height: 56, objectFit: "contain", marginBottom: -4, transform: "translateX(90px)"}}
          />
          <div style={{ borderTop: "1.5px solid #1a1a1a", paddingTop: 6, fontSize: 15, fontWeight: 700 }}>
            Programme Leader
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.5, marginTop: 4 }}>
            Programme Leader
            <br />
            Programme Office
            <br />
            Partner Faculty
            <br />
            Partner University
          </div>
        </div>
      </div>
    </div>
  );
}