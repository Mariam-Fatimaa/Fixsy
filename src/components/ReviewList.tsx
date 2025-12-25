import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Review {
  id: string;
  rating: number;
  feedback: string | null;
  created_at: string;
  reviewer_id: string;
}

const ReviewsList = ({ revieweeId }: { revieweeId: string }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("reviews")
      .select("id, rating, feedback, created_at, reviewer_id")
      .eq("reviewee_id", revieweeId)
      .order("created_at", { ascending: false });

    if (error) console.error(error);
    else setReviews(data || []);

    setLoading(false);
  };

  useEffect(() => {
    fetchReviews();
  }, [revieweeId]);

  if (loading) return <p>Loading reviews...</p>;
  if (!reviews.length) return <p>No reviews yet for this user.</p>;

  // Limit to first 3 reviews if not expanded
  const displayedReviews = expanded ? reviews : reviews.slice(0, 3);

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-200">
      <h2 className="text-lg font-semibold mb-3">Reviews</h2>

      <div className="space-y-3 max-h-[400px] overflow-y-auto transition-all duration-300">
        {displayedReviews.map((review) => (
          <div key={review.id} className="border p-3 rounded-lg hover:shadow-md transition-shadow duration-200">
            <p className="font-medium">Rating: {review.rating} ⭐</p>
            {review.feedback && <p className="mt-1 text-gray-700">{review.feedback}</p>}
            <p className="text-xs text-gray-500 mt-1">
              By: {review.reviewer_id} on {new Date(review.created_at).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>

      {reviews.length > 3 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 text-blue-600 hover:underline font-medium"
        >
          {expanded ? "Show Less" : `View All Reviews (${reviews.length})`}
        </button>
      )}
    </div>
  );
};

export default ReviewsList;
