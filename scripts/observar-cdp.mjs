import { setTimeout as esperar } from 'node:timers/promises'

// Sesión observadora separada. No habilita Fetch ni cambia caché, red o navegación.
export function observarChrome(port, origin, escribir) {
  const abortar = new globalThis.AbortController()
  const { signal } = abortar
  let socket
  let secuencia = 0
  const pendientes = new Map()
  const contextos = new Map()
  const consultas = new Map()
  const registrar = (evento, datos) =>
    escribir({ hora: new Date().toISOString(), evento, datos })

  function enviar(method, params = {}) {
    if (socket.readyState !== globalThis.WebSocket.OPEN) return
    const id = ++secuencia
    socket.send(JSON.stringify({ id, method, params }))
    return id
  }

  function consultarDocumento(frameId, motivo) {
    const contextId = contextos.get(frameId)
    if (!contextId) return
    const id = enviar('Runtime.evaluate', {
      contextId,
      expression: `(() => {
        const sw = navigator.serviceWorker
        return {
          url: location.href, readyState: document.readyState,
          controller: sw?.controller?.scriptURL ?? null,
          controllerState: sw?.controller?.state ?? null,
        }
      })()`,
      returnByValue: true,
    })
    if (id) consultas.set(id, { frameId, motivo })
  }

  function recibir({ id, method, params: p, error, result }) {
    if (id) {
      const consulta = consultas.get(id)
      if (consulta) {
        consultas.delete(id)
        registrar('documento', {
          ...consulta,
          estado: result?.result?.value,
          error: error?.message,
        })
      } else if (error) registrar('CDP.error', { id, mensaje: error.message })
      return
    }
    if (method === 'Network.requestWillBeSent') {
      if (!p.request.url.startsWith(`${origin}/`)) return
      const dato = {
        requestId: p.requestId,
        frameId: p.frameId,
        loaderId: p.loaderId,
        url: p.request.url,
        tipo: p.type,
        metodo: p.request.method,
        timestamp: p.timestamp,
        redireccion: p.redirectResponse?.status,
      }
      pendientes.set(p.requestId, dato)
      registrar(method, dato)
      return
    }
    if (method === 'Network.responseReceived' && pendientes.has(p.requestId)) {
      const { status, fromServiceWorker, fromDiskCache } = p.response
      registrar(method, {
        requestId: p.requestId,
        status,
        fromServiceWorker,
        fromDiskCache,
        timestamp: p.timestamp,
      })
      return
    }
    if (
      method === 'Network.loadingFinished' ||
      method === 'Network.loadingFailed'
    ) {
      if (pendientes.delete(p.requestId))
        registrar(method, {
          requestId: p.requestId,
          canceled: p.canceled,
          errorText: p.errorText,
          timestamp: p.timestamp,
        })
      return
    }
    if (
      method === 'Runtime.executionContextCreated' &&
      p.context.auxData?.isDefault
    ) {
      const { frameId } = p.context.auxData
      contextos.set(frameId, p.context.id)
      consultarDocumento(frameId, 'contexto inicial')
      return
    }
    if (method === 'Runtime.executionContextsCleared') {
      contextos.clear()
      return
    }
    if (method === 'Page.frameNavigated') {
      const { id: frameId, parentId, loaderId, url, urlFragment } = p.frame
      registrar(method, { frameId, parentId, loaderId, url, urlFragment })
      return
    }
    if (
      method === 'Page.lifecycleEvent' &&
      ['init', 'DOMContentLoaded', 'load'].includes(p.name)
    ) {
      registrar(method, p)
      consultarDocumento(p.frameId, p.name)
      return
    }
    if (
      [
        'Page.navigatedWithinDocument',
        'Page.frameStartedLoading',
        'Page.frameStoppedLoading',
        'ServiceWorker.workerRegistrationUpdated',
        'ServiceWorker.workerVersionUpdated',
        'ServiceWorker.workerErrorReported',
      ].includes(method)
    )
      registrar(method, p)
  }

  async function conectar() {
    // Solo espera el observador. Cypress puede iniciar el navegador y ejecutar pruebas en paralelo.
    const limite = Date.now() + 12_000
    while (!signal.aborted && Date.now() < limite) {
      let targets
      try {
        const respuesta = await globalThis.fetch(
          `http://127.0.0.1:${port}/json/list`,
          {
            signal: globalThis.AbortSignal.any([
              signal,
              globalThis.AbortSignal.timeout(1000),
            ]),
          },
        )
        if (respuesta.ok) targets = await respuesta.json()
      } catch {
        /* Chrome aún puede estar arrancando. */
      }
      const paginas = targets?.filter(
        ({ type, webSocketDebuggerUrl }) =>
          type === 'page' && webSocketDebuggerUrl,
      )
      const target =
        paginas?.find(({ url }) => url.startsWith(`${origin}/`)) ??
        (paginas?.length === 1 ? paginas[0] : undefined)
      if (target && !signal.aborted) {
        socket = new globalThis.WebSocket(target.webSocketDebuggerUrl)
        socket.addEventListener('open', () => {
          registrar('CDP.conectado', { target: target.id, url: target.url })
          for (const dominio of ['Page', 'Network', 'Runtime', 'ServiceWorker'])
            enviar(`${dominio}.enable`)
          enviar('Page.setLifecycleEventsEnabled', { enabled: true })
        })
        socket.addEventListener('message', ({ data }) => {
          try {
            recibir(JSON.parse(data))
          } catch (error) {
            registrar('CDP.error-observación', { mensaje: error.message })
          }
        })
        socket.addEventListener('error', () =>
          registrar('CDP.error-socket', { target: target.id }),
        )
        socket.addEventListener('close', () =>
          registrar('CDP.cierre', { pendientes: [...pendientes.values()] }),
        )
        return
      }
      if (!signal.aborted) await esperar(100, undefined, { signal })
    }
    if (!signal.aborted) registrar('CDP.sin-target', { port })
  }

  void conectar().catch((error) => {
    if (!signal.aborted) registrar('CDP.error', { mensaje: error.message })
  })
  return () => {
    abortar.abort()
    if (socket?.readyState === globalThis.WebSocket.OPEN) socket.close()
  }
}
