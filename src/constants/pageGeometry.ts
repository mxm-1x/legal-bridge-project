/**
 * Page Geometry Constants
 * 
 * These constants define the exact dimensions for A4 paper
 * translated to CSS pixels using the W3C standard of 96 DPI.
 * 
 * WHY 96 DPI?
 * The CSS specification defines 1 CSS inch = 96 CSS pixels.
 * This is a logical unit (not physical) that ensures consistent
 * rendering across screens AND accurate print output.
 * 
 * When you print, browsers convert CSS pixels back to physical
 * inches using this same 96:1 ratio, ensuring WYSIWYG behavior.
 */

// CSS standard: 1 inch = 96 CSS pixels
export const CSS_DPI = 96;

// A4 paper dimensions in inches (ISO 216 standard)
export const A4_WIDTH_INCHES = 8.27;
export const A4_HEIGHT_INCHES = 11.69;

// A4 dimensions in CSS pixels
export const A4_WIDTH_PX = Math.round(A4_WIDTH_INCHES * CSS_DPI); // 794px
export const A4_HEIGHT_PX = Math.round(A4_HEIGHT_INCHES * CSS_DPI); // 1123px

// Standard print margins (1 inch on all sides)
export const PAGE_MARGIN_INCHES = 1;
export const PAGE_MARGIN_PX = PAGE_MARGIN_INCHES * CSS_DPI; // 96px

// Content area dimensions (page minus margins)
export const CONTENT_WIDTH_PX = A4_WIDTH_PX - (PAGE_MARGIN_PX * 2); // 602px
export const CONTENT_HEIGHT_PX = A4_HEIGHT_PX - (PAGE_MARGIN_PX * 2); // 931px

/**
 * Visual spacing between pages in the editor view
 * This creates the "gap" effect between pages like Google Docs
 */
export const PAGE_GAP_PX = 24;

/**
 * Page separator styling
 * Used for the visual break between pages
 */
export const PAGE_SEPARATOR_HEIGHT_PX = 1;
