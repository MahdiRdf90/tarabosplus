import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Star, Loader2, ThumbsUp, Clock, MessageSquare, Wrench, Users, Lightbulb } from "lucide-react";
import { toast } from "sonner";

interface TraineeEvaluationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bookingId: string;
  traineeId: string;
  traineeName: string;
  evaluatorId: string;
  existingEvaluation?: any;
  onSuccess?: () => void;
}

interface RatingCategoryProps {
  label: string;
  icon: React.ReactNode;
  value: number;
  onChange: (value: number) => void;
}

function RatingCategory({ label, icon, value, onChange }: RatingCategoryProps) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
      <div className="flex items-center gap-2">
        {icon}
        <span className="font-medium text-sm">{label}</span>
      </div>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="p-1 transition-transform hover:scale-110"
          >
            <Star
              className={`w-5 h-5 ${
                star <= value
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-muted-foreground/40"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function TraineeEvaluationModal({
  open,
  onOpenChange,
  bookingId,
  traineeId,
  traineeName,
  evaluatorId,
  existingEvaluation,
  onSuccess
}: TraineeEvaluationModalProps) {
  const { language } = useLanguage();
  const [loading, setLoading] = useState(false);
  
  // Rating states
  const [overallRating, setOverallRating] = useState(existingEvaluation?.overall_rating || 0);
  const [punctualityRating, setPunctualityRating] = useState(existingEvaluation?.punctuality_rating || 0);
  const [communicationRating, setCommunicationRating] = useState(existingEvaluation?.communication_rating || 0);
  const [technicalSkillsRating, setTechnicalSkillsRating] = useState(existingEvaluation?.technical_skills_rating || 0);
  const [teamworkRating, setTeamworkRating] = useState(existingEvaluation?.teamwork_rating || 0);
  const [initiativeRating, setInitiativeRating] = useState(existingEvaluation?.initiative_rating || 0);
  
  // Comment states
  const [strengths, setStrengths] = useState(existingEvaluation?.strengths || "");
  const [areasForImprovement, setAreasForImprovement] = useState(existingEvaluation?.areas_for_improvement || "");
  const [generalComment, setGeneralComment] = useState(existingEvaluation?.general_comment || "");
  const [wouldRecommend, setWouldRecommend] = useState(existingEvaluation?.would_recommend ?? true);

  const handleSubmit = async () => {
    if (overallRating === 0) {
      toast.error(language === 'ar' ? 'يرجى إضافة التقييم العام' : 'Please add overall rating');
      return;
    }

    setLoading(true);
    try {
      const evaluationData = {
        booking_id: bookingId,
        trainee_id: traineeId,
        evaluator_id: evaluatorId,
        overall_rating: overallRating,
        punctuality_rating: punctualityRating || null,
        communication_rating: communicationRating || null,
        technical_skills_rating: technicalSkillsRating || null,
        teamwork_rating: teamworkRating || null,
        initiative_rating: initiativeRating || null,
        strengths: strengths.trim() || null,
        areas_for_improvement: areasForImprovement.trim() || null,
        general_comment: generalComment.trim() || null,
        would_recommend: wouldRecommend,
      };

      if (existingEvaluation) {
        const { error } = await supabase
          .from('trainee_evaluations')
          .update(evaluationData)
          .eq('id', existingEvaluation.id);
        
        if (error) throw error;
        toast.success(language === 'ar' ? 'تم تحديث التقييم بنجاح' : 'Evaluation updated successfully');
      } else {
        const { error } = await supabase
          .from('trainee_evaluations')
          .insert(evaluationData);
        
        if (error) throw error;
        toast.success(language === 'ar' ? 'تم حفظ التقييم بنجاح' : 'Evaluation saved successfully');
      }

      onSuccess?.();
      onOpenChange(false);
    } catch (error: any) {
      console.error('Error saving evaluation:', error);
      toast.error(language === 'ar' ? 'حدث خطأ أثناء حفظ التقييم' : 'Error saving evaluation');
    } finally {
      setLoading(false);
    }
  };

  const ratingCategories = [
    {
      label: language === 'ar' ? 'الالتزام بالمواعيد' : 'Punctuality',
      icon: <Clock className="w-4 h-4 text-blue-500" />,
      value: punctualityRating,
      onChange: setPunctualityRating
    },
    {
      label: language === 'ar' ? 'مهارات التواصل' : 'Communication',
      icon: <MessageSquare className="w-4 h-4 text-green-500" />,
      value: communicationRating,
      onChange: setCommunicationRating
    },
    {
      label: language === 'ar' ? 'المهارات التقنية' : 'Technical Skills',
      icon: <Wrench className="w-4 h-4 text-orange-500" />,
      value: technicalSkillsRating,
      onChange: setTechnicalSkillsRating
    },
    {
      label: language === 'ar' ? 'العمل الجماعي' : 'Teamwork',
      icon: <Users className="w-4 h-4 text-purple-500" />,
      value: teamworkRating,
      onChange: setTeamworkRating
    },
    {
      label: language === 'ar' ? 'روح المبادرة' : 'Initiative',
      icon: <Lightbulb className="w-4 h-4 text-yellow-500" />,
      value: initiativeRating,
      onChange: setInitiativeRating
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Star className="w-5 h-5 text-primary" />
            {language === 'ar' ? `تقييم المتدرب: ${traineeName}` : `Evaluate Trainee: ${traineeName}`}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Overall Rating */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              {language === 'ar' ? 'التقييم العام *' : 'Overall Rating *'}
            </Label>
            <div className="flex items-center justify-center gap-2 p-4 rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setOverallRating(star)}
                  className="p-1 transition-transform hover:scale-125"
                >
                  <Star
                    className={`w-10 h-10 ${
                      star <= overallRating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground/40"
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-center text-sm text-muted-foreground">
              {overallRating === 0 && (language === 'ar' ? 'اختر تقييمًا' : 'Select a rating')}
              {overallRating === 1 && (language === 'ar' ? 'ضعيف' : 'Poor')}
              {overallRating === 2 && (language === 'ar' ? 'مقبول' : 'Fair')}
              {overallRating === 3 && (language === 'ar' ? 'جيد' : 'Good')}
              {overallRating === 4 && (language === 'ar' ? 'جيد جدًا' : 'Very Good')}
              {overallRating === 5 && (language === 'ar' ? 'ممتاز' : 'Excellent')}
            </p>
          </div>

          {/* Detailed Ratings */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">
              {language === 'ar' ? 'التقييم التفصيلي' : 'Detailed Ratings'}
            </Label>
            <div className="space-y-2">
              {ratingCategories.map((category) => (
                <RatingCategory key={category.label} {...category} />
              ))}
            </div>
          </div>

          {/* Strengths */}
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'نقاط القوة' : 'Strengths'}</Label>
            <Textarea
              placeholder={language === 'ar' 
                ? 'ما هي أبرز نقاط القوة لدى المتدرب؟' 
                : 'What are the trainee\'s main strengths?'}
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              className="min-h-[80px]"
              maxLength={500}
            />
          </div>

          {/* Areas for Improvement */}
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'مجالات التحسين' : 'Areas for Improvement'}</Label>
            <Textarea
              placeholder={language === 'ar' 
                ? 'ما هي المجالات التي يمكن للمتدرب تحسينها؟' 
                : 'What areas can the trainee improve?'}
              value={areasForImprovement}
              onChange={(e) => setAreasForImprovement(e.target.value)}
              className="min-h-[80px]"
              maxLength={500}
            />
          </div>

          {/* General Comment */}
          <div className="space-y-2">
            <Label>{language === 'ar' ? 'تعليق عام' : 'General Comment'}</Label>
            <Textarea
              placeholder={language === 'ar' 
                ? 'أي ملاحظات أو تعليقات إضافية...' 
                : 'Any additional notes or comments...'}
              value={generalComment}
              onChange={(e) => setGeneralComment(e.target.value)}
              className="min-h-[100px]"
              maxLength={1000}
            />
          </div>

          {/* Would Recommend */}
          <div className="flex items-center justify-between p-4 rounded-lg border">
            <div className="flex items-center gap-2">
              <ThumbsUp className="w-5 h-5 text-green-500" />
              <span className="font-medium">
                {language === 'ar' ? 'هل توصي بهذا المتدرب؟' : 'Would you recommend this trainee?'}
              </span>
            </div>
            <Switch
              checked={wouldRecommend}
              onCheckedChange={setWouldRecommend}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            {language === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button onClick={handleSubmit} disabled={loading || overallRating === 0}>
            {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
            {existingEvaluation 
              ? (language === 'ar' ? 'تحديث التقييم' : 'Update Evaluation')
              : (language === 'ar' ? 'حفظ التقييم' : 'Save Evaluation')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
