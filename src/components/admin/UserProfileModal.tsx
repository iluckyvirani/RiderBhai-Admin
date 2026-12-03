import React, { useEffect, useState } from 'react';
import {
  Car,
  ChevronRight,
  CreditCard,
  IdCard,
  MapPin,
  Phone,
  ShieldCheck,
  X,
  IndianRupee,
  Landmark,
  Gift,
  CheckCircle2,
  Clock,
  Trash2,
  Star,
  Pencil,
} from 'lucide-react';
import { api } from '../../lib/api';
import {
  kycClass,
  kycLabel,
  mapAdminDriver,
  mapAdminVehicle,
  vehicleStatusLabel,
  type AdminDriverRow,
  type AdminVehicleRow,
} from '../../lib/directory';
import { mapDeal, type Deal } from '../../lib/deals';
import { mapCarListing, mapTourListing } from '../../lib/listings';
import { mapAdminRating, type AdminRatingRow } from '../../lib/ratings';
import { AdminPageSkeleton, ButtonSpinner } from '../common/AdminLoading';
import { EmptyState } from '../common/EmptyState';
import { DocumentPreview } from '../common/DocumentPreview';
import { DriverDetailsView } from './DriverDetailsView';
import { VehicleDetailsView } from './VehicleDetailsView';
import { DealRatings } from './DealRatings';
import type { AgencyTripPost, CarListing } from '../../types';

type ProfileUser = {
  id: string;
  phone: string;
  name: string;
  email: string;
  city?: string;
  agency_name?: string;
  gst_number?: string;
  aadhaar_doc?: string;
  aadhaar_doc_back?: string;
  selfie_doc?: string;
  profile_status: string;
  is_blocked?: boolean;
  blocked_reason?: string;
  created_at?: string;
  rating?: number;
  rating_count?: number;
};

type Bank = {
  account_holder_name: string;
  account_number: string;
  ifsc: string;
  bank_name: string;
  branch_name?: string | null;
  account_type?: string;
  upi_id?: string | null;
  completed?: boolean;
};

type Payment = {
  id: string;
  plan_id: string;
  plan_name: string;
  price: number;
  duration_days: number;
  post_limit: number;
  badge_text?: string;
  purchased_at: string;
  expires_at: string;
  posts_remaining: number;
};

type ReferralEarning = {
  id: string;
  reason: 'kyc_verified' | 'plan_trial' | 'plan_standard';
  amount: number;
  status: 'pending' | 'paid';
  created_at: string;
};

type ReferredUser = {
  id: string;
  name: string;
  phone: string;
  display_id?: string;
  profile_status: string;
  created_at: string;
  earnings: ReferralEarning[];
};

type ProfilePayload = {
  user: ProfileUser;
  driver: any | null;
  drivers?: any[];
  vehicles: any[];
  carListings: any[];
  tourListings: any[];
  deals: any[];
  payments: Payment[];
  activePlan: Payment | null;
  bank: Bank | null;
  referredBy: { id: string; name: string; phone: string; display_id?: string } | null;
  referrals: ReferredUser[];
  ratingsReceived?: any[];
};

type Tab = 'overview' | 'drivers' | 'cars' | 'posts' | 'tours' | 'bank' | 'deals' | 'payments' | 'refer' | 'rating';

const REFER_REASON_LABEL: Record<ReferralEarning['reason'], string> = {
  kyc_verified: 'KYC verified',
  plan_trial: 'Weekly / trial plan',
  plan_standard: 'Monthly+ plan',
};

function driverKey(driver: AdminDriverRow) {
  return driver.id || `${driver.userId}-${driver.phone}`;
}

function money(n: number) {
  return `₹${Number(n || 0).toLocaleString('en-IN')}`;
}

function when(value?: string) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

function stamp(date?: string, time?: string) {
  if (!date && !time) return '—';
  const pretty = date ? date.split('-').reverse().join('/') : '';
  return [pretty, time].filter(Boolean).join(' · ');
}

function Empty({ text }: { text: string }) {
  return <EmptyState compact title="No record found" description={text} />;
}

