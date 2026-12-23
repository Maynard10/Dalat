import "server-only"; import QR from "qrcode"; export const qrSvg = (t: string) => QR.toString(t, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#04303d", light: "#ffffff" } });
