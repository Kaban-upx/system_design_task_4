// validation.js — Валидация схем через $jsonSchema
// Запуск: mongosh carpool_db < validation.js

print("🛡️ Настройка валидации схем...\n");

// ===== ВАЛИДАЦИЯ ДЛЯ trips =====
print("1️⃣ Валидация коллекции 'trips':");

try {
  db.createCollection("trips_validated", {
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: ["route_id", "driver_id", "departure_time", "seats_total", "seats_available", "status"],
        properties: {
          route_id: { bsonType: "objectId" },
          driver_id: { bsonType: "objectId" },
          departure_time: { bsonType: "date" },
          arrival_time: { bsonType: "date" },
          seats_total: { bsonType: "int", minimum: 1, maximum: 8 },
          seats_available: { bsonType: "int", minimum: 0 },
          price_per_seat: { bsonType: ["double", "int"], minimum: 0 },
          car_info: {
            bsonType: "object",
            required: ["brand", "model", "license_plate"],
            properties: {
              brand: { bsonType: "string", minLength: 1 },
              model: { bsonType: "string", minLength: 1 },
              license_plate: { bsonType: "string", pattern: "^[А-ЯЁ]\\d{3}[А-ЯЁ]{2}\\d{2,3}$" }
            }
          },
          status: { enum: ["scheduled", "in_progress", "completed", "cancelled"] },
          passengers: {
            bsonType: "array",
            items: {
              bsonType: "object",
              required: ["user_id", "seats_count", "status"],
              properties: {
                user_id: { bsonType: "objectId" },
                booked_at: { bsonType: "date" },
                seats_count: { bsonType: "int", minimum: 1, maximum: 4 },
                status: { enum: ["confirmed", "cancelled", "no_show"] }
              }
            }
          },
          created_at: { bsonType: "date" },
          updated_at: { bsonType: "date" }
        }
      }
    },
    validationLevel: "strict",
    validationAction: "error"
  });
  print("   ✅ Коллекция создана с валидацией");
} catch (e) {
  print(`   ⚠️ Уже существует: ${e.message}`);
}

// ===== ТЕСТЫ ВАЛИДАЦИИ =====
print("\n🧪 Тестирование валидации:");

// ❌ seats_total > 8
print("\n2.1 ❌ seats_total = 10:");
try {
  db.trips_validated.insertOne({
    route_id: ObjectId(), driver_id: ObjectId(), departure_time: new Date(),
    seats_total: 10, seats_available: 10, status: "scheduled",
    car_info: { brand: "T", model: "M", license_plate: "А111АА777" }
  });
  print("   ❌ FAIL");
} catch (e) { print("   ✅ PASS: validation error"); }

// ❌ Неверный номер авто
print("\n2.2 ❌ license_plate = '123ABC':");
try {
  db.trips_validated.insertOne({
    route_id: ObjectId(), driver_id: ObjectId(), departure_time: new Date(),
    seats_total: 4, seats_available: 4, status: "scheduled",
    car_info: { brand: "T", model: "M", license_plate: "123ABC" }
  });
  print("   ❌ FAIL");
} catch (e) { print("   ✅ PASS: pattern validation"); }

// ❌ Неверный статус
print("\n2.3 ❌ status = 'unknown':");
try {
  db.trips_validated.insertOne({
    route_id: ObjectId(), driver_id: ObjectId(), departure_time: new Date(),
    seats_total: 4, seats_available: 4, status: "unknown",
    car_info: { brand: "T", model: "M", license_plate: "А111АА777" }
  });
  print("   ❌ FAIL");
} catch (e) { print("   ✅ PASS: enum validation"); }

// ✅ Валидный документ
print("\n2.4 ✅ Валидный документ:");
try {
  const valid = db.trips_validated.insertOne({
    route_id: ObjectId(), driver_id: ObjectId(),
    departure_time: new Date("2024-07-01T10:00:00Z"),
    seats_total: 4, seats_available: 3, price_per_seat: 1200,
    status: "scheduled",
    car_info: { brand: "Toyota", model: "Camry", license_plate: "А123БВ777", year: 2022 },
    passengers: [{ user_id: ObjectId(), booked_at: new Date(), seats_count: 1, status: "confirmed" }],
    created_at: new Date(), updated_at: new Date()
  });
  print(`   ✅ PASS: ${valid.insertedId}`);
} catch (e) { print(`   ❌ FAIL: ${e.message}`); }

print("\n🎉 Валидация настроена и протестирована!");