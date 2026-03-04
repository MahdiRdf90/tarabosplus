import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";

export default function Reviews() {
  const [rating, setRating] = useState(0);
  const [reviews, setReviews] = useState<{ rating: number; text: string }[]>([]);
  useEffect(() => { document.title = "التقييمات والمراجعات"; }, []);
  return (
    <section className="container mx-auto pt-10">
      <h1 className="text-3xl font-extrabold mb-2">التقييمات والمراجعات</h1>
      <p className="text-muted-foreground mb-6">قيّم المؤسسات والمتربصين (تجريبي).</p>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>أضف تقييمك</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-3">
            {[1,2,3,4,5].map(n => (
              <Star key={n} className={`cursor-pointer ${rating >= n ? 'text-primary' : 'text-muted-foreground'}`} onClick={() => setRating(n)} />
            ))}
          </div>
          <textarea dir="rtl" className="w-full rounded-md border p-2 mb-3" placeholder="اكتب تعليقًا (اختياري)" />
          <Button onClick={() => { setReviews([{ rating, text: '' }, ...reviews]); setRating(0); }}>إرسال</Button>
        </CardContent>
      </Card>
      <div className="grid gap-3">
        {reviews.map((r, i) => (
          <Card key={i}>
            <CardContent className="py-4">
              <div className="flex items-center gap-1 mb-1">{[...Array(r.rating)].map((_, idx) => <Star key={idx} className="text-primary" />)}</div>
              <div className="text-sm text-muted-foreground">{r.text || 'لا يوجد تعليق'}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
