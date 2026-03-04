import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect } from "react";

export default function Ads() {
  useEffect(() => { document.title = "إعلانات المؤسسات"; }, []);
  return (
    <section className="container mx-auto pt-10">
      <h1 className="text-3xl font-extrabold mb-2">إعلانات المؤسسات</h1>
      <p className="text-muted-foreground mb-6">مساحة دعائية تجريبية.</p>
      <Card>
        <CardHeader><CardTitle>أكاديمية التصميم — تسجيلات مفتوحة</CardTitle></CardHeader>
        <CardContent>
          تسجيلات دورة تصميم غرافيكي لمدة 6 أسابيع. خصم 20% لمستخدمي تربص بلس.
        </CardContent>
      </Card>
    </section>
  );
}
