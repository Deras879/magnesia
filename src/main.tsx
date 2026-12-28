import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/familjen-grotesk'
import './estilos/base.css'
import { MotionConfig } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { definicionRutas } from './rutas'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <RouterProvider router={createBrowserRouter(definicionRutas)} />
    </MotionConfig>
  </StrictMode>,
)
