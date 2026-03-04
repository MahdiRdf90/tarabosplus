import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Points() {
  useEffect(() => { document.title = "نظام النقاط (نقاطي)"; }, []);
  const total = 100; // تجريبي
  return (
    <section className="container mx-auto pt-10">
      <h1 className="text-3xl font-extrabold mb-2">نظام النقاط (نقاطي)</h1>
      <p className="text-muted-foreground mb-6">اكسب نقاطًا واستبدلها بمزايا.</p>
      <Card className="mb-4"><CardContent className="py-4 text-center">رصيدك الحالي: <span className="font-bold">{total}</span> نقطة</CardContent></Card>
      <div className="grid md:grid-cols-2 gap-3">
        <Card><CardHeader><CardTitle>مكافأة: دورة مجانية</CardTitle></CardHeader><CardContent>متاحة عند 100 نقطة.</CardContent></Card>
        <Card><CardHeader><CardTitle>مكافأة: نموذج CV احترافي</CardTitle></CardHeader><CardContent>متاح عند 120 نقطة.</CardContent></Card>
      </div>
    </section>
  );
}
