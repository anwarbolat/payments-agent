/** Sage's AI sparkle — the one mark for anything a category was set by AI. */
export default function SageAiSparkle({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      focusable="false"
    >
      {/* Star takes the surrounding ink colour so it works in either theme. */}
      <path
        d="M16.3785 9.79883L12.6021 8.30951C12.1858 8.14553 11.8564 7.81583 11.692 7.39957L10.2025 3.62367C9.66481 2.26049 7.7355 2.26049 7.19782 3.62367L5.70832 7.39957C5.54431 7.81583 5.21457 8.1451 4.79826 8.30951L1.02186 9.79883C-0.341493 10.3364 -0.341493 12.2655 1.02186 12.8031L4.79826 14.2924C5.21457 14.4564 5.54388 14.7861 5.70832 15.2024L7.19782 18.9783C7.7355 20.3414 9.66481 20.3414 10.2025 18.9783L11.692 15.2024C11.856 14.7861 12.1858 14.4568 12.6021 14.2924L16.3785 12.8031C17.7418 12.2655 17.7418 10.3364 16.3785 9.79883Z"
        fill="currentColor"
      />
      {/* Brand green from the supplied asset — not a theme token. */}
      <path
        d="M17.1724 5.65451C18.734 5.65451 20 4.3887 20 2.82725C20 1.26581 18.734 0 17.1724 0C15.6107 0 14.3448 1.26581 14.3448 2.82725C14.3448 4.3887 15.6107 5.65451 17.1724 5.65451Z"
        fill="#00D639"
      />
    </svg>
  );
}
