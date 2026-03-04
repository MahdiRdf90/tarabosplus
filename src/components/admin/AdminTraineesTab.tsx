import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Check, X, Eye, UserCheck, Calendar } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ExportDropdown from "./ExportDropdown";
import { 
  exportBookingsToPDF, 
  exportToExcel, 
  prepareBookingsForExcel,
  bookingExportColumns 
} from "@/utils/exportUtils";

interface Booking {
  id: string;
  user_id: string;
  opportunity_id: string;
  status: string | null;
  booking_date: string | null;
  notes: string | null;
  created_at: string | null;
  profile?: {
    full_name: string | null;
    email: string | null;
    education_level: string | null;
    field_of_study: string | null;
    city: string | null;
  };
  opportunity?: {
    title: string;
    domain: string;
    type: string;
  };
}

interface AdminTraineesTabProps {
  bookings: Booking[];
  onRefresh: () => void;
}

const STATUS_CONFIG = {
  pending: { color: 'bg-yellow-500', ar: 'معلق', en: 'Pending' },
  confirmed: { color: 'bg-green-500', ar: 'مقبول', en: 'Confirmed' },
  completed: { color: 'bg-blue-500', ar: 'منتهٍ', en: 'Completed' },
  cancelled: { color: 'bg-red-500', ar: 'مرفوض', en: 'Cancelled' },
};

