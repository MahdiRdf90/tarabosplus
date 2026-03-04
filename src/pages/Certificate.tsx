import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export default function Certificate() {
  const { toast } = useToast();
  useEffect(() => { document.title = "شهادة إنهاء التربص"; }, []);
  return (
    <section className="container mx-auto pt-10">
      <h1 className="text-3xl font-extrabold mb-2">شهادة إنهاء التربص</h1>
      <p className="text-muted-foreground mb-6">معاينة شهادة تجريبية قابلة للطباعة (PDF قريبًا).</p>
      <Card className="max-w-3xl mx-auto border-dashed">
        <CardHeader>
          <CardTitle className="text-center">تربص بلس — شهادة إثبات إنهاء التربص</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid md:grid-cols-2 gap-2 text-sm">
            <div>اسم المتربص: أحمد بن علي</div>
            <div>المؤسسة: شركة XYZ</div>
            <div>التخصص/المستوى: محاسبة — ليسانس 3</div>
            <div>المدة: 01/07/2025 — 31/08/2025</div>
            <div>علامة المشرف: 18 / 20</div>
            <div>مكان الميلاد: سطيف</div>
          </div>
          <div className="mt-4 text-xs text-muted-foreground">يحمل هذا المستند شعار المنصة ويوقع من طرف المؤسسة المستقبِلة.</div>
          <div className="mt-4 flex justify-center">
            <Button onClick={() => toast({ title: "تحميل PDF قريبًا" })} variant="hero">تحميل PDF</Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
