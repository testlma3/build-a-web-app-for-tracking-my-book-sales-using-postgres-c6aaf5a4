import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM books ORDER BY id');
    res.json(result.rows);
  } catch (e: any) {
    console.log(JSON.stringify({ level: 'error', route: 'GET /books', error: e.message }));
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM books WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Book not found' });
    res.json(result.rows[0]);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, author, genre, isbn, list_price, published_year } = req.body;
    if (!title || !author) return res.status(400).json({ error: 'title and author are required' });
    const result = await pool.query(
      'INSERT INTO books (title, author, genre, isbn, list_price, published_year) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [title, author, genre || null, isbn || null, list_price || null, published_year || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (e: any) {
    console.log(JSON.stringify({ level: 'error', route: 'POST /books', error: e.message }));
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { title, author, genre, isbn, list_price, published_year } = req.body;
    if (!title || !author) return res.status(400).json({ error: 'title and author are required' });
    const result = await pool.query(
      'UPDATE books SET title=$1, author=$2, genre=$3, isbn=$4, list_price=$5, published_year=$6 WHERE id=$7 RETURNING *',
      [title, author, genre || null, isbn || null, list_price || null, published_year || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Book not found' });
    res.json(result.rows[0]);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('DELETE FROM books WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Book not found' });
    res.json({ deleted: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
