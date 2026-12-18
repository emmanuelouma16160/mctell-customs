export const ADMIN_NAVIGATION = [
  {
    label: "Workspace",

    items: [
      {
        label: "Overview",

        href: "/admin",

        icon: "dashboard",

        exact: true,

        ownerOnly: true,
      },
    ],
  },

  {
    label: "Catalogue",

    items: [
      {
        label: "Products",

        href: "/admin/products",

        icon: "package",

        exact: false,

        ownerOnly: true,
      },

      {
        label: "Add new product",

        href: "/admin/products/new",

        icon: "plus",

        exact: true,

        ownerOnly: true,
      },

      {
        label: "Categories & brands",

        href: "/admin/products/setup",

        icon: "layers",

        exact: true,

        ownerOnly: true,
      },
    ],
  },

  {
    label: "Inventory & finance",

    items: [
      {
        label: "Inventory",

        href: "/admin/inventory",

        icon: "warehouse",

        exact: false,

        ownerOnly: true,
      },

      {
        label: "Cost & Profitability",

        href: "/admin/inventory/costs",

        icon: "chart",

        exact: false,

        ownerOnly: true,
      },
    ],
  },

  {
    label: "Business tools",

    items: [
      {
        label: "Solar calculator",

        href: "/admin/solar-calculator",

        icon: "chart",

        exact: false,

        ownerOnly: true,
      },
    ],
  },

  {
    label: "Other",

    items: [
      {
        label: "View storefront",

        href: "/",

        icon: "store",

        exact: true,

        ownerOnly: false,
      },

      {
        label: "My account",

        href: "/account",

        icon: "user",

        exact: true,

        ownerOnly: false,
      },
    ],
  },
];


// ==================================================
// FILTER NAVIGATION BY ROLE
// ==================================================

export function getAdminNavigation(role) {
  return ADMIN_NAVIGATION

    .map((group) => ({
      ...group,

      items: group.items.filter(

        (item) =>

          !item.ownerOnly ||

          role === "owner"
      ),
    }))

    .filter(
      (group) => group.items.length > 0
    );
}


// ==================================================
// DETERMINE ACTIVE NAVIGATION
// ==================================================

export function getActiveNavigation(
  pathname,

  navigation
) {
  const items =
    navigation.flatMap(
      (group) => group.items
    );

  const matches =
    items.filter((item) => {

      if (item.exact) {
        return pathname === item.href;
      }

      return (

        pathname === item.href ||

        pathname.startsWith(
          `${item.href}/`
        )

      );

    });


  matches.sort(
    (a, b) =>
      b.href.length - a.href.length
  );

  return matches[0]?.href ?? null;
}