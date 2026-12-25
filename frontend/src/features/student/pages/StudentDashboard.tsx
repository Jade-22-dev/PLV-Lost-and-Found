import Sidebar from "../../components/ui/Sidebar";

const MemberDashboard = () => {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar activeItem="Browse Items" />

      <main className="hidden min-h-screen flex-1 p-5 md:block">
        <h1 className="text-[14px] font-bold text-gray-900">Student Dashboard</h1>
      </main>
    </div>
  );
};

export default MemberDashboard;
