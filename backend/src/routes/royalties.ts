import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM royalties ORDER BY book_id, channel');
    res.json(result.rows);
  } catch (e: any) {
    console.log(JSON.stringify({ level: 'error', route: 'GET /royalties', error: e.message }));
    res.status(500).json({ error: e.message });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM royalties WHERE id=$1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Royalty rate not found' });
    res.json(result.rows[0]);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { book_id, channel, rate_percent } = req.body;
    if (!book_id) return res.status(400).json({ error: 'book_id is required' });
    if (rate_percent == null || rate_percent < 0 || rate_percent > 100) return res.status(400).json({ error: 'rate_percent must be 0-100' });
    const result = await pool.query(
      'INSERT INTO royalties (book_id, channel, rate_percent) VALUES ($1,$2,$3) ON CONFLICT (book_id, channel) DO UPDATE SET rate_percent = EXCLUDED.rate_percent RETURNING *',
      [book_id, channel || 'Other', rate_percent]
    );
    res.status(201).json(result.rows[0]);
  } catch (e: any) {
    console.log(JSON.stringify({ level: 'error', route: 'POST /royalties', error: e.message }));
    res.status(500).json({ error: e.message });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { book_id, channel, rate_percent } = req.body;
    if (!book_id) return res.status(400).json({ error: 'book_id is required' });
    if (rate_percent == null || rate_percent < 0 || rate_percent > 100) return res.status(400).json({ error: 'rate_percent must be 0-100' });
    const result = await pool.query(
      'UPDATE royalties SET book_id=$1, channel=$2, rate_percent=$3 WHERE id=$4 RETURNING *',
      [book_id, channel || 'Other', rate_percent, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Royalty rate not found' });
    res.json(result.rows[0]);
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('DELETE FROM royalties WHERE id=$1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Royalty rate not found' });
    res.json({ deleted: true });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
