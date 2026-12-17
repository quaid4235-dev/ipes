import Setting from '../../models/Setting.js';
import { invalidateSettingsCache } from '../../utils/helpers.js';

export async function getAllSettings(req, res, next) {
  try {
    const rows = await Setting.find().lean();
    res.json({ settings: Object.fromEntries(rows.map((r) => [r.key, r.value])) });
  } catch (err) { next(err); }
}

/** PUT /api/admin/settings — body is a flat { key: value } object; upserts each key (mirrors admin/settings.php). */
export async function updateSettings(req, res, next) {
  try {
    const entries = Object.entries(req.body || {});
    await Promise.all(entries.map(([key, value]) => Setting.findOneAndUpdate({ key }, { value: String(value) }, { upsert: true })));
    invalidateSettingsCache();
    res.json({ ok: true });
  } catch (err) { next(err); }
}
