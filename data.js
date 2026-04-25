print("🚀 Инициализация тестовых данных для carpool_db...");

// ===== 1. USERS (12 документов) =====
const usersData = [
  { login: "ivan_m", password_hash: "$2b$12$abc...", first_name: "Иван", last_name: "Петров", phone: "+79001112233", email: "ivan@mail.ru", rating: 4.8, verified: true, created_at: new Date("2023-05-10"), updated_at: new Date() },
  { login: "anna_spb", password_hash: "$2b$12$def...", first_name: "Анна", last_name: "Сидорова", phone: "+79002223344", email: null, rating: 4.9, verified: true, created_at: new Date("2023-06-15"), updated_at: new Date() },
  { login: "dmitry_k", password_hash: "$2b$12$ghi...", first_name: "Дмитрий", last_name: "Козлов", phone: "+79003334455", email: "d.koz@gmail.com", rating: 4.5, verified: false, created_at: new Date("2023-07-20"), updated_at: new Date() },
  { login: "elena_v", password_hash: "$2b$12$jkl...", first_name: "Елена", last_name: "Волкова", phone: "+79004445566", email: "elena.v@yandex.ru", rating: 5.0, verified: true, created_at: new Date("2023-08-01"), updated_at: new Date() },
  { login: "sergey_e", password_hash: "$2b$12$mno...", first_name: "Сергей", last_name: "Морозов", phone: "+79005556677", email: null, rating: 4.2, verified: true, created_at: new Date("2023-09-12"), updated_at: new Date() },
  { login: "maria_r", password_hash: "$2b$12$pqr...", first_name: "Мария", last_name: "Романова", phone: "+79006667788", email: "m.rom@mail.ru", rating: 4.7, verified: false, created_at: new Date("2023-10-05"), updated_at: new Date() },
  { login: "alexey_n", password_hash: "$2b$12$stu...", first_name: "Алексей", last_name: "Новиков", phone: "+79007778899", email: "alex.n@gmail.com", rating: 4.6, verified: true, created_at: new Date("2023-11-18"), updated_at: new Date() },
  { login: "olga_p", password_hash: "$2b$12$vwx...", first_name: "Ольга", last_name: "Попова", phone: "+79008889900", email: null, rating: 4.9, verified: true, created_at: new Date("2024-01-02"), updated_at: new Date() },
  { login: "pavel_f", password_hash: "$2b$12$yza...", first_name: "Павел", last_name: "Федоров", phone: "+79009990011", email: "p.fed@yandex.ru", rating: 4.3, verified: false, created_at: new Date("2024-02-14"), updated_at: new Date() },
  { login: "natalia_l", password_hash: "$2b$12$bcd...", first_name: "Наталья", last_name: "Лебедева", phone: "+79001234567", email: "nat.l@mail.ru", rating: 4.8, verified: true, created_at: new Date("2024-03-05"), updated_at: new Date() },
  { login: "maxim_s", password_hash: "$2b$12$efg...", first_name: "Максим", last_name: "Соколов", phone: "+79002345678", email: null, rating: 4.4, verified: true, created_at: new Date("2024-03-20"), updated_at: new Date() },
  { login: "kate_o", password_hash: "$2b$12$hij...", first_name: "Екатерина", last_name: "Орлова", phone: "+79003456789", email: "kate.o@gmail.com", rating: 5.0, verified: true, created_at: new Date("2024-04-01"), updated_at: new Date() }
];

const usersRes = db.users.insertMany(usersData);
const [u0, u1, u2, u3, u4, u5, u6, u7, u8, u9, u10, u11] = Object.values(usersRes.insertedIds);
print(`✅ Users: вставлено ${usersData.length} документов`);

