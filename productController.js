const { query } = require('../config/db');

async function list(req, res) {
  const { category, search } = req.query;
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];
  if (category) { sql += ' AND category = ?'; params.push(category); }
  if (search) { sql += ' AND name LIKE ?'; params.push(`%${search}%`); }
  sql += ' ORDER BY created_at DESC';
  res.json(await query(sql, params));
}

async function create(req, res) {
  const { name, category, price, stock, description } = req.body;
  if (!name || !category || price == null) return res.status(400).json({ error: 'name, category and price are required' });
  const result = await query(
    'INSERT INTO products (name, category, price, stock, description) VALUES (?, ?, ?, ?, ?)',
    [name, category, price, stock || 0, description || null]
  );
  res.status(201).json({ id: result.insertId });
}

async function update(req, res) {
  const { id } = req.params;
  const { name, category, price, stock, description } = req.body;
  await query(
    'UPDATE products SET name=?, category=?, price=?, stock=?, description=? WHERE id=?',
    [name, category, price, stock, description, id]
  );
  res.json({ ok: true });
}

async function remove(req, res) {
  await query('DELETE FROM products WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
}

module.exports = { list, create, update, remove };
