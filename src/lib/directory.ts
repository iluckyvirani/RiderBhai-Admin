export type AdminUserRow = {
  id: string;
  displayId?: string;
  phone: string;
  name: string;
  email: string;
  city?: string;
  agencyName?: string;
  profileStatus: 'incomplete' | 'pending_verification' | 'verified' | 'rejected';
  hasPlan: boolean;
  activeSubscriptionId?: string;
  autoPay?: boolean;
  isDriver: boolean;
  vehicleCount: number;
  isBlocked: boolean;
  blockedReason?: string;
  adminRating?: number;
  adminRatingCount?: number;
  rating?: number;
  ratingCount?: number;
  createdAt: string;
  // Bank details
  hasBank?: boolean;
  bankName?: string;
  accountHolderName?: string;
  accountNumber?: string;
  ifsc?: string;
  branchName?: string;
  accountType?: string;
  upiId?: string;
};

export type VehicleVerification = 'pending_verification' | 'verified' | 'rejected' | 'blocked';

export type AdminVehicleRow = {
  id: string;
  displayId?: string;
  make: string;
  model: string;
  year?: number;
  color?: string;
  plate: string;
  seats: number;
  fuelType?: string;
  rcNumber?: string;
  rcDocument?: string;
  insuranceDocument?: string;
  ownerAadhaarFront?: string;
  ownerAadhaarBack?: string;
  ownerContactNumber?: string;
  currentCity?: string;
  availability: string;
  toCity?: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail?: string;
  ownerCity?: string;
  profileStatus: string;
  verificationStatus: VehicleVerification;
  rejectionReason?: string;
  createdAt?: string;
  deletedAt?: string;
};

export type AdminDriverRow = {
  id?: string;
  displayId?: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  experienceYears: number;
  experienceNote?: string;
  completed: boolean;
  profileStatus: string;
  city?: string;
  agencyName?: string;
  selfieDoc?: string;
  aadhaarDoc?: string;
  aadhaarDocBack?: string;
  dlNumber?: string;
  dlDoc?: string;
  dlDocBack?: string;
  ownerName?: string;
  ownerPhone?: string;
  verificationStatus: VehicleVerification;
  rejectionReason?: string;
  deletedAt?: string;
};

export function isListedAdmin(row: { phone?: string; email?: string }) {
  const phone = String(row.phone || '').replace(/\D/g, '').slice(-10);
  const email = String(row.email || '').toLowerCase();
  return phone === '9999999999' || email === 'admin@ridebhai.in';
}

export function mapAdminUser(row: any): AdminUserRow {
  return {
    id: row.id,
    displayId: row.display_id || undefined,
    phone: row.phone || '',
    name: row.name || '',
    email: row.email || '',
    city: row.city || undefined,
    agencyName: row.agency_name || undefined,
    profileStatus: row.profile_status,
    hasPlan: Boolean(row.has_plan),
    activeSubscriptionId: row.active_subscription_id || undefined,
    autoPay: Boolean(row.auto_pay),
    isDriver: Boolean(row.is_driver),
    vehicleCount: Number(row.vehicle_count || 0),
    isBlocked: Boolean(row.is_blocked),
    blockedReason: row.blocked_reason || undefined,
    adminRating: row.admin_rating !== null && row.admin_rating !== undefined ? Number(row.admin_rating) : undefined,
    adminRatingCount: row.admin_rating_count !== null && row.admin_rating_count !== undefined ? Number(row.admin_rating_count) : undefined,
    rating: row.rating !== null && row.rating !== undefined ? Number(row.rating) : undefined,
    ratingCount: row.rating_count !== null && row.rating_count !== undefined ? Number(row.rating_count) : undefined,
    createdAt: row.created_at || '',
    hasBank: Boolean(row.has_bank || row.bank_name || row.account_number),
    bankName: row.bank_name || undefined,
    accountHolderName: row.account_holder_name || undefined,
    accountNumber: row.account_number || undefined,
    ifsc: row.ifsc || undefined,
    branchName: row.branch_name || undefined,
    accountType: row.account_type || undefined,
    upiId: row.upi_id || undefined,
  };
}

