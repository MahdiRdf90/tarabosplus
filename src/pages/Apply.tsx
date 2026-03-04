import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export default function Apply() {
  const { id } = useParams();
  const { toast } = useToast();
  useEffect(() => { document.title = `طلب إجراء التربص${id ? ` - فرصة رقم ${id}` : ''}`; }, [id]);
  return (
    <section className="container mx-auto pt-10">
      <h1 className="text-3xl font-extrabold mb-2">طلب إجراء التربص</h1>
      <p className="text-muted-foreground mb-6">املأ البيانات التالية وسيتم إرسال طلبك للمؤسسة (تجريبي).</p>
      <form className="grid gap-4 md:grid-cols-2" onSubmit={(e) => { 
        e.preventDefault(); 
        const trackingId = `TR${Date.now().toString().slice(-6)}`;
        toast({ 
          title: `✅ تم إرسال الطلب رقم ${trackingId}`, 
          description: "سيتم مراجعة طلبك والرد عليك خلال 48 ساعة. يمكنك متابعة حالة الطلب من لوحة التحكم." 
        }); 
      }}>
        <div>
          <Label>الاسم واللقب</Label>
          <Input dir="rtl" required placeholder="مثال: أحمد بن علي" />
        </div>
        <div>
          <Label>تاريخ الميلاد</Label>
          <Input type="date" required />
        </div>
        <div>
          <Label>مكان الميلاد</Label>
          <Input dir="rtl" required placeholder="المدينة" />
        </div>
        <div>
          <Label>المستوى</Label>
          <Select>
            <SelectTrigger><SelectValue placeholder="اختر المستوى" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="l3">ليسانس 3</SelectItem>
              <SelectItem value="m1">ماستر 1</SelectItem>
              <SelectItem value="m2">ماستر 2</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>التخصص</Label>
          <Input dir="rtl" required placeholder="مثال: محاسبة" />
        </div>
        <div>
          <Label>نوع التربص المطلوب</Label>
          <Select>
            <SelectTrigger><SelectValue placeholder="اختر النوع" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="short">قصير المدى</SelectItem>
              <SelectItem value="long">طويل المدى</SelectItem>
              <SelectItem value="summer">تربص صيفي</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-2">
          <Label>سبب اختيار المؤسسة/الفرصة (اختياري)</Label>
          <Textarea dir="rtl" placeholder="اكتب ملاحظتك هنا" />
        </div>
        <div className="md:col-span-2">
          <Button type="submit" variant="hero">إرسال الطلب {id ? `لفرصة رقم ${id}` : ''}</Button>
        </div>
      </form>
    </section>
  );
}