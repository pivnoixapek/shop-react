import { useEffect, useRef, useState } from 'react'
import { Star, X, Trash2, Minus, Plus, CheckCircle2 } from 'lucide-react'
import { useShop, server, IconButton } from './store'
import { findProduct, img, money, products, topics, consultants, address } from './data'
import { Feedback, BonusCard } from './pages'
import { bill, slots, moscowDay, checkPhone, makeHash, normalizeReview } from './logic.mjs'

const dateLabel = (date) => date.split('-').reverse().join('.')
const field = (e, key) => e.currentTarget.elements.namedItem(key).value.trim()

function Details({ id }) {
  const { db, show, quantity, reviews } = useShop()
  const p = findProduct(id)
  return (
    <>
      <div className="pic detail">
        <img src={img(id)} alt={p.name} />
      </div>
      <p>{p.details}</p>
      <p>{p.description}</p>
      <div className="line">
        <h3>{money(p.price)}</h3>
        <button
          className="primary"
          onClick={() => {
            if (!db.cart[id]) quantity(id, 1)
            show('cart')
          }}
        >
          {db.cart[id] ? 'В корзине' : 'В корзину'}
        </button>
      </div>
      <div className="line mt-4">
        <h3>Отзывы</h3>
        <button className="link" onClick={() => show('review', id)}>
          Оставить отзыв
        </button>
      </div>
      {!reviews.some((r) => r.product === id) && <p>Будьте первым, кто оценит этот товар.</p>}
      {reviews
        .filter((r) => r.product === id)
        .map((r) => (
          <Feedback r={r} key={r.id} />
        ))}
    </>
  )
}
function Review({ id }) {
  const { user, submitReview, show } = useShop()
  const [step, next] = useState(1)
  const [draft, set] = useState({ product: id || '', rating: 0, name: user?.name || '', body: '' })
  const [pending, wait] = useState(false)
  const [error, warn] = useState('')
  function edit(changes) {
    set({ ...draft, ...changes })
    warn('')
  }
  async function send(e) {
    e.preventDefault()
    if (step === 1) {
      if (!draft.rating) return warn('Поставьте оценку от 1 до 5.')
      return next(2)
    }
    const clean = normalizeReview(draft)
    if (!clean) return warn('Введите имя от 2 символов и текст отзыва от 10 символов.')
    wait(true)
    try {
      await submitReview(clean)
      show('success', {
        title: 'Спасибо за отзыв!',
        text: server ? 'Отзыв опубликован на сервере магазина.' : 'Отзыв сохранён в этом браузере.',
        product: clean.product,
      })
    } catch {
      warn('Не удалось отправить отзыв. Повторите попытку.')
      wait(false)
    }
  }
  return (
    <form className="stack" onSubmit={send}>
      <small>
        Шаг {step} из 2 · {step === 1 ? 'Товар и оценка' : 'Ваши впечатления'}
      </small>
      {step === 1 ? (
        <>
          <label>
            Товар
            <select required value={draft.product} onChange={(e) => edit({ product: e.target.value })}>
              <option value="">Выберите товар</option>
              {products.map((p) => (
                <option value={p.id} key={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <div>
            Ваша оценка
            <div className="rate">
              {[1, 2, 3, 4, 5].map((n) => (
                <IconButton
                  label={n + ' из 5'}
                  key={n}
                  aria-pressed={draft.rating === n}
                  onClick={() => edit({ rating: n })}
                >
                  <Star fill={draft.rating >= n ? 'currentColor' : 'none'} />
                </IconButton>
              ))}
              <b>{draft.rating || '–'}/5</b>
            </div>
          </div>
        </>
      ) : (
        <>
          <b>
            {findProduct(draft.product).name} · {draft.rating} из 5
          </b>
          <label>
            Имя
            <input
              required
              minLength="2"
              maxLength="40"
              value={draft.name}
              onChange={(e) => edit({ name: e.target.value })}
            />
          </label>
          <label>
            Отзыв
            <textarea
              required
              rows="4"
              placeholder="Что понравилось? Что можно улучшить?"
              minLength="10"
              maxLength="800"
              value={draft.body}
              onChange={(e) => edit({ body: e.target.value })}
            />
          </label>
          <small>От 10 до 800 символов. Введено {draft.body.length}.</small>
        </>
      )}
      <small>
        {server
          ? 'Имя, оценка и текст будут видны всем посетителям этого сервера.'
          : 'Отзыв будет виден только в этом браузере.'}
      </small>
      {error && <div role="alert">{error}</div>}
      <div className="line">
        {step === 2 && (
          <button
            type="button"
            className="link"
            disabled={pending}
            onClick={() => {
              warn('')
              next(1)
            }}
          >
            Назад
          </button>
        )}
        <button className="primary" disabled={pending}>
          {step === 1 ? 'Далее' : pending ? 'Отправляем…' : 'Отправить отзыв'}
        </button>
      </div>
    </form>
  )
}
function Success({ id }) {
  const { show } = useShop()
  return (
    <div className="stack">
      <CheckCircle2 size={46} color="var(--blue)" />
      <p>{id.text}</p>
      <button
        className="primary"
        onClick={() => (id.product ? show('product', id.product) : show('history'))}
      >
        {id.product ? 'К отзывам о товаре' : 'Посмотреть историю'}
      </button>
    </div>
  )
}
function Cart() {
  const { items, quantity, show } = useShop()
  if (!items.length)
    return (
      <>
        <p>Здесь появятся выбранные товары.</p>
        <a className="primary" href="catalog.html">
          Открыть каталог
        </a>
      </>
    )
  return (
    <div className="stack">
      {items.map((p) => (
        <div className="cart-item" key={p.id}>
          <img src={img(p.id)} alt="" />
          <div>
            <b>{p.name}</b>
            <div className="line">
              <div className="quantity">
                <IconButton
                  label="Уменьшить"
                  disabled={p.count === 1}
                  onClick={() => quantity(p.id, p.count - 1)}
                >
                  <Minus />
                </IconButton>
                {p.count}
                <IconButton
                  label="Увеличить"
                  disabled={p.count === 99}
                  onClick={() => quantity(p.id, p.count + 1)}
                >
                  <Plus />
                </IconButton>
              </div>
              <b>{money(p.price * p.count)}</b>
            </div>
          </div>
          <IconButton label={'Удалить ' + p.name} onClick={() => quantity(p.id, 0)}>
            <Trash2 size={18} />
          </IconButton>
        </div>
      ))}
      <div className="line">
        <h3>Итого</h3>
        <h3>{money(items.reduce((s, p) => s + p.price * p.count, 0))}</h3>
      </div>
      <button className="primary" onClick={() => show('checkout')}>
        Оформить заказ
      </button>
      <a className="link text-center" href="catalog.html">
        Продолжить покупки
      </a>
    </div>
  )
}
function Customer() {
  const { user } = useShop()
  return (
    <>
      <label>
        Имя
        <input
          required
          name="client"
          autoComplete="name"
          minLength="2"
          maxLength="40"
          defaultValue={user?.name}
        />
      </label>
      <label>
        Телефон
        <input
          type="tel"
          required
          name="phone"
          autoComplete="tel"
          maxLength="22"
          placeholder="+7 (999) 000-00-00"
          defaultValue={user?.phone}
        />
      </label>
    </>
  )
}
function Order({ booking = false }) {
  const { db, user, items, show, change, updateUser } = useShop()
  const [redeem, toggle] = useState(false)
  const [date, setDate] = useState(moscowDay(1))
  const [person, choose] = useState(consultants[0])
  const [error, warn] = useState('')
  const times = slots(db.orders, date, person)
  const total = bill(
    items.reduce((s, p) => s + p.price * p.count, 0),
    user?.points,
    redeem,
    !!user,
  )
  function save(e) {
    e.preventDefault()
    const client = field(e, 'client'),
      phone = field(e, 'phone')
    if (client.length < 2 || !checkPhone(phone))
      return warn('Проверьте имя и номер телефона. Введите 10 цифр или номер с +7.')
    const entry = { id: 1001 + db.orders.length, created: Date.now(), user: db.user, client, phone }
    let text
    if (booking) {
      const time = field(e, 'time'),
        topic = field(e, 'topic')
      if (!slots(db.orders, date, person).includes(time)) return warn('Выберите другое время.')
      Object.assign(entry, { date, time, topic, person })
      text =
        topic +
        ' · ' +
        dateLabel(date) +
        ' в ' +
        time +
        ' (МСК). Специалист — ' +
        person +
        '. ' +
        address +
        '.'
    } else {
      Object.assign(entry, { items, total })
      text =
        'Самовывоз · ' +
        address +
        '. К оплате при получении ' +
        money(total.pay) +
        '.' +
        (user ? ' Начислено бонусов — ' + total.earned + '.' : '')
    }
    const patch = { orders: [entry, ...db.orders], ...(!booking && { cart: {} }) }
    if (user)
      updateUser({ phone, points: user.points + (booking ? 0 : total.earned - total.spent) }, patch)
    else change(patch)
    show('success', {
      title: (booking ? 'Запись' : 'Заказ') + ' №' + entry.id + (booking ? ' создана' : ' оформлен'),
      text,
    })
  }
  return (
    <form className="stack" onSubmit={save}>
      {booking ? (
        <>
          <label>
            Тема
            <select name="topic">
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Специалист
            <select value={person} onChange={(e) => choose(e.target.value)}>
              {consultants.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <div className="date-time">
            <label>
              Дата
              <input
                required
                type="date"
                min={moscowDay()}
                max={moscowDay(30)}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label>
              Время (МСК)
              <select name="time" required key={date + person}>
                {!times.length && <option value="">Нет мест</option>}
                {times.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <small>Бесплатно, 30 минут в шоуруме. {address}.</small>
        </>
      ) : (
        <>
          <b>Самовывоз · оплата при получении</b>
          <small>{address}</small>
          {items.map((p) => (
            <div key={p.id} className="line">
              <span>
                {p.name} × {p.count}
              </span>
              <b>{money(p.price * p.count)}</b>
            </div>
          ))}
          {total.available > 0 && (
            <label className="redeem">
              <input type="checkbox" checked={redeem} onChange={() => toggle(!redeem)} /> Списать бонусы
              (−{money(total.available)})
            </label>
          )}
          {user ? (
            <small>Начислим бонусов — {total.earned}</small>
          ) : (
            <button type="button" className="link" onClick={() => show('profile')}>
              Войти, чтобы получить 5% бонусами
            </button>
          )}
          <h3>К оплате {money(total.pay)}</h3>
        </>
      )}
      <Customer />
      <small>
        Учебная форма. Используйте вымышленные данные. Информация сохраняется в этом браузере.
      </small>
      {error && <div role="alert">{error}</div>}
      <button disabled={booking && !times.length} className="primary">
        {booking ? 'Записаться' : 'Подтвердить заказ'}
      </button>
    </form>
  )
}
function History() {
  const { db, show } = useShop()
  const orders = db.orders.filter((o) => o.user === db.user)
  return (
    <div className="stack">
      {!db.user && <small>Гостевая история на этом устройстве</small>}
      {!orders.length && <p>У вас пока нет заказов и записей.</p>}
      {orders.map((o) => (
        <div className="record" key={o.id}>
          <b>
            {o.date ? 'Консультация' : 'Заказ'} №{o.id}
          </b>{' '}
          · {new Date(o.created).toLocaleDateString('ru')}
          {o.date ? (
            <p>
              {o.topic}
              <br />
              {dateLabel(o.date)} · {o.time} МСК
              <br />
              {o.person}
            </p>
          ) : (
            <>
              {o.items.map((p) => (
                <div className="line" key={p.id}>
                  <span>
                    {p.name} × {p.count}
                  </span>
                  <button className="link" onClick={() => show('review', p.id)}>
                    Отзыв
                  </button>
                </div>
              ))}
              <b>{money(o.total.pay)}</b>
              {o.user && (
                <small>
                  {' '}
                  · Бонусы +{o.total.earned} / −{o.total.spent}
                </small>
              )}
            </>
          )}
        </div>
      ))}
      <button className="link" onClick={() => show('profile')}>
        Личный кабинет
      </button>
    </div>
  )
}

function Profile({ register = false }) {
  const { db, user, change, updateUser, show } = useShop()
  const [error, warn] = useState('')
  const [busy, wait] = useState(false)
  const [editing, edit] = useState(false)
  async function submit(e) {
    e.preventDefault()
    const name = register || user ? field(e, 'client') : ''
    if ((register || user) && name.length < 2) return warn('Введите имя от двух символов.')
    if (user) {
      const phone = field(e, 'phone')
      if (!checkPhone(phone)) return warn('Проверьте номер телефона.')
      updateUser({ name, phone })
      return edit(false)
    }
    const email = field(e, 'email').toLowerCase(),
      pin = field(e, 'pin')
    const found = db.users.find((u) => u.email === email)
    wait(true)
    try {
      if (register) {
        if (found) return warn('Этот адрес уже использован. Попробуйте войти.')
        const salt = crypto.randomUUID()
        const record = {
          id: crypto.randomUUID(),
          name,
          email,
          salt,
          hash: await makeHash(pin, salt),
          points: 0,
        }
        change({ users: [...db.users, record], user: record.id })
      } else {
        if (!found || found.hash !== (await makeHash(pin, found.salt)))
          return warn('Неверная почта или PIN-код.')
        change({ user: found.id })
      }
      warn('')
      show('profile')
    } catch {
      warn('Для входа откройте сайт через localhost или HTTPS.')
    } finally {
      wait(false)
    }
  }
  if (user && !editing)
    return (
      <div className="stack">
        <div>
          <h3>{user.name}</h3>
          {user.email}
          <br />
          {user.phone}
        </div>
        <BonusCard />
        <small>Возвращаем 5% бонусами. Можно оплатить до 30% заказа.</small>
        <button className="primary" onClick={() => show('history')}>
          История заказов и записей
        </button>
        <button
          className="link"
          onClick={() => {
            warn('')
            edit(true)
          }}
        >
          Изменить профиль
        </button>
        <button onClick={() => change({ user: null })}>Выйти</button>
      </div>
    )
  return (
    <form className="stack" onSubmit={submit}>
      {user ? (
        <Customer />
      ) : (
        <>
          {register && (
            <label>
              Имя
              <input required name="client" minLength="2" maxLength="40" />
            </label>
          )}
          <label>
            Электронная почта
            <input type="email" name="email" required maxLength="100" autoComplete="email" />
          </label>
          <label>
            PIN-код из 4 цифр
            <input
              type="password"
              inputMode="numeric"
              name="pin"
              pattern="[0-9]{4}"
              required
              maxLength="4"
              autoComplete={register ? 'new-password' : 'current-password'}
            />
          </label>
          <small>
            Учебный кабинет в этом браузере. Используйте вымышленную почту и тестовый PIN-код.
          </small>
        </>
      )}
      {error && <div role="alert">{error}</div>}
      <button className="primary" disabled={busy}>
        {user ? 'Сохранить' : register ? 'Зарегистрироваться' : 'Войти'}
      </button>
      {user ? (
        <button type="button" onClick={() => edit(false)}>
          Отмена
        </button>
      ) : (
        <>
          <button type="button" className="link" onClick={() => show(register ? 'profile' : 'register')}>
            {register ? 'Уже есть аккаунт? Войти' : 'Создать аккаунт и получить карту'}
          </button>
          <button type="button" onClick={() => show('history')}>
            Гостевая история
          </button>
        </>
      )}
    </form>
  )
}
function Modal({ title, children }) {
  const { close } = useShop()
  const ref = useRef()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-heading"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal-inside">
        <div className="line">
          <h2 id="modal-heading">{title}</h2>
          <IconButton label="Закрыть" onClick={close}>
            <X />
          </IconButton>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Dialogs() {
  const {
    view: { kind, id },
  } = useShop()
  if (!kind) return null
  const [title, content] = {
    product: [kind === 'product' && findProduct(id).name, <Details id={id} />],
    cart: ['Корзина', <Cart />],
    checkout: ['Оформление заказа', <Order />],
    booking: ['Запись на консультацию', <Order booking />],
    profile: ['Личный кабинет', <Profile />],
    register: ['Регистрация', <Profile register />],
    history: ['Заказы и записи', <History />],
    review: ['Оставить отзыв', <Review id={id} />],
    success: [id?.title, <Success id={id} />],
  }[kind]
  return (
    <Modal key={kind} title={title}>
      {content}
    </Modal>
  )
}
