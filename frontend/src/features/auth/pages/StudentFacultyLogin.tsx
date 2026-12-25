import { StudentFacultySignInForm } from "../components/StudentFacultySignInForm";
import plvLogo from "../../../assets/images/plvLogo.png";
import { ShieldCheck } from "lucide-react";

const StudentFacultyLogin = () => {
  return (
    <main className="grid min-h-screen grid-cols-1 overflow-x-hidden lg:grid-cols-[44%_56%]">
      {/* Left Panel */}
      <section className="relative isolate flex min-h-[340px] flex-col justify-between gap-8 overflow-hidden bg-[#1b3b8c] px-6 py-8 text-white sm:px-10 lg:min-h-screen lg:p-15">
        <img
          src={plvLogo}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 z-[-1] w-[320px] -translate-x-1/2 -translate-y-1/2 opacity-[0.03] sm:w-[440px] lg:w-[900px]"
        />

        <div className="flex items-center gap-2">
          <img
            src={plvLogo}
            alt="Pamantasan ng Lungsod ng Valenzuela"
            className="h-12 w-12 object-contain"
          />
          <div>
            <h1 className="text-2xl font-bold">
              Integr<span className="highlights-text">IT</span>y
            </h1>
            <p className="text-xs text-blue-200 font-bold">
              CAMPUS LOST & FOUND
            </p>
          </div>
        </div>

        <div className="max-w-md space-y-5">
          <div className="flex w-fit items-center gap-2 rounded-md bg-[#DAE2DF]/20 px-4 py-2">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-[#FFDF9A]"
              aria-hidden="true"
            />
            <p className="text-[14px] text-[#FFDF9A] font-semibold">
              Institutional Campus Recovery Network
            </p>
          </div>

          <h2 className="space-y-1 text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
            <div>Lost something?</div>

            <div>Found something?</div>

            <div>
              {" "}
              <span className="highlights-text">Let's get it back</span> to its
              owner.
            </div>
          </h2>

          <p className="text-blue-100">
            The university's centralized inventory system connecting students,
            security guards, and faculty offices in real time.
          </p>
        </div>

        <footer className="hidden text-sm text-blue-200 lg:block">
          IntegrITy System · Official Campus Lost & Found Repository
        </footer>
      </section>

      {/* Right Panel */}

      <section className="relative flex min-h-screen flex-col justify-center bg-white px-6 py-16 sm:px-10 lg:px-20">
        <p className="absolute top-6 right-6 text-xs text-gray-500 sm:top-8 sm:right-10 sm:text-sm lg:right-20">
          Academic Year 2024-2025
        </p>
        <div className="mx-auto w-full max-w-md space-y-8">
          <header className="space-y-3">
            <p className="text-sm text-gray-500">
              Campus Student & Faculty Services
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              Sign In to IntegrITy
            </h1>

            <p className="text-sm text-gray-500">
              Enter your registered surname and school ID number to view,
              report, or file claims on recorded items.
            </p>
          </header>

          <StudentFacultySignInForm />

          <div className="rounded-lg bg-blue-50 p-5">
            <h3 className="font-semibold text-blue-900">No account yet?</h3>

            <p className="mt-2 text-sm text-gray-600">
              Your account is created and provisioned directly by the Campus
              Registrar and Admin.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default StudentFacultyLogin;
