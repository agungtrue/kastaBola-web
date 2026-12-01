import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { NotFoundState } from "@/components/NotFoundState";

export default function GlobalNotFound() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors">
      <Header />
      <main className="flex-grow flex items-center justify-center">
        <NotFoundState />
      </main>
      <Footer />
    </div>
  );
}