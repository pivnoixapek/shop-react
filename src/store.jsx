import { createContext, useContext, useState, useEffect } from 'react'
import { samples, findProduct } from './data'
export const server = document.documentElement.dataset.reviews === 'server'
export const page = document.documentElement.dataset.page
const Context = createContext(null)
export const useShop = () => useContext(Context)
const key = 'techstore.v1'
function read() {
  try {
    return JSON.parse(localStorage.getItem(key)) || {}
  } catch {
    return {}
  }
}
export function Shop({ children }) {
  const [db, set] = useState(() => ({
    cart: {},
    orders: [],
    users: [],
    user: null,
    reviews: [],
    ...read(),
  }))
  const [view, setView] = useState({})
  const [remote, setRemote] = useState([])
  const [notice, notify] = useState('')
  const [storageError, warn] = useState(false)
  const user = db.users.find((u) => u.id === db.user)
  const items = Object.entries(db.cart).map(([id, count]) => ({ ...findProduct(id), count }))
  const show = (kind, id) => setView({ kind, id })
  const close = () => setView({})
  function change(patch) {
    set((old) => ({ ...old, ...patch }))
  }
  function updateUser(info, extra = {}) {
    change({ ...extra, users: db.users.map((u) => (u === user ? { ...u, ...info } : u)) })
  }
  function quantity(id, n) {
    const cart = { ...db.cart }
    if (n > 0) cart[id] = Math.min(99, n)
    else delete cart[id]
    change({ cart })
  }
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(db))
    } catch {
      warn(true)
    }
  }, [db])
  useEffect(() => {
    function refresh(e) {
      if ((e.type === 'storage' && e.key === key) || e.persisted) {
        const latest = read()
        if (latest.cart && JSON.stringify(latest) !== JSON.stringify(db)) {
          set(latest)
          close()
        }
      }
    }
    window.addEventListener('pageshow', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('pageshow', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [db])
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => notify(''), 3200)
    return () => clearTimeout(t)
  }, [notice])
  useEffect(() => {
    if (!server) return
    fetch('api/reviews')
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data)) throw Error()
        setRemote((old) => [...old, ...data.filter((r) => !old.some((o) => o.id === r.id))])
      })
      .catch(() => notify('Не удалось загрузить отзывы'))
  }, [])
  async function submitReview(record) {
    if (server) {
      const res = await fetch('api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      })
      if (!res.ok) throw Error()
      const review = await res.json()
      setRemote((old) => [review, ...old.filter((r) => r.id !== review.id)])
    } else {
      const reviews = [{ ...record, id: Date.now() }, ...db.reviews]
      localStorage.setItem(key, JSON.stringify({ ...db, reviews }))
      change({ reviews })
    }
  }
  const reviews = [...(server ? remote : db.reviews), ...samples]
  return (
    <Context.Provider
      value={{
        view,
        show,
        close,
        db,
        user,
        items,
        change,
        updateUser,
        quantity,
        notify,
        reviews,
        submitReview,
      }}
    >
      {storageError && <div role="alert">Хранилище браузера недоступно. Данные не сохраняются.</div>}
      {children}
      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}
    </Context.Provider>
  )
}
export function IconButton({ label, children, className = '', ...rest }) {
  return (
    <button type="button" className={'icon ' + className} aria-label={label} title={label} {...rest}>
      {children}
    </button>
  )
}
