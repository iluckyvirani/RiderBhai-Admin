export type AdminRatingRow = {
  id: string;
  dealId: string;
  raterId: string;
  raterName: string;
  raterPhone: string;
  raterDisplayId?: string;
  ratedUserId: string;
  ratedName: string;
  ratedPhone: string;
  ratedDisplayId?: string;
  dealTitle: string;
  listingType: 'car' | 'tour';
  dealStatus: string;
  stars: number;
  createdAt: string;
};

export function mapAdminRating(row: any): AdminRatingRow {
  return {
    id: row.id,
    dealId: row.deal_id,
    raterId: row.rater_id,
    raterName: row.rater_name || '',
    raterPhone: row.rater_phone || '',
    raterDisplayId: row.rater_display_id || undefined,
    ratedUserId: row.rated_user_id,
    ratedName: row.rated_name || '',
    ratedPhone: row.rated_phone || '',
    ratedDisplayId: row.rated_display_id || undefined,
    dealTitle: row.deal_title || '',
    listingType: row.listing_type === 'tour' ? 'tour' : 'car',
    dealStatus: row.deal_status || '',
    stars: Number(row.stars || 0),
    createdAt: row.created_at || '',
  };
}
