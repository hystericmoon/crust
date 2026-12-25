/** F150: the frame's icons, from Remix like BoardUI's own. Decorative: always aria-hidden. A second one is the filled shape for where you are. */
import {
  RiAddLine,
  RiArrowDownSLine,
  RiArrowGoBackLine,
  RiArrowGoForwardLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiArrowUpSLine,
  RiArticleFill,
  RiArticleLine,
  RiCloseLine,
  RiComputerLine,
  RiDashboardFill,
  RiDashboardLine,
  RiEqualizerLine,
  RiFileTextFill,
  RiFileTextLine,
  RiGroupLine,
  RiHistoryLine,
  RiImage2Fill,
  RiImage2Line,
  RiLayout4Fill,
  RiLayout4Line,
  RiLayoutBottomLine,
  RiLayoutLeftLine,
  RiLayoutRightLine,
  RiLayoutTopLine,
  RiLogoutBoxRLine,
  RiMoreLine,
  RiPaintBrushFill,
  RiPaintBrushLine,
  RiQuestionLine,
  RiSettings4Fill,
  RiSettings4Line,
  RiShapesLine,
  RiSidebarFoldLine,
  RiSidebarUnfoldLine,
  RiSmartphoneLine,
  RiStackFill,
  RiStackLine,
  RiTabletLine,
  RiText,
  RiUploadCloud2Line,
  type RemixiconComponentType,
} from "@remixicon/react";

const icons = {
  down: [RiArrowDownSLine],
  up: [RiArrowUpSLine],
  back: [RiArrowLeftSLine],
  next: [RiArrowRightSLine],
  desktop: [RiComputerLine],
  tablet: [RiTabletLine],
  phone: [RiSmartphoneLine],
  undo: [RiArrowGoBackLine],
  redo: [RiArrowGoForwardLine],
  add: [RiAddLine],
  close: [RiCloseLine],
  publish: [RiUploadCloud2Line],
  panel: [RiLayoutRightLine],
  sidebar: [RiLayoutLeftLine],
  collapse: [RiSidebarFoldLine],
  expand: [RiSidebarUnfoldLine],
  header: [RiLayoutTopLine],
  footer: [RiLayoutBottomLine],
  sliders: [RiEqualizerLine],
  layers: [RiStackLine, RiStackFill],
  dashboard: [RiDashboardLine, RiDashboardFill],
  pages: [RiFileTextLine, RiFileTextFill],
  text: [RiText],
  shapes: [RiShapesLine],
  brush: [RiPaintBrushLine, RiPaintBrushFill],
  media: [RiImage2Line, RiImage2Fill],
  blog: [RiArticleLine, RiArticleFill],
  site: [RiSettings4Line, RiSettings4Fill],
  layout: [RiLayout4Line, RiLayout4Fill],
  more: [RiMoreLine],
  history: [RiHistoryLine],
  people: [RiGroupLine],
  help: [RiQuestionLine],
  signout: [RiLogoutBoxRLine],
} satisfies Record<string, [RemixiconComponentType, RemixiconComponentType?]>;

export type FrameIconName = keyof typeof icons;

export function FrameIcon({ name, size = 16, on = false }: { name: FrameIconName; size?: number; on?: boolean }) {
  const [line, filled]: [RemixiconComponentType, RemixiconComponentType?] = icons[name];
  const Icon = (on && filled) || line;
  return <Icon className="af-icon" size={size} aria-hidden="true" focusable="false" />;
}

/** The cRust mark, "Quarters" (brand/logo/mark-small-*.svg). */
export function Mark({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M7 1v6H1A6 6 0 0 1 7 1zM7 15V9H1A6 6 0 0 0 7 15zM9 1h3a3 3 0 0 1 0 6H9zM9 9A6 6 0 0 1 15 15H9z" />
    </svg>
  );
}
