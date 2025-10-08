import { jsxRenderer } from 'hono/jsx-renderer'

export const renderer = jsxRenderer(({ children }) => {
  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>MotionMuse AI - AI Video Generator</title>
        <link href="/static/style.css" rel="stylesheet" />
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{
          __html: `
            tailwind.config = {
              theme: {
                extend: {
                  colors: {
                    primary: {
                      50: '#faf5ff',
                      500: '#8b5cf6',
                      600: '#7c3aed',
                      700: '#6d28d9',
                      900: '#4c1d95'
                    }
                  }
                }
              }
            }
          `
        }}></script>
      </head>
      <body className="bg-gray-900 text-white">{children}</body>
    </html>
  )
})