export default function AdminTraineesTab({ bookings, onRefresh }: AdminTraineesTabProps) {
  const { language } = useLanguage();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const updateBookingStatus = async (id: string, newStatus: 'pending' | 'confirmed' | 'completed' | 'cancelled') => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', id);
      
      if (error) throw error;
      
      toast({
        title: language === 'ar' ? 'تم التحديث' : 'Updated',
        description: language === 'ar' ? 'تم تحديث حالة الطلب' : 'Booking status updated'
      });
      onRefresh();
    } catch (error: any) {
      toast({
        title: language === 'ar' ? 'خطأ' : 'Error',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.profile?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.profile?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.opportunity?.title?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string | null) => {
    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
    return (
      <Badge className={`${config.color} text-white`}>
        {language === 'ar' ? config.ar : config.en}
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle className="flex items-center gap-2">
            {language === 'ar' ? 'إدارة المتدربين' : 'Manage Trainees'}
            <Badge variant="secondary">{bookings.length}</Badge>
          </CardTitle>
          <div className="flex gap-2 w-full sm:w-auto flex-wrap">
            <Input
              placeholder={language === 'ar' ? 'ابحث عن متدرب...' : 'Search trainees...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-48"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{language === 'ar' ? 'الكل' : 'All'}</SelectItem>
                <SelectItem value="pending">{language === 'ar' ? 'معلق' : 'Pending'}</SelectItem>
                <SelectItem value="confirmed">{language === 'ar' ? 'مقبول' : 'Confirmed'}</SelectItem>
                <SelectItem value="completed">{language === 'ar' ? 'منتهٍ' : 'Completed'}</SelectItem>
                <SelectItem value="cancelled">{language === 'ar' ? 'مرفوض' : 'Cancelled'}</SelectItem>
              </SelectContent>
            </Select>
            <ExportDropdown
              columns={bookingExportColumns}
              tabKey="bookings"
              previewData={filteredBookings}
              onExportPDF={(cols) => exportBookingsToPDF(filteredBookings, language, {
                pending: bookings.filter(b => b.status === 'pending').length,
                confirmed: bookings.filter(b => b.status === 'confirmed').length,
                completed: bookings.filter(b => b.status === 'completed').length,
                cancelled: bookings.filter(b => b.status === 'cancelled').length
              })}
              onExportExcel={(cols) => exportToExcel(
                prepareBookingsForExcel(filteredBookings, language, cols),
                language === 'ar' ? 'تقرير-المتدربين' : 'trainees-report',
                language === 'ar' ? 'المتدربون' : 'Trainees'
              )}
              disabled={filteredBookings.length === 0}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{language === 'ar' ? 'المتدرب' : 'Trainee'}</TableHead>
                <TableHead>{language === 'ar' ? 'البريد' : 'Email'}</TableHead>
                <TableHead>{language === 'ar' ? 'الدورة/التربص' : 'Course/Internship'}</TableHead>
                <TableHead>{language === 'ar' ? 'التخصص' : 'Field'}</TableHead>
                <TableHead>{language === 'ar' ? 'الحالة' : 'Status'}</TableHead>
                <TableHead>{language === 'ar' ? 'التاريخ' : 'Date'}</TableHead>
                <TableHead>{language === 'ar' ? 'الإجراءات' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {language === 'ar' ? 'لا توجد طلبات' : 'No bookings found'}
                  </TableCell>
                </TableRow>
              ) : (
                filteredBookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="font-medium">
                      {booking.profile?.full_name || '-'}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {booking.profile?.email || '-'}
                    </TableCell>
                    <TableCell className="max-w-40 truncate">
                      {booking.opportunity?.title || '-'}
                    </TableCell>
                    <TableCell>
                      {booking.profile?.field_of_study || '-'}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(booking.status)}
                    </TableCell>
                    <TableCell className="text-sm">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {booking.created_at 
                          ? new Date(booking.created_at).toLocaleDateString(language === 'ar' ? 'ar-DZ' : 'en-US')
                          : '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {booking.status === 'pending' && (
                          <>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-green-500 hover:text-green-600"
                              onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                              title={language === 'ar' ? 'قبول' : 'Accept'}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="text-red-500 hover:text-red-600"
                              onClick={() => updateBookingStatus(booking.id, 'cancelled')}
                              title={language === 'ar' ? 'رفض' : 'Reject'}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        {booking.status === 'confirmed' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="text-blue-500 hover:text-blue-600"
                            onClick={() => updateBookingStatus(booking.id, 'completed')}
                            title={language === 'ar' ? 'إنهاء' : 'Complete'}
                          >
                            <UserCheck className="w-4 h-4" />
                          </Button>
                        )}
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => setSelectedBooking(booking)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>
                                {language === 'ar' ? 'تفاصيل الطلب' : 'Booking Details'}
                              </DialogTitle>
                            </DialogHeader>
                            {selectedBooking && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm text-muted-foreground">
                                      {language === 'ar' ? 'الاسم' : 'Name'}
                                    </p>
                                    <p className="font-medium">{selectedBooking.profile?.full_name || '-'}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">
                                      {language === 'ar' ? 'البريد' : 'Email'}
                                    </p>
                                    <p className="font-medium">{selectedBooking.profile?.email || '-'}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">
                                      {language === 'ar' ? 'المستوى' : 'Education Level'}
                                    </p>
                                    <p className="font-medium">{selectedBooking.profile?.education_level || '-'}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">
                                      {language === 'ar' ? 'التخصص' : 'Field of Study'}
                                    </p>
                                    <p className="font-medium">{selectedBooking.profile?.field_of_study || '-'}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">
                                      {language === 'ar' ? 'المدينة' : 'City'}
                                    </p>
                                    <p className="font-medium">{selectedBooking.profile?.city || '-'}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">
                                      {language === 'ar' ? 'الحالة' : 'Status'}
                                    </p>
                                    {getStatusBadge(selectedBooking.status)}
                                  </div>
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">
                                    {language === 'ar' ? 'الدورة/التربص' : 'Course/Internship'}
                                  </p>
                                  <p className="font-medium">{selectedBooking.opportunity?.title || '-'}</p>
                                </div>
                                {selectedBooking.notes && (
                                  <div>
                                    <p className="text-sm text-muted-foreground">
                                      {language === 'ar' ? 'ملاحظات' : 'Notes'}
                                    </p>
                                    <p className="font-medium">{selectedBooking.notes}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </div>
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
