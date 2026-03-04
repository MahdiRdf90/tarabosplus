import { useLanguage } from "@/contexts/LanguageContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Star, TrendingUp, Clock, MessageSquare, Wrench, 
  Users, Lightbulb, ThumbsUp, Award, BarChart3 
} from "lucide-react";
import TraineeEvaluationCard from "@/components/company/TraineeEvaluationCard";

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

interface PerformanceStats {
  averageOverall: number;
  averagePunctuality: number;
  averageCommunication: number;
  averageTechnical: number;
  averageTeamwork: number;
  averageInitiative: number;
  recommendationRate: number;
  totalEvaluations: number;
}

interface StudentEvaluationsSectionProps {
  evaluations: TraineeEvaluation[];
}

function calculateStats(evaluations: TraineeEvaluation[]): PerformanceStats {
  if (evaluations.length === 0) {
    return {
      averageOverall: 0,
      averagePunctuality: 0,
      averageCommunication: 0,
      averageTechnical: 0,
      averageTeamwork: 0,
      averageInitiative: 0,
      recommendationRate: 0,
      totalEvaluations: 0,
    };
  }

  const calcAvg = (ratings: (number | null)[]) => {
    const valid = ratings.filter((r): r is number => r !== null);
    return valid.length > 0 ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
  };

  const recommendedCount = evaluations.filter(e => e.would_recommend).length;

  return {
    averageOverall: calcAvg(evaluations.map(e => e.overall_rating)),
    averagePunctuality: calcAvg(evaluations.map(e => e.punctuality_rating)),
    averageCommunication: calcAvg(evaluations.map(e => e.communication_rating)),
    averageTechnical: calcAvg(evaluations.map(e => e.technical_skills_rating)),
    averageTeamwork: calcAvg(evaluations.map(e => e.teamwork_rating)),
    averageInitiative: calcAvg(evaluations.map(e => e.initiative_rating)),
    recommendationRate: (recommendedCount / evaluations.length) * 100,
    totalEvaluations: evaluations.length,
  };
}

function RatingBar({ 
  label, 
  icon, 
  value, 
  color 
}: { 
  label: string; 
  icon: React.ReactNode; 
  value: number;
  color: string;
}) {
  if (value === 0) return null;
  
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          {icon}
          <span>{label}</span>
        </div>
        <span className="font-medium">{value.toFixed(1)}/5</span>
      </div>
      <Progress value={(value / 5) * 100} className={`h-2 ${color}`} />
    </div>
  );
}

export default function StudentEvaluationsSection({ evaluations }: StudentEvaluationsSectionProps) {
  const { language } = useLanguage();
  const stats = calculateStats(evaluations);

  if (evaluations.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Award className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">
            {language === 'ar' 
              ? 'لم تتلقَ أي تقييمات بعد. أكمل تربصاتك للحصول على تقييمات من المؤسسات!'
              : 'No evaluations yet. Complete your internships to receive evaluations!'}
          </p>
        </CardContent>
      </Card>
    );
  }

  const getRatingLabel = (rating: number) => {
    if (rating >= 4.5) return language === 'ar' ? 'ممتاز' : 'Excellent';
    if (rating >= 3.5) return language === 'ar' ? 'جيد جدًا' : 'Very Good';
    if (rating >= 2.5) return language === 'ar' ? 'جيد' : 'Good';
    if (rating >= 1.5) return language === 'ar' ? 'مقبول' : 'Fair';
    return language === 'ar' ? 'يحتاج تحسين' : 'Needs Improvement';
  };

  return (
    <div className="space-y-6">
      {/* Performance Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Overall Rating Card */}
        <Card className="md:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500" />
              {language === 'ar' ? 'التقييم العام' : 'Overall Rating'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="text-4xl font-bold text-primary">
                {stats.averageOverall.toFixed(1)}
              </div>
              <div>
                <div className="flex gap-0.5 mb-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.round(stats.averageOverall)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-muted-foreground/30'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  {getRatingLabel(stats.averageOverall)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recommendation Rate */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ThumbsUp className="w-4 h-4 text-green-500" />
              {language === 'ar' ? 'معدل التوصية' : 'Recommendation Rate'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="text-4xl font-bold text-green-600">
                {stats.recommendationRate.toFixed(0)}%
              </div>
              <div className="flex-1">
                <Progress 
                  value={stats.recommendationRate} 
                  className="h-3 bg-green-100"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {language === 'ar' 
                    ? `${evaluations.filter(e => e.would_recommend).length} من ${stats.totalEvaluations} مقيّم`
                    : `${evaluations.filter(e => e.would_recommend).length} of ${stats.totalEvaluations} evaluators`}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total Evaluations */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              {language === 'ar' ? 'إجمالي التقييمات' : 'Total Evaluations'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="text-4xl font-bold">{stats.totalEvaluations}</div>
              <div>
                <Badge variant="secondary" className="gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {language === 'ar' ? 'تقييم' : 'reviews'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Ratings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            {language === 'ar' ? 'تحليل الأداء التفصيلي' : 'Detailed Performance Analysis'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <RatingBar
            label={language === 'ar' ? 'الالتزام بالمواعيد' : 'Punctuality'}
            icon={<Clock className="w-4 h-4 text-blue-500" />}
            value={stats.averagePunctuality}
            color="[&>div]:bg-blue-500"
          />
          <RatingBar
            label={language === 'ar' ? 'مهارات التواصل' : 'Communication'}
            icon={<MessageSquare className="w-4 h-4 text-green-500" />}
            value={stats.averageCommunication}
            color="[&>div]:bg-green-500"
          />
          <RatingBar
            label={language === 'ar' ? 'المهارات التقنية' : 'Technical Skills'}
            icon={<Wrench className="w-4 h-4 text-orange-500" />}
            value={stats.averageTechnical}
            color="[&>div]:bg-orange-500"
          />
          <RatingBar
            label={language === 'ar' ? 'العمل الجماعي' : 'Teamwork'}
            icon={<Users className="w-4 h-4 text-purple-500" />}
            value={stats.averageTeamwork}
            color="[&>div]:bg-purple-500"
          />
          <RatingBar
            label={language === 'ar' ? 'روح المبادرة' : 'Initiative'}
            icon={<Lightbulb className="w-4 h-4 text-yellow-500" />}
            value={stats.averageInitiative}
            color="[&>div]:bg-yellow-500"
          />
        </CardContent>
      </Card>

      {/* Evaluations List */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Award className="w-5 h-5 text-primary" />
          {language === 'ar' ? 'التقييمات المستلمة' : 'Received Evaluations'}
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {evaluations.map((evaluation) => (
            <TraineeEvaluationCard
              key={evaluation.id}
              evaluation={evaluation}
              showEvaluator={true}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
