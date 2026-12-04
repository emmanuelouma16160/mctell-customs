
// import Link from "next/link";
// import { Suspense } from "react";

// import { requireStaff } from "@/lib/auth/require-staff";
// import { logout } from "@/app/login/actions";

// export const metadata = {
//   title: "Admin Dashboard | Mctells Customs",
//   robots: {
//     index: false,
//     follow: false,
//   },
// };

// async function AdminContent() {
//   const staff = await requireStaff(["owner"]);

//   return (
//     <main className="min-h-screen bg-slate-50">

//       <header className="border-b border-slate-800 bg-slate-900 px-6 py-5 text-white">

//         <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">

//           <div>
//             <p className="text-sm font-medium text-sky-300">
//               Mctells Customs
//             </p>

//             <h1 className="mt-1 text-xl font-bold">
//               Administration
//             </h1>
//           </div>

//           <form action={logout}>
//             <button
//               type="submit"
//               className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold hover:bg-slate-800"
//             >
//               Sign out
//             </button>
//           </form>

//         </div>

//       </header>

//       <section className="mx-auto max-w-7xl px-6 py-10">

//         <h2 className="text-3xl font-bold text-slate-900">
//           Admin Dashboard
//         </h2>

//         <p className="mt-2 text-slate-600">
//           Manage and monitor Mctells Customs.
//         </p>

//         <div className="mt-8 rounded-xl border border-green-200 bg-green-50 p-5">

//           <h3 className="font-bold text-green-800">
//             Administrative access verified
//           </h3>

//           <p className="mt-2 text-sm text-green-700">
//             Your identity and staff permissions
//             have been successfully verified.
//           </p>

//         </div>

//         <div className="mt-8 grid gap-5 md:grid-cols-2">

//           <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

//             <p className="text-sm text-slate-500">
//               Signed in as
//             </p>

//             <p className="mt-2 break-all font-semibold text-slate-900">
//               {staff.email}
//             </p>

//           </article>

//           <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

//             <p className="text-sm text-slate-500">
//               Administrative role
//             </p>

//             <p className="mt-2 font-semibold capitalize text-slate-900">
//               {staff.role}
//             </p>

//           </article>

//         </div>

//         <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

//           <h3 className="text-lg font-bold text-slate-900">
//             Business management
//           </h3>

//           <p className="mt-3 text-sm leading-relaxed text-slate-600">
//             Product management, inventory, orders,
//             quotations, payments and reporting modules
//             will be introduced during the next
//             development stages.
//           </p>

//         </section>

//         <Link
//           href="/account"
//           className="mt-8 inline-block font-semibold text-sky-700 hover:underline"
//         >
//           Return to my account
//         </Link>

//       </section>

//     </main>
//   );
// }

// export default function AdminPage() {
//   return (
//     <Suspense
//       fallback={
//         <main className="p-8">
//           <p>Verifying administrative access...</p>
//         </main>
//       }
//     >
//       <AdminContent />
//     </Suspense>
//   );
// }



import Link from "next/link";
import { Suspense } from "react";

import { requireStaff } from "@/lib/auth/require-staff";
import { logout } from "@/app/login/actions";


// Page metadata

export const metadata = {

  title: "Administration | Mctells Customs",

  robots: {
    index: false,
    follow: false,
  },

};


// Protected owner dashboard

async function AdminContent() {


  const staff = await requireStaff(["owner"]);


  return (

    <main className="min-h-screen bg-slate-50">


      {/* DASHBOARD HEADER */}

      <header className="border-b border-slate-800 bg-slate-900 px-4 py-5 text-white sm:px-8">


        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">


          <div>

            <p className="text-lg font-bold tracking-wide">
              MCTELLS CUSTOMS
            </p>

            <p className="mt-1 text-xs text-sky-200">
              Business administration
            </p>

          </div>


          <form action={logout}>

            <button
              type="submit"
              className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Sign out
            </button>

          </form>


        </div>


      </header>


      {/* MAIN DASHBOARD CONTENT */}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">


        <section className="mb-8">

          <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">
            Administration
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Owner dashboard
          </h1>

          <p className="mt-3 text-slate-600">
            Manage the Mctells Customs e-commerce business.
          </p>

        </section>


        {/* VERIFIED ACCOUNT */}

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="text-lg font-bold text-slate-900">
            Administrator account
          </h2>


          <dl className="mt-5 grid gap-5 sm:grid-cols-2">


            <div>

              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Email address
              </dt>

              <dd className="mt-2 break-all text-sm font-medium text-slate-900">
                {staff.email}
              </dd>

            </div>


            <div>

              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Verified role
              </dt>

              <dd className="mt-2 text-sm font-semibold capitalize text-green-700">
                {staff.role}
              </dd>

            </div>


          </dl>


        </section>


        {/* BUSINESS MANAGEMENT */}

        <section>


          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Business management
          </h2>


          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">


            {/* PRODUCT MANAGEMENT */}

            <Link
              href="/admin/products"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-400 hover:shadow-md"
            >

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-lg font-bold text-sky-800">
                P
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                Products
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">

                Create products and manage your business catalogue.

              </p>

              <p className="mt-5 text-sm font-semibold text-sky-700 group-hover:underline">
                Manage products
              </p>

            </Link>


            {/* CREATE PRODUCT */}

            <Link
              href="/admin/products/new"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-400 hover:shadow-md"
            >

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl font-bold text-green-800">
                +
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                Add product
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">

                Create a new draft product with its first SKU and retail price.

              </p>

              <p className="mt-5 text-sm font-semibold text-sky-700 group-hover:underline">
                Create product
              </p>

            </Link>


            {/* ACCOUNT MANAGEMENT */}

            <Link
              href="/account"
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-400 hover:shadow-md"
            >

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-lg font-bold text-slate-700">
                A
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                My account
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">

                Access your authenticated account.

              </p>

              <p className="mt-5 text-sm font-semibold text-sky-700 group-hover:underline">
                View account
              </p>

            </Link>


            {/* DEVELOPMENT-ONLY MEDIA TEST */}

            {process.env.NODE_ENV === "development" && (

              <Link
                href="/admin/media-test"
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-400 hover:shadow-md"
              >

                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-lg font-bold text-amber-800">
                  M
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  Media diagnostics
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">

                  Test Cloudinary image uploads during development.

                </p>

                <p className="mt-5 text-sm font-semibold text-sky-700 group-hover:underline">
                  Open media test
                </p>

              </Link>

            )}


          </div>


        </section>


        <footer className="mt-12 border-t border-slate-200 pt-6 text-sm text-slate-500">

          Mctells Customs — Business administration

        </footer>


      </div>


    </main>

  );

}


// Page entry point

export default function AdminPage() {

  return (

    <Suspense
      fallback={
        <div className="p-8 text-slate-600">
          Loading administrator dashboard...
        </div>
      }
    >

      <AdminContent />

    </Suspense>

  );

}
