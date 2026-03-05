const { Pool } = require('pg')

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
})

// Crear tablas si no existen
async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT,
        cost NUMERIC,
        price NUMERIC,
        stock INTEGER
      )
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS clients (
        id SERIAL PRIMARY KEY,
        name TEXT,
        phone TEXT,
        email TEXT
      )
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS sales (
        id SERIAL PRIMARY KEY,
        client TEXT,
        product TEXT,
        quantity INTEGER,
        total NUMERIC,
        date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await pool.query(`
      CREATE TABLE IF NOT EXISTS expenses (
        id SERIAL PRIMARY KEY,
        concept TEXT,
        amount NUMERIC,
        date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    console.log("✅ Base de datos PostgreSQL lista")
  } catch (error) {
    console.error("❌ Error inicializando DB:", error)
  }
}

initDB()

module.exports = pool