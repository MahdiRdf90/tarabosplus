import { useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Referrals() {
  useEffect(() => { document.title = "دعوات الأصدقاء"; }, []);
  const link = useMemo(() => `${window.location.origin}/?ref=ABC123`, []);
  return (
    <section className="container mx-auto pt-10">
      <h1 className="text-3xl font-extrabold mb-2">دعوات الأصدقاء والمكافآت</h1>
      <p className="text-muted-foreground mb-6">شارك الرابط واربح نقاطًا ومزايا.</p>
      <Card>
        <CardHeader><CardTitle>رابط الدعوة الخاص بك</CardTitle></CardHeader>
        <CardContent className="flex items-center gap-2">
          <input className="flex-1 rounded-md border p-2" readOnly value={link} />
          <Button onClick={() => navigator.clipboard.writeText(link)}>نسخ</Button>
        </CardContent>
      </Card>
    </section>
  );
}
