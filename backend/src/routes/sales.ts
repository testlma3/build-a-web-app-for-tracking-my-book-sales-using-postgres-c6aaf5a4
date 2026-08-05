import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM sales ORDER BY sale_date DESC, id DESC');
    res.json(result.rows);
  } catch (e: any) {
    console.log(JSON.stringify({ level: 'error', route: 'GET /sales', error: e.message }));
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM sales WHERE id=$1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Sale not found' });
    res.json(result.rows[0]);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { book_id, quantity, sale_price, channel, sale_date, notes } = req.body;
    if (!book_id) return res.status(400).json({ error: 'book_id is required' });
    if (!quantity || quantity < 1) return res.status(400).json({ error: 'quantity must be >= 1' });
    if (sale_price == null || sale_price < 0) return res.status(400).json({ error: 'sale_price is required' });
    const result = await pool.query(
      'INSERT INTO sales (book_id, quantity, sale_price, channel, sale_date, notes) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [book_id, quantity, sale_price, channel || 'Other', sale_date || new Date().toISOString().slice(0,10), notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (e: any) {
    console.log(JSON.stringify({ level: 'error', route: 'POST /sales', error: e.message }));
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { book_id, quantity, sale_price, channel, sale_date, notes } = req.body;
    if (!book_id) return res.status(400).json({ error: 'book_id is required' });
    if (!quantity || quantity < 1) return res.status(400).json({ error: 'quantity must be >= 1' });
    if (sale_price == null || sale_price < 0) return res.status(400).json({ error: 'sale_price is required' });
    const result = await pool.query(
      'UPDATE sales SET book_id=$1, quantity=$2, sale_price=$3, channel=$4, sale_date=$5, notes=$6 WHERE id=$7 RETURNING *',
      [book_id, quantity, sale_price, channel || 'Other', sale_date || new Date().toISOString().slice(0,10), notes || null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Sale not found' });
    res.json(result.rows[0]);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('DELETE FROM sales WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Sale not found' });
    res.json({ deleted: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
