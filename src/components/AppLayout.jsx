import { useState } from "react";
import { useLocation } from "react-router-dom";
import { BottomNav } from "./BottomNav";
import { SectionHeader } from "./SectionHeader";
import { AddActionSheet } from "./AddActionSheet";
import { FabButton } from "./FabButton";

export const AppLayout = ({ children }) => {
  const [showAddSheet, setShowAddSheet] = useState(false);
  const { pathname } = useLocation();

  const isFiadosPage = pathname.startsWith("/fiados");

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <SectionHeader />
      <main className="pb-20 px-4 sm:px-10 max-w-5xl mx-auto">
        {children}
      </main>
      <BottomNav />
      {!isFiadosPage && <FabButton onClick={() => setShowAddSheet(true)} />}
      {showAddSheet && (
        <AddActionSheet onClose={() => setShowAddSheet(false)} />
      )}
    </div>
  );
};
