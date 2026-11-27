// import {

//   useState,
//   type FormEvent,
// } from "react";

// import {
//   Navigate,
// } from "react-router-dom";
// import { useAuth } from "../../features/auth/useAuth";



// export default function LoginPage() {
//   const {
//     login,
//     isAuthenticated,
//     isLoading,
//   } = useAuth();

//   const [email, setEmail] =
//     useState("");

//   const [password, setPassword] =
//     useState("");

//   const [error, setError] =
//     useState<string | null>(null);

//   if (isAuthenticated) {
//     return (
//       <Navigate
//         to="/dashboard"
//         replace
//       />
//     );
//   }

//   async function handleSubmit(
//     event: FormEvent<HTMLFormElement>,
//   ) {
//     event.preventDefault();

//     setError(null);

//     try {
//       await login({
//         email,
//         password,
//       });
//     } catch (err) {
//       setError(
//         err instanceof Error
//           ? err.message
//           : "Unable to sign in",
//       );
//     }
//   }

//   return (
//     <div className="flex min-h-screen items-center justify-center px-4 py-10">
//       <div className="w-full max-w-md">
//         <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
//           <div>
//             <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
//               SchoolOS
//             </p>

//             <h1 className="mt-2 text-3xl font-bold tracking-tight">
//               Welcome back
//             </h1>

//             <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
//               Sign in to manage your school.
//             </p>
//           </div>

//           <form
//             onSubmit={handleSubmit}
//             className="mt-8 space-y-5"
//           >
//             <div>
//               <label className="mb-2 block text-sm font-medium">
//                 Email
//               </label>

//               <input
//                 type="email"
//                 value={email}
//                 onChange={(event) =>
//                   setEmail(
//                     event.target.value,
//                   )
//                 }
//                 required
//                 autoComplete="email"
//                 className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:focus:border-white"
//               />
//             </div>

//             <div>
//               <label className="mb-2 block text-sm font-medium">
//                 Password
//               </label>

//               <input
//                 type="password"
//                 value={password}
//                 onChange={(event) =>
//                   setPassword(
//                     event.target.value,
//                   )
//                 }
//                 required
//                 autoComplete="current-password"
//                 className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:focus:border-white"
//               />
//             </div>

//             {error && (
//               <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
//                 {error}
//               </div>
//             )}

//             <button
//               type="submit"
//               disabled={isLoading}
//               className="w-full rounded-xl bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
//             >
//               {isLoading
//                 ? "Signing in..."
//                 : "Sign in"}
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// }


import {
  useState,
  type FormEvent,
} from "react";

import { Navigate } from "react-router-dom";
import { useAuth } from "../../features/auth/useAuth";

export default function LoginPage() {
  const {
    login,
    isAuthenticated,
    isLoading,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Wait until session restoration or login verification finishes.
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-slate-500">
          Checking your session...
        </p>
      </div>
    );
  }

  // Redirect only after authentication has been verified.
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setError(null);

    try {
      await login({
        email: email.trim(),
        password,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in",
      );
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              SchoolOS
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Welcome back
            </h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Sign in to manage your school.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                required
                autoComplete="email"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:focus:border-white"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:focus:border-white"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}