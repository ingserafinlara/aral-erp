const express = require('express')
const path = require('path')
const db = require('./database')

const app = express()

app.use(express.json())

app.use(express.static(path.join(__dirname)))

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"))
})

// HOME
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'))
})


// =========================
// PRODUCTS
// =========================

app.get('/api/products', async (req, res) => {

  const result = await db.query("SELECT * FROM products");
res.json(result.rows);

    if (err) {
      res.status(500).json(err)
      return
    }

    res.json(rows)

  })

})


app.get("/api/products", async (req, res) => {

  try {

    const result = await db.query("SELECT * FROM products")

    res.json(result.rows)

  } catch (error) {

    console.error(error)

    res.status(500).send("Error obteniendo productos")

  }

})


// =========================
// SALES
// =========================

app.get('/api/sales', (req, res) => {

  db.all("SELECT * FROM sales ORDER BY date DESC", [], (err, rows)=>{

    if(err){
      res.status(500).json(err)
      return
    }

    res.json(rows)

  })

})


// =========================
// CLIENTS
// =========================

app.get('/api/clients', (req, res) => {

  db.all("SELECT * FROM clients", [], (err, rows)=>{

    if(err){
      res.status(500).json(err)
      return
    }

    res.json(rows)

  })

})


// =========================

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log("Servidor corriendo en puerto " + PORT)
})