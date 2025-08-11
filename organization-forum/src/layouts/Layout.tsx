import React from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
     <div className="flex">
      {/* Sidebar fixed on the left */}
      <Sidebar />
      {/* Main content shifted right by sidebar width */}
      <div className="ml-60 w-full">
        {/* Header at the top */}
        <Header />
        {/* Main content goes here */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
