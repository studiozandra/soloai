/* eslint-disable @typescript-eslint/no-require-imports */
import { fontFamily } from "tailwindcss/defaultTheme";
// import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
	content: ["./src/**/*.{html,js,svelte,ts}"],
	plugins: [
    require('@tailwindcss/forms'),
    require("@tailwindcss/typography"),
		// daisyui,
		({addUtilities}) => {
			addUtilities({
				".ll-home-h1": { "@apply text-3xl md:text-4xl lg:text-6xl font-extrabold tracking-tight leading-none break-words": {} },
				".ll-home-h2": { "@apply inline text-3xl md:text-4xl lg:text-6xl font-semibold tracking-tight text-secondary leading-none text-center break-words":{} },
				".ll-home-h2-subheading": { "@apply mt-4 text-lg text-center break-words": {}} ,
				".ll-home-h3": { "@apply mt-2 text-2xl font-semibold tracking-tight text-primary leading-none py-2 break-words":{} },
				".ll-home-h3-subheading": { "@apply mt-2 text-base font-medium break-words": {}},
				".ll-modal-heading": { "@apply text-3xl font-medium tracking-tight leading-10 md:leading-none break-words": {} },
				".ll-modal-subheading": { "@apply mt-2 tracking-tight leading-10 md:leading-none break-words": {} },
				".ll-app-h1": { "@apply pb-2 text-2xl font-semibold tracking-tight text-secondary leading-none break-words pb-0":{} },
			})
		}
	],
	safelist: [
		"dark"
	],
  // daisyui: {
  //   themes: [
	// 		{
	// 			winter: {
	// 				...require("daisyui/src/theming/themes")["winter"],
	// 				"primary": "#0068FF",
	// 				"secondary": "#4539A0",
	// 				"accent": "#D5D7EE",
	// 				"success": "green",
	// 				"warning": "yellow",
	// 				"error": "red",
	// 				"info": "lightblue",
	// 			}
	// 		},
	// 		"night"
	// 	], // false: only light + dark | true: all themes | array: specific themes like this ["light", "dark", "cupcake"]
  //   darkTheme: "night", // name of one of the included themes for dark mode
  //   base: true, // applies background color and foreground color for root element by default
  //   styled: true, // include daisyUI colors and design decisions for all components
  //   utils: true, // adds responsive and modifier utility classes
  //   prefix: "", // prefix for daisyUI classnames (components, modifiers and responsive class names. Not colors)
  //   logs: false, // Shows info about daisyUI version and used config in the console when building your CSS
  //   themeRoot: ":root", // The element that receives theme color CSS variables
  // },
	theme: {
		container: {
			center: true,
			padding: {
        DEFAULT: '1rem',
        sm: '1rem',
        lg: '2rem',
        xl: '3rem',
        '2xl': '4rem',
      },
			screens: {
				"2xl": "1400px"
			}
		},
		extend: {
			fontSize: {
				sm: '0.750rem',
				base: '1rem',
				xl: '1.333rem',
				'2xl': '1.777rem',
				'3xl': '2.369rem',
				'4xl': '3.158rem',
				'5xl': '4.210rem',
			},
			spacing: {
        '128': '32rem',
      },
			fontFamily: {
				sans: ['Bitter', ...fontFamily.sans]
			},
			scale: {
        '103': '1.03',
      },
		}
	},
}