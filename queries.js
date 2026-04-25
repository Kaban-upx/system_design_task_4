// queries.js — MongoDB CRUD операции
// Запуск: mongosh carpool_db < queries.js

print("🔍 Выполнение демонстрационных запросов...\n");

// ===== 1. CREATE =====
print("1️⃣ CREATE — Вставка документов");

// 1.1 Новый пользователь
const newUser = db.users.insertOne({
  login: "test_user",
  password_hash: "$2b$10$TEST",
  first_name: "Тест",
  last_name: "Тестов",
  phone: "+79990001111",
  rating: 0,
  verified: false,
  created_at: new Date(),
  updated_at: new Date()
});
print(`✅ Пользователь: ${newUser.insertedId}`);

// 1.2 Новый маршрут
const newRoute = db.routes.insertOne({
  user_id: newUser.insertedId,
  from: { city: "Воронеж", address: "Центр", coordinates: [39.2008, 51.6720] },
  to: { city: "Липецк", address: "Центр", coordinates: [39.5708, 52.6031] },
  distance_km: 115,
  estimated_duration_min: 90,
  created_at: new Date(),
  updated_at: new Date()
});
print(`✅ Маршрут: ${newRoute.insertedId}`);

// 1.3 Поездка + пассажир ($push + $inc)
const newTrip = db.trips.insertOne({
  route_id: newRoute.insertedId,
  driver_id: newUser.insertedId,
  departure_time: new Date("2024-06-01T10:00:00Z"),
  seats_total: 4,
  seats_available: 4,
  price_per_seat: 400,
  car_info: { brand: "Lada", model: "Granta", license_plate: "Т111ТТ36", year: 2022 },
  status: "scheduled",
  passengers: [],
  created_at: new Date(),
  updated_at: new Date()
});

db.trips.updateOne(
  { _id: newTrip.insertedId, seats_available: { $gte: 1 } },
  {
    $push: { passengers: { user_id: ObjectId(), booked_at: new Date(), seats_count: 1, status: "confirmed" } },
    $inc: { seats_available: -1 },
    $set: { updated_at: new Date() }
  }
);
print(`✅ Поездка создана, пассажир добавлен\n`);

// ===== 2. READ =====
print("2️⃣ READ — Поиск документов");

// 2.1 Поиск по логину ($eq)
print("2.1 Поиск по логину ($eq):");
const user = db.users.findOne({ login: { $eq: "ivan_driver" } });
print(`   Найден: ${user?.first_name} ${user?.last_name}\n`);

// 2.2 Поиск по маске имени ($regex)
print("2.2 Поиск по маске ($regex):");
const usersByName = db.users.find({
  $or: [
    { first_name: { $regex: "^ан", $options: "i" } },
    { last_name: { $regex: "^ан", $options: "i" } }
  ]
}).toArray();
print(`   Найдено: ${usersByName.length}\n`);

// 2.3 Маршруты пользователя
print("2.3 Маршруты пользователя:");
const userRoutes = db.routes.find({ user_id: user?._id }).toArray();
print(`   Найдено: ${userRoutes.length}\n`);

// 2.4 Поездки по городу ($or, $eq, $gt)
print("2.4 Поездки из Москвы ($or + $eq + $gt):");
const moscowTrips = db.trips.aggregate([
  { $lookup: { from: "routes", localField: "route_id", foreignField: "_id", as: "route" }},
  { $unwind: "$route" },
  { $match: {
      $or: [
        { "route.from.city": { $eq: "Москва" } },
        { "route.to.city": { $eq: "Москва" } }
      ],
      departure_time: { $gte: new Date("2024-05-01") },
      status: { $eq: "scheduled" },
      seats_available: { $gt: 0 }
  }},
  { $project: {
      departure_time: 1,
      price_per_seat: 1,
      seats_available: 1,
      "route.from.city": 1,
      "route.to.city": 1
  }}
]).toArray();
print(`   Найдено: ${moscowTrips.length}\n`);

// 2.5 Детали поездки
print("2.5 Детали поездки:");
const trip = db.trips.findOne({ status: "scheduled" }, { passengers: 1, car_info: 1, departure_time: 1 });
print(`   Пассажиры: ${trip?.passengers?.length || 0}, Авто: ${trip?.car_info?.brand}\n`);

// ===== 3. UPDATE =====
print("3️⃣ UPDATE — Обновление документов");

// 3.1 Обновление статуса ($set)
const tripToUpdate = db.trips.findOne({ status: "scheduled" });
if (tripToUpdate) {
  db.trips.updateOne({ _id: tripToUpdate._id }, { $set: { status: "in_progress", updated_at: new Date() } });
  print("✅ Статус обновлён ($set)");
}

