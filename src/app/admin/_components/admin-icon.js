
export default function AdminIcon({
  name,
  className = "h-5 w-5",
}) {
  const icons = {
    dashboard: (
      <>
        <rect
          x="3"
          y="3"
          width="7"
          height="7"
          rx="1"
        />

        <rect
          x="14"
          y="3"
          width="7"
          height="7"
          rx="1"
        />

        <rect
          x="3"
          y="14"
          width="7"
          height="7"
          rx="1"
        />

        <rect
          x="14"
          y="14"
          width="7"
          height="7"
          rx="1"
        />
      </>
    ),

    package: (
      <>
        <path d="M12 3 3 7.5 12 12 21 7.5 12 3Z" />

        <path d="M3 7.5V16.5L12 21L21 16.5V7.5" />

        <path d="M12 12V21" />

        <path d="M7.5 5.25 16.5 9.75" />
      </>
    ),

    plus: (
      <>
        <circle cx="12" cy="12" r="9" />

        <path d="M12 8V16M8 12H16" />
      </>
    ),

    layers: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />

        <path d="m3 12 9 5 9-5" />

        <path d="m3 16 9 5 9-5" />
      </>
    ),

    warehouse: (
      <>
        <path d="M3 21V8L12 3L21 8V21" />

        <path d="M7 21V12H17V21" />

        <path d="M7 16H17M3 21H21" />
      </>
    ),

    chart: (
      <>
        <path d="M3 3V21H21" />

        <path d="M7 17L12 12L16 15L21 8" />

        <path d="M17 8H21V12" />
      </>
    ),

    store: (
      <>
        <path d="M3 10L5 4H19L21 10" />

        <path d="M3 10A3 3 0 0 0 9 10" />

        <path d="M9 10A3 3 0 0 0 15 10" />

        <path d="M15 10A3 3 0 0 0 21 10" />

        <path d="M5 13V21H19V13" />

        <path d="M9 21V16H15V21" />
      </>
    ),

    user: (
      <>
        <circle cx="12" cy="8" r="4" />

        <path d="M4 21V19A8 8 0 0 1 20 19V21" />
      </>
    ),

    shield: (
      <>
        <path d="M12 3 20 6V11C20 16 17 19 12 22C7 19 4 16 4 11V6L12 3Z" />

        <path d="m8 12 3 3 5-6" />
      </>
    ),

    menu: (
      <>
        <path d="M4 6H20M4 12H20M4 18H20" />
      </>
    ),

    close: (
      <>
        <path d="M6 6L18 18M18 6L6 18" />
      </>
    ),

    chevron: (
      <>
        <path d="m9 18 6-6-6-6" />
      </>
    ),
  };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {icons[name] ?? icons.dashboard}
    </svg>
  );
}
