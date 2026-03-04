import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { 
  FileText, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp,
  Loader2,
  Brain,
  Target,
  Lightbulb
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CVAnalysisResult {
  score: number;
  extractedSkills: string[];
  strengths: string[];
  improvements: string[];
  recommendations: string[];
  keywords: string[];
}

export default function CVAnalyzer() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [cvText, setCvText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<CVAnalysisResult | null>(null);

  const analyzeCV = async () => {
    if (!cvText.trim()) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: language === 'ar' ? 'يرجى إدخال نص السيرة الذاتية' : 'Please enter CV text',
        variant: 'destructive'
      });
      return;
    }

    setIsAnalyzing(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('analyze-cv', {
        body: { cvText, language }
      });

      if (error) throw error;

      setAnalysis(data);
      toast({
        title: language === 'ar' ? 'تم التحليل' : 'Analysis Complete',
        description: language === 'ar' ? 'تم تحليل سيرتك الذاتية بنجاح' : 'Your CV has been analyzed successfully'
      });
    } catch (error: any) {
      console.error('CV Analysis error:', error);
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreLabel = (score: number) => {
    if (language === 'ar') {
      if (score >= 80) return 'ممتاز';
      if (score >= 60) return 'جيد';
      return 'يحتاج تحسين';
    }
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Needs Improvement';
  };

  const labels = {
    ar: {
      title: 'محلل السيرة الذاتية بالذكاء الاصطناعي',
      subtitle: 'احصل على تحليل شامل وتوصيات لتحسين سيرتك الذاتية',
      placeholder: 'الصق نص سيرتك الذاتية هنا للتحليل...',
      analyze: 'تحليل السيرة الذاتية',
      analyzing: 'جاري التحليل...',
      score: 'نقاط السيرة الذاتية',
      skills: 'المهارات المستخرجة',
      strengths: 'نقاط القوة',
      improvements: 'مجالات التحسين',
      recommendations: 'توصيات الذكاء الاصطناعي',
      keywords: 'الكلمات المفتاحية'
    },
    en: {
      title: 'AI CV Analyzer',
      subtitle: 'Get comprehensive analysis and recommendations to improve your CV',
      placeholder: 'Paste your CV text here for analysis...',
      analyze: 'Analyze CV',
      analyzing: 'Analyzing...',
      score: 'CV Score',
      skills: 'Extracted Skills',
      strengths: 'Strengths',
      improvements: 'Areas for Improvement',
      recommendations: 'AI Recommendations',
      keywords: 'Keywords'
    }
  };

  const l = labels[language];

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Brain className="w-6 h-6 text-primary" />
            </div>
            {l.title}
          </CardTitle>
          <CardDescription className="text-base">{l.subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            placeholder={l.placeholder}
            rows={8}
            className="resize-none"
          />
          <Button 
            onClick={analyzeCV} 
            disabled={isAnalyzing || !cvText.trim()}
            className="w-full gap-2"
            size="lg"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {l.analyzing}
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                {l.analyze}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <AnimatePresence>
        {analysis && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid gap-6 md:grid-cols-2"
          >
            {/* Score Card */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  {l.score}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6">
                  <div className="relative w-32 h-32">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="none"
                        className="text-muted"
                      />
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="none"
                        strokeDasharray={`${(analysis.score / 100) * 352} 352`}
                        className={getScoreColor(analysis.score)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center flex-col">
                      <span className={`text-3xl font-bold ${getScoreColor(analysis.score)}`}>
                        {analysis.score}
                      </span>
                      <span className="text-xs text-muted-foreground">/100</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className={`text-xl font-semibold ${getScoreColor(analysis.score)}`}>
                      {getScoreLabel(analysis.score)}
                    </p>
                    <Progress value={analysis.score} className="mt-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Skills */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  {l.skills}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {analysis.extractedSkills.map((skill, i) => (
                    <Badge key={i} variant="secondary" className="bg-green-500/10 text-green-700">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Strengths */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                  {l.strengths}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.strengths.map((strength, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                      {strength}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Improvements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <AlertTriangle className="w-5 h-5 text-yellow-500" />
                  {l.improvements}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.improvements.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* AI Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Lightbulb className="w-5 h-5 text-primary" />
                  {l.recommendations}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Sparkles className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Keywords */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="w-5 h-5 text-purple-500" />
                  {l.keywords}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {analysis.keywords.map((keyword, i) => (
                    <Badge key={i} variant="outline" className="border-purple-500/30 text-purple-700">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