export function mapAdminVehicle(row: any): AdminVehicleRow {
  return {
    id: row.id,
    displayId: row.display_id || undefined,
    make: row.make || '',
    model: row.model || '',
    year: row.year || undefined,
    color: row.color || undefined,
    plate: row.plate || '',
    seats: Number(row.seats || 5),
    fuelType: row.fuel_type || undefined,
    rcNumber: row.rc_number || undefined,
    rcDocument: row.rc_document || undefined,
    insuranceDocument: row.insurance_document || undefined,
    ownerAadhaarFront: row.owner_aadhaar_front || undefined,
    ownerAadhaarBack: row.owner_aadhaar_back || undefined,
    ownerContactNumber: row.owner_contact_number || undefined,
    currentCity: row.current_city || undefined,
    availability: row.availability || 'citywide',
    toCity: row.to_city || undefined,
    ownerName: row.owner_name || 'User',
    ownerPhone: row.owner_phone || '',
    ownerEmail: row.owner_email || undefined,
    ownerCity: row.owner_city || undefined,
    profileStatus: row.profile_status || 'incomplete',
    verificationStatus:
      row.verification_status === 'verified'
        ? 'verified'
        : row.verification_status === 'rejected'
          ? 'rejected'
          : 'pending_verification',
    rejectionReason: row.rejection_reason || undefined,
    createdAt: row.created_at || undefined,
    deletedAt: row.deleted_at || undefined,
  };
}

export function mapAdminDriver(row: any): AdminDriverRow {
  return {
    id: row.id,
    displayId: row.display_id || undefined,
    userId: row.user_id,
    name: row.name || '',
    email: row.email || '',
    phone: row.phone || '',
    experienceYears: Number(row.experience_years || 0),
    experienceNote: row.experience_note || undefined,
    completed: Boolean(row.completed),
    profileStatus: row.profile_status || 'incomplete',
    city: row.city || undefined,
    agencyName: row.agency_name || undefined,
    selfieDoc: row.selfie_doc || undefined,
    aadhaarDoc: row.aadhaar_doc || undefined,
    aadhaarDocBack: row.aadhaar_doc_back || undefined,
    dlNumber: row.dl_number || undefined,
    dlDoc: row.dl_doc || undefined,
    dlDocBack: row.dl_doc_back || undefined,
    ownerName: row.owner_name || undefined,
    ownerPhone: row.owner_phone || undefined,
    verificationStatus:
      row.verification_status === 'verified'
        ? 'verified'
        : row.verification_status === 'rejected'
          ? 'rejected'
          : row.verification_status === 'blocked'
            ? 'blocked'
            : 'pending_verification',
    rejectionReason: row.rejection_reason || undefined,
    deletedAt: row.deleted_at || undefined,
  };
}

export function kycLabel(status: string) {
  if (status === 'verified') return 'Verified';
  if (status === 'pending_verification') return 'Pending KYC';
  if (status === 'rejected') return 'Rejected';
  if (status === 'blocked') return 'Blocked';
  return 'Incomplete';
}

export function kycClass(status: string) {
  if (status === 'verified') return 'bg-[#EBF7EE] text-[#00A86B] border-[#BDE8C7]';
  if (status === 'pending_verification') return 'bg-amber-50 text-amber-700 border-amber-200';
  if (status === 'rejected') return 'bg-red-50 text-red-600 border-red-200';
  if (status === 'blocked') return 'bg-red-100 text-red-800 border-red-300';
  return 'bg-[#FAF6EE] text-[#6B6B6B] border-[#EBE5D8]';
}

export function vehicleStatusLabel(status?: string) {
  if (status === 'verified') return 'Verified';
  if (status === 'rejected') return 'Rejected';
  if (status === 'blocked') return 'Blocked';
  return 'Pending verification';
}
