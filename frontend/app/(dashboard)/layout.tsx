"use client";

import { DashboardNavbar } from "@/components/dashboard-navbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <DashboardNavbar />
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="bg-content1 mt-12 py-6 border-t border-divider">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-default-500">© 2025 Hospital Knowledge Base</p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <button className="text-sm text-default-500 hover:text-primary transition-colors">
                Privacy Policy
              </button>
              <button className="text-sm text-default-500 hover:text-primary transition-colors">
                Terms of Use
              </button>
              <button className="text-sm text-default-500 hover:text-primary transition-colors">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
