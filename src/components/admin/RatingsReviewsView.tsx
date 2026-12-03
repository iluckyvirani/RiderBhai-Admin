import React, { useCallback, useEffect, useState } from 'react';
import { Star, Search, Tag, Pencil, Trash2, Loader2, Car, MapPin } from 'lucide-react';
import { EmptyState } from '../common/EmptyState';
import { api, getToken } from '../../lib/api';
import { mapAdminRating, type AdminRatingRow } from '../../lib/ratings';
import { formatUserId } from '../../lib/displayId';
import { AdminPageSkeleton, ButtonSpinner } from '../common/AdminLoading';

function when(value?: string) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export const RatingsReviewsView: React.FC = () => {
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState<AdminRatingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editStars, setEditStars] = useState(5);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    if (!getToken()) {
      setError('Login as admin: 9999999999 / OTP 4829.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await api<any[]>('/admin/ratings');
      setRows((data || []).map(mapAdminRating));
    } catch (err: any) {
      setError(err?.message || 'Could not load ratings.');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startEdit = (row: AdminRatingRow) => {
    setEditId(row.id);
    setEditStars(row.stars);
  };

  const saveEdit = async (id: string) => {
    setSaving(true);
    setError('');
    try {
      const row = await api<any>(`/admin/ratings/${id}`, { method: 'PATCH', json: { stars: editStars } });
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, stars: Number(row.stars) } : r)));
      setEditId(null);
    } catch (err: any) {
      setError(err?.message || 'Could not update this review.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    setError('');
    try {
      await api(`/admin/ratings/${deleteId}`, { method: 'DELETE' });
      setRows((prev) => prev.filter((r) => r.id !== deleteId));
      setDeleteId(null);
    } catch (err: any) {
      setError(err?.message || 'Could not delete this review.');
    } finally {
      setDeleting(false);
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = rows.filter((row) => {
    if (!q) return true;
    return (
      row.raterName.toLowerCase().includes(q) ||
      row.raterPhone.includes(search.trim()) ||
      row.ratedName.toLowerCase().includes(q) ||
      row.ratedPhone.includes(search.trim()) ||
      row.dealTitle.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#1C1C1C] flex items-center gap-2">
            <Star className="w-6 h-6 text-[#F15A24]" />
            Ratings &amp; Reviews
          </h2>
          <p className="text-xs text-[#6B6B6B] mt-1">
            Every 1-5 star review left by a buyer or seller on a closed deal. Edit or delete any review here.
          </p>
        </div>
        <span className="text-xs font-extrabold bg-[#FFF0EB] text-[#F15A24] px-3 py-1.5 rounded-2xl border border-[#FFD8CB] w-fit">
          {rows.length} reviews
        </span>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-3 text-[#6B6B6B]" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search rater, rated user, phone, or deal title…"
          className="w-full pl-10 pr-3 py-2.5 rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8] text-xs font-bold"
        />
      </div>

      {error && <p className="text-xs font-bold text-red-600 bg-red-50 p-3 rounded-2xl">{error}</p>}
      {loading && <AdminPageSkeleton variant="cards" rows={6} />}
      {!loading && filtered.length === 0 && (
        <EmptyState
          icon={Star}
          title="No reviews found"
          description={search ? 'No review matches this search.' : 'No one has rated a closed deal yet.'}
        />
      )}

      {!loading && filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((row) => (
            <div key={row.id} className="rounded-3xl border border-[#EBE5D8] bg-[#FAF6EE] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#8A8478] flex items-center gap-1">
                    {row.listingType === 'tour' ? <MapPin className="w-3 h-3 text-[#F15A24]" /> : <Car className="w-3 h-3 text-[#F15A24]" />}
                    {row.listingType === 'tour' ? 'Tour deal' : 'Car deal'}
                  </p>
                  <p className="text-xs font-extrabold text-[#1C1C1C] truncate">{row.dealTitle || 'Deal'}</p>
                </div>
                <span className="text-[10px] font-bold text-[#6B6B6B] whitespace-nowrap">{when(row.createdAt)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-2xl bg-white border border-[#EBE5D8] p-2.5">
                  <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Rated by</p>
                  <p className="font-extrabold text-[#1C1C1C] truncate">{row.raterName || 'User'}</p>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mt-1 rounded-full text-[9px] font-mono font-extrabold bg-[#FAF6EE] border border-[#EBE5D8]">
                    <Tag className="w-2.5 h-2.5 text-[#F15A24]" />
                    {row.raterDisplayId || formatUserId(row.raterId)}
                  </span>
                </div>
                <div className="rounded-2xl bg-white border border-[#EBE5D8] p-2.5">
                  <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Rated user</p>
                  <p className="font-extrabold text-[#1C1C1C] truncate">{row.ratedName || 'User'}</p>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mt-1 rounded-full text-[9px] font-mono font-extrabold bg-[#FAF6EE] border border-[#EBE5D8]">
                    <Tag className="w-2.5 h-2.5 text-[#F15A24]" />
                    {row.ratedDisplayId || formatUserId(row.ratedUserId)}
                  </span>
                </div>
              </div>

              {editId === row.id ? (
                <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-white border border-[#EBE5D8]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setEditStars(n)}
                      className="active-press"
                      title={`${n} star${n === 1 ? '' : 's'}`}
                    >
                      <Star className={`w-5 h-5 ${n <= editStars ? 'fill-amber-400 text-amber-400' : 'text-[#D8D2C4]'}`} />
                    </button>
                  ))}
                  <div className="flex-1" />
                  <button
                    type="button"
                    onClick={() => setEditId(null)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#FAF6EE] text-[11px] font-extrabold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => saveEdit(row.id)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#F15A24] text-white text-[11px] font-extrabold disabled:opacity-60 flex items-center gap-1"
                  >
                    {saving ? <ButtonSpinner /> : 'Save'}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`w-4 h-4 ${n <= row.stars ? 'fill-amber-400 text-amber-400' : 'text-[#D8D2C4]'}`} />
                    ))}
                    <span className="text-[11px] font-extrabold text-[#6B6B6B] ml-1">({row.stars}/5)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(row)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#EBE5D8] bg-white px-2 py-1 text-[11px] font-extrabold hover:border-[#F15A24] hover:text-[#F15A24]"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(row.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-extrabold text-red-600 hover:bg-red-600 hover:text-white"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md space-y-3 rounded-3xl bg-white p-5">
            <h3 className="text-sm font-extrabold">Delete this review?</h3>
            <p className="text-xs font-medium text-[#6B6B6B]">
              This permanently removes the rating. The user's average rating will recalculate without it.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-600 py-2.5 text-xs font-extrabold text-white disabled:opacity-60"
              >
                {deleting ? <><ButtonSpinner /> Deleting</> : 'Delete review'}
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="flex-1 rounded-2xl bg-[#FAF6EE] py-2.5 text-xs font-extrabold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
