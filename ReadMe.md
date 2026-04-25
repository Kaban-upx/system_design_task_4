# 🚗 Сервис поиска попутчиков — MongoDB (Вариант 7)

> Домашнее задание №4 по курсу «Архитектура программных систем»  
> Тема: Проектирование и работа с документной СУБД MongoDB

[![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green)](https://www.mongodb.com)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-blue)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.11-yellow)](https://www.python.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue)](https://docs.docker.com/compose)

---

## 📋 Описание

Сервис позволяет пользователям:
- Создавать профили и управлять данными
- Публиковать маршруты между городами
- Создавать поездки с указанием мест, времени и стоимости
- Подключаться к поездкам в качестве пассажиров

**Вариант 7:** Сервис поиска попутчиков (аналог BlaBlaCar)

## 🎯 Архитектурные цели

| Цель | Решение |
|------|---------|
| Быстрый поиск | Комплексные индексы |
| Атомарность | Embedded `passengers` |
| Масштаб | Шардирование + TTL |
| Гео-поиск | 2dsphere индексы |

## 🗄️ Коллекции (3)

| Коллекция | Записи | Размер док. |
|-----------|--------|-------------|
| `users` | 1M | ~1KB |
| `routes` | 10M | ~2KB |
| `trips` | 100M | ~3KB |

### 1. `users` — Пользователи

| Поле | Тип | Индекс |
|------|-----|--------|
| `login` | String | **unique** |
| `rating` | Number | **desc** |
| `phone` | String | - |

### 2. `routes` — Маршруты

from.city → to.city
coordinates: [lng, lat] // 2dsphere


### 3. `trips` — Поездки

departure_time → TTL 30д
passengers: embedded array (max 8)
seats_available: atomic $inc


## 📊 Индексы (10+)

| Коллекция | Индекс | Использование |
|-----------|--------|---------------|
| `trips` | `{departure_time: 1}` | Сортировка |
| `routes` | `{"from.coordinates": "2dsphere"}` | Радиус |
| `trips` | `{status: 1, departure_time: 1}` | Активные |

## 🚀 Развертывание

```bash
# Docker Compose
docker-compose up -d mongo redis

# Миграции
python migrate.py create_indexes
```

```yaml
# docker-compose.yml
services:
  mongo:
    image: mongodb/mongodb-community-server:7.0
    volumes:
      - mongo_data:/data/db
```


## 📚 Стек технологий

| Компонент | Версия | Назначение |
|-----------|--------|------------|
| MongoDB | 7.0 | Основная БД |
| FastAPI | 0.109 | API |
| Redis | 7.2 | Кеш |
| Python | 3.11 | Бэкенд |

## 👥 Автор

**Лубягин Александр Сергеевич**

**Дата:** 25.04.2026

---