// ===== 2. ROUTES (10 документов) =====
const routesData = [
  { user_id: u0, from: { city: "Москва", address: "м. Киевская", coordinates: [37.5775, 55.7447] }, to: { city: "Санкт-Петербург", address: "м. Московская", coordinates: [30.3159, 59.9343] }, waypoints: [{ city: "Тверь", address: "Центр" }], distance_km: 704, estimated_duration_min: 480, created_at: new Date("2024-04-01"), updated_at: new Date() },
  { user_id: u3, from: { city: "Санкт-Петербург", address: "Ладожская", coordinates: [30.4203, 59.9311] }, to: { city: "Москва", address: "Белорусская", coordinates: [37.5889, 55.7756] }, waypoints: [], distance_km: 712, estimated_duration_min: 490, created_at: new Date("2024-04-02"), updated_at: new Date() },
  { user_id: u2, from: { city: "Казань", address: "Ж/Д вокзал", coordinates: [49.1222, 55.7887] }, to: { city: "Самара", address: "Аэропорт", coordinates: [50.1643, 53.5072] }, waypoints: [], distance_km: 420, estimated_duration_min: 300, created_at: new Date("2024-04-03"), updated_at: new Date() },
  { user_id: u4, from: { city: "Екатеринбург", address: "Автовокзал", coordinates: [60.5975, 56.8389] }, to: { city: "Челябинск", address: "м. Кировская", coordinates: [61.4297, 55.1644] }, waypoints: [], distance_km: 205, estimated_duration_min: 150, created_at: new Date("2024-04-04"), updated_at: new Date() },
  { user_id: u7, from: { city: "Краснодар", address: "Центр", coordinates: [38.9872, 45.0393] }, to: { city: "Сочи", address: "Олимпийский парк", coordinates: [39.9556, 43.4047] }, waypoints: [{ city: "Джубга", address: "Трасса" }, { city: "Туапсе", address: "Набережная" }], distance_km: 295, estimated_duration_min: 240, created_at: new Date("2024-04-05"), updated_at: new Date() },
  { user_id: u0, from: { city: "Москва", address: "м. Речной вокзал", coordinates: [37.4739, 55.8553] }, to: { city: "Ярославль", address: "Ж/Д вокзал", coordinates: [39.8747, 57.6261] }, waypoints: [], distance_km: 282, estimated_duration_min: 210, created_at: new Date("2024-04-06"), updated_at: new Date() },
  { user_id: u9, from: { city: "Ростов-на-Дону", address: "Главный автовокзал", coordinates: [39.7231, 47.2357] }, to: { city: "Краснодар", address: "Центр", coordinates: [38.9872, 45.0393] }, waypoints: [], distance_km: 270, estimated_duration_min: 195, created_at: new Date("2024-04-07"), updated_at: new Date() },
  { user_id: u6, from: { city: "Москва", address: "м. Теплый Стан", coordinates: [37.4472, 55.6267] }, to: { city: "Тула", address: "Набережная", coordinates: [37.6175, 54.1961] }, waypoints: [], distance_km: 185, estimated_duration_min: 140, created_at: new Date("2024-04-08"), updated_at: new Date() },
  { user_id: u5, from: { city: "Новосибирск", address: "Ж/Д вокзал", coordinates: [82.9197, 55.0419] }, to: { city: "Кемерово", address: "Автовокзал", coordinates: [86.0833, 55.3564] }, waypoints: [], distance_km: 265, estimated_duration_min: 200, created_at: new Date("2024-04-09"), updated_at: new Date() },
  { user_id: u10, from: { city: "Самара", address: "м. Российская", coordinates: [50.1069, 53.1955] }, to: { city: "Уфа", address: "Ж/Д вокзал", coordinates: [55.9719, 54.7347] }, waypoints: [], distance_km: 465, estimated_duration_min: 330, created_at: new Date("2024-04-10"), updated_at: new Date() }
];

const routesRes = db.routes.insertMany(routesData);
const [r0, r1, r2, r3, r4, r5, r6, r7, r8, r9] = Object.values(routesRes.insertedIds);
print(`✅ Routes: вставлено ${routesData.length} документов`);

