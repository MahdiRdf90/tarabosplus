import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Star, ThumbsUp, ThumbsDown, Clock, MessageSquare, Wrench, Users, Lightbulb, Award } from "lucide-react";

interface TraineeEvaluation {
  id: string;
  overall_rating: number;
  punctuality_rating: number | null;
  communication_rating: number | null;
  technical_skills_rating: number | null;
  teamwork_rating: number | null;
  initiative_rating: number | null;
  strengths: string | null;
  areas_for_improvement: string | null;
  general_comment: string | null;
  would_recommend: boolean;
  created_at: string;
  evaluator?: {
    full_name: string;
  };
}

interface TraineeEvaluationCardProps {
  evaluation: TraineeEvaluation;
  showEvaluator?: boolean;
}

function RatingStars({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const starSize = size === "sm" ? "w-4 h-4" : "w-5 h-5";
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${starSize} ${
            star <= rating
              ? "fill-yellow-400 text-yellow-400"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

function RatingRow({ 
  label, 
  icon, 
  rating 
}: { 
  label: string; 
  icon: React.ReactNode; 
  rating: number | null;
}) {
  if (!rating) return null;
  
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex items-center gap-2">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <RatingStars rating={rating} />
    </div>
  );
}

export default function TraineeEvaluationCard({ 
  evaluation, 
  showEvaluator = false 
}: TraineeEvaluationCardProps) {
  const { language } = useLanguage();

  const getRatingLabel = (rating: number) => {
    const labels = {
      ar: ['ضعيف', 'مقبول', 'جيد', 'جيد جدًا', 'ممتاز'],
      en: ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent']
    };
    return labels[language][Math.min(rating - 1, 4)];
  };

  const detailedRatings = [
    {
      label: language === 'ar' ? 'الالتزام بالمواعيد' : 'Punctuality',
      icon: <Clock className="w-4 h-4 text-blue-500" />,
      rating: evaluation.punctuality_rating
    },
    {
      label: language === 'ar' ? 'مهارات التواصل' : 'Communication',
      icon: <MessageSquare className="w-4 h-4 text-green-500" />,
      rating: evaluation.communication_rating
    },
    {
      label: language === 'ar' ? 'المهارات التقنية' : 'Technical Skills',
      icon: <Wrench className="w-4 h-4 text-orange-500" />,
      rating: evaluation.technical_skills_rating
    },
    {
      label: language === 'ar' ? 'العمل الجماعي' : 'Teamwork',
      icon: <Users className="w-4 h-4 text-purple-500" />,
      rating: evaluation.teamwork_rating
    },
    {
      label: language === 'ar' ? 'روح المبادرة' : 'Initiative',
      icon: <Lightbulb className="w-4 h-4 text-yellow-500" />,
      rating: evaluation.initiative_rating
    },
  ];

  const hasDetailedRatings = detailedRatings.some(r => r.rating);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            {language === 'ar' ? 'تقييم الأداء' : 'Performance Evaluation'}
          </CardTitle>
          <Badge 
            variant={evaluation.would_recommend ? "default" : "secondary"}
            className="gap-1"
          >
            {evaluation.would_recommend ? (
              <>
                <ThumbsUp className="w-3 h-3" />
                {language === 'ar' ? 'موصى به' : 'Recommended'}
              </>
            ) : (
              <>
                <ThumbsDown className="w-3 h-3" />
                {language === 'ar' ? 'غير موصى به' : 'Not Recommended'}
              </>
            )}
          </Badge>
        </div>
        {showEvaluator && evaluation.evaluator && (
          <p className="text-sm text-muted-foreground">
            {language === 'ar' ? 'بواسطة: ' : 'By: '}{evaluation.evaluator.full_name}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Rating */}
        <div className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
          <div>
            <p className="text-sm text-muted-foreground">
              {language === 'ar' ? 'التقييم العام' : 'Overall Rating'}
            </p>
            <p className="text-lg font-semibold">
              {getRatingLabel(evaluation.overall_rating)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <RatingStars rating={evaluation.overall_rating} size="md" />
            <span className="text-2xl font-bold text-primary">
              {evaluation.overall_rating}/5
            </span>
          </div>
        </div>

        {/* Detailed Ratings */}
        {hasDetailedRatings && (
          <>
            <Separator />
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground mb-2">
                {language === 'ar' ? 'التقييم التفصيلي' : 'Detailed Ratings'}
              </p>
              {detailedRatings.map((item) => (
                <RatingRow key={item.label} {...item} />
              ))}
            </div>
          </>
        )}

        {/* Comments */}
        {evaluation.strengths && (
          <>
            <Separator />
            <div className="space-y-2">
              <p className="text-sm font-medium text-green-600 dark:text-green-400">
                {language === 'ar' ? 'نقاط القوة' : 'Strengths'}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {evaluation.strengths}
              </p>
            </div>
          </>
        )}

        {evaluation.areas_for_improvement && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-orange-600 dark:text-orange-400">
              {language === 'ar' ? 'مجالات التحسين' : 'Areas for Improvement'}
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {evaluation.areas_for_improvement}
            </p>
          </div>
        )}

        {evaluation.general_comment && (
          <div className="space-y-2">
            <p className="text-sm font-medium">
              {language === 'ar' ? 'تعليق عام' : 'General Comment'}
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {evaluation.general_comment}
            </p>
          </div>
        )}

        {/* Date */}
        <div className="pt-2 text-xs text-muted-foreground text-right">
          {new Date(evaluation.created_at).toLocaleDateString(
            language === 'ar' ? 'ar-DZ' : 'en-US',
            { year: 'numeric', month: 'long', day: 'numeric' }
          )}
        </div>
      </CardContent>
    </Card>
  );
}