// 3.2 Отмена пассажира ($pull + $inc)
const tripWithPassenger = db.trips.findOne({ "passengers.0": { $exists: true } });
if (tripWithPassenger?.passengers?.[0]) {
  const pid = tripWithPassenger.passengers[0].user_id;
  const seats = tripWithPassenger.passengers[0].seats_count;
  db.trips.updateOne(
    { _id: tripWithPassenger._id, "passengers.user_id": pid },
    { $pull: { passengers: { user_id: pid } }, $inc: { seats_available: seats }, $set: { updated_at: new Date() } }
  );
  print("✅ Пассажир удалён ($pull + $inc)");
}

// 3.3 Добавление точки ($addToSet)
const routeToUpdate = db.routes.findOne({ "waypoints": { $exists: true } });
if (routeToUpdate) {
  db.routes.updateOne(
    { _id: routeToUpdate._id },
    { $addToSet: { waypoints: { city: "Новая", address: "Центр" } }, $set: { updated_at: new Date() } }
  );
  print("✅ Точка добавлена ($addToSet)");
}

// 3.4 Бонус рейтинга ($gt + $inc)
db.users.updateMany({ verified: true, rating: { $lt: 5.0 } }, { $inc: { rating: 0.1 }, $set: { updated_at: new Date() } });
print("✅ Рейтинг обновлён ($gt + $inc)\n");

// ===== 4. DELETE =====
print("4️⃣ DELETE — Удаление документов");

// 4.1 Мягкое удаление
const tripToCancel = db.trips.findOne({ status: "scheduled", departure_time: { $gt: new Date("2024-06-01") } });
if (tripToCancel) {
  db.trips.updateOne({ _id: tripToCancel._id }, { $set: { status: "cancelled", updated_at: new Date() } });
  print("✅ Поездка отменена (мягкое удаление)");
}

// 4.2 Удаление неиспользуемого маршрута
const unusedRoute = db.routes.findOne({
  _id: { $not: { $in: db.trips.find({ status: { $ne: "cancelled" } }).distinct("route_id") } }
});
if (unusedRoute) {
  db.routes.deleteOne({ _id: unusedRoute._id });
  print("✅ Маршрут удалён");
}

// 4.3 Очистка тестовых пользователей ($regex)
db.users.deleteMany({ login: { $regex: "^test_" } });
print("✅ Тестовые пользователи удалены ($regex)\n");

// ===== 5. ДОПОЛНИТЕЛЬНЫЕ ОПЕРАТОРЫ =====
print("5️⃣ ДОПОЛНИТЕЛЬНЫЕ ОПЕРАТОРЫ");

// 5.1 Топ-водители ($gt)
print("5.1 Топ-водители (рейтинг > 4.7):");
db.users.find({ rating: { $gt: 4.7 }, verified: true }).sort({ rating: -1 }).limit(3).forEach(u =>
  print(`   ${u.first_name} ${u.last_name} — ⭐ ${u.rating}`)
);

// 5.2 Диапазон цены ($gte, $lte)
print("\n5.2 Поездки 500-1000₽, дистанция < 300 км:");
db.trips.aggregate([
  { $lookup: { from: "routes", localField: "route_id", foreignField: "_id", as: "route" }},
  { $unwind: "$route" },
  { $match: {
      price_per_seat: { $gte: 500, $lte: 1000 },
      "route.distance_km": { $lt: 300 },
      status: "scheduled",
      seats_available: { $gt: 0 }
  }},
  { $project: { "route.from.city": 1, "route.to.city": 1, price_per_seat: 1 }}
]).forEach(t => print(`   ${t.route.from.city}→${t.route.to.city}: ${t.price_per_seat}₽`));

// 5.3 Список городов ($in)
print("\n5.3 Поездки между крупными городами ($in):");
const major = ["Москва", "Санкт-Петербург", "Казань"];
const count = db.trips.aggregate([
  { $lookup: { from: "routes", localField: "route_id", foreignField: "_id", as: "route" }},
  { $unwind: "$route" },
  { $match: { $or: [{ "route.from.city": { $in: major }}, { "route.to.city": { $in: major }}], status: "scheduled" }}
]).toArray().length;
print(`   Найдено: ${count}`);

// 5.4 Статистика ($group, $sum, $avg)
print("\n5.4 Статистика по статусам ($group):");
db.trips.aggregate([
  { $group: { _id: "$status", count: { $sum: 1 }, avg_price: { $avg: "$price_per_seat" }}},
  { $sort: { count: -1 }}
]).forEach(s => print(`   ${s._id}: ${s.count} поездок, ср. цена ${Math.round(s.avg_price)}₽`));

print("\n🎉 Все запросы выполнены!");