export function UserProfileModal({
  userId,
  onClose,
}: {
  userId: string;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>('overview');
  const [data, setData] = useState<ProfilePayload | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [drivers, setDrivers] = useState<AdminDriverRow[]>([]);
  const [vehicles, setVehicles] = useState<AdminVehicleRow[]>([]);
  const [selectedDriverId, setSelectedDriverId] = useState<string | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [selectedCarPostId, setSelectedCarPostId] = useState<string | null>(null);
  const [ratings, setRatings] = useState<AdminRatingRow[]>([]);
  const [editRatingId, setEditRatingId] = useState<string | null>(null);
  const [editStars, setEditStars] = useState(5);
  const [ratingSaving, setRatingSaving] = useState(false);
  const [deleteRatingId, setDeleteRatingId] = useState<string | null>(null);
  const [ratingDeleting, setRatingDeleting] = useState(false);
  const [ratingError, setRatingError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    setSelectedDriverId(null);
    setSelectedVehicleId(null);
    setSelectedCarPostId(null);
    api<ProfilePayload>(`/admin/users/${userId}`)
      .then((payload) => {
        setData(payload);
        setRatings((payload.ratingsReceived || []).map(mapAdminRating));
      })
      .catch((err: any) => setError(err?.message || 'Could not load profile.'))
      .finally(() => setLoading(false));
  }, [userId]);

  const startEditRating = (row: AdminRatingRow) => {
    setEditRatingId(row.id);
    setEditStars(row.stars);
    setRatingError('');
  };

  const saveRatingEdit = async (id: string) => {
    setRatingSaving(true);
    setRatingError('');
    try {
      const row = await api<any>(`/admin/ratings/${id}`, { method: 'PATCH', json: { stars: editStars } });
      setRatings((prev) => prev.map((r) => (r.id === id ? { ...r, stars: Number(row.stars) } : r)));
      setEditRatingId(null);
    } catch (err: any) {
      setRatingError(err?.message || 'Could not update this review.');
    } finally {
      setRatingSaving(false);
    }
  };

  const confirmDeleteRating = async () => {
    if (!deleteRatingId) return;
    setRatingDeleting(true);
    setRatingError('');
    try {
      await api(`/admin/ratings/${deleteRatingId}`, { method: 'DELETE' });
      setRatings((prev) => prev.filter((r) => r.id !== deleteRatingId));
      setDeleteRatingId(null);
    } catch (err: any) {
      setRatingError(err?.message || 'Could not delete this review.');
    } finally {
      setRatingDeleting(false);
    }
  };

  const user = data?.user;

  useEffect(() => {
    if (!data?.user) {
      setDrivers([]);
      setVehicles([]);
      return;
    }
    const owner = data.user;
    const raw = data.drivers?.length ? data.drivers : data.driver ? [data.driver] : [];
    setDrivers(
      raw.map((row) =>
        mapAdminDriver({
          ...row,
          owner_name: owner.name,
          owner_phone: owner.phone,
          owner_email: owner.email,
          city: row.city || owner.city,
          profile_status: owner.profile_status,
        })
      )
    );
    setVehicles(
      (data.vehicles || []).map((row) =>
        mapAdminVehicle({
          ...row,
          owner_name: owner.name,
          owner_phone: owner.phone,
          owner_email: owner.email,
          owner_city: owner.city,
          profile_status: owner.profile_status,
        })
      )
    );
  }, [data]);

  const cars: CarListing[] = (data?.carListings || []).map(mapCarListing);
  const tours: AgencyTripPost[] = (data?.tourListings || []).map(mapTourListing);
  const deals: Deal[] = (data?.deals || []).map(mapDeal);
  const payments = data?.payments || [];
  const active = data?.activePlan;
  const bank = data?.bank;
  const selectedDriver = drivers.find((d) => driverKey(d) === selectedDriverId);
  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const selectedCarPost = cars.find((c) => c.id === selectedCarPostId);

  const openTab = (next: Tab) => {
    setTab(next);
    setSelectedDriverId(null);
    setSelectedVehicleId(null);
    setSelectedCarPostId(null);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4">
      <div className="flex h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:h-[86vh] sm:rounded-3xl">
        <header className="flex items-start justify-between gap-3 border-b border-[#EBE5D8] px-5 py-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#F15A24]">User profile</p>
            <h3 className="text-lg font-black text-[#1C1C1C]">{user?.name || 'Unnamed'}</h3>
            <p className="text-xs font-bold text-[#6B6B6B]">
              {user ? `+91 ${user.phone}` : 'Loading…'}
              {user?.email ? ` · ${user.email}` : ''}
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-xl bg-[#FAF6EE] p-2 text-[#1C1C1C]">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex gap-1.5 overflow-x-auto border-b border-[#EBE5D8] px-4 py-2 no-scrollbar">
          {(
            [
              ['overview', 'Overview'],
              ['drivers', 'Drivers'],
              ['cars', 'Cars'],
              ['posts', 'Car posts'],
              ['tours', 'Tours'],
              ['bank', 'Bank'],
              ['deals', 'Deals'],
              ['payments', 'Plans'],
              ['refer', 'Refer'],
              ['rating', 'Rating'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => openTab(id)}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-extrabold ${
                tab === id ? 'bg-[#1C1C1C] text-white' : 'bg-[#FAF6EE] text-[#6B6B6B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {error && <p className="mb-3 rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-600">{error}</p>}
          {loading && <AdminPageSkeleton variant="list" rows={4} />}

          {!loading && user && tab === 'overview' && (
            <div className="space-y-4">
              {user.is_blocked && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800 flex items-start gap-2.5">
                  <span className="font-extrabold uppercase bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full mt-0.5">Blocked</span>
                  <div>
                    <p className="font-bold">This user account is currently blocked.</p>
                    {user.blocked_reason && <p className="text-[11px] text-red-700 mt-0.5">Reason: {user.blocked_reason}</p>}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-3xl border border-[#EBE5D8] bg-[#FAF6EE] p-4 space-y-2">
                  <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Account</p>
                  <p className="text-sm font-extrabold">{user.name || 'Unnamed'}</p>
                  <p className="text-xs font-bold text-[#6B6B6B] inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> +91 {user.phone}
                  </p>
                  {user.city && (
                    <p className="text-xs font-bold inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#F15A24]" /> {user.city}
                    </p>
                  )}
                  {user.agency_name && <p className="text-xs font-bold">{user.agency_name}</p>}
                  {user.gst_number && <p className="text-[11px] text-[#6B6B6B]">GST {user.gst_number}</p>}
                  <p className="text-[11px] text-[#8A8478]">Joined {when(user.created_at)}</p>
                </div>
                <div className="rounded-3xl border border-[#EBE5D8] bg-[#FAF6EE] p-4 space-y-2">
                  <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">KYC</p>
                  <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${kycClass(user.profile_status)}`}>
                    <ShieldCheck className="h-3 w-3" />
                    {kycLabel(user.profile_status)}
                  </span>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <DocumentPreview label="Aadhaar (front)" src={user.aadhaar_doc} />
                    <DocumentPreview label="Aadhaar (back)" src={user.aadhaar_doc_back} />
                    <DocumentPreview label="Selfie" src={user.selfie_doc} />
                  </div>
                </div>
              </div>
              <div className="rounded-3xl border border-[#EBE5D8] p-4 space-y-2">
                <p className="text-[10px] font-extrabold uppercase text-[#8A8478] inline-flex items-center gap-1">
                  <Landmark className="h-3.5 w-3.5" /> Bank details
                </p>
                {bank ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs font-bold">
                    <p><span className="text-[#8A8478]">Holder</span><br />{bank.account_holder_name}</p>
                    <p><span className="text-[#8A8478]">Bank</span><br />{bank.bank_name}{bank.branch_name ? ` · ${bank.branch_name}` : ''}</p>
                    <p className="font-mono"><span className="text-[#8A8478] font-bold">Account</span><br />{bank.account_number}</p>
                    <p className="font-mono"><span className="text-[#8A8478] font-bold">IFSC</span><br />{bank.ifsc}</p>
                    {bank.account_type && (
                      <p className="capitalize"><span className="text-[#8A8478]">Type</span><br />{bank.account_type}</p>
                    )}
                    {bank.upi_id && (
                      <p><span className="text-[#8A8478]">UPI</span><br />{bank.upi_id}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs font-bold text-[#8A8478]">No bank details saved yet.</p>
                )}
              </div>
              <div className="rounded-3xl border border-[#EBE5D8] p-4">
                <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Active plan</p>
                {active ? (
                  <div className="mt-2">
                    <p className="text-sm font-extrabold">{active.plan_name}</p>
                    <p className="text-xs font-bold text-[#00A86B]">
                      {money(active.price)} · {active.duration_days} days · {active.posts_remaining} posts left
                    </p>
                    <p className="text-[11px] text-[#6B6B6B]">Expires {when(active.expires_at)}</p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs font-bold text-[#8A8478]">No active plan</p>
                )}
              </div>
            </div>
          )}

          {!loading && user && tab === 'drivers' && (
            <div className="space-y-3">
              {selectedDriver ? (
                <DriverDetailsView
                  driver={selectedDriver}
                  backLabel="Drivers"
                  onBack={() => setSelectedDriverId(null)}
                  onUpdated={(next) => {
                    setDrivers((prev) =>
                      prev.map((d) => (driverKey(d) === driverKey(next) ? next : d))
                    );
                  }}
                />
              ) : drivers.length === 0 ? (
                <Empty text="No driver profiles yet." />
              ) : (
                drivers.map((driver, i) => (
                  <button
                    key={driverKey(driver)}
                    type="button"
                    onClick={() => setSelectedDriverId(driverKey(driver))}
                    className="w-full rounded-3xl border border-[#EBE5D8] bg-[#FAF6EE] p-4 space-y-2 text-left"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[10px] font-extrabold uppercase text-[#8A8478] inline-flex items-center gap-1">
                        <IdCard className="h-3.5 w-3.5" /> Driver {i + 1}
                      </p>
                      <div className="flex items-center gap-1.5">
                        {driver.deletedAt && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-red-100 text-red-700 border border-red-300 whitespace-nowrap">
                            <Trash2 className="w-2.5 h-2.5" /> Deleted by user
                          </span>
                        )}
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${kycClass(driver.verificationStatus)}`}>
                          {vehicleStatusLabel(driver.verificationStatus)}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm font-extrabold">{driver.name}</p>
                    <p className="text-xs font-bold text-[#6B6B6B]">
                      +91 {driver.phone} · {driver.email}
                    </p>
                    <p className="text-xs font-extrabold">{driver.experienceYears} years experience</p>
                    <span className="text-[11px] font-extrabold text-[#F15A24] inline-flex items-center gap-0.5">
                      View details <ChevronRight className="w-4 h-4" />
                    </span>
                  </button>
                ))
              )}
            </div>
          )}

          {!loading && user && tab === 'cars' && (
            <div className="space-y-3">
              {selectedVehicle ? (
                <VehicleDetailsView
                  vehicle={selectedVehicle}
                  backLabel="Cars"
                  onBack={() => setSelectedVehicleId(null)}
                  onUpdated={(next) => {
                    setVehicles((prev) => prev.map((v) => (v.id === next.id ? next : v)));
                  }}
                />
              ) : vehicles.length === 0 ? (
                <Empty text="No vehicles on this profile." />
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {vehicles.map((veh) => (
                    <button
                      key={veh.id}
                      type="button"
                      onClick={() => setSelectedVehicleId(veh.id)}
                      className="rounded-3xl border border-[#EBE5D8] p-4 space-y-2 text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-block rounded-xl bg-[#1C1C1C] px-2 py-1 font-mono text-[10px] font-extrabold text-white">
                          {veh.plate}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {veh.deletedAt && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-red-100 text-red-700 border border-red-300 whitespace-nowrap">
                              <Trash2 className="w-2.5 h-2.5" /> Deleted by user
                            </span>
                          )}
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${kycClass(veh.verificationStatus)}`}>
                            {vehicleStatusLabel(veh.verificationStatus)}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm font-extrabold">
                        {veh.make} {veh.model}
                      </p>
                      <p className="text-[11px] text-[#6B6B6B]">
                        {veh.seats} seats{veh.color ? ` · ${veh.color}` : ''}
                        {veh.fuelType ? ` · ${veh.fuelType}` : ''}
                      </p>
                      <span className="text-[11px] font-extrabold text-[#F15A24] inline-flex items-center gap-0.5">
                        View details <ChevronRight className="w-4 h-4" />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {!loading && user && tab === 'bank' && (
            <div className="space-y-3">
              {bank ? (
                <div className="rounded-3xl border border-[#EBE5D8] bg-[#FAF6EE] p-4 space-y-3">
                  <p className="text-[10px] font-extrabold uppercase text-[#8A8478] inline-flex items-center gap-1">
                    <Landmark className="h-3.5 w-3.5" /> Payout account
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs font-bold">
                    <p><span className="text-[#8A8478]">Account holder</span><br />{bank.account_holder_name}</p>
                    <p><span className="text-[#8A8478]">Bank name</span><br />{bank.bank_name}</p>
                    <p className="font-mono"><span className="text-[#8A8478] font-bold">Account number</span><br />{bank.account_number}</p>
                    <p className="font-mono"><span className="text-[#8A8478] font-bold">IFSC</span><br />{bank.ifsc}</p>
                    <p><span className="text-[#8A8478]">Branch</span><br />{bank.branch_name || '—'}</p>
                    <p className="capitalize"><span className="text-[#8A8478]">Account type</span><br />{bank.account_type || '—'}</p>
                    <p className="sm:col-span-2"><span className="text-[#8A8478]">UPI</span><br />{bank.upi_id || '—'}</p>
                  </div>
                </div>
              ) : (
                <Empty text="This user has not added bank details yet." />
              )}
            </div>
          )}

          {!loading && user && tab === 'posts' && (
            <div className="space-y-3">
              {selectedCarPost ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setSelectedCarPostId(null)}
                    className="text-xs font-extrabold text-[#F15A24]"
                  >
                    ← Car posts
                  </button>
                  <div className="rounded-3xl border border-[#EBE5D8] bg-white p-5 space-y-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#F15A24] inline-flex items-center gap-1">
                      <Car className="h-3.5 w-3.5" /> Car post details
                    </p>
                    <h2 className="text-lg font-black text-[#1C1C1C]">{selectedCarPost.carName}</h2>
                    <p className="font-mono text-xs font-extrabold text-[#6B6B6B]">{selectedCarPost.plate || '—'}</p>
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                      selectedCarPost.status === 'available'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-[#FAF6EE] text-[#6B6B6B] border-[#EBE5D8]'
                    }`}>
                      {selectedCarPost.status === 'available' ? 'Showing' : 'Hidden'}
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8] p-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Price</p>
                        <p className="text-xs font-extrabold mt-0.5">
                          {selectedCarPost.fullCarPrice > 0 ? money(selectedCarPost.fullCarPrice) : 'Send quotation'}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8] p-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Seats</p>
                        <p className="text-xs font-extrabold mt-0.5">{selectedCarPost.seats}</p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8] p-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Route</p>
                        <p className="text-xs font-extrabold mt-0.5">
                          {selectedCarPost.availability === 'route'
                            ? `${selectedCarPost.currentCity} → ${selectedCarPost.toCity || '—'}`
                            : `Currently in ${selectedCarPost.currentCity} · All India`}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8] p-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Fuel</p>
                        <p className="text-xs font-extrabold mt-0.5">{selectedCarPost.fuelType || '—'}</p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8] p-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Available from</p>
                        <p className="text-xs font-extrabold mt-0.5">
                          {stamp(selectedCarPost.bookingDate, selectedCarPost.bookingTime)}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-[#FAF6EE] border border-[#EBE5D8] p-2.5">
                        <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Available to</p>
                        <p className="text-xs font-extrabold mt-0.5">
                          {stamp(selectedCarPost.availableTillDate, selectedCarPost.availableTillTime)}
                        </p>
                      </div>
                    </div>
                    {selectedCarPost.notes && (
                      <p className="text-[11px] text-[#6B6B6B]">{selectedCarPost.notes}</p>
                    )}
                    <p className="text-[11px] text-[#8A8478]">
                      Posted {stamp(selectedCarPost.postedDate, selectedCarPost.postedTime) !== '—'
                        ? stamp(selectedCarPost.postedDate, selectedCarPost.postedTime)
                        : when(selectedCarPost.createdAt)}
                    </p>
                  </div>
                </div>
              ) : cars.length === 0 ? (
                <Empty text="No car listings posted." />
              ) : (
                cars.map((car) => (
                  <button
                    key={car.id}
                    type="button"
                    onClick={() => setSelectedCarPostId(car.id)}
                    className="w-full rounded-2xl border border-[#EBE5D8] bg-[#FAF6EE] p-3 text-left space-y-1"
                  >
                    <p className="text-sm font-extrabold inline-flex items-center gap-1">
                      <Car className="h-3.5 w-3.5 text-[#F15A24]" /> {car.carName}
                    </p>
                    <p className="text-[11px] text-[#6B6B6B]">
                      {car.plate || '—'} · {car.availability === 'route' ? `${car.currentCity} → ${car.toCity || '—'}` : `Currently in ${car.currentCity} · All India`}
                      {' · '}{car.status}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-[#F15A24]">
                        {car.fullCarPrice > 0 ? money(car.fullCarPrice) : 'Quotation'}
                      </p>
                      <span className="text-[11px] font-extrabold text-[#F15A24] inline-flex items-center gap-0.5">
                        View details <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}

          {!loading && user && tab === 'tours' && (
            <div className="space-y-2">
              {tours.length === 0 && <Empty text="No tour listings posted." />}
              {tours.map((tour) => (
                <div key={tour.id} className="rounded-2xl border border-[#EBE5D8] bg-[#FAF6EE] p-3">
                  <p className="text-sm font-extrabold">
                    {tour.fromCity} → {tour.toCity}
                  </p>
                  <p className="text-[11px] text-[#6B6B6B]">
                    {tour.agencyName} · {tour.passengers} pax · {tour.status}
                  </p>
                  <p className="text-xs font-extrabold text-[#F15A24]">{money(tour.totalCustomerPrice)}</p>
                </div>
              ))}
            </div>
          )}

          {!loading && user && tab === 'deals' && (
            <div className="space-y-2">
              {deals.length === 0 && <Empty text="No Ride Bhai deals for this user." />}
              {deals.map((deal) => (
                <div key={deal.id} className="rounded-2xl border border-[#EBE5D8] p-3 space-y-1">
                  <p className="text-[10px] font-extrabold uppercase text-[#F15A24]">
                    {deal.listingType} · {deal.status}
                  </p>
                  <p className="text-sm font-extrabold">{deal.title}</p>
                  <p className="text-[11px] text-[#6B6B6B]">
                    Buyer {deal.buyerName} → Seller {deal.sellerName}
                  </p>
                  <p className="text-xs font-extrabold">{money(deal.price)}</p>
                  <DealRatings deal={deal} />
                </div>
              ))}
            </div>
          )}

          {!loading && user && tab === 'payments' && (
            <div className="space-y-3">
              {active && (
                <div className="rounded-3xl border border-[#BDE8C7] bg-[#EBF7EE] p-4">
                  <p className="text-[10px] font-extrabold uppercase text-[#00A86B]">Active now</p>
                  <p className="text-sm font-extrabold">{active.plan_name}</p>
                  <p className="text-xs font-bold">
                    {money(active.price)} · expires {when(active.expires_at)} · {active.posts_remaining} posts left
                  </p>
                </div>
              )}
              {payments.length === 0 && <Empty text="No plan purchases yet." />}
              {payments.map((pay) => {
                const live = new Date(pay.expires_at).getTime() > Date.now();
                return (
                  <div key={pay.id} className="rounded-2xl border border-[#EBE5D8] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold inline-flex items-center gap-1">
                          <CreditCard className="h-3.5 w-3.5 text-[#F15A24]" />
                          {pay.plan_name}
                        </p>
                        <p className="text-[11px] text-[#6B6B6B]">
                          Bought {when(pay.purchased_at)} · {pay.duration_days} days
                        </p>
                      </div>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${live ? 'bg-[#EBF7EE] text-[#00A86B]' : 'bg-[#FAF6EE] text-[#8A8478]'}`}>
                        {live ? 'Active' : 'Expired'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-extrabold inline-flex items-center gap-0.5">
                      <IndianRupee className="h-3.5 w-3.5" />
                      {Number(pay.price || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && user && tab === 'refer' && (
            <div className="space-y-4">
              <div className="rounded-3xl border border-[#EBE5D8] bg-[#FAF6EE] p-4 space-y-2">
                <p className="text-[10px] font-extrabold uppercase text-[#8A8478] inline-flex items-center gap-1">
                  <Gift className="h-3.5 w-3.5 text-[#F15A24]" /> Referred by
                </p>
                {data?.referredBy ? (
                  <div>
                    <p className="text-sm font-extrabold">{data.referredBy.name || 'Ride Bhai user'}</p>
                    <p className="text-xs font-bold text-[#6B6B6B]">
                      +91 {data.referredBy.phone} · {data.referredBy.display_id}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm font-extrabold text-[#8A8478]">N/A — no referral code used</p>
                )}
              </div>

              <div>
                <p className="text-[10px] font-extrabold uppercase text-[#8A8478] mb-2">
                  Referred by this user ({data?.referrals.length || 0})
                </p>
                {!data?.referrals.length ? (
                  <Empty text="This user has not referred anyone yet." />
                ) : (
                  <div className="space-y-2.5">
                    {data.referrals.map((ref) => (
                      <div key={ref.id} className="rounded-2xl border border-[#EBE5D8] bg-white p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-extrabold">{ref.name || 'Ride Bhai user'}</p>
                          <span className="text-[10px] font-bold text-[#9E9E9E]">
                            +91 {ref.phone} · {ref.display_id}
                          </span>
                        </div>
                        <p className="text-[10px] font-extrabold uppercase text-[#6B6B6B] mt-1">
                          {ref.profile_status.replace('_', ' ')}
                        </p>
                        {ref.earnings.length === 0 ? (
                          <p className="text-[11px] text-[#9E9E9E] font-semibold mt-1.5">No earning yet.</p>
                        ) : (
                          <div className="mt-2 space-y-1.5">
                            {ref.earnings.map((e) => (
                              <div key={e.id} className="flex items-center justify-between gap-2">
                                <span className="text-[11px] text-[#6B6B6B] font-bold">
                                  {REFER_REASON_LABEL[e.reason]}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${
                                    e.status === 'paid' ? 'text-[#1B6B3A]' : 'text-[#F15A24]'
                                  }`}
                                >
                                  {e.status === 'paid' ? (
                                    <CheckCircle2 className="w-3 h-3" />
                                  ) : (
                                    <Clock className="w-3 h-3" />
                                  )}
                                  ₹{e.amount} {e.status === 'paid' ? 'Paid' : 'Pending'}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {!loading && user && tab === 'rating' && (
            <div className="space-y-3">
              <div className="rounded-3xl border border-[#EBE5D8] bg-[#FAF6EE] p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">Current rating</p>
                  <p className="text-sm font-extrabold text-[#1C1C1C] mt-0.5 flex items-center gap-1">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {user.rating_count ? `${Number(user.rating || 0).toFixed(1)} (${user.rating_count})` : 'New'}
                  </p>
                </div>
                <span className="text-[10px] font-bold text-[#6B6B6B]">
                  {ratings.length} review{ratings.length === 1 ? '' : 's'} about this user
                </span>
              </div>

              {ratingError && <p className="text-xs font-bold text-red-600 bg-red-50 p-3 rounded-2xl">{ratingError}</p>}

              {ratings.length === 0 ? (
                <Empty text="No one has rated this user yet." />
              ) : (
                <div className="space-y-2.5">
                  {ratings.map((row) => (
                    <div key={row.id} className="rounded-2xl border border-[#EBE5D8] bg-white p-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-extrabold uppercase text-[#8A8478]">
                            Rated by {row.raterName || 'User'}
                          </p>
                          <p className="text-[11px] font-bold text-[#6B6B6B] truncate">
                            +91 {row.raterPhone} · {row.dealTitle || (row.listingType === 'tour' ? 'Tour deal' : 'Car deal')}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold text-[#9E9E9E] whitespace-nowrap">{when(row.createdAt)}</span>
                      </div>

                      {editRatingId === row.id ? (
                        <div className="flex items-center gap-2">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button key={n} type="button" onClick={() => setEditStars(n)} className="active-press">
                              <Star className={`w-5 h-5 ${n <= editStars ? 'fill-amber-400 text-amber-400' : 'text-[#D8D2C4]'}`} />
                            </button>
                          ))}
                          <div className="flex-1" />
                          <button
                            type="button"
                            onClick={() => setEditRatingId(null)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#FAF6EE] text-[11px] font-extrabold"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={ratingSaving}
                            onClick={() => saveRatingEdit(row.id)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#F15A24] text-white text-[11px] font-extrabold disabled:opacity-60 flex items-center gap-1"
                          >
                            {ratingSaving ? <ButtonSpinner /> : 'Save'}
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
                              onClick={() => startEditRating(row)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#EBE5D8] bg-white px-2 py-1 text-[11px] font-extrabold hover:border-[#F15A24] hover:text-[#F15A24]"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteRatingId(row.id)}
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
            </div>
          )}
        </div>
      </div>

      {deleteRatingId && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md space-y-3 rounded-3xl bg-white p-5">
            <h3 className="text-sm font-extrabold">Delete this review?</h3>
            <p className="text-xs font-medium text-[#6B6B6B]">
              This permanently removes the rating. This user's average rating will recalculate without it.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={confirmDeleteRating}
                disabled={ratingDeleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-600 py-2.5 text-xs font-extrabold text-white disabled:opacity-60"
              >
                {ratingDeleting ? <><ButtonSpinner /> Deleting</> : 'Delete review'}
              </button>
              <button
                type="button"
                onClick={() => setDeleteRatingId(null)}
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
}
