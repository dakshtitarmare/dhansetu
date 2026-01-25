import { Outlet } from "react-router";

export function Root() {
  return (
    <div className="min-h-screen bg-gray-50 flex justify-center">
      <div className="min-h-screen w-full max-w-7xl px-4 sm:px-6 lg:px-8 bg-white shadow-sm">
        <Outlet />
      </div>
    </div>
  );
}
