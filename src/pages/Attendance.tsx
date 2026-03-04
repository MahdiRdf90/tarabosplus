import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Attendance() {
  const [entries, setEntries] = useState<{ date: string; in: string; out: string }[]>([
    { date: "2025-04-05", in: "08:45", out: "15:30" },
  ]);
  const [date, setDate] = useState("");
  const [inTime, setInTime] = useState("");
  const [outTime, setOutTime] = useState("");
  useEffect(() => { document.title = "سجل الحضور الرقمي"; }, []);
  return (
    <section className="container mx-auto pt-10">
      <h1 className="text-3xl font-extrabold mb-2">سجل الحضور الرقمي</h1>
      <p className="text-muted-foreground mb-6">سجّل حضورك اليومي وسيتم تأكيده من المؤسسة (تجريبي).</p>
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>إضافة حضور</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-4 gap-3">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <Input type="time" value={inTime} onChange={(e) => setInTime(e.target.value)} placeholder="ساعة الدخول" />
          <Input type="time" value={outTime} onChange={(e) => setOutTime(e.target.value)} placeholder="ساعة الخروج" />
          <Button onClick={() => { if (!date || !inTime || !outTime) return; setEntries([{ date, in: inTime, out: outTime }, ...entries]); setDate(""); setInTime(""); setOutTime(""); }}>
            حفظ
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {entries.map((e, i) => (
          <Card key={i}>
            <CardContent className="flex justify-between items-center py-4">
              <div>{e.date}</div>
              <div className="text-sm text-muted-foreground">من {e.in} إلى {e.out}</div>
              <Button variant="outline" onClick={() => setEntries(entries.filter((_, idx) => idx !== i))}>حذف</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
