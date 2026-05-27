import { useEffect, useRef } from "react";

const EXPO_URL =
  "exp://a2a98387-cf04-4e8e-8608-4fee7545264b-00-2n0ha10yt314x.expo.sisko.replit.dev";

declare global {
  interface Window {
    QRCodeStyling: any;
  }
}

export default function ExpoQR() {
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function render() {
      if (!qrRef.current || !window.QRCodeStyling) return;
      qrRef.current.innerHTML = "";
      const qr = new window.QRCodeStyling({
        width: 260,
        height: 260,
        data: EXPO_URL,
        dotsOptions: { color: "#1a1a1a", type: "rounded" },
        backgroundOptions: { color: "#ffffff" },
        cornersSquareOptions: { type: "extra-rounded" },
        cornersDotOptions: { type: "dot" },
        qrOptions: { errorCorrectionLevel: "H" },
      });
      qr.append(qrRef.current);
    }

    if (window.QRCodeStyling) {
      render();
    } else {
      const script = document.createElement("script");
      script.src =
        "https://unpkg.com/qr-code-styling@1.6.0/lib/qr-code-styling.js";
      script.onload = render;
      document.head.appendChild(script);
    }
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0A0A0F",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        padding: 24,
      }}
    >
      <div
        style={{
          background: "#12121A",
          border: "1px solid rgba(229,57,53,0.3)",
          borderRadius: 20,
          padding: "28px 24px",
          textAlign: "center",
          maxWidth: 320,
          width: "100%",
        }}
      >
        {/* Logo */}
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            border: "2.5px solid #E53935",
            background: "rgba(229,57,53,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 12px",
          }}
        >
          <span
            style={{
              fontSize: 26,
              fontWeight: 900,
              color: "#E53935",
              letterSpacing: -1,
              lineHeight: 1,
            }}
          >
            R
          </span>
        </div>

        <div
          style={{
            fontSize: 17,
            fontWeight: 800,
            color: "#fff",
            letterSpacing: 4,
            marginBottom: 4,
          }}
        >
          ROADSOS
        </div>
        <div style={{ fontSize: 12, color: "#888", marginBottom: 20 }}>
          Scan with Expo Go to open on your phone
        </div>

        {/* QR code */}
        <div
          style={{
            background: "#fff",
            borderRadius: 12,
            padding: 10,
            display: "inline-block",
            marginBottom: 20,
          }}
        >
          <div ref={qrRef} />
        </div>

        {/* Steps */}
        <div
          style={{
            background: "rgba(229,57,53,0.06)",
            border: "1px solid rgba(229,57,53,0.15)",
            borderRadius: 10,
            padding: "12px 14px",
            textAlign: "left",
            marginBottom: 16,
          }}
        >
          {[
            "Install Expo Go from App Store / Google Play",
            "Open Expo Go → tap the scan icon",
            "Scan the QR code above",
          ].map((step, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                marginBottom: i < 2 ? 10 : 0,
              }}
            >
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  border: "1.5px solid #E53935",
                  color: "#E53935",
                  fontSize: 11,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                {i + 1}
              </span>
              <span style={{ fontSize: 12, color: "#ccc", lineHeight: 1.5 }}>
                {step}
              </span>
            </div>
          ))}
        </div>

        {/* Manual URL fallback */}
        <div style={{ fontSize: 11, color: "#555", marginBottom: 6 }}>
          Or enter URL manually in Expo Go:
        </div>
        <div
          style={{
            background: "#0A0A0F",
            border: "1px solid #2A2A3A",
            borderRadius: 8,
            padding: "8px 12px",
            fontSize: 10,
            color: "#888",
            wordBreak: "break-all",
            fontFamily: "monospace",
          }}
        >
          {EXPO_URL}
        </div>

        {/* Live dot */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            marginTop: 16,
            fontSize: 11,
            color: "#666",
          }}
        >
          <div
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#4CAF50",
            }}
          />
          Dev server live
        </div>
      </div>
    </div>
  );
}
