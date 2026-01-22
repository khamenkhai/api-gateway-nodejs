// product-service/src/index.ts
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

const products = [
  { id: 1, name: 'Laptop', price: 999.99, category: 'Electronics', stock: 50 },
  { id: 2, name: 'Book', price: 19.99, category: 'Books', stock: 200 },
  { id: 3, name: 'Headphones', price: 199.99, category: 'Electronics', stock: 75 }
];

app.get('/products', (req, res) => {
  const { category, minPrice, maxPrice } = req.query;
  let filteredProducts = [...products];
  
  if (category) {
    filteredProducts = filteredProducts.filter(p => p.category === category);
  }
  if (minPrice) {
    filteredProducts = filteredProducts.filter(p => p.price >= parseFloat(minPrice as string));
  }
  if (maxPrice) {
    filteredProducts = filteredProducts.filter(p => p.price <= parseFloat(maxPrice as string));
  }
  
  res.json({ products: filteredProducts });
});

app.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (product) {
    res.json(product);
  } else {
    res.status(404).json({ error: 'Product not found' });
  }
});

app.get('/trending', (req, res) => {
  res.json(products.slice(0, 3)); // Return top 3 as trending
});

app.get('/check', (req, res) => {
  res.json({ status: 'Product API is up and running!' });
});

app.listen(PORT, () => {
  console.log(`📦 Product service running on port ${PORT}`);
});