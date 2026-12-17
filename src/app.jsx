import { createRoot } from 'react-dom/client'
import { useState, useEffect, useRef } from 'react'
import {
  Moon,
  Sun,
  UserRound,
  ShoppingBag,
  Menu,
  X,
  MessageCircleMore,
  Send,
  Headphones,
} from 'lucide-react'
import 'bootstrap/dist/css/bootstrap.min.css'
import '@fontsource-variable/manrope'
import '@fontsource-variable/inter'
import './style.css'
import { Shop, useShop, page, IconButton } from './store'
import { pages, tel, telURL, address } from './data'
import { Home, Catalog, About, Contacts } from './pages'
import { Dialogs } from './dialogs'

function Brand() {
  return (
    <a className="brand" href="index.html">
      <img src="images/brand.svg" alt="" />
      TechStore
    </a>
  )
}
function Nav() {
  return (
    <nav>
      {Object.entries(pages).map(([id, title]) => (
        <a href={id + '.html'} key={id} aria-current={page === id ? 'page' : undefined}>
          {title}
        </a>
      ))}
    </nav>
  )
}
function Header() {
  const { items, show, user } = useShop()
  const [dark, toggle] = useState(document.documentElement.dataset.bsTheme === 'dark')
  const [open, menu] = useState(false)
  const count = items.reduce((s, p) => s + p.count, 0)
  function theme() {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.bsTheme = next
    try {
      localStorage.setItem('techstore.theme', next)
    } catch {}
    toggle(!dark)
  }
  useEffect(() => {
    function escape(e) {
      if (e.key === 'Escape') menu(false)
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])
  function openView(kind) {
    menu(false)
    show(kind)
  }
  return (
    <header>
      <div className="wrap bar">
        <Chat />
        <Brand />
        <Nav />
        <div className="tools">
          <IconButton label={dark ? 'Светлая тема' : 'Тёмная тема'} onClick={theme}>
            {dark ? <Sun /> : <Moon />}
          </IconButton>
          <IconButton label="Личный кабинет" onClick={() => openView('profile')}>
            {user ? <b className="avatar">{user.name[0]}</b> : <UserRound />}
          </IconButton>
          <IconButton label="Корзина" onClick={() => openView('cart')}>
            <ShoppingBag />
            {count > 0 && <b className="badge-count">{count}</b>}
          </IconButton>
          <button className="primary consult" onClick={() => openView('booking')}>
            Консультация
          </button>
          <IconButton className="burger" label="Меню" aria-expanded={open} onClick={() => menu(!open)}>
            {open ? <X /> : <Menu />}
          </IconButton>
        </div>
      </div>
      {open && (
        <div className="mobile-nav">
          <Nav />
          <button className="primary" onClick={() => openView('booking')}>
            Запись на консультацию
          </button>
        </div>
      )}
    </header>
  )
}
function Footer() {
  const { show } = useShop()
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div>
            <Brand />
            <p>Магазин электроники в Москве. Помогаем выбрать технику для дома, работы и путешествий.</p>
          </div>
          <Nav />
          <div className="foot-links">
            <button onClick={() => show('profile')}>Личный кабинет</button>
            <button onClick={() => show('history')}>История заказов</button>
            <button onClick={() => show('booking')}>Запись на консультацию</button>
            <button onClick={() => show('review')}>Оставить отзыв</button>
          </div>
          <div>
            <a className="big-phone" href={telURL}>
              {tel}
            </a>
            <p>
              {address}
              <br />
              Ежедневно с 10:00 до 21:00
            </p>
          </div>
        </div>
        <div className="legal">
          <span>© 2026 TechStore</span>
          <span>Учебный проект. Заказы и записи демонстрационные.</span>
        </div>
      </div>
    </footer>
  )
}
function answer(q) {
  if (/бонус|карт|балл/i.test(q))
    return 'После регистрации в личном кабинете вам вернётся 5% суммы покупки бонусами. Ими можно оплатить до 30% следующего заказа.'
  if (/где|адрес|когда|работа|магазин/i.test(q))
    return address + '. Открыты без выходных с 10:00 до 21:00.'
  if (/самовывоз|достав|забрать|оплат/i.test(q))
    return 'Выберите товар и оформите самовывоз в корзине. Оплата при получении. В этом демо реальные платежи не проводятся.'
  if (/ноутбук/i.test(q)) return 'Для учёбы посмотрите Vector Air, а для работы с видео — Vector Pro 14.'
  if (/аудио|наушник/i.test(q))
    return 'Для поездок рекомендую Aero Max с шумоподавлением, для тренировок — компактные Aero Mini.'
  if (/телефон|смартфон/i.test(q))
    return 'Обратите внимание на лёгкий Nova Air или Nova X с экраном 120 Гц и тройной камерой.'
  return 'Я могу подсказать про самовывоз, бонусы, смартфоны, наушники и ноутбуки. Для подробного подбора запишитесь на консультацию.'
}
function Chat() {
  const { show } = useShop()
  const [open, toggle] = useState(false)
  const [messages, send] = useState([])
  const log = useRef()
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [messages, open])
  function ask(q) {
    if (q.trim()) send([...messages, q, answer(q)])
  }
  return (
    <aside className="chat" onKeyDown={(e) => e.key === 'Escape' && toggle(false)}>
      {open && (
        <div className="chat-box">
          <div className="line">
            <strong>
              <Headphones size={20} /> Консультант
            </strong>
            <IconButton label="Закрыть чат" onClick={() => toggle(false)}>
              <X />
            </IconButton>
          </div>
          <div ref={log} role="log">
            <p>Здравствуйте! Я виртуальный помощник TechStore. Чем помочь?</p>
            {messages.map((m, i) => (
              <p key={i}>{m}</p>
            ))}
          </div>
          <div className="suggest">
            {['Самовывоз', 'Бонусы', 'Адрес'].map((q) => (
              <button key={q} onClick={() => ask(q)}>
                {q}
              </button>
            ))}
            <button
              onClick={() => {
                toggle(false)
                show('booking')
              }}
            >
              Записаться на консультацию
            </button>
          </div>
          <form
            className="line"
            onSubmit={(e) => {
              e.preventDefault()
              ask(e.target.question.value)
              e.target.reset()
            }}
          >
            <input
              aria-label="Сообщение"
              name="question"
              maxLength="300"
              placeholder="Напишите вопрос…"
            />
            <IconButton label="Отправить" type="submit">
              <Send />
            </IconButton>
          </form>
        </div>
      )}
      <IconButton
        label="Чат с консультантом"
        className="chat-trigger"
        onClick={() => toggle(!open)}
        aria-expanded={open}
      >
        {open ? <X /> : <MessageCircleMore />}
      </IconButton>
    </aside>
  )
}
const Page = { index: Home, catalog: Catalog, about: About, contacts: Contacts }[page]
createRoot(document.getElementById('root')).render(
  <Shop>
    <Header />
    <main className="wrap">
      <Page />
    </main>
    <Footer />
    <Dialogs />
  </Shop>,
)