// ===== 3. TRIPS (10 документов) =====
const tripsData = [
  { route_id: r0, driver_id: u0, departure_time: new Date("2024-05-01T08:00:00Z"), arrival_time: new Date("2024-05-01T16:00:00Z"), seats_total: 4, seats_available: 2, price_per_seat: 1500.0, car_info: { brand: "Toyota", model: "Camry", license_plate: "А123БВ777", year: 2021 }, status: "scheduled", passengers: [{ user_id: u1, booked_at: new Date("2024-04-25T10:00:00Z"), seats_count: 1, status: "confirmed" }], preferences: { smoking_allowed: false, pets_allowed: false, music: "quiet" }, created_at: new Date(), updated_at: new Date() },
  { route_id: r0, driver_id: u0, departure_time: new Date("2024-05-05T14:00:00Z"), arrival_time: new Date("2024-05-05T22:00:00Z"), seats_total: 3, seats_available: 3, price_per_seat: 1400.0, car_info: { brand: "Toyota", model: "Camry", license_plate: "А123БВ777", year: 2021 }, status: "scheduled", passengers: [], preferences: { smoking_allowed: false, pets_allowed: true, music: "any" }, created_at: new Date(), updated_at: new Date() },
  { route_id: r1, driver_id: u3, departure_time: new Date("2024-05-02T07:00:00Z"), arrival_time: new Date("2024-05-02T15:30:00Z"), seats_total: 4, seats_available: 0, price_per_seat: 1600.0, car_info: { brand: "Skoda", model: "Octavia", license_plate: "В456ГД198", year: 2022 }, status: "scheduled", passengers: [{ user_id: u2, booked_at: new Date("2024-04-20T14:00:00Z"), seats_count: 1, status: "confirmed" }, { user_id: u4, booked_at: new Date("2024-04-21T09:30:00Z"), seats_count: 2, status: "confirmed" }, { user_id: u5, booked_at: new Date("2024-04-23T16:45:00Z"), seats_count: 1, status: "confirmed" }], preferences: { smoking_allowed: false, pets_allowed: false, music: "talkative" }, created_at: new Date(), updated_at: new Date() },
  { route_id: r2, driver_id: u2, departure_time: new Date("2024-05-03T10:00:00Z"), arrival_time: new Date("2024-05-03T15:00:00Z"), seats_total: 4, seats_available: 4, price_per_seat: 900.0, car_info: { brand: "Lada", model: "Vesta", license_plate: "К789ЕО116", year: 2023 }, status: "scheduled", passengers: [], preferences: { smoking_allowed: false, pets_allowed: false, music: "any" }, created_at: new Date(), updated_at: new Date() },
  { route_id: r3, driver_id: u4, departure_time: new Date("2024-05-04T09:00:00Z"), arrival_time: new Date("2024-05-04T11:30:00Z"), seats_total: 4, seats_available: 1, price_per_seat: 600.0, car_info: { brand: "Hyundai", model: "Solaris", license_plate: "Е321КР66", year: 2020 }, status: "scheduled", passengers: [{ user_id: u7, booked_at: new Date("2024-04-26T11:00:00Z"), seats_count: 1, status: "confirmed" }, { user_id: u8, booked_at: new Date("2024-04-27T15:30:00Z"), seats_count: 2, status: "confirmed" }], preferences: { smoking_allowed: false, pets_allowed: false, music: "any" }, created_at: new Date(), updated_at: new Date() },
  { route_id: r4, driver_id: u7, departure_time: new Date("2024-05-06T06:00:00Z"), arrival_time: new Date("2024-05-06T10:00:00Z"), seats_total: 3, seats_available: 3, price_per_seat: 1200.0, car_info: { brand: "Kia", model: "Rio", license_plate: "О987АТ23", year: 2022 }, status: "scheduled", passengers: [], preferences: { smoking_allowed: false, pets_allowed: false, music: "quiet" }, created_at: new Date(), updated_at: new Date() },
  { route_id: r5, driver_id: u0, departure_time: new Date("2024-05-08T07:30:00Z"), arrival_time: new Date("2024-05-08T11:00:00Z"), seats_total: 4, seats_available: 4, price_per_seat: 700.0, car_info: { brand: "Toyota", model: "Camry", license_plate: "А123БВ777", year: 2021 }, status: "scheduled", passengers: [], preferences: { smoking_allowed: false, pets_allowed: true, music: "any" }, created_at: new Date(), updated_at: new Date() },
  { route_id: r6, driver_id: u9, departure_time: new Date("2024-05-09T13:00:00Z"), arrival_time: new Date("2024-05-09T16:15:00Z"), seats_total: 4, seats_available: 2, price_per_seat: 800.0, car_info: { brand: "Renault", model: "Duster", license_plate: "Н654МТ161", year: 2021 }, status: "scheduled", passengers: [{ user_id: u11, booked_at: new Date("2024-05-01T09:00:00Z"), seats_count: 1, status: "confirmed" }, { user_id: u5, booked_at: new Date("2024-05-02T14:20:00Z"), seats_count: 1, status: "confirmed" }], preferences: { smoking_allowed: false, pets_allowed: false, music: "talkative" }, created_at: new Date(), updated_at: new Date() },
  { route_id: r7, driver_id: u6, departure_time: new Date("2024-05-10T15:00:00Z"), arrival_time: new Date("2024-05-10T17:20:00Z"), seats_total: 4, seats_available: 4, price_per_seat: 500.0, car_info: { brand: "Volkswagen", model: "Polo", license_plate: "А555ВХ750", year: 2019 }, status: "scheduled", passengers: [], preferences: { smoking_allowed: false, pets_allowed: false, music: "quiet" }, created_at: new Date(), updated_at: new Date() },
  { route_id: r8, driver_id: u5, departure_time: new Date("2024-05-12T08:00:00Z"), arrival_time: new Date("2024-05-12T11:20:00Z"), seats_total: 4, seats_available: 3, price_per_seat: 750.0, car_info: { brand: "Nissan", model: "Qashqai", license_plate: "О123ЕХ54", year: 2020 }, status: "scheduled", passengers: [{ user_id: u4, booked_at: new Date("2024-05-10T10:00:00Z"), seats_count: 1, status: "confirmed" }], preferences: { smoking_allowed: false, pets_allowed: true, music: "any" }, created_at: new Date(), updated_at: new Date() }
];

