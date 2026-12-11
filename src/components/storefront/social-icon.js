
export default function SocialIcon({
  name,

  className = "h-5 w-5",
}) {
  const shared = {
    viewBox: "0 0 24 24",

    className,

    "aria-hidden": true,

    focusable: "false",
  };

  switch (name) {
    case "whatsapp":
      return (
        <svg
          {...shared}
          fill="currentColor"
        >
          <path d="M12 2a9.8 9.8 0 0 0-8.5 14.7L2 22l5.5-1.4A9.9 9.9 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3.2.9.9-3.1-.2-.4A8 8 0 1 1 12 20zm4.5-5.9c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.6.2-.2.2-.6.7-.8.9-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.4-3c-.2-.3 0-.4.1-.5l.4-.5.3-.4c.1-.2 0-.4 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.4 3.8.6.3 1.1.4 1.5.5.7.2 1.3.2 1.8.1.5-.1 1.4-.6 1.6-1.1.2-.6.2-1.1.1-1.2z"/>
        </svg>
      );

    case "facebook":
      return (
        <svg
          {...shared}
          fill="currentColor"
        >
          <path d="M14 21v-8h3l.5-3H14V8c0-.9.3-1.5 1.6-1.5H18V3.8c-.4-.1-1.5-.3-2.8-.3-2.8 0-4.7 1.7-4.7 4.8V10H8v3h2.5v8H14z"/>
        </svg>
      );

    case "instagram":
      return (
        <svg
          {...shared}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="5"
          />

          <circle
            cx="12"
            cy="12"
            r="4"
          />

          <circle
            cx="17.5"
            cy="6.5"
            r=".8"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      );

    case "tiktok":
      return (
        <svg
          {...shared}
          fill="currentColor"
        >
          <path d="M14.5 2h3.2c.3 2.5 1.7 4 4.3 4.5v3.2a9 9 0 0 1-4.3-1.3v7.1a6.5 6.5 0 1 1-6.5-6.5c.4 0 .8 0 1.2.1v3.3a3.3 3.3 0 1 0 2.1 3.1V2z"/>
        </svg>
      );

    case "email":
      return (
        <svg
          {...shared}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect
            x="3"
            y="5"
            width="18"
            height="14"
            rx="2"
          />

          <path d="m3 7 9 6 9-6"/>
        </svg>
      );

    case "phone":
      return (
        <svg
          {...shared}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M8 3H5a2 2 0 0 0-2 2c0 9 7 16 16 16a2 2 0 0 0 2-2v-3l-5-2-2 2a13 13 0 0 1-6-6l2-2-2-5z"/>
        </svg>
      );

    default:
      return null;
  }
}
