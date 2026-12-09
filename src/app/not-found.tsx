"use client";
import { lazy, Suspense } from "react";

// Loaded on demand, so the 3D library is not part of every other page's first download
const Spline = lazy(() => import("@splinetool/react-spline"));

export default function NotFoundPage() {
  return (
    <Suspense fallback={<div className="h-screen" />}>
      <Spline
        scene="/assets/404.spline"
        style={{ height: "100vh" }}
        onLoad={(app) => window.innerWidth < 768 && app.setZoom(0.55)} // fits the number on phones
      />
    </Suspense>
  );
}
