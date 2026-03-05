const express = require('express')
const path = require('path')
const sqlite3 = require('sqlite3').verbose()

const app = express()

app.use(express.json())
app.use(express.static(__dirname))

// ================= DATABASE =================

const db = new sqlite3.Database('./erp.db')

db.serialize(() => {

  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      cost REAL,
      price REAL,
      stock INTEGER
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      phone TEXT,
      email TEXT
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client TEXT,
      product TEXT,
      quantity INTEGER,
      total REAL,
      date DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

})

// ================= PRODUCTS =================

// Obtener productos
app.get('/api/products', (req,res)=>{
  
  db.all("SELECT * FROM products ORDER BY id DESC", [], (err,rows)=>{
    
    if(err){
      res.json([])
      return
    }

    res.json(rows)

  })

})

// Crear producto
app.post('/api/products',(req,res)=>{

  const {name,cost,price,stock} = req.body

  db.run(
    `INSERT INTO products(name,cost,price,stock)
     VALUES(?,?,?,?)`,
     [name,cost,price,stock],
     function(err){

        if(err){
          res.json({success:false})
          return
        }

        res.json({success:true,id:this.lastID})
     }
  )

})

// ================= PORT =================

const PORT = process.env.PORT || 3000

app.listen(PORT,()=>{
  console.log("Servidor corriendo en puerto",PORT)
})