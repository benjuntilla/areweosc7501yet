import { ImageResponse } from 'takumi-js/response';
import favicon from '../../../static/favicon.svg?raw';

/**
 * The favicon for browsers that can't show the SVG one. Takumi draws it in light mode, so the dots
 * keep their light-mode color.
 */
export const faviconPng = () =>
	new ImageResponse(favicon, {
		width: 32,
		height: 32,
		css: 'svg { width: 100%; height: 100%; }'
	});

/**
 * The icon iOS puts on the home screen. iOS rounds the corners and fills transparent pixels with
 * black, so the dots sit on white with a margin.
 */
export const appleTouchIconPng = () =>
	new ImageResponse(favicon, {
		width: 180,
		height: 180,
		css: 'svg { box-sizing: border-box; width: 100%; height: 100%; padding: 36px; background: white; }'
	});
