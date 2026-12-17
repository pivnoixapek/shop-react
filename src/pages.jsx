import { useState } from 'react'
import {
  ChevronRight,
  ChevronLeft,
  ShoppingBag,
  Check,
  Star,
  Search,
  Headphones,
  Gift,
  PackageCheck,
  Phone,
  Clock,
  Mail,
  MapPin,
  Plus,
  Minus,
  MonitorSmartphone,
} from 'lucide-react'
import { useShop, IconButton } from './store'
import {
  slides,
  products,
  findProduct,
  categories,
  img,
  money,
  tel,
  telURL,
  mapURL,
  address,
} from './data'

function Hero() {
  const { show } = useShop()
  const [index, go] = useState(0)
  const [id, tag, title, copy] = slides[index]
  return (
    <section className={'hero slide-' + id} aria-label="В центре внимания">
      <img
        key={id}
        className="hero-img"
        src={img(id === 'max' ? 'hero' : id)}
        alt={title}
        fetchPriority="high"
      />
      <div key={index} className="hero-copy" aria-live="polite">
        <div className="kicker">{tag}</div>
        <h1>{title}</h1>
        <p>{copy}</p>
        <div className="buy">
          <button className="primary" onClick={() => show('product', id)}>
            Подробнее
          </button>
          <strong>{money(findProduct(id).price)}</strong>
        </div>
      </div>
      <div className="slider-control">
        <div className="dots">
          {slides.map((s, i) => (
            <button key={i} aria-label={s[2]} aria-pressed={i === index} onClick={() => go(i)} />
          ))}
        </div>
        <div className="arrows">
          {[-1, 1].map((n) => (
            <IconButton
              key={n}
              label={n === 1 ? 'Следующий слайд' : 'Предыдущий слайд'}
              onClick={() => go((index + n + slides.length) % slides.length)}
            >
              {n === 1 ? <ChevronRight /> : <ChevronLeft />}
            </IconButton>
          ))}
        </div>
      </div>
    </section>
  )
}
function CatalogLink() {
  return (
    <a className="link" href="catalog.html">
      Весь каталог <ChevronRight size={17} />
    </a>
  )
}
function Cards({ list }) {
  const { db, show, quantity, reviews } = useShop()
  return (
    <div className="product-grid">
      {list.map((p) => {
        const votes = reviews.filter((r) => r.product === p.id)
        const average = votes.length
          ? (votes.reduce((s, r) => s + r.rating, 0) / votes.length).toFixed(1).replace('.', ',')
          : null
        const added = db.cart[p.id]
        return (
          <article className="product" key={p.id}>
            <button className="product-main" onClick={() => show('product', p.id)}>
              <span className="pic">
                <img loading="lazy" src={img(p.id)} alt="" />
              </span>
              <span className="rating">
                <Star size={15} fill="currentColor" />
                {average ? average + ' (' + votes.length + ')' : 'Нет оценок'}
              </span>
              <strong>{p.name}</strong>
              <small>{p.details}</small>
            </button>
            <div className="line">
              <strong>{money(p.price)}</strong>
              <IconButton
                label={(added ? 'В корзине — ' : 'В корзину — ') + p.name}
                className={added ? 'bag added' : 'bag'}
                onClick={() => (added ? show('cart') : quantity(p.id, 1))}
              >
                {added ? <Check /> : <ShoppingBag />}
              </IconButton>
            </div>
          </article>
        )
      })}
    </div>
  )
}
export function Feedback({ r }) {
  return (
    <article className="feedback">
      <div className="line">
        <b>{r.name}</b>
        <span className="stars" aria-label={r.rating + ' из 5'}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} size={16} fill={n <= r.rating ? 'currentColor' : 'none'} />
          ))}{' '}
          <b>{r.rating}</b>
        </span>
      </div>
      <small>{findProduct(r.product).name}</small>
      <p>{r.body}</p>
    </article>
  )
}
function Reviews() {
  const { show, reviews } = useShop()
  const [all, expand] = useState(false)
  return (
    <section className="block">
      <div className="line heading">
        <h2>Отзывы покупателей</h2>
        <button className="link" onClick={() => show('review')}>
          Оставить отзыв
        </button>
      </div>
      <div className="three">
        {reviews.slice(0, all ? undefined : 3).map((r) => (
          <Feedback r={r} key={r.id} />
        ))}
      </div>
      {reviews.length > 3 && (
        <button className="link mt-3" onClick={() => expand(!all)}>
          {all ? 'Свернуть' : 'Все отзывы (' + reviews.length + ')'}
        </button>
      )}
    </section>
  )
}
function Advice() {
  const { show } = useShop()
  return (
    <section className="block advice">
      <div>
        <h2>Поможем с выбором</h2>
        <p>
          Сравните устройства в нашем шоуруме с консультантом. Выделим для вас полчаса и ответим на
          вопросы.
        </p>
        <button className="primary" onClick={() => show('booking')}>
          Записаться на консультацию
        </button>
      </div>
      <img loading="lazy" src={img('store')} alt="Шоурум электроники" />
    </section>
  )
}
export function Home() {
  return (
    <>
      <Hero />
      <section className="block">
        <div className="line heading">
          <h2>Категории</h2>
          <CatalogLink />
        </div>
        <div className="categories">
          {categories.map(([id, name], i) => (
            <a href={'catalog.html?category=' + i} key={id}>
              <img src={img(id)} alt="" />
              {name}
            </a>
          ))}
        </div>
      </section>
      <section className="block">
        <div className="line heading">
          <h2>Хиты продаж</h2>
          <CatalogLink />
        </div>
        <Cards list={products.slice(0, 4)} />
      </section>
      <Advice />
      <Reviews />
    </>
  )
}
export function Catalog() {
  const initial = new URLSearchParams(location.search).get('category')
  const [category, pick] = useState(
    initial && Number.isInteger(Number(initial)) && categories[Number(initial)] ? Number(initial) : -1,
  )
  const [query, search] = useState('')
  const [sort, order] = useState('0')
  const list = products.filter(
    (p) =>
      (category < 0 || p.category === category) &&
      (p.name + ' ' + p.details).toLowerCase().includes(query.trim().toLowerCase()),
  )
  if (+sort) list.sort((a, b) => (a.price - b.price) * Number(sort))
  function choose(i) {
    pick(i)
    try {
      history.replaceState(null, '', i < 0 ? 'catalog.html' : 'catalog.html?category=' + i)
    } catch {}
  }
  return (
    <>
      <div className="page-title">
        <h1>Каталог</h1>
        <div className="filters">
          <label>
            <Search size={20} />
            <input
              aria-label="Поиск по каталогу"
              placeholder="Поиск по каталогу"
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <select aria-label="Сортировка" value={sort} onChange={(e) => order(e.target.value)}>
            <option value="0">По умолчанию</option>
            <option value="1">Сначала дешевле</option>
            <option value="-1">Сначала дороже</option>
          </select>
        </div>
      </div>
      <div className="chips">
        {['Все товары', ...categories.map((c) => c[1])].map((c, i) => (
          <button aria-pressed={category === i - 1} key={c} onClick={() => choose(i - 1)}>
            {c}
          </button>
        ))}
      </div>
      {list.length ? (
        <Cards list={list} />
      ) : (
        <div className="empty">
          <h2>Ничего не найдено</h2>
          <button
            className="link"
            onClick={() => {
              choose(-1)
              search('')
              order('0')
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      )}
    </>
  )
}
const benefits = [
  [
    MonitorSmartphone,
    'Можно попробовать',
    'Послушайте наушники, проверьте камеру смартфона и сравните экраны ноутбуков на своих фотографиях.',
  ],
  [
    Headphones,
    'Помощь с настройкой',
    'Покажем, как перенести контакты и фотографии, подключить часы и настроить резервное копирование.',
  ],
  [
    PackageCheck,
    'Самовывоз из магазина',
    'Оформите заказ на сайте. Проверить устройство и оплатить покупку можно при получении в шоуруме.',
  ],
]
export function About() {
  const { show, user } = useShop()
  return (
    <>
      <div className="page-title">
        <h1>О магазине</h1>
      </div>
      <section className="about-photo">
        <div>
          <h2>
            Техника, которую
            <br />
            можно испытать
          </h2>
          <p>
            TechStore — магазин электроники с открытой витриной в центре Москвы. У нас можно сравнить
            модели вживую и спокойно решить, какая из них подходит именно вам.
          </p>
          <a className="primary" href="catalog.html">
            Перейти в каталог
          </a>
        </div>
      </section>
      <section className="three block">
        {benefits.map(([Icon, name, text]) => (
          <article className="benefit" key={name}>
            <Icon size={34} />
            <h3>{name}</h3>
            <p>{text}</p>
          </article>
        ))}
      </section>
      <section className="block loyalty">
        <div>
          <h2>Бонусная карта</h2>
          <p>
            Начисляем 5% от суммы покупки. Оплачивайте бонусами до 30% следующего заказа. Один бонус
            равен одному рублю.
          </p>
          <button className="primary" onClick={() => show(user ? 'profile' : 'register')}>
            {user ? 'Моя карта' : 'Получить карту'}
          </button>
        </div>
        <BonusCard />
      </section>
      <Reviews />
    </>
  )
}
export function BonusCard() {
  const { user } = useShop()
  return (
    <div className="bonus-card">
      <div className="line">
        TechStore <Gift />
      </div>
      <strong>{user ? user.points + ' бонусов' : '5% бонусами'}</strong>
      <div>{user ? user.name : 'Карта постоянного клиента'}</div>
    </div>
  )
}
const faq = [
  [
    'Как попасть на консультацию?',
    'Нажмите «Консультация», укажите тему, выберите специалиста и свободное время. Встреча проходит в магазине и занимает 30 минут.',
  ],
  [
    'Как получить заказ?',
    'Оформите заказ с самовывозом. В магазине назовите номер заказа из истории и проверьте комплектацию.',
  ],
  [
    'Можно ли оплатить часть покупки бонусами?',
    'Да, войдите в личный кабинет и отметьте списание бонусов при оформлении. Максимальная скидка составит 30% от суммы заказа.',
  ],
  [
    'Где найти историю покупок и записей?',
    'Откройте личный кабинет или выберите «История заказов» внизу страницы. Гостевая история доступна после выхода из аккаунта на этом устройстве.',
  ],
]
function FAQ() {
  const [active, toggle] = useState(-1)
  return (
    <section className="block faq">
      <h2>Частые вопросы</h2>
      <div>
        {faq.map(([q, a], i) => (
          <div key={i}>
            <button
              className="line"
              onClick={() => toggle(active === i ? -1 : i)}
              aria-expanded={active === i}
            >
              {q}
              {active === i ? <Minus /> : <Plus />}
            </button>
            {active === i && <p>{a}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
export function Contacts() {
  return (
    <>
      <div className="page-title">
        <h1>Контакты</h1>
      </div>
      <section className="contact">
        <div>
          <h2>Шоурум TechStore</h2>
          <p>
            <MapPin />
            {address}
          </p>
          <p>
            <Clock />
            Ежедневно с 10:00 до 21:00
          </p>
          <p>
            <Phone />
            <a href={telURL}>{tel}</a>
          </p>
          <p>
            <Mail />
            <a href="mailto:hello@techstore.example">hello@techstore.example</a>
          </p>
          <a className="primary" href={mapURL} target="_blank" rel="noreferrer">
            Открыть на карте
          </a>
        </div>
        <div
          className="map"
          role="img"
          aria-label="Условная схема расположения магазина у Большой Дмитровки"
        >
          <span>ул. Большая Дмитровка</span>
          <strong>
            <MapPin fill="#285afa" color="white" size={46} /> TechStore
          </strong>
          <small>Схема проезда</small>
        </div>
      </section>
      <Advice />
      <FAQ />
    </>
  )
}
