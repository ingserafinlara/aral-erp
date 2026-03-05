const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {

    getProducts: () => ipcRenderer.invoke('getProducts'),
    addProduct: (data) => ipcRenderer.invoke('addProduct', data),
    updateProduct: (data) => ipcRenderer.invoke('updateProduct', data),
    deleteProduct: (id) => ipcRenderer.invoke('deleteProduct', id),
    addStock: (data) => ipcRenderer.invoke('addStock', data),

    getClients: () => ipcRenderer.invoke('getClients'),
    addClient: (data) => ipcRenderer.invoke('addClient', data),

    createSale: (data) => ipcRenderer.invoke('createSale', data),

    getAllSales: () => ipcRenderer.invoke('getAllSales'),
    getTopProducts: () => ipcRenderer.invoke('getTopProducts'),

    getTodaySalesTotal: () => ipcRenderer.invoke('getTodaySalesTotal'),
    getTotalProducts: () => ipcRenderer.invoke('getTotalProducts'),
    getTotalClients: () => ipcRenderer.invoke('getTotalClients'),
    getLowStockCount: () => ipcRenderer.invoke('getLowStockCount'),
    getTodayProfit: () => ipcRenderer.invoke('getTodayProfit')

});