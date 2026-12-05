import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './shared/styles/global.css'

// O deploy nao tem backend real: o mock fica ligado por padrao e so desliga
// com VITE_USE_MOCK=false, apontando para a API Spring via VITE_API_URL.
async function enableMocking() {
  if (import.meta.env.VITE_USE_MOCK === 'false') return
  const { worker } = await import('./mocks/browser')
  await worker.start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    onUnhandledFrame: 'bypass',
    quiet: import.meta.env.PROD,
  })
}

// Se o mock nao subir, o app abre mesmo assim e as telas mostram o estado de erro,
// em vez de deixar a pagina em branco.
enableMocking()
  .catch(() => undefined)
  .then(() => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
