import Link from "next/link";


const linkClass =
  "shrink-0 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-sky-400 hover:text-sky-700";


export default function ProductsLayout({ children }) {

  return (

    <>

      <div className="border-b border-slate-200 bg-slate-100 px-4 py-4 sm:px-6">

        <nav
          aria-label="Catalogue administration navigation"
          className="mx-auto flex max-w-7xl flex-wrap items-center gap-3"
        >

          <Link
            href="/admin"
            className={linkClass}
          >

            Dashboard

          </Link>


          <Link
            href="/admin/products"
            className={linkClass}
          >

            Products

          </Link>


          <Link
            href="/admin/products/new"
            className={linkClass}
          >

            + Add product

          </Link>


          <Link
            href="/admin/products/setup"
            className={linkClass}
          >

            Categories and brands

          </Link>


          <Link
            href="/admin/inventory"
            className="shrink-0 rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
          >

            Inventory management

          </Link>

        </nav>

      </div>


      {children}

    </>

  );

}