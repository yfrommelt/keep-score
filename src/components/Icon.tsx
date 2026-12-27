const paths = {
  back: "M20 12H4m7-7-7 7 7 7",
  plus: "M12 4v16M4 12h16",
  close: "M5 5l14 14M19 5 5 19",
  more: "M12 5h.01M12 12h.01M12 19h.01",
  history: "M4 5v5h5M4.6 14a8 8 0 1 0 .9-6.500L4 10m8-3v5l3 2",
  chart: "M4 4v16h16M7 15l4-5 3 3 5-7",
  sortNone: "M8 5v14m-3-3 3 3 3-3M16 19V5m-3 3 3-3 3 3",
  sortDesc: "M6 4v16m-3-3 3 3 3-3M13 6h8m-8 6h5m-5 6h2",
  sortAsc: "M6 4v16m-3-3 3 3 3-3M13 6h2m-2 6h5m-5 6h8",
  edit: "M4 20l1-4L16 5l3 3L8 19l-4 1Z",
  undo: "M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3",
  keypad:
    "M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01",
  zero: "M12 5c-3 0-4 3-4 7s1 7 4 7 4-3 4-7-1-7-4-7Z",
  replay: "M20 5v5h-5M19.400 14a8 8 0 1 1-.9-6.500L20 10",
  install: "M12 4v11m-5-5 5 5 5-5M5 20h14",
  share: "M12 15V3M8 7l4-4 4 4M8 11H5v10h14V11h-3",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  backspace: "M9 5h12v14H9l-6-7 6-7Zm3 4 5 6m0-6-5 6",
  auto: "M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 0v16m3-15v14m2.500-12v10",
  light:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v2m0 16v2M2 12h2m16 0h2M5 5l1.400 1.400m11.200 11.200L19 19M19 5l-1.400 1.400M6.400 17.600 5 19",
  dark: "M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z",
};

export type IconName = keyof typeof paths;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg className={`icon icon-${name}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
