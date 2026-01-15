/**
 * Page Geometry Constants
 * 
 * A4 paper dimensions using W3C CSS standard (96 DPI).
 * 1 CSS inch = 96 CSS pixels (ensures WYSIWYG print behavior)
 */

export const CSS_DPI = 96;

// A4 paper: 8.27" x 11.69" (ISO 216)
export const A4_WIDTH_PX = Math.round(8.27 * CSS_DPI);   // 794px
export const A4_HEIGHT_PX = Math.round(11.69 * CSS_DPI); // 1123px

// 1-inch margins
export const PAGE_MARGIN_PX = CSS_DPI; // 96px

// Content area (page minus margins)
export const CONTENT_WIDTH_PX = A4_WIDTH_PX - (PAGE_MARGIN_PX * 2);   // 602px
export const CONTENT_HEIGHT_PX = A4_HEIGHT_PX - (PAGE_MARGIN_PX * 2); // 931px

// Visual spacing between pages
export const PAGE_GAP_PX = 24;
