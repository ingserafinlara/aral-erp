const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

let db;

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true
        }
    });

    win.loadFile('index.html');
}

app.whenReady().then(() => {

    db = new sqlite3.Database('./database.sqlite');

    db.serialize(() => {

        // ================= PRODUCTS =================
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            price REAL,
            stock INTEGER
        )`);

        // Agregar columnas nuevas si no existen
        db.run(`ALTER TABLE products ADD COLUMN serial_number TEXT`, ()=>{});
        db.run(`ALTER TABLE products ADD COLUMN cost REAL DEFAULT 0`, ()=>{});
        db.run(`ALTER TABLE products ADD COLUMN type TEXT`, ()=>{});

        // ================= CLIENTS =================
        db.run(`CREATE TABLE IF NOT EXISTS clients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            phone TEXT,
            address TEXT
        )`);

        // ================= SALES =================
        db.run(`CREATE TABLE IF NOT EXISTS sales (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER,
            client_id INTEGER,
            quantity INTEGER,
            total REAL,
            date TEXT
        )`);

    });

    createWindow();
});


// ================= PRODUCTS =================

// Obtener productos
ipcMain.handle('getProducts', () => {
    return new Promise((resolve, reject) => {
        db.all("SELECT * FROM products ORDER BY id DESC", [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
});

// Agregar producto
ipcMain.handle('addProduct', (event, data) => {
    return new Promise((resolve, reject) => {
        db.run(
            `INSERT INTO products (name, type, serial_number, cost, price, stock)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [data.name, data.type, data.serial_number, data.cost, data.price, data.stock],
            function (err) {
                if (err) reject(err);
                else resolve({ id: this.lastID });
            }
        );
    });
});

// Actualizar producto
ipcMain.handle('updateProduct', (event, data) => {
    return new Promise((resolve, reject) => {
        db.run(
            `UPDATE products 
             SET name=?, type=?, serial_number=?, cost=?, price=?, stock=? 
             WHERE id=?`,
            [data.name, data.type, data.serial_number, data.cost, data.price, data.stock, data.id],
            function (err) {
                if (err) reject(err);
                else resolve(true);
            }
        );
    });
});

// Eliminar producto
ipcMain.handle('deleteProduct', (event, id) => {
    return new Promise((resolve, reject) => {
        db.run("DELETE FROM products WHERE id=?", [id], function (err) {
            if (err) reject(err);
            else resolve(true);
        });
    });
});

// Agregar stock
ipcMain.handle('addStock', (event, data) => {
    return new Promise((resolve, reject) => {
        db.run(
            "UPDATE products SET stock = stock + ? WHERE id=?",
            [data.quantity, data.id],
            function(err){
                if(err) reject(err);
                else resolve(true);
            }
        );
    });
});


// ================= SALES =================

ipcMain.handle('getAllSales', () => {
    return new Promise((resolve, reject) => {
        db.all(`
            SELECT sales.*, 
                   products.name as product_name, 
                   clients.name as client_name
            FROM sales
            LEFT JOIN products ON sales.product_id = products.id
            LEFT JOIN clients ON sales.client_id = clients.id
            ORDER BY sales.date DESC
        `, [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
});

ipcMain.handle('getTopProducts', () => {
    return new Promise((resolve, reject) => {
        db.all(`
            SELECT products.name, SUM(sales.quantity) as total_sold
            FROM sales
            JOIN products ON sales.product_id = products.id
            GROUP BY sales.product_id
            ORDER BY total_sold DESC
        `, [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
});

ipcMain.handle('getTodaySalesTotal', () => {
    return new Promise((resolve, reject) => {
        const today = new Date().toISOString().split('T')[0];

        db.get(
            "SELECT SUM(total) as total FROM sales WHERE date LIKE ?",
            [today + "%"],
            (err, row) => {
                if (err) reject(err);
                else resolve(row?.total || 0);
            }
        );
    });
});

ipcMain.handle('getClients', async () => {
    return new Promise((resolve, reject) => {
        db.all("SELECT * FROM clients ORDER BY id DESC", [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
});

ipcMain.handle('addClient', async (event, client) => {
    const { name, phone, address } = client;

    return new Promise((resolve, reject) => {
        db.run(
            `INSERT INTO clients (name, phone, address)
             VALUES (?, ?, ?)`,
            [name, phone, address],
            function (err) {
                if (err) reject(err);
                else resolve({ success: true });
            }
        );
    });
});

// ================= CREATE SALE =================

ipcMain.handle('createSale', (event, data) => {
    return new Promise((resolve, reject) => {

        const { product_id, client_id, quantity } = data;

        // 1️⃣ Verificar stock
        db.get(
            "SELECT stock, price FROM products WHERE id=?",
            [product_id],
            (err, product) => {

                if (err) return reject(err);
                if (!product) return reject("Producto no encontrado");
                if (product.stock < quantity) return reject("Stock insuficiente");

                const total = product.price * quantity;
                const date = new Date().toISOString();

                // 2️⃣ Insertar venta
                db.run(
                    `INSERT INTO sales (product_id, client_id, quantity, total, date)
                     VALUES (?, ?, ?, ?, ?)`,
                    [product_id, client_id, quantity, total, date],
                    function (err) {

                        if (err) return reject(err);

                        // 3️⃣ Descontar stock
                        db.run(
                            "UPDATE products SET stock = stock - ? WHERE id=?",
                            [quantity, product_id],
                            function (err2) {
                                if (err2) reject(err2);
                                else resolve({ success: true });
                            }
                        );
                    }
                );
            }
        );
    });
});

ipcMain.handle('getTotalProducts', () => {
    return new Promise((resolve, reject) => {
        db.get("SELECT COUNT(*) as total FROM products", [], (err, row) => {
            if(err) reject(err);
            else resolve(row.total);
        });
    });
});

ipcMain.handle('getTotalClients', () => {
    return new Promise((resolve, reject) => {
        db.get("SELECT COUNT(*) as total FROM clients", [], (err, row) => {
            if(err) reject(err);
            else resolve(row.total);
        });
    });
});

ipcMain.handle('getLowStockCount', () => {
    return new Promise((resolve, reject) => {
        db.get("SELECT COUNT(*) as total FROM products WHERE stock <= 3", [], (err, row) => {
            if(err) reject(err);
            else resolve(row.total);
        });
    });
});

ipcMain.handle('getTodayProfit', () => {
    return new Promise((resolve, reject) => {
        const today = new Date().toISOString().split('T')[0];

        db.get(`
            SELECT SUM((products.price - products.cost) * sales.quantity) as profit
            FROM sales
            JOIN products ON sales.product_id = products.id
            WHERE sales.date LIKE ?
        `,[today+"%"], (err,row)=>{
            if(err) reject(err);
            else resolve(row?.profit || 0);
        });
    });
});