db.trips.insertMany(tripsData);
print(`✅ Trips: вставлено ${tripsData.length} документов`);

// ===== 4. INDEXES =====
print("\n🔧 Создание индексов...");
db.users.createIndex({ login: 1 }, { unique: true });
db.users.createIndex({ first_name: 1, last_name: 1 });
db.users.createIndex({ rating: -1 });

db.routes.createIndex({ user_id: 1 });
db.routes.createIndex({ "from.city": 1, "to.city": 1 });
db.routes.createIndex({ "from.coordinates": "2dsphere" });

db.trips.createIndex({ driver_id: 1 });
db.trips.createIndex({ route_id: 1 });
db.trips.createIndex({ departure_time: 1 });
db.trips.createIndex({ status: 1, departure_time: 1 });
db.trips.createIndex({ "passengers.user_id": 1 });

// ===== 5. СТАТИСТИКА =====
print("\n📊 Итоговая статистика:");
print(`  👤 Пользователи: ${db.users.countDocuments()}`);
print(`  🗺️ Маршруты: ${db.routes.countDocuments()}`);
print(`  🚗 Поездки: ${db.trips.countDocuments()}`);
print(`  📅 Активные поездки: ${db.trips.countDocuments({ status: "scheduled", seats_available: { $gt: 0 } })}`);
print("\n🎉 База данных carpool_db успешно заполнена!");