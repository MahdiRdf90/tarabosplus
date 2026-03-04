import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Trophy, Star, Zap, Award, Target, Sparkles } from "lucide-react";

interface ProgressCardProps {
  points: number;
  level: number;
  badges: string[];
}

const levelThresholds = [0, 100, 250, 500, 1000, 2000, 5000];
const levelNames = ["مبتدئ", "متحمس", "نشيط", "متميز", "خبير", "محترف", "أسطورة"];

const badgeIcons: Record<string, React.ReactNode> = {
  "first_booking": <Star className="w-4 h-4" />,
  "first_completion": <Trophy className="w-4 h-4" />,
  "first_review": <Zap className="w-4 h-4" />,
  "five_bookings": <Award className="w-4 h-4" />,
  "ten_completions": <Target className="w-4 h-4" />,
  "referral_champion": <Sparkles className="w-4 h-4" />
};

const badgeNames: Record<string, string> = {
  "first_booking": "أول حجز",
  "first_completion": "أول إتمام",
  "first_review": "أول تقييم",
  "five_bookings": "5 حجوزات",
  "ten_completions": "10 تربصات",
  "referral_champion": "بطل الإحالات"
};

export default function ProgressCard({ points, level, badges }: ProgressCardProps) {
  const currentThreshold = levelThresholds[level - 1] || 0;
  const nextThreshold = levelThresholds[level] || levelThresholds[levelThresholds.length - 1];
  const progress = ((points - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
  const pointsToNext = nextThreshold - points;

  return (
    <Card className="bg-gradient-to-br from-primary/5 via-background to-accent/5 border-primary/20">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Trophy className="w-5 h-5 text-primary" />
          تقدمك في المنصة
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Level Display */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-brand flex items-center justify-center text-primary-foreground font-bold text-xl">
              {level}
            </div>
            <div>
              <p className="font-semibold">{levelNames[level - 1] || levelNames[0]}</p>
              <p className="text-sm text-muted-foreground">{points} نقطة</p>
            </div>
          </div>
          <div className="text-left">
            <p className="text-sm text-muted-foreground">المستوى التالي</p>
            <p className="font-semibold text-primary">{pointsToNext} نقطة متبقية</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <Progress value={Math.min(progress, 100)} className="h-3" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{levelNames[level - 1]}</span>
            <span>{levelNames[level] || "القمة"}</span>
          </div>
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">الشارات المحققة</p>
            <div className="flex flex-wrap gap-2">
              {badges.map((badge) => (
                <Badge key={badge} variant="secondary" className="flex items-center gap-1">
                  {badgeIcons[badge] || <Star className="w-4 h-4" />}
                  {badgeNames[badge] || badge}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {badges.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-2">
            أكمل تربصك الأول للحصول على أول شارة! 🏆
          </p>
        )}
      </CardContent>
    </Card>
  );
}
