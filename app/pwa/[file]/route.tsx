import { ImageResponse } from "next/og";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#fbf6e9"/><g transform="translate(6.4 6.4) scale(.8)" stroke="#2d2a26" stroke-linejoin="round" stroke-linecap="round"><path d="M53 11C34 9 14 18 13 36c-1 10 6 16 15 15 18-1 27-18 25-40Z" fill="#f5d957" stroke-width="4"/><path d="M11 54C19 42 28 33 42 22M25 38l-1-10M25 38h11" fill="none" stroke-width="3.5"/></g></svg>`;

export const generateStaticParams = () => ["180.png", "192.png", "512.png"].map((file) => ({ file }));
export const dynamicParams = false;

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const size = parseInt((await params).file, 10);
  return new ImageResponse(
    <img src={`data:image/svg+xml,${encodeURIComponent(svg)}`} width={size} height={size} alt="" />,
    { width: size, height: size }
  );
}