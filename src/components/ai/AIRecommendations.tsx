import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowLeft, Percent } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Recommendation {
  id: string;
  opportunity_id: string;
  match_score: number;
  reason: string;
  opportunity?: {
    title: string;
    domain: string;
    city: string;
    type: string;
  };
}

interface AIRecommendationsProps {
  recommendations: Recommendation[];
  loading?: boolean;
}

export default function AIRecommendations({ recommendations, loading }: AIRecommendationsProps) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-primary animate-pulse" />
            جاري تحليل ملفك...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return (
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-primary" />
            توصيات ذكية
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-6">
          <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">
            أكمل ملفك الشخصي وأضف مهاراتك للحصول على توصيات مخصصة!
          </p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/profile')}>
            أكمل ملفك الآن
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-background">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Sparkles className="w-5 h-5 text-primary" />
          توصيات الذكاء الاصطناعي
          <Badge variant="secondary" className="mr-auto">
            مخصصة لك
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {recommendations.slice(0, 3).map((rec) => (
          <div
            key={rec.id}
            className="p-4 rounded-lg border bg-card hover:border-primary/50 transition-colors cursor-pointer"
            onClick={() => navigate(`/opportunity/${rec.opportunity_id}`)}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h4 className="font-medium">{rec.opportunity?.title || 'فرصة تربص'}</h4>
                <p className="text-sm text-muted-foreground mt-1">{rec.reason}</p>
                <div className="flex gap-2 mt-2">
                  {rec.opportunity?.domain && (
                    <Badge variant="outline">{rec.opportunity.domain}</Badge>
                  )}
                  {rec.opportunity?.city && (
                    <Badge variant="secondary">{rec.opportunity.city}</Badge>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-1 text-primary font-bold">
                  <Percent className="w-4 h-4" />
                  {Math.round(rec.match_score * 100)}
                </div>
                <span className="text-xs text-muted-foreground">توافق</span>
              </div>
            </div>
          </div>
        ))}
        
        <Button variant="ghost" className="w-full" onClick={() => navigate('/opportunities')}>
          عرض كل الفرص
          <ArrowLeft className="w-4 h-4 mr-2" />
        </Button>
      </CardContent>
    </Card>
  );
}
