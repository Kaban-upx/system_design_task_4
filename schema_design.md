# 🚗 Сервис поиска попутчиков — Модель MongoDB

> **Домашнее задание №4**  
> Курс: Архитектура программных систем  
> Тема: Проектирование документной СУБД MongoDB

[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)

## 🎯 Цели модели

- ⚡ Быстрый поиск по маршруту/времени
- 🔒 Атомарное бронирование мест
- 📈 Масштабируемость
- ✅ Валидация схем

## 📋 Содержание

- [Коллекции](#-коллекции)
  - [users](#-users)
  - [routes](#-routes)
  - [trips](#-trips)
- [Embedded vs References](#-embedded-vs-references)
- [Индексы](#-индексы)
- [Гео-поиск](#-гео-поиск)
- [Масштабирование](#-масштабирование)

## 🗄️ Коллекции

### 👤 `users`

| Поле | Тип | Описание |
|------|-----|----------|
| `_id` | `ObjectId` | Уникальный ID |
| `login` | `String` | **Уникальный** логин |
| `password_hash` | `String` | Хеш пароля |
| `first_name` | `String` | **Обязательно** |
| `last_name` | `String` | **Обязательно** |
| `phone` | `String` | Контакт |
| `email` | `String` | Опционально |
| `rating` | `Number` | 0.0-5.0 |
| `verified` | `Boolean` | Подтвержден |
| `created_at` | `Date` | Регистрация |

**Индексы:**

{ login: 1 } (unique)
{ first_name: 1, last_name: 1 }
{ rating: -1 }


### 🗺️ `routes`

**Структура:**

from: { city, address, coordinates: [lng, lat] }
to: { city, address, coordinates: [lng, lat] }
waypoints: [{ city, address }]
distance_km: Number


**Индексы:**

{ user_id: 1 }
{ "from.city": 1, "to.city": 1 }
{ "from.coordinates": "2dsphere" }


### 🚙 `trips`

**Ключевые поля:**

route_id → routes
driver_id → users
departure_time: Date
seats_total: Number (1-8)
seats_available: Number
price_per_seat: Number

car_info: { brand, model, license_plate, year }
status: "scheduled|in_progress|completed|cancelled"

passengers: [{
user_id, booked_at, seats_count: Number (1-4), status
}]


**Индексы:**

{ driver_id: 1 }
{ route_id: 1 }
{ departure_time: 1 }
{ status: 1, departure_time: 1 }
{ "passengers.user_id": 1 }
{ departure_time: 1, expireAfterSeconds: 2592000 } // TTL 30 дней


## ⚖️ Embedded vs References

| **Embedded** | **References** |
|--------------|----------------|
| `trips.passengers` | `route_id`, `driver_id` |

### Почему `passengers` встроены?

| ✅ Преимущества | |
|----------------|--|
| **Атомарность** | `$push` + `$inc` в 1 операции |
| **Скорость** | Без `$lookup` |
| **Размер** | Макс. 8 мест |
| **Частота** | Всегда с поездкой |

**Бронирование (атомарно):**


## 📈 Производительность

| Операция | Сложность | Индекс |
|----------|-----------|--------|
| Поиск поездок | O(log N) | `departure_time` |
| Бронирование | O(1) | Atomic update |
| Гео-поиск | O(log N) | `2dsphere` |
| Поиск пассажира | O(log N) | `passengers.user_id` |

---

**Автор:** [Лубягин Александр Сергеевич]  
**Дата:** 25.04.2026
