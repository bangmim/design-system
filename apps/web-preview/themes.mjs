// Site colors live with the preview (and later with each site), not in the package.
// Values copied from each site's current globals.css so the preview shows that the look can be kept.

/** 게임팅 (game-tools app/globals.css, Tailwind rounded-md 6px · rounded-xl 12px · text-sm 14px). */
export const gameting = {
  colors: {
    ink: '#1C1F4A',
    // The site writes muted text as ink at 60~70% opacity; 70% on white is #606280.
    muted: '#606280',
    canvas: '#EDF0FA',
    border: '#D5DAF0',
    primary: '#3442C4',
    // Primary buttons turn ink on hover.
    primaryPressed: '#1C1F4A',
  },
  sizes: {
    controlRadius: '6px',
    cardRadius: '12px',
    buttonFontSize: '14px',
    navFontSize: '14px',
  },
};

/** 지원금 계산기 (benefit-calculator app/globals.css: token colors, 12px controls, its own soft fill). */
export const calculator = {
  colors: {
    primarySoft: '#E8EEFB',
  },
  sizes: {
    controlRadius: '12px',
  },
};
