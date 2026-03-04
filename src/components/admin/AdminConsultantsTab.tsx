import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { 
  UserCog, Search, Star, CheckCircle, XCircle, Loader2 
} from "lucide-react";
import { toast } from "sonner";

interface Consultant {
  id: string;
  user_id: string | null;
  full_name: string;
  full_name_ar: string | null;
  specialization: string;
  specialization_ar: string | null;
  years_of_experience: number;
  session_price: number;
  rating: number;
  total_reviews: number;
  is_active: boolean;
  avatar_url: string | null;
  created_at: string;
}

interface AdminConsultantsTabProps {
  onRefresh?: () => void;
}

export default function AdminConsultantsTab({ onRefresh }: AdminConsultantsTabProps) {
  const { language } = useLanguage();
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchConsultants();
  }, []);

  const fetchConsultants = async () => {
    try {
      const { data, error } = await supabase
        .from("consultants")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setConsultants(data || []);
    } catch (error) {
      console.error("Error fetching consultants:", error);
      toast.error(language === "ar" ? "خطأ في تحميل البيانات" : "Error loading data");
    } finally {
      setLoading(false);
    }
  };

  const toggleConsultantStatus = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from("consultants")
        .update({ is_active: !isActive })
        .eq("id", id);

      if (error) throw error;
      
      toast.success(language === "ar" ? "تم التحديث" : "Updated");
      fetchConsultants();
      onRefresh?.();
    } catch (error) {
      console.error("Error toggling status:", error);
      toast.error(language === "ar" ? "حدث خطأ" : "Error occurred");
    }
  };

  const filteredConsultants = consultants.filter(c => 
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    c.specialization.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <CardTitle className="flex items-center gap-2">
            <UserCog className="h-5 w-5" />
            {language === "ar" ? "إدارة المستشارين" : "Manage Consultants"}
          </CardTitle>
          <div className="relative w-64">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder={language === "ar" ? "بحث..." : "Search..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ps-9"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === "ar" ? "المستشار" : "Consultant"}</TableHead>
                <TableHead>{language === "ar" ? "التخصص" : "Specialization"}</TableHead>
                <TableHead>{language === "ar" ? "الخبرة" : "Experience"}</TableHead>
                <TableHead>{language === "ar" ? "التقييم" : "Rating"}</TableHead>
                <TableHead>{language === "ar" ? "السعر" : "Price"}</TableHead>
                <TableHead>{language === "ar" ? "الحالة" : "Status"}</TableHead>
                <TableHead>{language === "ar" ? "الإجراءات" : "Actions"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredConsultants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {language === "ar" ? "لا يوجد مستشارين" : "No consultants found"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredConsultants.map((consultant) => (
                  <TableRow key={consultant.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={consultant.avatar_url || undefined} />
                          <AvatarFallback>{consultant.full_name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">
                            {language === "ar" ? consultant.full_name_ar || consultant.full_name : consultant.full_name}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {language === "ar" 
                        ? consultant.specialization_ar || consultant.specialization 
                        : consultant.specialization
                      }
                    </TableCell>
                    <TableCell>
                      {consultant.years_of_experience} {language === "ar" ? "سنوات" : "years"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{consultant.rating}</span>
                        <span className="text-muted-foreground text-xs">
                          ({consultant.total_reviews})
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {consultant.session_price.toLocaleString()} {language === "ar" ? "د.ج" : "DZD"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={consultant.is_active ? "default" : "secondary"}>
                        {consultant.is_active 
                          ? (language === "ar" ? "نشط" : "Active")
                          : (language === "ar" ? "معطل" : "Inactive")
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant={consultant.is_active ? "outline" : "default"}
                        onClick={() => toggleConsultantStatus(consultant.id, consultant.is_active)}
                      >
                        {consultant.is_active ? (
                          <>
                            <XCircle className="h-4 w-4 me-1" />
                            {language === "ar" ? "تعطيل" : "Disable"}
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4 me-1" />
                            {language === "ar" ? "تفعيل" : "Enable"}
                          </>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
